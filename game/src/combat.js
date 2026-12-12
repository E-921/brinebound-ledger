// Combat engine: turns, energy, block, Brine, intents and powers.
// Pure state transitions with an event list out, so the renderer can
// float damage numbers and the tests can play whole fights headless.

import { CARD_BY_ID, cardFx } from './cards.js';
import { ENEMY_BY_ID } from './enemies.js';
import { hasRelic } from './relics.js';
import { nextInt, shuffleInPlace, weightedPick } from './rng.js';

export function makeEnemy(rng, defId, floor) {
  const def = ENEMY_BY_ID[defId];
  const scale = def.boss || def.elite ? 0 : Math.max(0, floor - 4) * 2;
  const hp = nextInt(rng, def.hp[0], def.hp[1]) + scale;
  return {
    defId, name: def.name, art: def.art, flavour: def.flavour,
    hp, maxHp: hp, block: 0, brine: 0, weak: 0, vigor: 0,
    intent: null, lastMove: '', elite: !!def.elite, boss: !!def.boss, phased: false,
  };
}

export function rollIntent(rng, enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  let entries = def.moves.map((m) => ({ value: m, weight: m.weight }));
  if (enemy.lastMove) {
    entries = entries.map((e) => (e.value.label === enemy.lastMove && e.value.kind !== 'attack'
      ? { ...e, weight: Math.max(1, e.weight - 2) } : e));
  }
  enemy.intent = weightedPick(rng, entries);
  enemy.lastMove = enemy.intent.label;
  return enemy.intent;
}

export function startCombat(run, enemyIds) {
  const rng = run.rng;
  const combat = {
    enemies: enemyIds.map((id) => makeEnemy(rng, id, run.floor)),
    drawPile: shuffleInPlace(rng, run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    energy: 0, maxEnergy: 3 + (hasRelic(run, 'harbour-key') ? 1 : 0),
    playerBlock: 0, vigor: 0, weak: 0, frail: 0,
    turn: 0, over: null, firstAttackUsed: false,
    powers: { brineBite: 0, turnBlock: 0, brineEnergy: 0, extraDraw: 0 },
    log: [],
  };
  if (hasRelic(run, 'brass-compass')) combat.playerBlock += 8;
  if (hasRelic(run, 'salt-cellar')) for (const e of combat.enemies) e.brine += 2;
  if (hasRelic(run, 'harbour-key')) combat.discard.push({ id: 'soggy', up: false, uid: 'key-soggy' });
  for (const e of combat.enemies) rollIntent(rng, e);
  beginPlayerTurn(run, combat, []);
  return combat;
}

export function drawCards(run, combat, count, events) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) break;
      combat.drawPile = shuffleInPlace(run.rng, combat.discard);
      combat.discard = [];
      events.push({ kind: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, combat, events) {
  combat.turn += 1;
  combat.playerBlock = combat.powers.turnBlock;
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1 && hasRelic(run, 'gull-feather')) combat.energy += 1;
  let draw = 5 + combat.powers.extraDraw;
  if (combat.turn === 1 && hasRelic(run, 'dry-inkwell')) draw += 1;
  drawCards(run, combat, draw, events);
  events.push({ kind: 'turn', turn: combat.turn });
}

export function damageEnemy(run, combat, enemy, raw, events, source) {
  if (enemy.hp <= 0) return 0;
  let amount = Math.max(0, Math.round(raw));
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  amount -= blocked;
  enemy.hp -= amount;
  run.stats.damage += amount;
  events.push({ kind: 'hit-enemy', enemy, amount, blocked, source: source || 'card' });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    run.stats.kills += 1;
    events.push({ kind: 'kill', enemy, source: source || 'card' });
    if (source === 'brine' && combat.powers.brineEnergy > 0) {
      combat.energy += combat.powers.brineEnergy;
      drawCards(run, combat, 1, events);
      events.push({ kind: 'salt-cathedral', energy: combat.powers.brineEnergy });
    }
  }
  if (enemy.boss && !enemy.phased && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phased = true;
    enemy.vigor += 3;
    enemy.block += 15;
    events.push({ kind: 'boss-phase', enemy });
  }
  checkCombatOver(run, combat, events);
  return amount;
}

export function damagePlayer(run, combat, raw, events, source) {
  let amount = Math.max(0, Math.round(raw));
  const blocked = Math.min(combat.playerBlock, amount);
  combat.playerBlock -= blocked;
  amount -= blocked;
  run.hp -= amount;
  events.push({ kind: 'hit-player', amount, blocked, source: source || 'enemy' });
  if (run.hp <= 0) {
    run.hp = 0;
    checkCombatOver(run, combat, events);
  }
  return amount;
}

export function gainBlock(run, combat, raw, events) {
  const amount = Math.max(0, Math.round(raw * (combat.frail > 0 ? 0.75 : 1)));
  combat.playerBlock += amount;
  events.push({ kind: 'block', amount });
  return amount;
}

export function checkCombatOver(run, combat, events) {
  if (combat.over) return combat.over;
  if (run.hp <= 0) combat.over = 'lose';
  else if (combat.enemies.every((e) => e.hp <= 0)) combat.over = 'win';
  if (combat.over) events.push({ kind: 'combat-over', result: combat.over });
  return combat.over;
}

export function aliveEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function canPlay(run, combat, card) {
  const def = CARD_BY_ID[card.id];
  if (!def || def.unplayable) return false;
  return def.cost <= combat.energy && !combat.over;
}

export function playCard(run, combat, handIndex, targetIndex) {
  const events = [];
  const card = combat.hand[handIndex];
  if (!card || !canPlay(run, combat, card)) return events;
  const def = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  const living = aliveEnemies(combat);
  let target = combat.enemies[targetIndex];
  if (!target || target.hp <= 0) target = living[0];
  combat.hand.splice(handIndex, 1);
  combat.energy -= def.cost;
  run.stats.cardsPlayed += 1;
  events.push({ kind: 'play', card, name: def.name });

  const brineTotal = living.reduce((sum, e) => sum + e.brine, 0);
  if (fx.power) {
    const amt = fx.powerAmt || (fx.power === 'brine-bite' ? 1 : fx.power === 'turn-block' ? 4 : 1);
    if (fx.power === 'brine-bite') combat.powers.brineBite = Math.max(combat.powers.brineBite, amt);
    if (fx.power === 'turn-block') combat.powers.turnBlock = Math.max(combat.powers.turnBlock, amt);
    if (fx.power === 'brine-energy') combat.powers.brineEnergy = Math.max(combat.powers.brineEnergy, amt);
    if (fx.power === 'extra-draw') combat.powers.extraDraw += 1;
    events.push({ kind: 'power', name: def.name });
  }
  if (fx.vigor) { combat.vigor += fx.vigor; events.push({ kind: 'vigor', amount: fx.vigor }); }
  if (fx.energy) { combat.energy += fx.energy; events.push({ kind: 'energy', amount: fx.energy }); }
  if (fx.block) gainBlock(run, combat, fx.block, events);
  if (fx.blockPerBrine) gainBlock(run, combat, fx.blockPerBrine * brineTotal, events);
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    events.push({ kind: 'heal', amount: fx.heal });
  }
  if (fx.brineAll) for (const e of living) { e.brine += fx.brineAll; events.push({ kind: 'brine', enemy: e, amount: fx.brineAll }); }
  if (fx.weakAll) for (const e of living) e.weak += fx.weakAll;
  if (fx.brine && target) { target.brine += fx.brine; events.push({ kind: 'brine', enemy: target, amount: fx.brine }); }
  if (fx.weak && target) target.weak += fx.weak;

  if (fx.dmg) {
    const targets = fx.aoe ? aliveEnemies(combat) : [target].filter(Boolean);
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const t of targets) {
        if (t.hp <= 0) continue;
        let dmg = fx.dmg + combat.vigor;
        if (fx.dmgPerBrine) dmg += fx.dmgPerBrine * t.brine;
        if (hasRelic(run, 'storm-glass') && !combat.firstAttackUsed) dmg += 6;
        if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageEnemy(run, combat, t, dmg, events, 'card');
      }
      if (hasRelic(run, 'storm-glass')) combat.firstAttackUsed = true;
    }
    if (fx.consumeBrine && target) target.brine = 0;
  }
  if (fx.draw) drawCards(run, combat, fx.draw, events);

  if (def.type === 'power' || fx.exhaust) combat.exhaustPile.push(card);
  else combat.discard.push(card);
  checkCombatOver(run, combat, events);
  return events;
}

export function endTurn(run, combat) {
  const events = [];
  if (combat.over) return events;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  events.push({ kind: 'end-turn' });

  // Brine bites first, then the survivors act on the intent you read.
  const biteBonus = combat.powers.brineBite + (hasRelic(run, 'pearl-button') ? 1 : 0);
  for (const enemy of aliveEnemies(combat)) {
    if (enemy.brine > 0) {
      const bite = enemy.brine * (1 + biteBonus);
      events.push({ kind: 'brine-bite', enemy, amount: bite, stacks: enemy.brine });
      damageEnemy(run, combat, enemy, bite, events, 'brine');
      enemy.brine = Math.max(0, enemy.brine - 1);
      if (combat.over) return events;
    }
  }
  for (const enemy of aliveEnemies(combat)) {
    const move = enemy.intent;
    enemy.block = 0;
    if (!move) continue;
    events.push({ kind: 'enemy-act', enemy, label: move.label });
    if (move.kind === 'attack') {
      const per = Math.max(0, Math.floor((move.dmg + enemy.vigor) * (enemy.weak > 0 ? 0.75 : 1)));
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) damagePlayer(run, combat, per, events, enemy.name);
    } else if (move.kind === 'block') {
      enemy.block += move.amt;
      events.push({ kind: 'enemy-block', enemy, amount: move.amt });
    } else if (move.kind === 'buff') {
      enemy.vigor += move.vigor;
      events.push({ kind: 'enemy-buff', enemy, amount: move.vigor });
    } else if (move.kind === 'debuff') {
      if (move.weak) combat.weak += move.weak;
      if (move.frail) combat.frail += move.frail;
      if (move.soggy) {
        for (let i = 0; i < move.soggy; i++) {
          combat.discard.push({ id: 'soggy', up: false, uid: 'soggy-' + run.stats.cardsPlayed + '-' + i + '-' + combat.turn });
        }
      }
      events.push({ kind: 'enemy-debuff', enemy, move });
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (combat.over) return events;
  }
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.frail > 0) combat.frail -= 1;
  for (const enemy of aliveEnemies(combat)) rollIntent(run.rng, enemy);
  beginPlayerTurn(run, combat, events);
  return events;
}

export function combatGold(run, combat, kind) {
  let gold = kind === 'elite' ? nextInt(run.rng, 55, 80)
    : kind === 'boss' ? 120
    : nextInt(run.rng, 18, 34);
  if (hasRelic(run, 'tide-coin')) gold = Math.round(gold * 1.25);
  return gold;
}
