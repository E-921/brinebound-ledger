// HUD pieces: the top bar, health bars, energy orbs and the card face
// itself. One card component serves hand, draft, shop and deck views.

import { CARD_BY_ID, cardName, describeCard } from './cards.js';
import { cardIcon } from './art.js';
import { RELIC_BY_ID } from './relics.js';

export function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function hpBar(hp, maxHp, cls) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return '<div class="hpbar ' + (cls || '') + '"><div class="hpfill" style="width:' + pct + '%"></div>'
    + '<span>' + hp + ' / ' + maxHp + ' HP</span></div>';
}

export function energyOrbs(energy, maxEnergy) {
  let orbs = '';
  for (let i = 0; i < Math.max(maxEnergy, energy); i++) {
    orbs += '<span class="orb' + (i < energy ? ' lit' : '') + '"></span>';
  }
  return '<div class="energy" title="Energy"><div class="orbs">' + orbs + '</div>'
    + '<div class="energy-label">ENERGY ' + energy + '/' + maxEnergy + '</div></div>';
}

export function relicRow(run) {
  if (!run.relics.length) return '<span class="relic-none">No relics yet</span>';
  return run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return '<span class="relic-chip" title="' + esc(r.name + ': ' + r.text) + '">'
      + cardIcon(r.art) + '<span>' + esc(r.name) + '</span></span>';
  }).join('');
}

export function topBar(run, ui) {
  const floorText = run.floor > 0 ? 'Floor ' + run.floor + ' / 13' : 'The Flooded Archive';
  return '<header class="topbar">'
    + '<div class="brand">BRINEBOUND LEDGER</div>'
    + '<div class="top-stat floor-stat">' + floorText + '</div>'
    + '<div class="top-stat hp-stat"><span class="stat-label">HP</span> ' + run.hp + '/' + run.maxHp + '</div>'
    + '<div class="top-stat gold-stat"><span class="coin-dot"></span>' + run.gold + ' gold</div>'
    + '<button class="top-btn" data-action="open-deck">Deck (' + run.deck.length + ')</button>'
    + '<div class="relic-row">' + relicRow(run) + '</div>'
    + '<button class="top-btn" data-action="toggle-mute">' + (ui.muted ? 'Sound off' : 'Sound on') + '</button>'
    + '<button class="top-btn" data-action="open-help">Help</button>'
    + '</header>';
}

export function cardFace(card, opts) {
  const o = opts || {};
  const def = CARD_BY_ID[card.id];
  const classes = ['card', 'rarity-' + def.rarity, 'type-' + def.type];
  if (o.playable) classes.push('playable');
  if (o.selected) classes.push('selected');
  if (o.dim) classes.push('dim');
  if (def.unplayable) classes.push('unplayable');
  const cost = def.unplayable ? 'X' : def.cost;
  return '<button type="button" class="' + classes.join(' ') + '"'
    + (o.action ? ' data-action="' + o.action + '"' : '')
    + (o.index !== undefined ? ' data-index="' + o.index + '"' : '')
    + (o.uid ? ' data-uid="' + o.uid + '"' : '')
    + ' aria-label="' + esc(cardName(card)) + '">'
    + '<span class="card-cost">' + cost + '</span>'
    + (o.keyHint ? '<span class="card-key">' + o.keyHint + '</span>' : '')
    + '<span class="card-name">' + esc(cardName(card)) + '</span>'
    + '<span class="card-art">' + cardIcon(def.art) + '</span>'
    + '<span class="card-type">' + def.type.toUpperCase() + (def.rarity === 'rare' ? ' · RARE' : def.rarity === 'uncommon' ? ' · UNCOMMON' : '') + '</span>'
    + '<span class="card-text">' + esc(describeCard(card)) + '</span>'
    + '</button>';
}

export function pileBadge(label, count, cls) {
  return '<div class="pile ' + (cls || '') + '"><div class="pile-count">' + count + '</div>'
    + '<div class="pile-label">' + label + '</div></div>';
}

export function statusChips(items) {
  return items.filter(Boolean).map((t) => '<span class="chip">' + esc(t) + '</span>').join('');
}
