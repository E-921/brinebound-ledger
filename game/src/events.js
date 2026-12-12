// Event rooms, shop stock and rest choices: the decisions between fights.

import { draftPool } from './cards.js';
import { unownedRelics } from './relics.js';
import { nextInt, pickOne, shuffleInPlace, weightedPick } from './rng.js';

export const EVENTS = [
  { id: 'sunken-bell', title: 'The Sunken Bell',
    body: 'A harbour bell rests in black water, rope still attached. Something below keeps the rope taut.',
    choices: [
      { label: 'Ring it once', detail: 'Gain a relic. Lose 7 HP.', fx: { relic: true, hp: -7 } },
      { label: 'Cut the rope', detail: 'Gain 45 gold.', fx: { gold: 45 } },
      { label: 'Walk on', detail: 'Nothing happens. The rope slackens.', fx: {} },
    ] },
  { id: 'dry-ledger', title: 'A Dry Ledger',
    body: 'One ledger in the flooded archive is bone dry. Your name is in it, in your handwriting, dated next week.',
    choices: [
      { label: 'Read your page', detail: 'Upgrade a random card. Gain 1 Soggy in your deck.', fx: { upgradeRandom: true, soggyDeck: 1 } },
      { label: 'Burn it', detail: 'Remove a card from your deck.', fx: { removeCard: true } },
      { label: 'Close it', detail: 'Heal 6 HP and leave.', fx: { hp: 6 } },
    ] },
  { id: 'gull-market', title: 'Gull Market',
    body: 'Gulls have arranged shiny things on a roof. Prices are scratched in chalk. One gull wears a tie.',
    choices: [
      { label: 'Buy the shiny thing', detail: 'Pay 60 gold. Gain a random rare card.', fx: { gold: -60, rareCard: true } },
      { label: 'Trade a story', detail: 'Gain 30 gold. The gulls applaud with their wings.', fx: { gold: 30 } },
      { label: 'Leave', detail: 'The tie gull nods, professional to the end.', fx: {} },
    ] },
  { id: 'low-tide-door', title: 'Door at Low Tide',
    body: 'A door stands in the mud with no wall around it. Behind it, the sound of a warm room.',
    choices: [
      { label: 'Step through', detail: 'Heal 14 HP. Lose 25 gold to the doormat.', fx: { hp: 14, gold: -25 } },
      { label: 'Knock twice', detail: 'Gain a relic. Gain 1 Soggy in your deck.', fx: { relic: true, soggyDeck: 1 } },
      { label: 'Mark it on the map', detail: 'Gain 20 gold in salvage.', fx: { gold: 20 } },
    ] },
  { id: 'eel-notary', title: 'The Eel Notary',
    body: 'An eel in spectacles offers to notarise any contract, including the one you have with your own deck.',
    choices: [
      { label: 'Renegotiate', detail: 'Remove a card. Gain 40 gold.', fx: { removeCard: true, gold: 40 } },
      { label: 'Sign in salt', detail: 'Upgrade 2 random cards. Lose 5 HP.', fx: { upgradeRandom: 2, hp: -5 } },
      { label: 'Decline politely', detail: 'The eel stamps your shadow. Heal 4 HP.', fx: { hp: 4 } },
    ] },
];

export function pickEvent(rng, seenIds) {
  const fresh = EVENTS.filter((e) => !seenIds.includes(e.id));
  return pickOne(rng, fresh.length ? fresh : EVENTS);
}

export function rollDraft(rng, kind) {
  const picks = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    let rarity = weightedPick(rng, [
      { value: 'common', weight: kind === 'elite' ? 34 : 58 },
      { value: 'uncommon', weight: kind === 'elite' ? 44 : 34 },
      { value: 'rare', weight: kind === 'elite' ? 22 : 8 },
    ]);
    let pool = draftPool(rarity).filter((c) => !used.has(c.id));
    if (!pool.length) { rarity = 'common'; pool = draftPool(rarity).filter((c) => !used.has(c.id)); }
    const card = pickOne(rng, pool);
    used.add(card.id);
    picks.push({ id: card.id, up: false, uid: 'draft-' + card.id + '-' + i });
  }
  return picks;
}

export function rollShop(run) {
  const rng = run.rng;
  const discount = run.relics.includes('ferry-token') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const cardIds = new Set();
  const cards = [];
  while (cards.length < 4) {
    const rarity = weightedPick(rng, [
      { value: 'common', weight: 45 }, { value: 'uncommon', weight: 40 }, { value: 'rare', weight: 15 },
    ]);
    const card = pickOne(rng, draftPool(rarity));
    if (cardIds.has(card.id)) continue;
    cardIds.add(card.id);
    const base = rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55;
    cards.push({ card: { id: card.id, up: false, uid: 'shop-' + card.id }, price: price(base + nextInt(rng, -8, 12)), sold: false });
  }
  const relicPool = shuffleInPlace(rng, unownedRelics(run).slice());
  const relics = relicPool.slice(0, 2).map((r) => ({ relicId: r.id, price: price(r.price), sold: false }));
  return { cards, relics, removePrice: price(75), removed: false };
}

export const REST_CHOICES = [
  { id: 'rest', label: 'Rest', detail: 'Heal 30% of your max HP by the stove.' },
  { id: 'sharpen', label: 'Sharpen', detail: 'Upgrade one card in your deck.' },
  { id: 'salvage', label: 'Salvage', detail: 'Gain 35 gold from the floorboards.' },
];
