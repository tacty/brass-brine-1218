// Brass & Brine — duel state machine, input and screenshot scenes.
(function brassAndBrineMain() {
  const T = BB.TUNING;
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const rng = BB.makeRng(Number(params.get('seed') || 1218));

  const state = {
    deck: [], playerHand: [], keeperHand: [],
    playerLife: T.startLife, keeperLife: T.startLife,
    playerEnergy: T.startEnergy, keeperEnergy: T.startEnergy,
    round: 1, playerTricks: 0, keeperTricks: 0,
    selectedId: null, busy: false, over: false,
    playerPlayed: null, keeperPlayed: null, lastClash: null,
    log: [], taunt: '',
  };

  function drawInto(hand) {
    while (hand.length < T.handSize && state.deck.length) hand.push(state.deck.pop());
  }

  function newDuel() {
    state.deck = BB.buildDeck(rng);
    state.playerHand = []; state.keeperHand = [];
    drawInto(state.playerHand); drawInto(state.keeperHand);
    state.playerLife = T.startLife; state.keeperLife = T.startLife;
    state.playerEnergy = T.startEnergy; state.keeperEnergy = T.startEnergy;
    state.round = 1; state.playerTricks = 0; state.keeperTricks = 0;
    state.selectedId = null; state.busy = false; state.over = false;
    state.playerPlayed = null; state.keeperPlayed = null; state.lastClash = null;
    state.taunt = BB.keeperTaunt('open', rng);
    state.log = ['Round 1 — the vault door groans open. Your move, challenger.'];
    BB.el('end-overlay').hidden = true;
    BB.el('title-overlay').hidden = true;
    render();
  }

  function duelistPanel(isKeeper) {
    const life = isKeeper ? state.keeperLife : state.playerLife;
    const energy = isKeeper ? state.keeperEnergy : state.playerEnergy;
    const tricks = isKeeper ? state.keeperTricks : state.playerTricks;
    const name = isKeeper ? '✦ THE VAULT KEEPER' : '⚓ YOU — THE CHALLENGER';
    const sub = isKeeper ? 'opponent · guards the sunken vault' : 'your hand below · keys 1–5 + Enter';
    const taunt = isKeeper ? '<div class="taunt">“' + state.taunt + '”</div>' : '';
    return '<div class="avatar' + (isKeeper ? ' keeper' : '') + '">' + (isKeeper ? '✦' : '⚓') + '</div>'
      + '<div class="who"><b>' + name + '</b><small>' + sub + '</small>'
      + BB.lifeBarHtml(life, T.startLife) + '</div>'
      + '<span class="life-num">' + life + ' ♥</span>'
      + '<span class="tricks">clashes ' + tricks + '</span>'
      + BB.energyHtml(energy, T.maxEnergy) + taunt;
  }

  function arenaSlot(card, foeCard, ownerLife, foeLife, emptyText) {
    if (!card) return '<div class="empty-slot">' + emptyText + '</div>';
    const clash = state.lastClash;
    let winner = false; let loser = false;
    if (clash && foeCard) {
      const mine = BB.effectivePower(card, foeCard, ownerLife, foeLife);
      const theirs = BB.effectivePower(foeCard, card, foeLife, ownerLife);
      winner = mine > theirs; loser = mine < theirs;
    }
    return BB.cardHtml(card, {
      played: true, winner, loser,
      power: foeCard ? BB.effectivePower(card, foeCard, ownerLife, foeLife) : card.value,
    });
  }

  function selectedCard() {
    return state.playerHand.find((c) => c.id === state.selectedId) || null;
  }

  function render() {
    BB.el('round-chip').textContent = 'ROUND ' + Math.min(state.round, T.maxRounds) + ' / ' + T.maxRounds;
    BB.el('keeper-panel').innerHTML = duelistPanel(true);
    BB.el('player-panel').innerHTML = duelistPanel(false);
    BB.el('keeper-hand').innerHTML = state.keeperHand.map((_, i) => BB.cardBackHtml(i)).join('');
    BB.el('keeper-played').innerHTML = arenaSlot(
      state.keeperPlayed, state.playerPlayed, state.keeperLife, state.playerLife,
      'The Keeper waits…');
    BB.el('player-played').innerHTML = arenaSlot(
      state.playerPlayed, state.keeperPlayed, state.playerLife, state.keeperLife,
      'Your card lands here');
    BB.el('player-hand').innerHTML = state.playerHand.map((card, i) => BB.cardHtml(card, {
      selected: card.id === state.selectedId,
      unaffordable: card.cost > state.playerEnergy,
      keyHint: i + 1,
    })).join('');
    BB.el('score-player-life').textContent = state.playerLife + ' ♥';
    BB.el('score-keeper-life').textContent = state.keeperLife + ' ♥';
    BB.el('score-tricks').textContent = state.playerTricks + ' — ' + state.keeperTricks;
    BB.el('score-deck').textContent = state.deck.length;
    BB.renderLog(state.log);
    const sel = selectedCard();
    BB.el('play-btn').disabled = !sel || state.busy || state.over;
    BB.el('rest-btn').disabled = state.busy || state.over;
    BB.el('forecast').textContent = sel
      ? sel.name + ': value ' + sel.value + ' ' + BB.SUITS[sel.suit].label
        + ' · cost ◆' + sel.cost + ' · beats ' + BB.SUITS[BB.SUITS[sel.suit].beats].label
        + ' for +2 power. Enter to clash!'
      : 'Click a card — or press 1–5 — then Enter to clash.';
    document.querySelectorAll('#player-hand .card').forEach((node) => {
      node.addEventListener('click', () => selectCard(Number(node.dataset.cardId)));
    });
  }

  function selectCard(id) {
    if (state.busy || state.over) return;
    const card = state.playerHand.find((c) => c.id === id);
    if (!card || card.cost > state.playerEnergy) return;
    state.selectedId = state.selectedId === id ? null : id;
    BB.Sound.flip();
    render();
  }

  function takeFromHand(hand, card) {
    const i = hand.findIndex((c) => c.id === card.id);
    if (i >= 0) hand.splice(i, 1);
  }

  function finishRound() {
    drawInto(state.playerHand); drawInto(state.keeperHand);
    state.round += 1;
    state.playerEnergy = Math.min(T.maxEnergy, state.playerEnergy + 1);
    state.keeperEnergy = Math.min(T.maxEnergy, state.keeperEnergy + 1);
    state.selectedId = null; state.busy = false;
    if (state.keeperLife <= 0 || state.playerLife <= 0 || state.round > T.maxRounds) endDuel();
    render();
  }

  function clash() {
    const mine = selectedCard();
    if (!mine || state.busy || state.over) return;
    state.busy = true;
    const theirs = BB.chooseKeeperCard(
      state.keeperHand, state.keeperEnergy, state.keeperLife, state.playerLife, state.round, rng);
    takeFromHand(state.playerHand, mine);
    state.playerEnergy -= mine.cost;
    state.playerPlayed = mine;
    state.keeperPlayed = theirs;
    state.lastClash = null;
    BB.Sound.flip();
    render();
    setTimeout(() => {
      if (theirs) {
        takeFromHand(state.keeperHand, theirs);
        state.keeperEnergy -= theirs.cost;
        const result = BB.resolveClash(mine, theirs, state.playerLife, state.keeperLife);
        state.lastClash = result;
        state.keeperLife = Math.max(0, Math.min(T.startLife,
          state.keeperLife - result.damageToFoe + result.foeHeal));
        state.playerLife = Math.max(0, Math.min(T.startLife,
          state.playerLife - result.damageToPlayer + result.playerHeal));
        if (result.diff > 0) state.playerTricks += 1;
        if (result.diff < 0) state.keeperTricks += 1;
        state.taunt = BB.keeperTaunt(result.diff > 0 ? 'lose' : result.diff < 0 ? 'win' : 'draw', rng);
        BB.el('clash-result').innerHTML = clashText(mine, theirs, result);
        state.log.push('R' + state.round + ': ' + mine.name + ' ' + result.pPower
          + ' vs ' + theirs.name + ' ' + result.fPower + ' — ' + outcomeText(result));
        BB.Sound.clash(result.diff > 0);
        if (result.playerHeal) BB.Sound.heal();
      } else {
        state.keeperLife = Math.max(0, state.keeperLife - 3);
        state.playerTricks += 1;
        BB.el('clash-result').innerHTML = '<b>Unopposed!</b> The Keeper has no affordable card — 3 damage.';
        state.log.push('R' + state.round + ': ' + mine.name + ' strikes unopposed for 3.');
      }
      render();
      setTimeout(finishRound, 900);
    }, 650);
  }

  function outcomeText(result) {
    if (result.diff > 0) return 'you deal ' + result.damageToFoe + ' ♥'
      + (result.playerHeal ? ' and heal ' + result.playerHeal : '') + '.';
    if (result.diff < 0) return 'Keeper deals ' + result.damageToPlayer + ' ♥'
      + (result.foeHeal ? ' and heals ' + result.foeHeal : '') + '.';
    return 'a dead-even tie, no damage.';
  }

  function clashText(mine, theirs, result) {
    const head = result.diff > 0 ? '✦ YOU WIN THE CLASH'
      : result.diff < 0 ? '✦ KEEPER WINS THE CLASH' : '🤝 DEAD EVEN';
    return '<b>' + head + '</b><br>' + mine.name + ' <b>' + result.pPower + '</b> vs '
      + theirs.name + ' <b>' + result.fPower + '</b><br>' + outcomeText(result);
  }

  function rest() {
    if (state.busy || state.over) return;
    state.busy = true;
    state.playerEnergy = Math.min(T.maxEnergy, state.playerEnergy + 2);
    state.playerLife = Math.min(T.startLife, state.playerLife + 1);
    const theirs = BB.chooseKeeperCard(
      state.keeperHand, state.keeperEnergy, state.keeperLife, state.playerLife, state.round, rng);
    state.playerPlayed = null; state.keeperPlayed = theirs; state.lastClash = null;
    if (theirs) {
      takeFromHand(state.keeperHand, theirs);
      state.keeperEnergy -= theirs.cost;
      const damage = Math.max(1, Math.floor(theirs.value / 2));
      state.playerLife = Math.max(0, state.playerLife - damage);
      state.keeperTricks += 1;
      BB.el('clash-result').innerHTML = '<b>You rest</b> (+2 ◆, +1 ♥) but '
        + theirs.name + ' strikes free for <b>' + damage + ' ♥</b>.';
      state.log.push('R' + state.round + ': you rest; ' + theirs.name + ' hits for ' + damage + '.');
    } else {
      BB.el('clash-result').innerHTML = '<b>You rest</b> (+2 ◆, +1 ♥). The Keeper rests too.';
      state.log.push('R' + state.round + ': both sides catch their breath.');
    }
    render();
    setTimeout(finishRound, 900);
  }

  function endDuel() {
    state.over = true;
    const won = state.keeperLife <= 0
      || (state.playerLife > state.keeperLife && state.playerLife > 0);
    const draw = state.playerLife === state.keeperLife && state.playerLife > 0;
    BB.el('end-crest').textContent = won ? '🏆 ⚓ 🏆' : draw ? '🤝' : '💀 ✦ 💀';
    BB.el('end-title').textContent = won ? 'VICTORY!' : draw ? 'A DRAW' : 'DEFEAT';
    BB.el('end-sub').textContent = won
      ? 'The vault key turns. Brass and brine are yours, challenger.'
      : draw ? 'The tide holds its breath. Neither duelist yields.'
        : 'The vault door slams shut… this time. Shuffle and try again.';
    BB.el('end-stats').innerHTML =
      '<div><b>' + state.playerLife + ' ♥</b><span>YOUR LIFE</span></div>'
      + '<div><b>' + state.playerTricks + ' — ' + state.keeperTricks + '</b><span>CLASHES WON</span></div>'
      + '<div><b>' + state.keeperLife + ' ♥</b><span>KEEPER LIFE</span></div>';
    BB.el('end-overlay').hidden = false;
    BB.Sound.fanfare(won);
  }

  // ---- deterministic screenshot scenes -------------------------------------
  function demoCard(suit, value, ability) {
    return { id: 900 + value * 10 + BB.SUIT_ORDER.indexOf(suit), suit, value,
      cost: Math.max(1, Math.ceil((value - 1) / 2)),
      name: BB.CARD_NAMES[suit][value - 2], ability };
  }

  function stageBattle() {
    newDuel();
    state.round = 6;
    state.playerLife = 14; state.keeperLife = 11;
    state.playerEnergy = 4; state.keeperEnergy = 3;
    state.playerTricks = 3; state.keeperTricks = 2;
    state.playerHand = [demoCard('tide', 6, 'pierce'), demoCard('ember', 5, 'surge'),
      demoCard('star', 7, 'mend'), demoCard('thorn', 4, 'guard'), demoCard('tide', 3, 'plain')];
    state.keeperHand = [demoCard('ember', 4, 'plain'), demoCard('thorn', 5, 'guard'),
      demoCard('star', 3, 'plain'), demoCard('tide', 5, 'mend'), demoCard('ember', 6, 'pierce')];
    state.playerPlayed = demoCard('star', 6, 'pierce');
    state.keeperPlayed = demoCard('tide', 5, 'mend');
    state.lastClash = BB.resolveClash(state.playerPlayed, state.keeperPlayed, 14, 11);
    state.selectedId = state.playerHand[0].id;
    state.taunt = 'The lock turns…';
    state.log = [
      'R4: Comet Duelist 7 vs Hedge Witch 5 — you deal 3 ♥.',
      'R5: Furnace Fox 6 vs Reef Warden 5 — Keeper deals 2 ♥.',
      'R6: Eclipse Seraph 8 vs Brine Runner 5 — you deal 5 ♥.',
    ];
    BB.el('clash-result').innerHTML = clashText(state.playerPlayed, state.keeperPlayed, state.lastClash);
    render();
    BB.el('clash-result').innerHTML = clashText(state.playerPlayed, state.keeperPlayed, state.lastClash);
  }

  function stageEnd(won) {
    stageBattle();
    state.playerLife = won ? 9 : 0;
    state.keeperLife = won ? 0 : 8;
    state.playerTricks = won ? 7 : 3;
    state.keeperTricks = won ? 4 : 7;
    state.round = 11;
    render();
    endDuel();
  }

  BB.el('suit-cycle').innerHTML = BB.suitCycleHtml();
  BB.el('play-btn').addEventListener('click', clash);
  BB.el('rest-btn').addEventListener('click', rest);
  BB.el('start-btn').addEventListener('click', newDuel);
  BB.el('again-btn').addEventListener('click', newDuel);
  document.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '5') {
      const card = state.playerHand[Number(event.key) - 1];
      if (card) selectCard(card.id);
    } else if (event.key === 'Enter') {
      if (!BB.el('title-overlay').hidden || !BB.el('end-overlay').hidden) newDuel();
      else clash();
    } else if (event.key.toLowerCase() === 'r') rest();
  });

  if (shot === 'battle') stageBattle();
  else if (shot === 'win') stageEnd(true);
  else if (shot === 'loss') stageEnd(false);
  else {
    stageBattle();
    BB.el('title-cards').innerHTML = [
      demoCard('tide', 6, 'pierce'), demoCard('ember', 5, 'surge'),
      demoCard('thorn', 6, 'guard'), demoCard('star', 7, 'mend'),
    ].map((c) => BB.cardHtml(c, {})).join('');
    BB.el('title-overlay').hidden = false;
  }
})();
