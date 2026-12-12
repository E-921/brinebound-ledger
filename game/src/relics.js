// Relics: passive harbour junk that bends the rules of a run.

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', art: 'compass', price: 150,
    text: 'Start each combat with 8 Block.' },
  { id: 'salt-cellar', name: 'Salt Cellar', art: 'salt', price: 140,
    text: 'Apply 2 Brine to ALL enemies at combat start.' },
  { id: 'dry-inkwell', name: 'Dry Inkwell', art: 'ledger', price: 160,
    text: 'Draw 1 extra card on turn 1.' },
  { id: 'gull-feather', name: 'Gull Feather', art: 'gull', price: 120,
    text: 'Gain 1 Energy on turn 1.' },
  { id: 'tide-coin', name: 'Tide Coin', art: 'coin', price: 130,
    text: 'Gain 25% more gold from fights.' },
  { id: 'waxed-boots', name: 'Waxed Boots', art: 'coat', price: 145,
    text: 'Heal 3 HP after each combat.' },
  { id: 'harbour-key', name: 'Harbour Key', art: 'key', price: 170,
    text: '+1 max Energy. Start with 1 Soggy in your discard.' },
  { id: 'pearl-button', name: 'Pearl Button', art: 'pearl', price: 155,
    text: 'Brine bites for +1 per stack.' },
  { id: 'ferry-token', name: 'Ferry Token', art: 'coin', price: 110,
    text: 'Shop prices are 20% lower.' },
  { id: 'storm-glass', name: 'Storm Glass', art: 'lamp', price: 165,
    text: 'The first Attack each combat deals +6 damage.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function unownedRelics(run) {
  return RELICS.filter((r) => !run.relics.includes(r.id));
}
