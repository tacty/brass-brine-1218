// Brass & Brine — shared constants: suits, card names, abilities, tuning.
window.BB = window.BB || {};

BB.SUITS = {
  tide:  { key: 'tide',  label: 'TIDE',  glyph: '≋', color: '#1d7f9e', deep: '#0d4a63', beats: 'ember' },
  ember: { key: 'ember', label: 'EMBER', glyph: '♨', color: '#c2502a', deep: '#7c2d14', beats: 'thorn' },
  thorn: { key: 'thorn', label: 'THORN', glyph: '♧', color: '#3e7d3a', deep: '#224d22', beats: 'star' },
  star:  { key: 'star',  label: 'STAR',  glyph: '✦', color: '#7a4fa3', deep: '#472a66', beats: 'tide' },
};
BB.SUIT_ORDER = ['tide', 'ember', 'thorn', 'star'];

BB.CARD_NAMES = {
  tide:  ['Puddle Sprite', 'Harbour Gull', 'Brine Runner', 'Reef Warden', 'Storm Herald', 'Leviathan Bell'],
  ember: ['Cinder Imp', 'Kiln Dancer', 'Coal Knight', 'Furnace Fox', 'Magma Duchess', 'Sunforge Titan'],
  thorn: ['Moss Pup', 'Bramble Archer', 'Hedge Witch', 'Thornback Bear', 'Elder Treant', 'Worldroot Queen'],
  star:  ['Dust Moth', 'Moon Cartographer', 'Comet Duelist', 'Nebula Oracle', 'Eclipse Seraph', 'The Ninth Star'],
};

BB.ABILITIES = {
  surge:  { label: 'SURGE',  text: '+2 power while your life is lower' },
  guard:  { label: 'GUARD',  text: 'Take 2 less damage if you lose' },
  mend:   { label: 'MEND',   text: 'Heal 2 life if you win the clash' },
  pierce: { label: 'PIERCE', text: 'Deal +2 damage if you win' },
  plain:  { label: 'STEADY', text: 'No trick — raw, honest power' },
};

BB.TUNING = {
  startLife: 20,
  handSize: 5,
  maxRounds: 12,
  startEnergy: 3,
  maxEnergy: 5,
  suitBonus: 2,
  baseDamage: 2,
};
