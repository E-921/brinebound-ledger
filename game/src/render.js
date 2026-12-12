// Screen rendering: title, map, combat, spoils, shop, rest, event and
// the run summary. Each screen is a string; main.js binds the clicks.

import { CARD_BY_ID, canPlaySafe, cardName } from './card-helpers.js';
import { intentText, intentKind } from './enemies.js';
import { enemyFigure, harbourBackdrop, intentIcon, mapIcon, playerFigure } from './art.js';
import { cardFace, energyOrbs, esc, hpBar, pileBadge, statusChips, topBar } from './hud.js';
import { NODE_LABELS, nodeById, reachableFrom } from './map-gen.js';
import { RELIC_BY_ID } from './relics.js';
import { REST_CHOICES } from './events.js';
import { runGrade, runScore } from './run.js';
import { cardIcon } from './art.js';

export function renderTitle(ui) {
  return '<section class="screen title-screen">'
    + '<div class="title-art">' + playerFigure() + enemyFigure('auditor') + enemyFigure('crab') + '</div>'
    + '<h1 class="game-title">Brinebound Ledger</h1>'
    + '<p class="title-sub">You are the tide-clerk of a flooded archive. The harbour owes you '
    + '13 floors of back pay, and the Auditor of Low Water is reading the ledger aloud.</p>'
    + '<div class="title-rules">'
    + '<div class="rule-chip"><strong>BRINE</strong><span>Pile Brine on an enemy. It bites every turn, then payoff cards cash the stack.</span></div>'
    + '<div class="rule-chip"><strong>READ INTENTS</strong><span>Every enemy shows its next move. Block the 24, ignore the 6.</span></div>'
    + '<div class="rule-chip"><strong>BUILD THE DECK</strong><span>Draft 1 of 3 after each fight. 31 cards, 10 relics, one boss.</span></div>'
    + '</div>'
    + '<div class="title-actions">'
    + '<button class="big-btn" data-action="start-run">Start the climb</button>'
    + '<label class="seed-label">Seed <input id="seed-input" type="text" placeholder="random" value="' + esc(ui.seedDraft || '') + '"></label>'
    + '<button class="ghost-btn" data-action="open-help">How to play</button>'
    + '</div>'
    + '<p class="title-foot">Mouse or keys 1-9 to play cards, E ends the turn. Same seed, same harbour.</p>'
    + '</section>';
}

export function renderMap(run, ui) {
  const reachable = reachableFrom(run.map, run.currentNodeId);
  const rows = run.map.rows;
  const rowCount = rows.length;
  const yFor = (row) => 94 - (row / (rowCount - 1)) * 88;
  let edges = '';
  for (const row of rows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const target = nodeById(run.map, nextId);
        if (!target) continue;
        const taken = node.visited && target.visited;
        const open = reachable.includes(nextId) && (node.id === run.currentNodeId || !run.currentNodeId);
        edges += '<line x1="' + node.x * 100 + '" y1="' + yFor(node.row) + '"'
          + ' x2="' + target.x * 100 + '" y2="' + yFor(target.row) + '"'
          + ' class="map-edge' + (taken ? ' taken' : open ? ' open' : '') + '"/>';
      }
    }
  }
  let nodes = '';
  for (const row of rows) {
    for (const node of row) {
      const y = yFor(node.row);
      const isCurrent = node.id === run.currentNodeId;
      const isOpen = reachable.includes(node.id);
      const cls = ['map-node', 'node-' + node.type];
      if (node.visited) cls.push('visited');
      if (isCurrent) cls.push('current');
      if (isOpen) cls.push('open');
      nodes += '<button type="button" class="' + cls.join(' ') + '" style="left:' + node.x * 100 + '%;top:' + y + '%"'
        + (isOpen ? ' data-action="enter-node" data-id="' + node.id + '"' : ' disabled')
        + ' title="' + NODE_LABELS[node.type] + '">'
        + '<span class="node-icon">' + mapIcon(node.type) + '</span>'
        + '<span class="node-label">' + NODE_LABELS[node.type] + (isCurrent ? ' · YOU' : node.visited ? ' · done' : '') + '</span>'
        + '</button>';
    }
  }
  return topBar(run, ui)
    + '<section class="screen map-screen">'
    + '<div class="map-head"><h2>Chart of the Flooded Archive</h2>'
    + '<p>' + (run.currentNodeId ? 'Pick the next room. The Auditor waits at the top.' : 'Pick a first room. Every road ends at the Auditor.') + '</p></div>'
    + '<div class="map-board"><svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">' + edges + '</svg>' + nodes + '</div>'
    + '<div class="map-legend">'
    + ['battle', 'elite', 'rest', 'shop', 'event', 'boss'].map((t) =>
      '<span class="legend-item"><span class="legend-icon">' + mapIcon(t) + '</span>' + NODE_LABELS[t] + '</span>').join('')
    + '<span class="legend-note">Elites carry relics. Rests heal or sharpen. Shops take gold.</span>'
    + '</div></section>';
}

function enemyBlock(run, combat, enemy, index, ui) {
  const dead = enemy.hp <= 0;
  const chips = statusChips([
    enemy.brine > 0 ? 'BRINE ' + enemy.brine : null,
    enemy.block > 0 ? 'BLOCK ' + enemy.block : null,
    enemy.weak > 0 ? 'WEAK ' + enemy.weak : null,
    enemy.vigor > 0 ? 'VIGOR +' + enemy.vigor : null,
  ]);
  const floaters = ui.floaters.filter((f) => f.target === 'enemy-' + index)
    .map((f) => '<span class="floater ' + f.cls + '">' + esc(f.text) + '</span>').join('');
  return '<div class="enemy' + (dead ? ' dead' : '') + (ui.shake === 'enemy-' + index ? ' shake' : '')
    + (ui.selected !== null && !dead ? ' targetable' : '') + '"'
    + (!dead ? ' data-action="target-enemy" data-index="' + index + '"' : '') + '>'
    + (dead ? '<div class="intent-pill gone">SETTLED</div>'
      : '<div class="intent-pill intent-' + intentKind(enemy) + '">' + intentIcon(intentKind(enemy))
        + '<span>' + esc(enemy.intent.label) + '</span><strong>' + esc(intentText(enemy)) + '</strong></div>')
    + '<div class="enemy-figure">' + enemyFigure(enemy.art) + floaters + '</div>'
    + '<div class="enemy-name">' + esc(enemy.name) + (enemy.elite ? ' · ELITE' : enemy.boss ? ' · BOSS' : '') + '</div>'
    + hpBar(enemy.hp, enemy.maxHp, 'enemy-hp')
    + '<div class="chip-row">' + chips + '</div>'
    + '</div>';
}

export function renderCombat(run, ui) {
  const combat = run.combat;
  const playerChips = statusChips([
    combat.playerBlock > 0 ? 'BLOCK ' + combat.playerBlock : null,
    combat.vigor > 0 ? 'VIGOR +' + combat.vigor : null,
    combat.weak > 0 ? 'WEAK ' + combat.weak : null,
    combat.frail > 0 ? 'FRAIL ' + combat.frail : null,
    combat.powers.brineBite > 0 ? 'BRINE BITES +' + combat.powers.brineBite : null,
    combat.powers.turnBlock > 0 ? 'BELL ' + combat.powers.turnBlock : null,
    combat.powers.extraDraw > 0 ? 'DRAW +' + combat.powers.extraDraw : null,
  ]);
  const playerFloaters = ui.floaters.filter((f) => f.target === 'player')
    .map((f) => '<span class="floater ' + f.cls + '">' + esc(f.text) + '</span>').join('');
  const hand = combat.hand.map((card, i) => cardFace(card, {
    action: 'play-card', index: i, keyHint: i + 1,
    playable: canPlaySafe(run, combat, card),
    selected: ui.selected === i,
    dim: !canPlaySafe(run, combat, card),
  })).join('');
  const incoming = combat.enemies.filter((e) => e.hp > 0 && e.intent && e.intent.kind === 'attack')
    .reduce((sum, e) => sum + Math.max(0, Math.floor((e.intent.dmg + e.vigor) * (e.weak > 0 ? 0.75 : 1))) * (e.intent.hits || 1), 0);
  return topBar(run, ui)
    + '<section class="screen combat-screen' + (run.combatKind === 'boss' ? ' boss-arena' : run.combatKind === 'elite' ? ' elite-arena' : '') + '">'
    + harbourBackdrop()
    + '<div class="arena">'
    + '<div class="player-side' + (ui.shake === 'player' ? ' shake' : '') + '">'
    + '<div class="turn-banner">TURN ' + combat.turn + (incoming > 0 ? ' · INCOMING ' + incoming : ' · NO ATTACK INCOMING') + '</div>'
    + '<div class="player-figure">' + playerFigure() + playerFloaters + '</div>'
    + '<div class="enemy-name">You, the Tide-Clerk</div>'
    + hpBar(run.hp, run.maxHp, 'player-hp')
    + '<div class="chip-row">' + playerChips + '</div>'
    + '</div>'
    + '<div class="enemy-side">' + combat.enemies.map((e, i) => enemyBlock(run, combat, e, i, ui)).join('') + '</div>'
    + '</div>'
    + '<div class="combat-log">' + esc(ui.logLine || 'Play cards, then end the turn. Brine bites before enemies act.') + '</div>'
    + '<div class="hand-row">'
    + pileBadge('DRAW PILE', combat.drawPile.length, 'draw-pile')
    + energyOrbs(combat.energy, combat.maxEnergy)
    + '<div class="hand">' + hand + '</div>'
    + '<div class="pile-stack">' + pileBadge('DISCARD', combat.discard.length, 'discard-pile')
    + pileBadge('EXHAUST', combat.exhaustPile.length, 'exhaust-pile') + '</div>'
    + '<button class="end-turn" data-action="end-turn">END TURN<span>press E</span></button>'
    + '</div>'
    + (ui.selected !== null ? '<div class="target-hint">Pick an enemy for ' + esc(cardName(combat.hand[ui.selected])) + ', or press Esc.</div>' : '')
    + '</section>';
}

export function renderReward(run, ui) {
  const reward = run.reward;
  const cards = reward.cards.map((card, i) => '<div class="draft-slot">'
    + cardFace(card, { action: 'take-card', index: i, playable: true })
    + '<div class="draft-rarity">' + CARD_BY_ID[card.id].rarity.toUpperCase() + '</div></div>').join('');
  const relic = reward.relicId ? RELIC_BY_ID[reward.relicId] : null;
  return topBar(run, ui)
    + '<section class="screen reward-screen">'
    + '<h2 class="screen-title">Spoils of floor ' + run.floor + '</h2>'
    + '<p class="screen-sub">+' + reward.gold + ' gold banked.'
    + (relic ? ' The elite dropped <strong>' + esc(relic.name) + '</strong>: ' + esc(relic.text) : '')
    + ' Take one card for your deck of ' + run.deck.length + ', or skip and stay lean.</p>'
    + '<div class="draft-row">' + cards + '</div>'
    + '<button class="ghost-btn" data-action="skip-card">Skip the card</button>'
    + '<p class="deck-strip-label">Your deck right now (' + run.deck.length + ' cards, HP ' + run.hp + '/' + run.maxHp + ')</p>'
    + '<div class="deck-mini-row">' + run.deck.map((c) => '<span class="deck-mini rarity-' + CARD_BY_ID[c.id].rarity + '">'
      + esc(cardName(c)) + '</span>').join('') + '</div>'
    + '</section>';
}

export function renderShop(run, ui) {
  const shop = run.shop;
  const cards = shop.cards.map((slot, i) => '<div class="shop-slot">'
    + cardFace(slot.card, { dim: slot.sold })
    + '<button class="buy-btn" data-action="buy-card" data-index="' + i + '"'
    + (slot.sold || run.gold < slot.price ? ' disabled' : '') + '>'
    + (slot.sold ? 'Sold' : 'Buy · ' + slot.price + ' gold') + '</button></div>').join('');
  const relics = shop.relics.map((slot, i) => {
    const r = RELIC_BY_ID[slot.relicId];
    return '<div class="shop-relic"><span class="shop-relic-icon">' + cardIcon(r.art) + '</span>'
      + '<div><strong>' + esc(r.name) + '</strong><p>' + esc(r.text) + '</p></div>'
      + '<button class="buy-btn" data-action="buy-relic" data-index="' + i + '"'
      + (slot.sold || run.gold < slot.price ? ' disabled' : '') + '>'
      + (slot.sold ? 'Sold' : slot.price + ' gold') + '</button></div>';
  }).join('');
  return topBar(run, ui)
    + '<section class="screen shop-screen">'
    + '<h2 class="screen-title">The Gull Market</h2>'
    + '<p class="screen-sub">Prices in chalk. You hold ' + run.gold + ' gold and a deck of ' + run.deck.length + '.</p>'
    + '<div class="draft-row">' + cards + '</div>'
    + '<div class="shop-bottom">' + relics
    + '<div class="shop-relic"><div><strong>Card removal</strong><p>Strike one card from the ledger for good.</p></div>'
    + '<button class="buy-btn" data-action="buy-remove"'
    + (shop.removed || run.gold < shop.removePrice ? ' disabled' : '') + '>'
    + (shop.removed ? 'Done' : shop.removePrice + ' gold') + '</button></div>'
    + '</div>'
    + '<button class="big-btn" data-action="leave-room">Back to the chart</button>'
    + '</section>';
}

export function renderRest(run, ui) {
  const heal = Math.floor(run.maxHp * 0.3);
  const choices = REST_CHOICES.map((c) => '<button class="choice-card" data-action="rest-choice" data-id="' + c.id + '">'
    + '<strong>' + c.label + '</strong><span>' + (c.id === 'rest' ? 'Heal ' + heal + ' HP by the stove. (' + run.hp + '/' + run.maxHp + ' now.)' : c.detail) + '</span></button>').join('');
  return topBar(run, ui)
    + '<section class="screen rest-screen">'
    + '<h2 class="screen-title">A dry room, floor ' + run.floor + '</h2>'
    + '<p class="screen-sub">A stove, a whetstone and loose floorboards. Pick one; the tide will not wait.</p>'
    + '<div class="choice-row">' + choices + '</div>'
    + '</section>';
}

export function renderEvent(run, ui) {
  const ev = run.event;
  const choices = ev.choices.map((c, i) => '<button class="choice-card wide" data-action="event-choice" data-index="' + i + '">'
    + '<strong>' + esc(c.label) + '</strong><span>' + esc(c.detail) + '</span></button>').join('');
  return topBar(run, ui)
    + '<section class="screen event-screen">'
    + '<h2 class="screen-title">' + esc(ev.title) + '</h2>'
    + '<p class="event-body">' + esc(ev.body) + '</p>'
    + '<div class="choice-col">' + choices + '</div>'
    + (ui.message ? '<p class="event-result">' + esc(ui.message) + '</p>'
      + '<button class="big-btn" data-action="leave-room">Back to the chart</button>' : '')
    + '</section>';
}

export function renderSummary(run, ui) {
  const won = run.result === 'win';
  const deckList = run.deck.map((c) => '<span class="deck-mini rarity-' + CARD_BY_ID[c.id].rarity + '">'
    + esc(cardName(c)) + '</span>').join('');
  const relics = run.relics.length
    ? run.relics.map((id) => esc(RELIC_BY_ID[id].name)).join(', ') : 'none';
  return topBar(run, ui)
    + '<section class="screen summary-screen' + (won ? ' won' : ' lost') + '">'
    + '<div class="summary-art">' + (won ? playerFigure() : enemyFigure('auditor')) + '</div>'
    + '<h2 class="screen-title">' + (won ? 'The ledger balances.' : 'The tide keeps the change.') + '</h2>'
    + '<p class="screen-sub">' + (won
      ? 'The Auditor stamps your page PAID and sinks, still reading.'
      : 'You went under on floor ' + run.floor + '. The harbour keeps your deck of ' + run.deck.length + ' cards.')
    + ' Seed ' + esc(run.seed) + '.</p>'
    + '<div class="summary-grid">'
    + '<div class="summary-stat grade-stat"><strong>' + runGrade(run) + '</strong><span>grade · score ' + runScore(run) + '</span></div>'
    + '<div class="summary-stat"><strong>' + run.stats.rooms + '</strong><span>rooms cleared</span></div>'
    + '<div class="summary-stat"><strong>' + run.stats.kills + '</strong><span>enemies settled</span></div>'
    + '<div class="summary-stat"><strong>' + run.stats.damage + '</strong><span>damage dealt</span></div>'
    + '<div class="summary-stat"><strong>' + run.stats.cardsPlayed + '</strong><span>cards played</span></div>'
    + '<div class="summary-stat"><strong>' + run.gold + '</strong><span>gold in hand</span></div>'
    + '</div>'
    + '<p class="summary-relics">Relics: ' + relics + '</p>'
    + '<div class="deck-mini-row">' + deckList + '</div>'
    + '<div class="title-actions"><button class="big-btn" data-action="start-run">New run, new harbour</button>'
    + '<button class="ghost-btn" data-action="to-title">Title screen</button></div>'
    + '</section>';
}

export function renderDeckOverlay(run, ui) {
  const pick = ui.deckPick;
  const cards = run.deck.map((card) => {
    const def = CARD_BY_ID[card.id];
    const eligible = !pick || (pick.mode === 'upgrade' ? !card.up && !def.unplayable : true);
    return cardFace(card, {
      action: pick && eligible ? 'deck-pick' : null,
      uid: card.uid, dim: pick && !eligible, playable: pick && eligible,
    });
  }).join('');
  return '<div class="overlay"><div class="overlay-panel">'
    + '<div class="overlay-head"><h2>' + esc(pick ? pick.title : 'Your deck · ' + run.deck.length + ' cards') + '</h2>'
    + (pick && pick.cancellable ? '<button class="ghost-btn" data-action="cancel-pick">Cancel</button>' : '')
    + (!pick ? '<button class="ghost-btn" data-action="close-overlay">Close</button>' : '')
    + '</div><div class="deck-grid">' + cards + '</div></div></div>';
}

export function renderHelpOverlay() {
  return '<div class="overlay"><div class="overlay-panel help-panel">'
    + '<div class="overlay-head"><h2>How the harbour works</h2>'
    + '<button class="ghost-btn" data-action="close-overlay">Close</button></div>'
    + '<div class="help-body">'
    + '<p><strong>Goal.</strong> Climb 12 floors of rooms and settle the Auditor of Low Water on floor 13. HP carries between fights; if it hits zero, the run ends.</p>'
    + '<p><strong>Combat.</strong> Each turn you draw 5 cards and get 3 Energy. Click a card to play it; attacks ask you to pick an enemy. Keys 1-9 play cards, E or Space ends the turn, Esc cancels.</p>'
    + '<p><strong>Brine.</strong> Brine stacks on an enemy and bites for 1 per stack at the start of its turn, before it acts, then drops by 1. Cards like Cash the Tide and Foreclosure deal extra damage per stack, so build the stack first and cash it before it drains.</p>'
    + '<p><strong>Intents.</strong> The pill above each enemy is its next move, exact numbers included. ATK hits you, BLOCK armours it, BUFF raises its damage, and SOGGY stuffs unplayable cards into your discard.</p>'
    + '<p><strong>Block, Weak, Vigor.</strong> Block absorbs damage and clears at the start of your turn. Weak cuts damage dealt by a quarter. Vigor adds to every hit. Frail cuts Block you gain by a quarter.</p>'
    + '<p><strong>The chart.</strong> Battles pay gold and a 1-of-3 card draft. Elites pay a relic too. Rests heal or upgrade a card, shops sell cards and relics, events gamble. Skipping a draft keeps the deck lean and the good cards coming.</p>'
    + '</div></div></div>';
}

export function renderScreen(run, ui) {
  let html = '';
  if (!run || ui.screen === 'title') html = renderTitle(ui);
  else if (run.screen === 'map') html = renderMap(run, ui);
  else if (run.screen === 'combat') html = renderCombat(run, ui);
  else if (run.screen === 'reward') html = renderReward(run, ui);
  else if (run.screen === 'shop') html = renderShop(run, ui);
  else if (run.screen === 'rest') html = renderRest(run, ui);
  else if (run.screen === 'event') html = renderEvent(run, ui);
  else if (run.screen === 'summary') html = renderSummary(run, ui);
  else html = renderMap(run, ui);
  if (ui.overlay === 'deck' && run) html += renderDeckOverlay(run, ui);
  if (ui.overlay === 'help') html += renderHelpOverlay();
  return html;
}
