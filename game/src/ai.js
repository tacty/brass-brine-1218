// The Vault Keeper: a small heuristic opponent for Brass & Brine.
window.BB = window.BB || {};

// The Keeper does not peek at the player's chosen card. It weighs raw power,
// energy efficiency, its own life total and the round number, with a little
// seeded noise so rematches do not play out identically.
BB.chooseKeeperCard = function chooseKeeperCard(hand, energy, keeperLife, playerLife, round, rng) {
  const affordable = hand.filter((c) => c.cost <= energy);
  if (!affordable.length) return null;
  let best = null;
  let bestScore = -Infinity;
  for (const card of affordable) {
    let score = card.value * 2 - card.cost * 1.1 + rng() * 2.4;
    if (card.ability === 'mend' && keeperLife <= 9) score += 3;
    if (card.ability === 'guard' && keeperLife <= 7) score += 2;
    if (card.ability === 'surge' && keeperLife < playerLife) score += 2.5;
    if (card.ability === 'pierce' && playerLife <= 8) score += 2.5;
    if (round >= 10) score += card.value * 0.6; // late duel: spend the big cards
    if (round <= 2 && card.value >= 7) score -= 2; // early duel: keep an ace back
    if (score > bestScore) { bestScore = score; best = card; }
  }
  return best;
};

BB.keeperTaunt = function keeperTaunt(kind, rng) {
  const lines = {
    open: ['The vault opens for no one.', 'Mind the tide, challenger.', 'Every card here was a debt once.'],
    win: ['The vault keeps its due.', 'Brass remembers. Brine collects.', 'That one stings, eh?'],
    lose: ['Hm. The lock turns…', 'A fair cut. Again.', 'The tide favours you — for now.'],
    draw: ['Dead even. The vault approves.', 'Neither of us blinks.'],
  };
  const pool = lines[kind] || lines.open;
  return pool[Math.floor(rng() * pool.length)];
};
