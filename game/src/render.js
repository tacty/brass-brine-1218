// DOM rendering for Brass & Brine: cards, life bars, hands and the log.
window.BB = window.BB || {};

BB.el = function el(id) { return document.getElementById(id); };

BB.cardHtml = function cardHtml(card, opts) {
  const o = opts || {};
  const suit = BB.SUITS[card.suit];
  const ability = BB.ABILITIES[card.ability];
  const pips = '●'.repeat(Math.min(card.value, 7));
  const classes = ['card', 'suit-' + card.suit];
  if (o.selected) classes.push('selected');
  if (o.unaffordable) classes.push('unaffordable');
  if (o.played) classes.push('played');
  if (o.winner) classes.push('clash-winner');
  if (o.loser) classes.push('clash-loser');
  const keyHint = o.keyHint ? '<span class="key-hint">' + o.keyHint + '</span>' : '';
  const powerBadge = o.power !== undefined
    ? '<span class="power-badge">POWER ' + o.power + '</span>' : '';
  return '<article class="' + classes.join(' ') + '" data-card-id="' + card.id + '"'
    + ' style="--suit:' + suit.color + ';--suit-deep:' + suit.deep + '">'
    + '<header><span class="cost" title="Energy cost">' + card.cost + '</span>'
    + '<span class="card-value">' + card.value + '</span>'
    + '<span class="card-suit">' + suit.glyph + ' ' + suit.label + '</span></header>'
    + '<div class="card-art"><span class="art-glyph">' + suit.glyph + '</span>'
    + '<span class="art-pips">' + pips + '</span></div>'
    + '<h3>' + card.name + '</h3>'
    + '<p class="ability"><b>' + ability.label + '</b> — ' + ability.text + '</p>'
    + '<footer><span>beats ' + BB.SUITS[suit.beats].label + ' (+2)</span>' + powerBadge + '</footer>'
    + keyHint + '</article>';
};

BB.cardBackHtml = function cardBackHtml(index) {
  return '<div class="card-back" style="--tilt:' + ((index - 2) * 4) + 'deg">'
    + '<span class="back-compass">✦</span><span class="back-ring"></span></div>';
};

BB.lifeBarHtml = function lifeBarHtml(life, maxLife) {
  const pct = Math.max(0, Math.min(100, (life / maxLife) * 100));
  const danger = life <= 6 ? ' danger' : '';
  return '<div class="life-track"><div class="life-fill' + danger + '" style="width:' + pct + '%"></div></div>';
};

BB.energyHtml = function energyHtml(energy, maxEnergy) {
  let gems = '';
  for (let i = 0; i < maxEnergy; i++) {
    gems += '<span class="gem' + (i < energy ? ' lit' : '') + '">◆</span>';
  }
  return '<span class="energy" title="Energy">' + gems + ' ' + energy + '/' + maxEnergy + '</span>';
};

BB.renderLog = function renderLog(entries) {
  BB.el('battle-log').innerHTML = entries.slice(-5)
    .map((line) => '<li>' + line + '</li>').join('');
};

BB.suitCycleHtml = function suitCycleHtml() {
  return BB.SUIT_ORDER.map((key) => {
    const s = BB.SUITS[key];
    return '<span class="cycle-chip" style="--suit:' + s.color + '">' + s.glyph + ' ' + s.label + '</span>';
  }).join('<span class="cycle-arrow">›</span>') + '<span class="cycle-arrow">›</span>';
};
