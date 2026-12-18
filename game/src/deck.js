// Deck building, seeded shuffle and clash arithmetic for Brass & Brine.
window.BB = window.BB || {};

BB.makeRng = function makeRng(seed) {
  let s = (seed >>> 0) || 987654321;
  return function nextRandom() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

BB.buildDeck = function buildDeck(rng) {
  const abilityCycle = ['surge', 'guard', 'mend', 'pierce', 'plain', 'surge'];
  const deck = [];
  let id = 0;
  for (const suitKey of BB.SUIT_ORDER) {
    for (let value = 2; value <= 7; value++) {
      deck.push({
        id: id++,
        suit: suitKey,
        value,
        cost: Math.max(1, Math.ceil((value - 1) / 2)),
        name: BB.CARD_NAMES[suitKey][value - 2],
        ability: abilityCycle[(value + BB.SUIT_ORDER.indexOf(suitKey)) % abilityCycle.length],
      });
    }
  }
  // Two copies of every design: 48 cards, enough for a full 12-round duel.
  const full = deck.concat(deck.map((c) => ({ ...c, id: id++ })));
  for (let i = full.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [full[i], full[j]] = [full[j], full[i]];
  }
  return full;
};

BB.effectivePower = function effectivePower(card, foeCard, ownerLife, foeLife) {
  let power = card.value;
  const suit = BB.SUITS[card.suit];
  if (foeCard && suit.beats === foeCard.suit) power += BB.TUNING.suitBonus;
  if (card.ability === 'surge' && ownerLife < foeLife) power += 2;
  return power;
};

BB.resolveClash = function resolveClash(playerCard, foeCard, playerLife, foeLife) {
  const pPower = BB.effectivePower(playerCard, foeCard, playerLife, foeLife);
  const fPower = BB.effectivePower(foeCard, playerCard, foeLife, playerLife);
  const diff = pPower - fPower;
  let damageToFoe = 0;
  let damageToPlayer = 0;
  if (diff > 0) {
    damageToFoe = BB.TUNING.baseDamage + Math.floor(diff / 2);
    if (playerCard.ability === 'pierce') damageToFoe += 2;
    if (foeCard.ability === 'guard') damageToFoe = Math.max(0, damageToFoe - 2);
  } else if (diff < 0) {
    damageToPlayer = BB.TUNING.baseDamage + Math.floor(-diff / 2);
    if (foeCard.ability === 'pierce') damageToPlayer += 2;
    if (playerCard.ability === 'guard') damageToPlayer = Math.max(0, damageToPlayer - 2);
  }
  return {
    pPower, fPower, diff, damageToFoe, damageToPlayer,
    playerHeal: diff > 0 && playerCard.ability === 'mend' ? 2 : 0,
    foeHeal: diff < 0 && foeCard.ability === 'mend' ? 2 : 0,
  };
};
