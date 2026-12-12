// Enemy roster: drowned clerks, harbour vermin and the things that audit
// them. Every move becomes a readable intent pill before it lands.

export const ENEMIES = [
  { id: 'soggy-clerk', name: 'Soggy Clerk', art: 'clerk', hp: [24, 30], tier: 1,
    flavour: 'Still stamping forms. The forms are underwater.',
    moves: [
      { kind: 'attack', dmg: 7, weight: 5, label: 'Stamp' },
      { kind: 'block', amt: 8, weight: 2, label: 'File Away' },
      { kind: 'debuff', soggy: 1, weight: 2, label: 'Wet Paperwork' },
    ] },
  { id: 'harbour-rat', name: 'Harbour Rat', art: 'rat', hp: [16, 21], tier: 1,
    flavour: 'Owns three boats. Pays rent on none.',
    moves: [
      { kind: 'attack', dmg: 5, hits: 2, weight: 4, label: 'Gnaw Twice' },
      { kind: 'attack', dmg: 9, weight: 3, label: 'Lunge' },
      { kind: 'buff', vigor: 2, weight: 2, label: 'Eat a Ledger' },
    ] },
  { id: 'barnacle-hound', name: 'Barnacle Hound', art: 'hound', hp: [28, 34], tier: 1,
    flavour: 'Good boy. Terrible hull inspection.',
    moves: [
      { kind: 'attack', dmg: 10, weight: 5, label: 'Hull Bite' },
      { kind: 'block', amt: 10, weight: 2, label: 'Curl Up' },
      { kind: 'attack', dmg: 6, weight: 3, label: 'Snap' },
    ] },
  { id: 'gull-collector', name: 'Gull Collector', art: 'gull', hp: [20, 25], tier: 1,
    flavour: 'Collects debts and chips, in that order.',
    moves: [
      { kind: 'attack', dmg: 8, weight: 4, label: 'Beak Invoice' },
      { kind: 'debuff', weak: 1, weight: 3, label: 'Screech' },
      { kind: 'buff', vigor: 2, weight: 2, label: 'Find a Chip' },
    ] },
  { id: 'eel-creditor', name: 'Eel Creditor', art: 'eel', hp: [30, 37], tier: 2,
    flavour: 'The interest compounds. So does the eel.',
    moves: [
      { kind: 'attack', dmg: 7, hits: 2, weight: 4, label: 'Compound Bite' },
      { kind: 'attack', dmg: 13, weight: 3, label: 'Call It In' },
      { kind: 'debuff', frail: 1, weight: 2, label: 'Slime the Coat' },
    ] },
  { id: 'drowned-choir', name: 'Drowned Choir', art: 'choir', hp: [34, 41], tier: 2,
    flavour: 'Four voices, one hymn, no dry land.',
    moves: [
      { kind: 'attack', dmg: 11, weight: 4, label: 'Low Hymn' },
      { kind: 'debuff', soggy: 2, weight: 2, label: 'Sodden Verse' },
      { kind: 'block', amt: 13, weight: 2, label: 'Hold the Note' },
    ] },
  { id: 'rust-crab', name: 'Rust Crab', art: 'crab', hp: [38, 46], tier: 2,
    flavour: 'Armour first. Questions later.',
    moves: [
      { kind: 'block', amt: 14, weight: 3, label: 'Plate Up' },
      { kind: 'attack', dmg: 12, weight: 4, label: 'Claw Clamp' },
      { kind: 'attack', dmg: 8, weight: 3, label: 'Sideways Jab' },
    ] },
  { id: 'lantern-widow', name: 'Lantern Widow', art: 'widow', hp: [32, 39], tier: 2,
    flavour: 'Lights the way in. Never out.',
    moves: [
      { kind: 'attack', dmg: 14, weight: 3, label: 'False Light' },
      { kind: 'debuff', weak: 2, weight: 2, label: 'Dimming' },
      { kind: 'buff', vigor: 3, weight: 2, label: 'Trim the Wick' },
    ] },
  { id: 'tide-wraith', name: 'Tide Wraith', art: 'wraith', hp: [40, 48], tier: 3,
    flavour: 'It remembers every high water mark.',
    moves: [
      { kind: 'attack', dmg: 9, hits: 2, weight: 4, label: 'Twin Surge' },
      { kind: 'attack', dmg: 17, weight: 3, label: 'Riptide' },
      { kind: 'debuff', frail: 2, weight: 2, label: 'Cold Current' },
    ] },
  { id: 'vault-keeper', name: 'Vault Keeper', art: 'keeper', hp: [46, 54], tier: 3,
    flavour: 'The vault flooded in 1911. He kept the keys anyway.',
    moves: [
      { kind: 'attack', dmg: 15, weight: 4, label: 'Key Ring Swing' },
      { kind: 'block', amt: 16, weight: 3, label: 'Lock Up' },
      { kind: 'buff', vigor: 3, weight: 2, label: 'Count the Gold' },
    ] },

  // Elites: bigger, meaner, carrying relics.
  { id: 'the-ferryman', name: 'The Ferryman', art: 'ferryman', hp: [78, 86], tier: 9, elite: true,
    flavour: 'Exact change only. He has heard every excuse.',
    moves: [
      { kind: 'attack', dmg: 12, hits: 2, weight: 4, label: 'Two Fares' },
      { kind: 'attack', dmg: 20, weight: 3, label: 'Pole Strike' },
      { kind: 'debuff', soggy: 2, weight: 2, label: 'Wet Crossing' },
      { kind: 'buff', vigor: 3, weight: 2, label: 'Raise the Fare' },
    ] },
  { id: 'mother-of-pearl', name: 'Mother of Pearl', art: 'pearl', hp: [88, 96], tier: 9, elite: true,
    flavour: 'She made the harbour beautiful and unpayable.',
    moves: [
      { kind: 'block', amt: 18, weight: 3, label: 'Close the Shell' },
      { kind: 'attack', dmg: 16, weight: 4, label: 'Pearl Slam' },
      { kind: 'attack', dmg: 8, hits: 3, weight: 3, label: 'Grit Storm' },
      { kind: 'buff', vigor: 2, weight: 2, label: 'Polish' },
    ] },

  // Boss.
  { id: 'auditor-of-low-water', name: 'Auditor of Low Water', art: 'auditor', hp: [150, 150], tier: 10, boss: true,
    flavour: 'Every debt in the harbour, read aloud, in order.',
    moves: [
      { kind: 'attack', dmg: 14, hits: 2, weight: 4, label: 'Read the Ledger' },
      { kind: 'attack', dmg: 24, weight: 3, label: 'Final Notice' },
      { kind: 'debuff', soggy: 2, weak: 1, weight: 2, label: 'Flood the Files' },
      { kind: 'block', amt: 20, weight: 2, label: 'Seal the Vault' },
      { kind: 'buff', vigor: 3, weight: 2, label: 'Add Interest' },
    ] },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    const per = Math.max(0, Math.floor((m.dmg + enemy.vigor) * (enemy.weak > 0 ? 0.75 : 1)));
    return 'ATK ' + per + (m.hits ? ' x' + m.hits : '');
  }
  if (m.kind === 'block') return 'BLOCK ' + m.amt;
  if (m.kind === 'buff') return 'BUFF +' + m.vigor;
  if (m.kind === 'debuff') {
    if (m.soggy) return 'SOGGY x' + m.soggy;
    if (m.weak) return 'WEAK ' + m.weak;
    if (m.frail) return 'FRAIL ' + m.frail;
  }
  return m.label.toUpperCase();
}

export function intentKind(enemy) {
  return enemy.intent ? enemy.intent.kind : 'attack';
}

export function encounterFor(rng, floor, kind, pickOne, nextInt) {
  if (kind === 'boss') return ['auditor-of-low-water'];
  if (kind === 'elite') return [pickOne(rng, ['the-ferryman', 'mother-of-pearl'])];
  const tier = floor <= 4 ? 1 : floor <= 8 ? 2 : 3;
  const pool = ENEMIES.filter((e) => e.tier === tier || e.tier === tier - 1).map((e) => e.id);
  const count = floor <= 2 ? nextInt(rng, 1, 2) : nextInt(rng, 2, 3);
  const group = [];
  for (let i = 0; i < count; i++) group.push(pickOne(rng, pool));
  if (group.length === 3 && new Set(group).size === 1) group[2] = pickOne(rng, pool);
  return group;
}
