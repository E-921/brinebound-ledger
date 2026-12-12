// The card pool: 31 original cards built around Brine. Brine stacks on an
// enemy, bites for 1 per stack when its turn starts, then drops by 1.
// Payoff cards read the stack count, so the plan is pile it on, then cash it.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

export const CARDS = [
  // Starter deck pieces (also draftable in small numbers via events).
  { id: 'ledger-cut', name: 'Ledger Cut', cost: 1, type: 'attack', rarity: 'starter', art: 'blade',
    fx: { dmg: 6 }, up: { dmg: 9 } },
  { id: 'wax-seal', name: 'Wax Seal', cost: 1, type: 'skill', rarity: 'starter', art: 'seal',
    fx: { block: 5 }, up: { block: 8 } },
  { id: 'salt-pin', name: 'Salt Pin', cost: 1, type: 'attack', rarity: 'starter', art: 'salt',
    fx: { dmg: 4, brine: 2 }, up: { dmg: 6, brine: 3 } },

  // Commons: the working parts of a Brine plan.
  { id: 'brine-splash', name: 'Brine Splash', cost: 1, type: 'skill', rarity: 'common', art: 'wave',
    fx: { brine: 4 }, up: { brine: 6 } },
  { id: 'dock-hook', name: 'Dock Hook', cost: 1, type: 'attack', rarity: 'common', art: 'hook',
    fx: { dmg: 7, weak: 1 }, up: { dmg: 10, weak: 1 } },
  { id: 'tarred-rope', name: 'Tarred Rope', cost: 1, type: 'skill', rarity: 'common', art: 'rope',
    fx: { block: 4, draw: 1 }, up: { block: 7, draw: 1 } },
  { id: 'gull-strike', name: 'Gull Strike', cost: 0, type: 'attack', rarity: 'common', art: 'gull',
    fx: { dmg: 4 }, up: { dmg: 7 } },
  { id: 'sodden-coat', name: 'Sodden Coat', cost: 1, type: 'skill', rarity: 'common', art: 'coat',
    fx: { block: 7 }, up: { block: 10 } },
  { id: 'pin-the-tide', name: 'Pin the Tide', cost: 1, type: 'attack', rarity: 'common', art: 'salt',
    fx: { dmg: 5, brine: 1, draw: 1 }, up: { dmg: 8, brine: 2, draw: 1 } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', art: 'wave',
    fx: { energy: 1, draw: 1, exhaust: true }, up: { energy: 2, draw: 1, exhaust: true } },
  { id: 'barnacle-fist', name: 'Barnacle Fist', cost: 2, type: 'attack', rarity: 'common', art: 'shell',
    fx: { dmg: 13 }, up: { dmg: 17 } },
  { id: 'lantern-swing', name: 'Lantern Swing', cost: 1, type: 'attack', rarity: 'common', art: 'lamp',
    fx: { dmg: 6, aoe: true }, up: { dmg: 9, aoe: true } },
  { id: 'chalk-line', name: 'Chalk Line', cost: 0, type: 'skill', rarity: 'common', art: 'seal',
    fx: { block: 3 }, up: { block: 5 } },
  { id: 'debt-noted', name: 'Debt Noted', cost: 1, type: 'skill', rarity: 'common', art: 'ledger',
    fx: { brine: 2, block: 4 }, up: { brine: 3, block: 6 } },

  // Uncommons: where the combinations live.
  { id: 'cash-the-tide', name: 'Cash the Tide', cost: 1, type: 'attack', rarity: 'uncommon', art: 'coin',
    fx: { dmg: 3, dmgPerBrine: 2 }, up: { dmg: 5, dmgPerBrine: 3 } },
  { id: 'salt-harvest', name: 'Salt Harvest', cost: 1, type: 'skill', rarity: 'uncommon', art: 'salt',
    fx: { blockPerBrine: 2, draw: 1 }, up: { blockPerBrine: 3, draw: 1 } },
  { id: 'undertow', name: 'Undertow', cost: 2, type: 'attack', rarity: 'uncommon', art: 'wave',
    fx: { dmg: 9, brineAll: 3 }, up: { dmg: 12, brineAll: 4 } },
  { id: 'double-entry', name: 'Double Entry', cost: 1, type: 'skill', rarity: 'uncommon', art: 'ledger',
    fx: { draw: 2 }, up: { draw: 3 } },
  { id: 'rusted-anchor', name: 'Rusted Anchor', cost: 2, type: 'attack', rarity: 'uncommon', art: 'anchor',
    fx: { dmg: 11, weak: 2 }, up: { dmg: 15, weak: 2 } },
  { id: 'tide-table', name: 'Tide Table', cost: 1, type: 'power', rarity: 'uncommon', art: 'ledger',
    fx: { power: 'brine-bite', exhaust: true }, note: 'Brine bites for +1 per stack.',
    upNote: 'Brine bites for +2 per stack.', up: { powerAmt: 2 } },
  { id: 'harbour-bell', name: 'Harbour Bell', cost: 1, type: 'power', rarity: 'uncommon', art: 'bell',
    fx: { power: 'turn-block', exhaust: true }, note: 'Gain 4 Block at the start of your turn.',
    upNote: 'Gain 6 Block at the start of your turn.', up: { powerAmt: 6 } },
  { id: 'eel-ledger', name: 'Eel Ledger', cost: 1, type: 'attack', rarity: 'uncommon', art: 'eel',
    fx: { dmg: 4, hits: 2, brine: 1 }, up: { dmg: 6, hits: 2, brine: 1 } },
  { id: 'storm-scrip', name: 'Storm Scrip', cost: 0, type: 'skill', rarity: 'uncommon', art: 'coin',
    fx: { energy: 1, exhaust: true }, up: { energy: 1, draw: 1, exhaust: true } },
  { id: 'kelp-net', name: 'Kelp Net', cost: 1, type: 'skill', rarity: 'uncommon', art: 'rope',
    fx: { brineAll: 2, weakAll: 1 }, up: { brineAll: 3, weakAll: 1 } },
  { id: 'auditors-eye', name: "Auditor's Eye", cost: 1, type: 'skill', rarity: 'uncommon', art: 'lamp',
    fx: { vigor: 2, exhaust: true }, up: { vigor: 3, exhaust: true } },

  // Rares: run-defining payoffs.
  { id: 'the-whole-harbour', name: 'The Whole Harbour', cost: 3, type: 'attack', rarity: 'rare', art: 'wave',
    fx: { dmg: 8, aoe: true, brineAll: 4 }, up: { dmg: 11, aoe: true, brineAll: 5 } },
  { id: 'foreclosure', name: 'Foreclosure', cost: 2, type: 'attack', rarity: 'rare', art: 'ledger',
    fx: { dmg: 6, dmgPerBrine: 3, consumeBrine: true }, up: { dmg: 8, dmgPerBrine: 4, consumeBrine: true } },
  { id: 'salt-cathedral', name: 'Salt Cathedral', cost: 2, type: 'power', rarity: 'rare', art: 'shell',
    fx: { power: 'brine-energy', exhaust: true },
    note: 'When Brine kills, gain 1 Energy and draw 1.',
    upNote: 'When Brine kills, gain 2 Energy and draw 1.', up: { powerAmt: 2 } },
  { id: 'low-water-law', name: 'Low Water Law', cost: 1, type: 'power', rarity: 'rare', art: 'seal',
    fx: { power: 'extra-draw', exhaust: true }, note: 'Draw 1 extra card each turn.',
    upNote: 'Draw 1 extra card each turn. Gain 1 Energy now.', up: { energy: 1 } },
  { id: 'grand-reckoning', name: 'Grand Reckoning', cost: 2, type: 'attack', rarity: 'rare', art: 'coin',
    fx: { dmg: 5, hits: 3 }, up: { dmg: 7, hits: 3 } },
  { id: 'dry-dock', name: 'Dry Dock', cost: 2, type: 'skill', rarity: 'rare', art: 'anchor',
    fx: { block: 14, heal: 4, exhaust: true }, up: { block: 18, heal: 6, exhaust: true } },
];

// Soggy: the curse enemies stuff into your discard. Unplayable, takes a slot.
CARDS.push({ id: 'soggy', name: 'Soggy', cost: 0, type: 'skill', rarity: 'curse', art: 'wave',
  unplayable: true, fx: {}, note: 'Unplayable. It drips on the other cards.' });

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function cardFx(card) {
  const def = CARD_BY_ID[card.id];
  return card.up && def.up ? { ...def.fx, ...def.up } : def.fx;
}

export function cardName(card) {
  return CARD_BY_ID[card.id].name + (card.up ? '+' : '');
}

export function needsTarget(card) {
  const def = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  if (def.type !== 'attack') return !!(fx.brine || fx.weak) && !fx.brineAll && !fx.weakAll;
  return !fx.aoe;
}

export function describeCard(card) {
  const def = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  const parts = [];
  if (fx.dmg) {
    let line = 'Deal ' + fx.dmg;
    if (fx.hits) line += ' damage ' + fx.hits + ' times';
    else line += ' damage';
    if (fx.aoe) line += ' to ALL enemies';
    if (fx.dmgPerBrine) line += ', plus ' + fx.dmgPerBrine + ' per Brine on it';
    parts.push(line + '.');
  }
  if (fx.consumeBrine) parts.push('Remove all its Brine.');
  if (fx.brine) parts.push('Apply ' + fx.brine + ' Brine.');
  if (fx.brineAll) parts.push('Apply ' + fx.brineAll + ' Brine to ALL enemies.');
  if (fx.weak) parts.push('Apply ' + fx.weak + ' Weak.');
  if (fx.weakAll) parts.push('Apply ' + fx.weakAll + ' Weak to ALL enemies.');
  if (fx.block) parts.push('Gain ' + fx.block + ' Block.');
  if (fx.blockPerBrine) parts.push('Gain ' + fx.blockPerBrine + ' Block per total Brine.');
  if (fx.vigor) parts.push('Gain ' + fx.vigor + ' Vigor.');
  if (fx.energy) parts.push('Gain ' + fx.energy + ' Energy.');
  if (fx.draw) parts.push('Draw ' + fx.draw + (fx.draw === 1 ? ' card.' : ' cards.'));
  if (fx.heal) parts.push('Heal ' + fx.heal + ' HP.');
  if (def.note) parts.push(card.up && def.upNote ? def.upNote : def.note);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function starterDeck() {
  const ids = ['ledger-cut', 'ledger-cut', 'ledger-cut', 'ledger-cut', 'ledger-cut',
    'wax-seal', 'wax-seal', 'wax-seal', 'wax-seal', 'salt-pin'];
  return ids.map((id, i) => ({ id, up: false, uid: 'start-' + i }));
}

export function draftPool(rarity) {
  return CARDS.filter((c) => c.rarity === rarity);
}
