// Run state: one climb from the flooded archive to the Auditor.
// Deck, HP, gold and relics persist room to room; the seed decides the rest.

import { starterDeck } from './cards.js';
import { generateMap } from './map-gen.js';
import { makeRng, pickOne, randomSeedText } from './rng.js';
import { unownedRelics } from './relics.js';

let uidCounter = 0;
export function freshUid(prefix) {
  uidCounter += 1;
  return prefix + '-' + uidCounter;
}

export function newRun(seedText) {
  const seed = seedText || randomSeedText(makeRng(String(Date.now())));
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    screen: 'map',
    hp: 68,
    maxHp: 68,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    combat: null,
    combatKind: null,
    reward: null,
    shop: null,
    event: null,
    seenEvents: [],
    message: '',
    stats: { kills: 0, damage: 0, cardsPlayed: 0, rooms: 0, goldEarned: 0, elites: 0 },
    result: null,
  };
}

export function addCardToDeck(run, card) {
  run.deck.push({ id: card.id, up: !!card.up, uid: freshUid('card') });
}

export function removeCardFromDeck(run, uid) {
  const i = run.deck.findIndex((c) => c.uid === uid);
  if (i >= 0) run.deck.splice(i, 1);
  return i >= 0;
}

export function upgradeCardInDeck(run, uid) {
  const card = run.deck.find((c) => c.uid === uid);
  if (card && !card.up) { card.up = true; return true; }
  return false;
}

export function upgradeRandomCards(run, count) {
  const candidates = run.deck.filter((c) => !c.up && c.id !== 'soggy');
  let done = 0;
  while (done < count && candidates.length) {
    const card = pickOne(run.rng, candidates);
    card.up = true;
    candidates.splice(candidates.indexOf(card), 1);
    done += 1;
  }
  return done;
}

export function grantRandomRelic(run) {
  const pool = unownedRelics(run);
  if (!pool.length) return null;
  const relic = pickOne(run.rng, pool);
  run.relics.push(relic.id);
  if (relic.id === 'harbour-key') run.maxHp = run.maxHp; // energy only, curse rides along
  return relic;
}

export function healRun(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function spendGold(run, amount) {
  if (run.gold < amount) return false;
  run.gold -= amount;
  return true;
}

export function earnGold(run, amount) {
  run.gold += amount;
  run.stats.goldEarned += amount;
}

export function runGrade(run) {
  const score = run.stats.rooms * 10 + run.stats.kills * 6 + run.deck.length * 4
    + run.relics.length * 25 + Math.floor(run.stats.damage / 12)
    + (run.result === 'win' ? 220 : 0) + run.hp;
  if (score >= 620) return 'S';
  if (score >= 500) return 'A';
  if (score >= 390) return 'B';
  if (score >= 280) return 'C';
  return 'D';
}

export function runScore(run) {
  return run.stats.rooms * 10 + run.stats.kills * 6 + run.deck.length * 4
    + run.relics.length * 25 + Math.floor(run.stats.damage / 12)
    + (run.result === 'win' ? 220 : 0) + run.hp;
}
