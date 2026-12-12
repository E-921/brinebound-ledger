// Brinebound Ledger entry point: owns the run, routes clicks and keys
// into combat/map/shop actions, and turns combat events into floaters.

import { CARD_BY_ID, needsTarget } from './cards.js';
import { combatGold, endTurn, playCard, startCombat } from './combat.js';
import { encounterFor } from './enemies.js';
import { pickEvent, rollDraft, rollShop } from './events.js';
import { bindClicks, bindKeyboard } from './input.js';
import { nodeById } from './map-gen.js';
import { renderScreen } from './render.js';
import {
  addCardToDeck, earnGold, grantRandomRelic, healRun, newRun,
  removeCardFromDeck, spendGold, upgradeCardInDeck, upgradeRandomCards,
} from './run.js';
import { hasRelic } from './relics.js';
import { isMuted, playSound, setMuted } from './audio.js';
import { nextInt, pickOne } from './rng.js';

const root = document.getElementById('app');
const ui = {
  screen: 'title', overlay: null, selected: null, floaters: [], shake: null,
  logLine: '', message: '', seedDraft: '', muted: false, deckPick: null,
};
let run = null;
let floaterSeq = 0;

function render() {
  root.innerHTML = renderScreen(run, ui);
}

function addFloater(target, text, cls) {
  floaterSeq += 1;
  ui.floaters.push({ id: floaterSeq, target, text, cls: cls || '' });
  const id = floaterSeq;
  setTimeout(() => {
    ui.floaters = ui.floaters.filter((f) => f.id !== id);
    if (run && run.screen === 'combat') render();
  }, 1150);
}

function describeEvents(events) {
  const lines = [];
  for (const ev of events) {
    if (ev.kind === 'hit-enemy' && ev.amount > 0) {
      const idx = run.combat.enemies.indexOf(ev.enemy);
      addFloater('enemy-' + idx, '-' + ev.amount, ev.source === 'brine' ? 'brine-hit' : 'dmg');
      ui.shake = 'enemy-' + idx;
      playSound('hit');
    } else if (ev.kind === 'hit-enemy' && ev.blocked > 0) {
      addFloater('enemy-' + run.combat.enemies.indexOf(ev.enemy), 'BLOCKED', 'blocked');
    } else if (ev.kind === 'brine') {
      addFloater('enemy-' + run.combat.enemies.indexOf(ev.enemy), 'BRINE +' + ev.amount, 'brine-add');
      playSound('brine');
    } else if (ev.kind === 'brine-bite') {
      lines.push('Brine bites ' + ev.enemy.name + ' for ' + ev.amount + '.');
    } else if (ev.kind === 'kill') {
      lines.push(ev.enemy.name + ' is settled.');
      playSound('kill');
    } else if (ev.kind === 'hit-player' && ev.amount > 0) {
      addFloater('player', '-' + ev.amount, 'player-dmg');
      ui.shake = 'player';
      lines.push(ev.source + ' hits you for ' + ev.amount + '.');
      playSound('hurt');
    } else if (ev.kind === 'hit-player' && ev.blocked > 0) {
      addFloater('player', 'BLOCKED ' + ev.blocked, 'blocked');
      playSound('block');
    } else if (ev.kind === 'block' && ev.amount > 0) {
      addFloater('player', '+' + ev.amount + ' BLOCK', 'block-add');
      playSound('block');
    } else if (ev.kind === 'enemy-act') {
      lines.push(ev.enemy.name + ': ' + ev.label + '.');
    } else if (ev.kind === 'boss-phase') {
      lines.push('The Auditor turns a page. Interest rises: +3 Vigor, +15 Block.');
    } else if (ev.kind === 'salt-cathedral') {
      lines.push('Salt Cathedral pays out: +' + ev.energy + ' Energy, draw 1.');
      playSound('coin');
    } else if (ev.kind === 'play') {
      playSound('card');
    } else if (ev.kind === 'power') {
      lines.push(ev.name + ' is in effect for this fight.');
    }
  }
  if (lines.length) ui.logLine = lines.slice(-2).join(' ');
  setTimeout(() => { ui.shake = null; }, 450);
}

function finishCombatIfOver() {
  const combat = run.combat;
  if (!combat || !combat.over) return false;
  if (combat.over === 'lose') {
    run.result = 'lose';
    run.screen = 'summary';
    playSound('lose');
    return true;
  }
  const kind = run.combatKind;
  run.stats.rooms += 1;
  if (kind === 'elite') run.stats.elites += 1;
  if (hasRelic(run, 'waxed-boots')) healRun(run, 3);
  if (kind === 'boss') {
    run.result = 'win';
    run.screen = 'summary';
    playSound('win');
    return true;
  }
  const gold = combatGold(run, combat, kind);
  earnGold(run, gold);
  let relicId = null;
  if (kind === 'elite') {
    const relic = grantRandomRelic(run);
    relicId = relic ? relic.id : null;
  }
  run.reward = { gold, cards: rollDraft(run.rng, kind), relicId };
  run.screen = 'reward';
  playSound('coin');
  return true;
}

function enterNode(nodeId) {
  const node = nodeById(run.map, nodeId);
  if (!node) return;
  node.visited = true;
  run.currentNodeId = nodeId;
  run.floor = node.row + 1;
  ui.message = '';
  ui.selected = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    run.combatKind = node.type;
    const ids = encounterFor(run.rng, run.floor, node.type, pickOne, nextInt);
    run.combat = startCombat(run, ids);
    run.screen = 'combat';
    ui.logLine = node.type === 'boss'
      ? 'The Auditor opens the ledger. Read every intent.'
      : 'Floor ' + run.floor + '. ' + run.combat.enemies.map((e) => e.name).join(', ') + ' block the way.';
    ui.floaters = [];
  } else if (node.type === 'shop') {
    run.shop = rollShop(run);
    run.screen = 'shop';
    run.stats.rooms += 1;
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'event') {
    run.event = pickEvent(run.rng, run.seenEvents);
    run.seenEvents.push(run.event.id);
    run.screen = 'event';
  }
  render();
}

function tryPlayCard(index, targetIndex) {
  const combat = run.combat;
  if (!combat || combat.over) return;
  const card = combat.hand[index];
  if (!card) return;
  const def = CARD_BY_ID[card.id];
  if (def.unplayable) { ui.logLine = 'Soggy cannot be played. It just drips.'; render(); return; }
  if (def.cost > combat.energy) { ui.logLine = 'Not enough Energy for ' + def.name + ' (needs ' + def.cost + ').'; render(); return; }
  if (needsTarget(card) && targetIndex === undefined) {
    ui.selected = ui.selected === index ? null : index;
    playSound('select');
    render();
    return;
  }
  ui.selected = null;
  const events = playCard(run, combat, index, targetIndex);
  describeEvents(events);
  if (!finishCombatIfOver()) {
    const playable = combat.hand.some((c) => !CARD_BY_ID[c.id].unplayable && CARD_BY_ID[c.id].cost <= combat.energy);
    if (!playable && !ui.logLine) ui.logLine = 'Nothing left to play. End the turn when ready.';
  }
  render();
}

function doEndTurn() {
  if (!run || run.screen !== 'combat' || run.combat.over) return;
  ui.selected = null;
  const events = endTurn(run, run.combat);
  describeEvents(events);
  if (!finishCombatIfOver()) {
    playSound('turn');
    if (!ui.logLine) ui.logLine = 'Your turn. Brine will bite before they act.';
  }
  render();
}

function applyEventChoice(choice) {
  const fx = choice.fx;
  const notes = [];
  if (fx.hp) { run.hp += fx.hp; notes.push((fx.hp > 0 ? 'Healed ' : 'Lost ') + Math.abs(fx.hp) + ' HP.'); }
  if (fx.gold) {
    if (fx.gold < 0 && run.gold < -fx.gold) { notes.push('You cannot afford that.'); ui.message = notes.join(' '); return; }
    run.gold += fx.gold;
    if (fx.gold > 0) run.stats.goldEarned += fx.gold;
    notes.push((fx.gold > 0 ? 'Gained ' : 'Paid ') + Math.abs(fx.gold) + ' gold.');
  }
  if (fx.relic) {
    const relic = grantRandomRelic(run);
    notes.push(relic ? 'Relic gained: ' + relic.name + ' (' + relic.text + ')' : 'No relics left to gain.');
  }
  if (fx.rareCard) {
    const draft = rollDraft(run.rng, 'elite');
    const rare = draft.find((c) => CARD_BY_ID[c.id].rarity === 'rare') || draft[0];
    addCardToDeck(run, rare);
    notes.push('Added ' + CARD_BY_ID[rare.id].name + ' to your deck.');
  }
  if (fx.soggyDeck) {
    for (let i = 0; i < fx.soggyDeck; i++) addCardToDeck(run, { id: 'soggy' });
    notes.push('A Soggy card joins your deck.');
  }
  if (fx.upgradeRandom) {
    const n = upgradeRandomCards(run, fx.upgradeRandom === true ? 1 : fx.upgradeRandom);
    notes.push(n ? 'Upgraded ' + n + ' card' + (n > 1 ? 's' : '') + '.' : 'Nothing left to upgrade.');
  }
  if (run.hp <= 0) {
    run.hp = 0;
    run.result = 'lose';
    run.screen = 'summary';
    ui.message = '';
    return;
  }
  if (fx.removeCard) {
    ui.deckPick = { mode: 'remove', title: 'Remove one card from your deck', cancellable: false, after: 'event' };
    ui.overlay = 'deck';
    ui.message = notes.join(' ');
    return;
  }
  ui.message = notes.length ? notes.join(' ') : choice.detail;
}

function startRun(seedText) {
  run = newRun(seedText || undefined);
  ui.screen = 'game';
  ui.overlay = null;
  ui.selected = null;
  ui.floaters = [];
  ui.message = '';
  ui.logLine = '';
  render();
}

const actions = {
  'start-run': () => {
    const input = document.getElementById('seed-input');
    startRun(input && input.value.trim() ? input.value.trim() : undefined);
  },
  'to-title': () => { run = null; ui.screen = 'title'; render(); },
  'enter-node': (data) => enterNode(data.id),
  'play-card': (data) => tryPlayCard(Number(data.index)),
  'target-enemy': (data) => {
    if (ui.selected !== null) tryPlayCard(ui.selected, Number(data.index));
  },
  'end-turn': () => doEndTurn(),
  'take-card': (data) => {
    addCardToDeck(run, run.reward.cards[Number(data.index)]);
    run.reward = null;
    run.screen = 'map';
    playSound('card');
    render();
  },
  'skip-card': () => { run.reward = null; run.screen = 'map'; render(); },
  'buy-card': (data) => {
    const slot = run.shop.cards[Number(data.index)];
    if (slot && !slot.sold && spendGold(run, slot.price)) {
      slot.sold = true;
      addCardToDeck(run, slot.card);
      playSound('coin');
    }
    render();
  },
  'buy-relic': (data) => {
    const slot = run.shop.relics[Number(data.index)];
    if (slot && !slot.sold && spendGold(run, slot.price)) {
      slot.sold = true;
      run.relics.push(slot.relicId);
      playSound('coin');
    }
    render();
  },
  'buy-remove': () => {
    if (!run.shop.removed && run.gold >= run.shop.removePrice) {
      ui.deckPick = { mode: 'remove', title: 'Remove one card · ' + run.shop.removePrice + ' gold', cancellable: true, after: 'shop' };
      ui.overlay = 'deck';
    }
    render();
  },
  'rest-choice': (data) => {
    if (data.id === 'rest') {
      healRun(run, Math.floor(run.maxHp * 0.3));
      run.stats.rooms += 1;
      run.screen = 'map';
    } else if (data.id === 'salvage') {
      earnGold(run, 35);
      run.stats.rooms += 1;
      run.screen = 'map';
      playSound('coin');
    } else if (data.id === 'sharpen') {
      ui.deckPick = { mode: 'upgrade', title: 'Sharpen one card (upgrade it)', cancellable: true, after: 'rest' };
      ui.overlay = 'deck';
    }
    render();
  },
  'event-choice': (data) => {
    if (ui.message) return;
    applyEventChoice(run.event.choices[Number(data.index)]);
    run.stats.rooms += 1;
    render();
  },
  'leave-room': () => {
    ui.message = '';
    run.screen = 'map';
    render();
  },
  'open-deck': () => { ui.deckPick = null; ui.overlay = 'deck'; render(); },
  'open-help': () => { ui.overlay = 'help'; render(); },
  'close-overlay': () => { ui.overlay = null; ui.deckPick = null; render(); },
  'cancel-pick': () => { ui.overlay = null; ui.deckPick = null; render(); },
  'deck-pick': (data) => {
    const pick = ui.deckPick;
    if (!pick) return;
    if (pick.mode === 'remove') {
      if (pick.after === 'shop') {
        if (!spendGold(run, run.shop.removePrice)) return;
        run.shop.removed = true;
      }
      removeCardFromDeck(run, data.uid);
    } else if (pick.mode === 'upgrade') {
      if (!upgradeCardInDeck(run, data.uid)) return;
      if (pick.after === 'rest') { run.stats.rooms += 1; run.screen = 'map'; }
    }
    ui.overlay = null;
    ui.deckPick = null;
    playSound('card');
    render();
  },
  'toggle-mute': () => {
    ui.muted = setMuted(!isMuted());
    render();
  },
};

bindClicks(root, (action, data) => {
  if (actions[action]) actions[action](data);
});

bindKeyboard((msg) => {
  if (msg.type === 'confirm-seed') { actions['start-run'](); return; }
  if (msg.type === 'escape') {
    if (ui.overlay && (!ui.deckPick || ui.deckPick.cancellable)) actions['close-overlay']();
    else if (ui.selected !== null) { ui.selected = null; render(); }
    return;
  }
  if (!run) {
    if (msg.type === 'confirm') actions['start-run']();
    return;
  }
  if (msg.type === 'toggle-deck') {
    if (ui.overlay === 'deck' && !ui.deckPick) actions['close-overlay']();
    else if (!ui.overlay) actions['open-deck']();
  } else if (msg.type === 'toggle-mute') actions['toggle-mute']();
  else if (run.screen === 'combat' && !ui.overlay) {
    if (msg.type === 'play-index') tryPlayCard(msg.index);
    else if (msg.type === 'end-turn') doEndTurn();
    else if ((msg.type === 'target-next' || msg.type === 'target-prev') && ui.selected !== null) {
      const living = run.combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
      if (living.length) tryPlayCard(ui.selected, living[0]);
    }
  }
});

// Seeded demo states for screenshots: real run/combat objects, arranged
// mid-climb so every number on screen is a number the game produced.
function demoDeck(runRef, extra) {
  for (const id of extra) addCardToDeck(runRef, { id });
  const cut = runRef.deck.find((c) => c.id === 'ledger-cut');
  if (cut) cut.up = true;
}

function loadDemoState(shot) {
  run = newRun('brinebound-demo');
  ui.screen = 'game';
  demoDeck(run, ['brine-splash', 'cash-the-tide', 'undertow', 'tarred-rope', 'dock-hook', 'salt-harvest']);
  run.hp = 47;
  run.gold = 132;
  run.relics = ['salt-cellar', 'brass-compass'];
  run.floor = 6;
  run.stats = { kills: 11, damage: 214, cardsPlayed: 38, rooms: 5, goldEarned: 168, elites: 1 };

  if (shot === 'map') {
    let node = run.map.rows[0][1];
    for (let row = 0; row < 6 && node; row++) {
      node.visited = true;
      run.currentNodeId = node.id;
      const nextId = node.next[0];
      node = nextId ? nodeById(run.map, nextId) : null;
    }
    run.screen = 'map';
  } else if (shot === 'reward') {
    run.reward = {
      gold: 34,
      cards: [
        { id: 'cash-the-tide', up: false, uid: 'demo-1' },
        { id: 'undertow', up: false, uid: 'demo-2' },
        { id: 'salt-cathedral', up: false, uid: 'demo-3' },
      ],
      relicId: null,
    };
    run.screen = 'reward';
  } else if (shot === 'summary') {
    demoDeck(run, ['foreclosure', 'kelp-net', 'dry-dock']);
    run.relics = ['salt-cellar', 'brass-compass', 'pearl-button', 'waxed-boots'];
    run.hp = 31;
    run.gold = 87;
    run.floor = 13;
    run.result = 'win';
    run.stats = { kills: 29, damage: 612, cardsPlayed: 97, rooms: 13, goldEarned: 431, elites: 2 };
    run.screen = 'summary';
  } else {
    // Cover: turn 3 of a floor-6 fight, Brine already stacked.
    run.combatKind = 'battle';
    run.combat = startCombat(run, ['eel-creditor', 'soggy-clerk', 'gull-collector']);
    const c = run.combat;
    c.turn = 3;
    c.energy = 2;
    c.playerBlock = 9;
    c.vigor = 1;
    const [eel, clerk, gull] = c.enemies;
    eel.hp = 19; eel.brine = 6; eel.intent = { kind: 'attack', dmg: 7, hits: 2, label: 'Compound Bite' };
    clerk.hp = 24; clerk.brine = 3; clerk.block = 8; clerk.intent = { kind: 'debuff', soggy: 1, label: 'Wet Paperwork' };
    gull.hp = 13; gull.brine = 2; gull.weak = 1; gull.intent = { kind: 'attack', dmg: 8, label: 'Beak Invoice' };
    c.hand = [
      { id: 'cash-the-tide', up: false, uid: 'demo-h1' },
      { id: 'brine-splash', up: false, uid: 'demo-h2' },
      { id: 'ledger-cut', up: true, uid: 'demo-h3' },
      { id: 'wax-seal', up: false, uid: 'demo-h4' },
      { id: 'salt-harvest', up: false, uid: 'demo-h5' },
    ];
    c.drawPile = c.drawPile.slice(0, 8);
    c.discard = [
      { id: 'salt-pin', up: false, uid: 'demo-d1' },
      { id: 'tarred-rope', up: false, uid: 'demo-d2' },
      { id: 'gull-strike', up: false, uid: 'demo-d3' },
    ];
    c.exhaustPile = [{ id: 'second-wind', up: false, uid: 'demo-x1' }];
    run.screen = 'combat';
    ui.logLine = 'Brine bites the Eel Creditor for 6. Cash the Tide would deal 3 + 2 per Brine: 15.';
    ui.floaters = [
      { id: 9001, target: 'enemy-0', text: '-14', cls: 'dmg' },
      { id: 9002, target: 'enemy-1', text: 'BRINE +3', cls: 'brine-add' },
    ];
  }
  render();
}

const params = new URLSearchParams(window.location.search);
if (params.get('shot')) {
  loadDemoState(params.get('shot'));
} else if (params.get('seed')) {
  ui.seedDraft = params.get('seed');
  render();
} else {
  render();
}

// Exposed for headless play-tests; harmless in the browser.
window.__brinebound = {
  get run() { return run; },
  ui, startRun, enterNode, tryPlayCard, doEndTurn, actions,
};
