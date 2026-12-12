// Small card queries the renderer needs without owning combat rules.

import { CARD_BY_ID, cardName } from './cards.js';
import { canPlay } from './combat.js';

export { CARD_BY_ID, cardName };

export function canPlaySafe(run, combat, card) {
  try {
    return canPlay(run, combat, card);
  } catch {
    return false;
  }
}

export function handPlayableCount(run, combat) {
  return combat.hand.filter((c) => canPlaySafe(run, combat, c)).length;
}
