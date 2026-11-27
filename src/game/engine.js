// ==========================================================================
// KuniPoly — Authoritative Monopoly Game Engine (2-8 Players, 28 or 36 Tiles)
// ==========================================================================

import {
  getBoardTiles,
  getJailIndex,
  getGroupTiles,
  COMMAND_CARDS,
  STARTING_CASH,
  START_PASS_BONUS,
  JAIL_BAIL,
} from '../data/boardData.js';

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export class MonopolyEngine {
  constructor({ onEvent } = {}) {
    this.onEvent = onEvent || (() => {});
    this.state = this._createEmptyState(28);
    this.deckOrder = shuffle(COMMAND_CARDS.map((c) => c.id));
    this.deckCursor = 0;
  }

  _createEmptyState(boardSize = 28) {
    return {
      started: false,
      boardSize, // 28 (Standard 2-4P) or 36 (Mega 5-8P)
      winnerId: null,
      turnIndex: 0,
      phase: 'WAIT_ROLL',
      consecutiveDoubles: 0,
      canRollAgain: false,
      lastDice: null,
      freeParkingPot: 0,
      pendingTileIndex: null,
      pendingCard: null,
      players: [],
      properties: {},
      logs: [],
    };
  }

  getTiles() {
    return getBoardTiles(this.state.boardSize);
  }

  getSnapshot() {
    return JSON.parse(JSON.stringify(this.state));
  }

  loadSnapshot(snapshot) {
    this.state = JSON.parse(JSON.stringify(snapshot));
  }

  getActivePlayer() {
    return this.state.players[this.state.turnIndex] || null;
  }

  getPlayer(id) {
    return this.state.players.find((p) => p.id === id) || null;
  }

  startGame(playerConfigs, boardSize = null) {
    const resolvedSize = boardSize === 36 || playerConfigs.length > 4 ? 36 : 28;
    this.state = this._createEmptyState(resolvedSize);
    this.state.started = true;
    this.state.players = playerConfigs.map((cfg, idx) => ({
      id: cfg.id || `p${idx + 1}`,
      name: (cfg.name || `Pemain ${idx + 1}`).trim(),
      animal: cfg.animal || 'neko',
      color: cfg.color || '#D94436',
      isBot: Boolean(cfg.isBot),
      cash: STARTING_CASH,
      position: 0,
      inJail: false,
      jailTurns: 0,
      jailCards: 0,
      bankrupt: false,
    }));
    this.deckOrder = shuffle(COMMAND_CARDS.map((c) => c.id));
    this.deckCursor = 0;

    const modeLabel = resolvedSize === 36 ? 'Papan Luas 36 Petak' : 'Papan Klasik 28 Petak';
    this._log(
      `Permainan dimulai (${playerConfigs.length} pemain · ${modeLabel})! Giliran pertama: ${this.state.players[0].name}.`,
      'info'
    );
    this._emit({ type: 'GAME_STARTED' });
    return this.getSnapshot();
  }

  _log(text, kind = 'info') {
    this.state.logs.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      kind,
    });
    if (this.state.logs.length > 50) {
      this.state.logs.shift();
    }
  }

  _emit(event) {
    this.onEvent(event, this.getSnapshot());
  }

  ownsFullGroup(playerId, groupKey) {
    if (!groupKey) return false;
    const groupTiles = getGroupTiles(groupKey, this.state.boardSize);
    return groupTiles.every((t) => this.state.properties[t.index]?.ownerId === playerId);
  }

  computeRent(tileIndex) {
    const tiles = this.getTiles();
    const tile = tiles[tileIndex];
    const prop = this.state.properties[tileIndex];
    if (!tile || !prop || !prop.ownerId) return 0;

    if (tile.type === 'airport') {
      const ownedAirports = tiles.filter(
        (t) => t.type === 'airport' && this.state.properties[t.index]?.ownerId === prop.ownerId
      ).length;
      return tile.rents[Math.min(tile.rents.length - 1, Math.max(0, ownedAirports - 1))] || tile.rents[0];
    }

    if (tile.type === 'country') {
      const base = tile.rents[prop.level] || tile.rents[0];
      if (prop.level === 0 && this.ownsFullGroup(prop.ownerId, tile.group)) {
        return base * 2;
      }
      return base;
    }

    return 0;
  }

  payJailBail(playerId) {
    const p = this.getActivePlayer();
    if (!p || p.id !== playerId || this.state.phase !== 'WAIT_ROLL') return false;
    if (!p.inJail || p.cash < JAIL_BAIL) return false;

    p.cash -= JAIL_BAIL;
    this.state.freeParkingPot += JAIL_BAIL;
    p.inJail = false;
    p.jailTurns = 0;

    this._log(`${p.name} membayar tebusan $${JAIL_BAIL} dan bebas dari Penjara!`, 'rent');
    this._emit({ type: 'JAIL_FREED', playerId, method: 'bail', amount: JAIL_BAIL });
    return true;
  }

  useJailCard(playerId) {
    const p = this.getActivePlayer();
    if (!p || p.id !== playerId || this.state.phase !== 'WAIT_ROLL') return false;
    if (!p.inJail || p.jailCards <= 0) return false;

    p.jailCards -= 1;
    p.inJail = false;
    p.jailTurns = 0;

    this._log(`${p.name} memakai Kartu Bebas Penjara!`, 'card');
    this._emit({ type: 'JAIL_FREED', playerId, method: 'card' });
    return true;
  }

  rollDice(playerId) {
    const p = this.getActivePlayer();
    if (!p || p.id !== playerId || this.state.phase !== 'WAIT_ROLL') return false;

    const tiles = this.getTiles();
    const jailIdx = getJailIndex(this.state.boardSize);
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const total = d1 + d2;
    const isDouble = d1 === d2;

    this.state.lastDice = [d1, d2];
    this.state.canRollAgain = false;

    if (p.inJail) {
      if (isDouble) {
        p.inJail = false;
        p.jailTurns = 0;
        this._log(`${p.name} lempar dadu kembar (${d1}+${d2}) dan bebas dari Penjara!`, 'buy');
      } else {
        p.jailTurns += 1;
        if (p.jailTurns >= 3) {
          p.inJail = false;
          p.jailTurns = 0;
          this._chargePlayer(p, JAIL_BAIL, null, true);
          this._log(`${p.name} selesai masa tahanan (bayar $${JAIL_BAIL}) lalu melangkah ${total}.`, 'rent');
          if (p.bankrupt) {
            this._checkVictory();
            return true;
          }
        } else {
          this.state.phase = 'POST_ACTION';
          this._log(`${p.name} lempar ${d1}+${d2} — masih di Penjara (giliran ${p.jailTurns}/3).`, 'info');
          this._emit({
            type: 'DICE_AND_MOVE',
            playerId,
            d1,
            d2,
            path: [],
            stayedInJail: true,
          });
          return true;
        }
      }
    } else {
      if (isDouble) {
        this.state.consecutiveDoubles += 1;
        if (this.state.consecutiveDoubles >= 3) {
          this.state.consecutiveDoubles = 0;
          this._sendToJail(p, '3x dadu kembar berturut-turut!');
          this.state.phase = 'POST_ACTION';
          this._emit({
            type: 'DICE_AND_MOVE',
            playerId,
            d1,
            d2,
            path: [jailIdx],
            wentToJailByDoubles: true,
          });
          return true;
        }
        this.state.canRollAgain = true;
      } else {
        this.state.consecutiveDoubles = 0;
      }
    }

    const path = [];
    let passedStart = false;
    let cur = p.position;
    for (let s = 1; s <= total; s++) {
      cur = (cur + 1) % tiles.length;
      path.push(cur);
      if (cur === 0 && s < total) passedStart = true;
    }
    if (cur === 0) passedStart = true;

    p.position = cur;
    if (passedStart) {
      p.cash += START_PASS_BONUS;
      this._log(`${p.name} melewati START dan menerima +$${START_PASS_BONUS}!`, 'buy');
    }

    this.state.phase = 'ANIMATING';
    this._log(
      `${p.name} melempar dadu ${d1} + ${d2} = ${total}${isDouble ? ' (Kembar!)' : ''}.`,
      'info'
    );

    this._emit({
      type: 'DICE_AND_MOVE',
      playerId,
      d1,
      d2,
      path,
      passedStart,
    });
    return true;
  }

  resolveLanding() {
    if (this.state.phase !== 'ANIMATING') return;
    const p = this.getActivePlayer();
    if (!p || p.bankrupt) return;

    const tiles = this.getTiles();
    const tile = tiles[p.position];

    if (tile.type === 'country' || tile.type === 'airport') {
      const prop = this.state.properties[tile.index];
      if (!prop || !prop.ownerId) {
        if (p.cash >= tile.price) {
          this.state.phase = 'AWAIT_BUY';
          this.state.pendingTileIndex = tile.index;
          this._emit({ type: 'OFFER_BUY', playerId: p.id, tileIndex: tile.index });
          return;
        }
        this._log(`${p.name} mendarat di ${tile.name}, tapi saldo belum cukup ($${tile.price}).`, 'info');
        this.state.phase = 'POST_ACTION';
        this._emit({ type: 'LAND_SETTLED', playerId: p.id, tileIndex: tile.index });
        return;
      }

      if (prop.ownerId === p.id) {
        this._log(`${p.name} singgah di properti sendiri (${tile.name}).`, 'info');
        this.state.phase = 'POST_ACTION';
        this._emit({ type: 'LAND_SETTLED', playerId: p.id, tileIndex: tile.index });
        return;
      }

      const owner = this.getPlayer(prop.ownerId);
      if (owner && !owner.bankrupt) {
        const rent = this.computeRent(tile.index);
        this._chargePlayer(p, rent, owner, false);
        this._log(`${p.name} membayar sewa $${rent} ke ${owner.name} (${tile.name}).`, 'rent');
        this.state.phase = 'POST_ACTION';
        this._emit({
          type: 'RENT_PAID',
          fromId: p.id,
          toId: owner.id,
          amount: rent,
          tileIndex: tile.index,
        });
        this._checkVictory();
        return;
      }
    }

    if (tile.type === 'tax') {
      this._chargePlayer(p, tile.amount, null, true);
      this._log(`${p.name} membayar ${tile.name} sebesar $${tile.amount} (masuk Parkir Bebas).`, 'rent');
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'TAX_PAID', playerId: p.id, amount: tile.amount, tileIndex: tile.index });
      this._checkVictory();
      return;
    }

    if (tile.type === 'freeParking') {
      const pot = this.state.freeParkingPot;
      if (pot > 0) {
        p.cash += pot;
        this.state.freeParkingPot = 0;
        this._log(`${p.name} memborong tabungan Parkir Bebas sebesar +$${pot}!`, 'buy');
        this.state.phase = 'POST_ACTION';
        this._emit({ type: 'POT_WON', playerId: p.id, amount: pot });
      } else {
        this._log(`${p.name} bersantai di Parkir Bebas.`, 'info');
        this.state.phase = 'POST_ACTION';
        this._emit({ type: 'LAND_SETTLED', playerId: p.id, tileIndex: tile.index });
      }
      return;
    }

    if (tile.type === 'goToJail') {
      this._sendToJail(p, 'Mendarat di petak Masuk Penjara!');
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'SENT_TO_JAIL', playerId: p.id });
      return;
    }

    if (tile.type === 'chance') {
      const card = this._drawCard();
      this.state.phase = 'AWAIT_CARD';
      this.state.pendingCard = card;
      this._log(`${p.name} mengambil kartu: "${card.title}".`, 'card');
      this._emit({ type: 'CARD_DRAWN', playerId: p.id, card });
      return;
    }

    this.state.phase = 'POST_ACTION';
    this._emit({ type: 'LAND_SETTLED', playerId: p.id, tileIndex: tile.index });
  }

  _drawCard() {
    if (this.deckCursor >= this.deckOrder.length) {
      this.deckOrder = shuffle(COMMAND_CARDS.map((c) => c.id));
      this.deckCursor = 0;
    }
    const id = this.deckOrder[this.deckCursor++];
    return COMMAND_CARDS.find((c) => c.id === id) || COMMAND_CARDS[0];
  }

  executePendingCard(playerId) {
    const p = this.getActivePlayer();
    if (!p || p.id !== playerId || this.state.phase !== 'AWAIT_CARD' || !this.state.pendingCard) {
      return false;
    }

    const tiles = this.getTiles();
    const card = this.state.pendingCard;
    this.state.pendingCard = null;
    const eff = card.effect;

    if (eff.type === 'cash') {
      p.cash += eff.amount;
      this._log(`Kartu: ${p.name} menerima +$${eff.amount}.`, 'buy');
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'CARD_RESOLVED', playerId: p.id, delta: eff.amount, card });
      return true;
    }

    if (eff.type === 'payPot') {
      this._chargePlayer(p, eff.amount, null, true);
      this._log(`Kartu: ${p.name} membayar $${eff.amount} ke Parkir Bebas.`, 'rent');
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'CARD_RESOLVED', playerId: p.id, delta: -eff.amount, card });
      this._checkVictory();
      return true;
    }

    if (eff.type === 'jailCard') {
      p.jailCards += 1;
      this._log(`Kartu: ${p.name} menyimpan 1 Kartu Bebas Penjara.`, 'card');
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'CARD_RESOLVED', playerId: p.id, delta: 0, card });
      return true;
    }

    if (eff.type === 'jail') {
      this._sendToJail(p, 'Kartu perintah mengirim ke Penjara!');
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'SENT_TO_JAIL', playerId: p.id });
      return true;
    }

    if (eff.type === 'collectFromAll') {
      let totalGain = 0;
      this.state.players.forEach((other) => {
        if (other.id !== p.id && !other.bankrupt) {
          this._chargePlayer(other, eff.amount, p, false);
          totalGain += eff.amount;
        }
      });
      this._log(`Kartu: ${p.name} menerima total +$${totalGain} dari pemain lain.`, 'buy');
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'CARD_RESOLVED', playerId: p.id, delta: totalGain, card });
      this._checkVictory();
      return true;
    }

    if (eff.type === 'payToAll') {
      let totalPaid = 0;
      this.state.players.forEach((other) => {
        if (other.id !== p.id && !other.bankrupt) {
          this._chargePlayer(p, eff.amount, other, false);
          totalPaid += eff.amount;
        }
      });
      this._log(`Kartu: ${p.name} mentraktir pemain lain total -$${totalPaid}.`, 'rent');
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'CARD_RESOLVED', playerId: p.id, delta: -totalPaid, card });
      this._checkVictory();
      return true;
    }

    if (eff.type === 'repairs') {
      let cost = 0;
      Object.values(this.state.properties).forEach((prop) => {
        if (prop.ownerId === p.id) {
          if (prop.level >= 1 && prop.level <= 3) cost += prop.level * eff.perHouse;
          if (prop.level === 4) cost += eff.perHotel;
        }
      });
      if (cost > 0) {
        this._chargePlayer(p, cost, null, true);
        this._log(`Kartu: ${p.name} membayar renovasi properti sebesar $${cost}.`, 'rent');
      } else {
        this._log(`Kartu: ${p.name} belum punya rumah/hotel, bebas biaya renovasi!`, 'buy');
      }
      this.state.phase = 'POST_ACTION';
      this._emit({ type: 'CARD_RESOLVED', playerId: p.id, delta: -cost, card });
      this._checkVictory();
      return true;
    }

    // Movement cards (work identically on 28 and 36 tile boards!)
    let target = p.position;
    let path = [];
    let passedStart = false;

    if (eff.type === 'moveToCode' || eff.type === 'moveTo') {
      const found =
        eff.type === 'moveToCode'
          ? tiles.findIndex((t) => t.code === eff.code)
          : eff.target;
      target = found >= 0 ? found : 0;
      let cur = p.position;
      while (cur !== target) {
        cur = (cur + 1) % tiles.length;
        path.push(cur);
        if (cur === 0 && eff.collectStart) passedStart = true;
      }
    } else if (eff.type === 'nearestAirport') {
      const airports = tiles.filter((t) => t.type === 'airport').map((t) => t.index);
      let cur = p.position;
      while (!airports.includes(cur)) {
        cur = (cur + 1) % tiles.length;
        path.push(cur);
        if (cur === 0) passedStart = true;
      }
      target = cur;
    } else if (eff.type === 'moveSteps') {
      const steps = eff.steps;
      const dir = steps >= 0 ? 1 : -1;
      let cur = p.position;
      for (let i = 0; i < Math.abs(steps); i++) {
        cur = (cur + dir + tiles.length) % tiles.length;
        path.push(cur);
        if (dir > 0 && cur === 0) passedStart = true;
      }
      target = cur;
    }

    p.position = target;
    if (passedStart) {
      p.cash += START_PASS_BONUS;
      this._log(`${p.name} melewati START dan menerima +$${START_PASS_BONUS}!`, 'buy');
    }

    this.state.phase = 'ANIMATING';
    this._emit({
      type: 'CARD_MOVE',
      playerId: p.id,
      path,
      passedStart,
    });
    return true;
  }

  buyPendingProperty(playerId) {
    const p = this.getActivePlayer();
    if (!p || p.id !== playerId || this.state.phase !== 'AWAIT_BUY') return false;
    const tileIndex = this.state.pendingTileIndex;
    const tile = this.getTiles()[tileIndex];
    if (!tile || p.cash < tile.price) return false;

    p.cash -= tile.price;
    this.state.properties[tileIndex] = { ownerId: p.id, level: 0 };
    this.state.pendingTileIndex = null;
    this.state.phase = 'POST_ACTION';

    this._log(`${p.name} membeli ${tile.name} seharga $${tile.price}!`, 'buy');
    this._emit({ type: 'PROPERTY_BOUGHT', playerId: p.id, tileIndex, price: tile.price });
    return true;
  }

  skipBuy(playerId) {
    const p = this.getActivePlayer();
    if (!p || p.id !== playerId || this.state.phase !== 'AWAIT_BUY') return false;
    const tile = this.getTiles()[this.state.pendingTileIndex];
    this.state.pendingTileIndex = null;
    this.state.phase = 'POST_ACTION';
    this._log(`${p.name} melewatkan pembelian ${tile?.name || 'properti'}.`, 'info');
    this._emit({ type: 'BUY_SKIPPED', playerId: p.id });
    return true;
  }

  upgradeProperty(playerId, tileIndex) {
    const p = this.getActivePlayer();
    if (!p || p.id !== playerId) return false;
    if (this.state.phase !== 'WAIT_ROLL' && this.state.phase !== 'POST_ACTION') return false;

    const tile = this.getTiles()[tileIndex];
    const prop = this.state.properties[tileIndex];
    if (!tile || tile.type !== 'country' || !prop || prop.ownerId !== p.id) return false;
    if (prop.level >= 4 || p.cash < tile.houseCost) return false;

    p.cash -= tile.houseCost;
    prop.level += 1;
    const label = prop.level === 4 ? 'Hotel' : `Rumah #${prop.level}`;
    this._log(`${p.name} membangun ${label} di ${tile.name} ($${tile.houseCost}).`, 'buy');
    this._emit({
      type: 'PROPERTY_UPGRADED',
      playerId: p.id,
      tileIndex,
      level: prop.level,
      cost: tile.houseCost,
    });
    return true;
  }

  endTurn(playerId) {
    const p = this.getActivePlayer();
    if (!p || p.id !== playerId || this.state.phase !== 'POST_ACTION') return false;

    if (this._checkVictory()) return true;

    if (this.state.canRollAgain && !p.inJail && !p.bankrupt) {
      this.state.canRollAgain = false;
      this.state.phase = 'WAIT_ROLL';
      this._log(`${p.name} dapat giliran tambahan karena dadu kembar!`, 'card');
      this._emit({ type: 'TURN_CHANGED', activePlayerId: p.id, extraTurn: true });
      return true;
    }

    this.state.consecutiveDoubles = 0;
    this.state.canRollAgain = false;

    const count = this.state.players.length;
    for (let i = 1; i <= count; i++) {
      const nextIdx = (this.state.turnIndex + i) % count;
      if (!this.state.players[nextIdx].bankrupt) {
        this.state.turnIndex = nextIdx;
        break;
      }
    }

    const next = this.getActivePlayer();
    this.state.phase = 'WAIT_ROLL';
    this._log(`Giliran ${next.name}.`, 'info');
    this._emit({ type: 'TURN_CHANGED', activePlayerId: next.id, extraTurn: false });
    return true;
  }

  addChat(senderName, text) {
    const clean = String(text || '').trim().slice(0, 80);
    if (!clean) return;
    this._log(`${senderName}: ${clean}`, 'chat');
    this._emit({ type: 'CHAT', senderName, text: clean });
  }

  _sendToJail(player, reason) {
    player.position = getJailIndex(this.state.boardSize);
    player.inJail = true;
    player.jailTurns = 0;
    this.state.canRollAgain = false;
    this._log(`${player.name} masuk Penjara — ${reason}`, 'rent');
  }

  _chargePlayer(payer, amount, recipient = null, toPot = false) {
    if (payer.cash >= amount) {
      payer.cash -= amount;
      if (recipient) recipient.cash += amount;
      if (toPot) this.state.freeParkingPot += amount;
      return;
    }

    const tiles = this.getTiles();
    const ownedIndices = Object.keys(this.state.properties)
      .map(Number)
      .filter((idx) => this.state.properties[idx]?.ownerId === payer.id);

    for (const idx of ownedIndices) {
      const prop = this.state.properties[idx];
      const tile = tiles[idx];
      while (prop.level > 0 && payer.cash < amount) {
        prop.level -= 1;
        const refund = Math.floor(tile.houseCost * 0.5);
        payer.cash += refund;
        this._log(`${payer.name} menjual bangunan di ${tile.name} (+$${refund}).`, 'rent');
      }
    }

    for (const idx of ownedIndices) {
      if (payer.cash >= amount) break;
      const tile = tiles[idx];
      const refund = Math.floor(tile.price * 0.5);
      delete this.state.properties[idx];
      payer.cash += refund;
      this._log(`${payer.name} melepas ${tile.name} ke bank (+$${refund}).`, 'rent');
    }

    if (payer.cash >= amount) {
      payer.cash -= amount;
      if (recipient) recipient.cash += amount;
      if (toPot) this.state.freeParkingPot += amount;
    } else {
      const remaining = Math.max(0, payer.cash);
      payer.cash = 0;
      payer.bankrupt = true;
      if (recipient) recipient.cash += remaining;
      if (toPot) this.state.freeParkingPot += remaining;

      Object.keys(this.state.properties).forEach((idx) => {
        if (this.state.properties[idx]?.ownerId === payer.id) {
          delete this.state.properties[idx];
        }
      });
      this._log(`${payer.name} BANGKRUT dan keluar dari permainan!`, 'rent');
    }
  }

  _checkVictory() {
    const alive = this.state.players.filter((p) => !p.bankrupt);
    if (alive.length === 1 && this.state.players.length > 1) {
      this.state.winnerId = alive[0].id;
      this.state.phase = 'GAME_OVER';
      this._log(`${alive[0].name} memenangkan permainan KuniPoly!`, 'buy');
      this._emit({ type: 'GAME_OVER', winnerId: alive[0].id });
      return true;
    }
    return false;
  }

  decideBotAction() {
    const p = this.getActivePlayer();
    if (!p || !p.isBot || this.state.phase === 'GAME_OVER') return null;

    if (p.bankrupt) {
      if (this.state.phase === 'POST_ACTION') return { action: 'END_TURN' };
      return null;
    }

    const tiles = this.getTiles();

    if (this.state.phase === 'WAIT_ROLL') {
      if (p.inJail) {
        if (p.jailCards > 0) return { action: 'USE_JAIL_CARD' };
        if (p.cash >= 350 && p.jailTurns >= 1) return { action: 'PAY_BAIL' };
      }
      return { action: 'ROLL' };
    }

    if (this.state.phase === 'AWAIT_BUY') {
      const tile = tiles[this.state.pendingTileIndex];
      if (tile && p.cash - tile.price >= 120) return { action: 'BUY' };
      if (tile && p.cash >= tile.price && Math.random() < 0.6) return { action: 'BUY' };
      return { action: 'SKIP_BUY' };
    }

    if (this.state.phase === 'AWAIT_CARD') {
      return { action: 'EXEC_CARD' };
    }

    if (this.state.phase === 'POST_ACTION') {
      const upgradable = Object.entries(this.state.properties)
        .map(([idx, prop]) => ({ idx: Number(idx), prop, tile: tiles[Number(idx)] }))
        .filter(
          (item) =>
            item.prop.ownerId === p.id &&
            item.tile &&
            item.tile.type === 'country' &&
            item.prop.level < 4 &&
            p.cash - item.tile.houseCost >= 260
        )
        .sort((a, b) => b.tile.price - a.tile.price);

      if (upgradable.length > 0 && Math.random() < 0.55) {
        return { action: 'UPGRADE', tileIndex: upgradable[0].idx };
      }
      return { action: 'END_TURN' };
    }

    return null;
  }
}
