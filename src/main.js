// ==========================================================================
// KuniPoly — Main Application Controller (Lobby, 3D Scene, HUD, Modals, Net)
// ==========================================================================

import {
  ANIMALS,
  PLAYER_COLORS,
  BOARD_TILES,
  COLOR_GROUPS,
  COMMAND_CARDS,
  JAIL_BAIL,
} from './data/boardData.js';
import { getAnimalSvg } from './three/animalFactory.js';
import { getCountryArtDataUrl } from './three/boardTextures.js';
import { SceneManager } from './three/sceneManager.js';
import { MonopolyEngine } from './game/engine.js';
import { MultiplayerManager } from './net/multiplayer.js';
import { sound } from './audio/sound.js';
import { MusicJukebox } from './audio/jukebox.js';

// ==================== APP STATE ====================
const app = {
  mode: 'online', // 'online' | 'solo' | 'local'
  inGame: false,
  profile: {
    name: 'Pemain 1',
    animal: 'neko',
    color: PLAYER_COLORS[0].hex,
  },
  soloBotCount: 2,
  localPlayerCount: 2,
  localExtraConfigs: [
    { name: 'Pemain 2', animal: 'shiba', color: PLAYER_COLORS[1].hex },
    { name: 'Pemain 3', animal: 'tori', color: PLAYER_COLORS[2].hex },
  ],
  state: null, // Latest Monopoly state snapshot
  isAnimating: false,
  animQueue: Promise.resolve(),
  botTimer: null,
  soundOn: true,
};

// ==================== DOM REFS ====================
const $ = (id) => document.getElementById(id);

const dom = {
  canvasContainer: $('canvas-container'),
  floatingFx: $('floating-fx'),

  // Lobby
  lobbyScreen: $('lobby-screen'),
  modeTabs: document.querySelectorAll('.mode-tab'),
  playerNameInput: $('player-name-input'),
  animalSelector: $('animal-selector'),
  colorSelector: $('color-selector'),
  panelOnline: $('panel-online'),
  panelSolo: $('panel-solo'),
  panelLocal: $('panel-local'),

  // Online lobby
  onlineEntry: $('online-entry'),
  onlineWaiting: $('online-waiting'),
  btnCreateRoom: $('btn-create-room'),
  roomCodeInput: $('room-code-input'),
  btnJoinRoom: $('btn-join-room'),
  onlineError: $('online-error'),
  waitingRoomCode: $('waiting-room-code'),
  btnCopyInvite: $('btn-copy-invite'),
  copyInviteLabel: $('copy-invite-label'),
  waitingStatusText: $('waiting-status-text'),
  waitingRoster: $('waiting-roster'),
  btnAddBotOnline: $('btn-add-bot-online'),
  btnStartOnline: $('btn-start-online'),
  btnLeaveRoom: $('btn-leave-room'),

  // Solo & Local lobby
  botCountSelector: $('bot-count-selector'),
  btnStartSolo: $('btn-start-solo'),
  localCountSelector: $('local-count-selector'),
  localExtraPlayers: $('local-extra-players'),
  btnStartLocal: $('btn-start-local'),

  // HUD
  gameHud: $('game-hud'),
  hudRoomChip: $('hud-room-chip'),
  hudRoomCode: $('hud-room-code'),
  btnHudCopy: $('btn-hud-copy'),
  hudPotAmount: $('hud-pot-amount'),
  btnToggleMusic: $('btn-toggle-music'),
  musicQueueBadge: $('music-queue-badge'),
  musicDrawer: $('music-drawer'),
  btnCloseMusic: $('btn-close-music'),
  musicAddForm: $('music-add-form'),
  musicUrlInput: $('music-url-input'),
  musicError: $('music-error'),
  musicPlayerMount: $('music-player-mount'),
  btnMusicPrev: $('btn-music-prev'),
  btnMusicPlayPause: $('btn-music-playpause'),
  btnMusicNext: $('btn-music-next'),
  musicQueueList: $('music-queue-list'),
  chanceHudWidget: $('chance-hud-widget'),
  chanceHudEyebrow: $('chance-hud-eyebrow'),
  chanceHudTitle: $('chance-hud-title'),
  chanceHudDesc: $('chance-hud-desc'),
  btnOpenDeckList: $('btn-open-deck-list'),
  modalDeckList: $('modal-deck-list'),
  btnCloseDeckList: $('btn-close-deck-list'),
  deckListGrid: $('deck-list-grid'),
  btnCamMode: $('btn-cam-mode'),
  camModeLabel: $('cam-mode-label'),
  btnToggleSound: $('btn-toggle-sound'),
  iconSoundOn: $('icon-sound-on'),
  iconSoundOff: $('icon-sound-off'),
  btnRules: $('btn-rules'),
  btnExitGame: $('btn-exit-game'),
  hudPlayersList: $('hud-players-list'),
  hudLogPanel: $('hud-log-panel'),
  btnToggleLog: $('btn-toggle-log'),
  gameLogFeed: $('game-log-feed'),
  chatForm: $('chat-form'),
  chatInput: $('chat-input'),
  tileInspector: $('tile-inspector'),
  btnCloseInspector: $('btn-close-inspector'),
  inspectorContent: $('inspector-content'),

  // Action dock
  turnDot: $('turn-dot'),
  turnStatusText: $('turn-status-text'),
  diceReadout: $('dice-readout'),
  dieVal1: $('die-val-1'),
  dieVal2: $('die-val-2'),
  btnRollDice: $('btn-roll-dice'),
  rollBtnLabel: $('roll-btn-label'),
  btnJailBail: $('btn-jail-bail'),
  btnJailCard: $('btn-jail-card'),
  btnManageProps: $('btn-manage-props'),
  btnEndTurn: $('btn-end-turn'),

  // Modals
  modalBuy: $('modal-buy'),
  buyDeedBanner: $('buy-deed-banner'),
  buyDeedGroup: $('buy-deed-group'),
  buyDeedCode: $('buy-deed-code'),
  buyArtWrap: $('buy-art-wrap'),
  buyLandmarkArt: $('buy-landmark-art'),
  buyModalTitle: $('buy-modal-title'),
  buyPrice: $('buy-price'),
  buyRentTable: $('buy-rent-table'),
  buyPlayerCash: $('buy-player-cash'),
  btnSkipBuy: $('btn-skip-buy'),
  btnConfirmBuy: $('btn-confirm-buy'),

  modalCard: $('modal-card'),
  chanceFlipCard: $('chance-flip-card'),
  cardBackType: $('card-back-type'),
  chanceCardType: $('chance-card-type'),
  chanceCardBadge: $('chance-card-badge'),
  chanceCardTitle: $('chance-card-title'),
  chanceCardDesc: $('chance-card-desc'),
  btnCloseCard: $('btn-close-card'),

  modalProps: $('modal-props'),
  btnCloseProps: $('btn-close-props'),
  propsListContainer: $('props-list-container'),

  modalRules: $('modal-rules'),
  btnCloseRules: $('btn-close-rules'),

  modalVictory: $('modal-victory'),
  victoryTitle: $('victory-title'),
  victorySummary: $('victory-summary'),
  victoryStandings: $('victory-standings'),
  btnVictoryLobby: $('btn-victory-lobby'),
};

// ==================== CORE INSTANCES ====================
const scene = new SceneManager(dom.canvasContainer, {
  onTileClick: (tileIndex) => showTileInspector(tileIndex),
});

const jukebox = new MusicJukebox({
  playerMountEl: dom.musicPlayerMount,
  onUpdate: (musicState) => renderMusicQueue(musicState),
});

const engine = new MonopolyEngine({
  onEvent: (event, snapshot) => {
    if (app.mode === 'online' && mp.isHost()) {
      mp.broadcastSync(event, snapshot);
    }
    enqueueEventPlayback(event, snapshot);
  },
});

const mp = new MultiplayerManager({
  onLobbyUpdate: (players, roomCode, myId, isHost) => {
    renderOnlineWaitingRoom(players, roomCode, myId, isHost);
  },
  onGameStart: (initialState) => {
    enterGameView(initialState);
  },
  onSync: (event, snapshot) => {
    enqueueEventPlayback(event, snapshot);
  },
  onRemoteAction: (playerId, action, payload) => {
    handleAuthoritativeAction(playerId, action, payload);
  },
  onError: (msg) => {
    showOnlineError(msg);
  },
  onDisconnected: (whoId, whoName) => {
    if (app.inGame) {
      if (whoId === 'host') {
        showToast('Koneksi ke Host terputus!', 'negative');
      } else {
        showToast(`${whoName} keluar dari room.`, 'amber');
      }
    }
  },
});

// ==================== LOBBY RENDERING & SETUP ====================

function initLobbyUI() {
  // Animal selector buttons
  dom.animalSelector.innerHTML = ANIMALS.map(
    (a) => `
    <button type="button" class="animal-option ${a.id === app.profile.animal ? 'selected' : ''}"
      data-animal="${a.id}" role="radio" aria-checked="${a.id === app.profile.animal}">
      ${getAnimalSvg(a.id)}
      <span class="animal-name">${a.name}</span>
      <span class="animal-jp">${a.jp}</span>
    </button>
  `
  ).join('');

  dom.animalSelector.querySelectorAll('.animal-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.profile.animal = btn.dataset.animal;
      dom.animalSelector.querySelectorAll('.animal-option').forEach((b) => {
        const sel = b === btn;
        b.classList.toggle('selected', sel);
        b.setAttribute('aria-checked', String(sel));
      });
      syncLobbyPreviewPawn();
      if (mp.isActive()) mp.updateHostProfile(app.profile);
    });
  });

  // Color selector swatches
  dom.colorSelector.innerHTML = PLAYER_COLORS.map(
    (c) => `
    <button type="button" class="color-swatch ${c.hex === app.profile.color ? 'selected' : ''}"
      style="background:${c.hex}" title="${c.name}" aria-label="${c.name}"
      data-color="${c.hex}" role="radio" aria-checked="${c.hex === app.profile.color}">
    </button>
  `
  ).join('');

  dom.colorSelector.querySelectorAll('.color-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.profile.color = btn.dataset.color;
      dom.colorSelector.querySelectorAll('.color-swatch').forEach((b) => {
        const sel = b === btn;
        b.classList.toggle('selected', sel);
        b.setAttribute('aria-checked', String(sel));
      });
      syncLobbyPreviewPawn();
      if (mp.isActive()) mp.updateHostProfile(app.profile);
    });
  });

  dom.playerNameInput.addEventListener('input', () => {
    app.profile.name = dom.playerNameInput.value.trim() || 'Pemain 1';
    if (mp.isActive()) mp.updateHostProfile(app.profile);
  });

  // Mode Tabs
  dom.modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const m = tab.dataset.mode;
      app.mode = m;
      dom.modeTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      dom.panelOnline.hidden = m !== 'online';
      dom.panelSolo.hidden = m !== 'solo';
      dom.panelLocal.hidden = m !== 'local';
    });
  });

  // Solo bot count
  dom.botCountSelector.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.soloBotCount = Number(btn.dataset.bots);
      dom.botCountSelector.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  // Local Pass & Play player count
  dom.localCountSelector.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.localPlayerCount = Number(btn.dataset.count);
      dom.localCountSelector.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderLocalExtraInputs();
    });
  });
  renderLocalExtraInputs();

  // Online Room Buttons
  dom.btnCreateRoom.addEventListener('click', async () => {
    hideOnlineError();
    dom.btnCreateRoom.disabled = true;
    dom.btnCreateRoom.querySelector('span').textContent = 'Membuat Room...';
    try {
      await mp.createRoom(app.profile);
      dom.onlineEntry.hidden = true;
      dom.onlineWaiting.hidden = false;
    } catch (err) {
      showOnlineError(err.message);
    } finally {
      dom.btnCreateRoom.disabled = false;
      dom.btnCreateRoom.querySelector('span').textContent = 'Buat Room Baru';
    }
  });

  dom.btnJoinRoom.addEventListener('click', async () => {
    hideOnlineError();
    const code = dom.roomCodeInput.value.trim();
    dom.btnJoinRoom.disabled = true;
    dom.btnJoinRoom.querySelector('span').textContent = 'Menghubungkan...';
    try {
      await mp.joinRoom(code, app.profile);
      dom.onlineEntry.hidden = true;
      dom.onlineWaiting.hidden = false;
    } catch (err) {
      showOnlineError(err.message);
    } finally {
      dom.btnJoinRoom.disabled = false;
      dom.btnJoinRoom.querySelector('span').textContent = 'Gabung';
    }
  });

  dom.btnCopyInvite.addEventListener('click', () => copyInviteLink(mp.roomCode));
  dom.btnHudCopy.addEventListener('click', () => copyInviteLink(mp.roomCode));

  dom.btnAddBotOnline.addEventListener('click', () => {
    mp.addBotToOnlineLobby();
  });

  dom.btnLeaveRoom.addEventListener('click', () => {
    mp.destroy();
    dom.onlineWaiting.hidden = true;
    dom.onlineEntry.hidden = false;
    hideOnlineError();
  });

  dom.btnStartOnline.addEventListener('click', () => {
    if (!mp.isHost() || mp.lobbyPlayers.length < 2) return;
    const initial = engine.startGame(mp.lobbyPlayers);
    mp.broadcastGameStart(initial);
    enterGameView(initial);
  });

  // Start Solo vs Bot
  dom.btnStartSolo.addEventListener('click', () => {
    const usedAnimals = new Set([app.profile.animal]);
    const usedColors = new Set([app.profile.color]);
    const players = [
      {
        id: 'p1',
        name: app.profile.name || 'Pemain 1',
        animal: app.profile.animal,
        color: app.profile.color,
        isBot: false,
      },
    ];

    const botNames = ['Bot Kenji', 'Bot Yuki'];
    for (let i = 0; i < app.soloBotCount; i++) {
      const animal = ANIMALS.find((a) => !usedAnimals.has(a.id)) || ANIMALS[(i + 1) % ANIMALS.length];
      const color = PLAYER_COLORS.find((c) => !usedColors.has(c.hex)) || PLAYER_COLORS[(i + 1) % PLAYER_COLORS.length];
      usedAnimals.add(animal.id);
      usedColors.add(color.hex);
      players.push({
        id: `p${i + 2}`,
        name: botNames[i] || `Bot ${i + 1}`,
        animal: animal.id,
        color: color.hex,
        isBot: true,
      });
    }

    const initial = engine.startGame(players);
    enterGameView(initial);
  });

  // Start Local Pass & Play
  dom.btnStartLocal.addEventListener('click', () => {
    const players = [
      {
        id: 'p1',
        name: app.profile.name || 'Pemain 1',
        animal: app.profile.animal,
        color: app.profile.color,
        isBot: false,
      },
    ];
    for (let i = 0; i < app.localPlayerCount - 1; i++) {
      const cfg = app.localExtraConfigs[i];
      players.push({
        id: `p${i + 2}`,
        name: cfg.name.trim() || `Pemain ${i + 2}`,
        animal: cfg.animal,
        color: cfg.color,
        isBot: false,
      });
    }
    const initial = engine.startGame(players);
    enterGameView(initial);
  });

  // Check ?room= invite query param on load
  const params = new URLSearchParams(window.location.search);
  const invitedRoom = params.get('room');
  if (invitedRoom) {
    dom.roomCodeInput.value = invitedRoom.toUpperCase();
  }

  // Show live 3D showcase pawns behind the lobby
  syncLobbyPreviewPawn();
}

function syncLobbyPreviewPawn() {
  if (app.inGame) return;
  const demo = [
    { id: 'preview1', animal: app.profile.animal, color: app.profile.color, position: 0, bankrupt: false },
    { id: 'preview2', animal: 'shiba', color: PLAYER_COLORS[1].hex, position: 9, bankrupt: false },
    { id: 'preview3', animal: 'tori', color: PLAYER_COLORS[2].hex, position: 14, bankrupt: false },
  ];
  // Recreate preview1 if animal/color changed
  if (scene.pawns.has('preview1')) {
    scene.scene.remove(scene.pawns.get('preview1'));
    scene.pawns.delete('preview1');
  }
  scene.syncPlayers(demo);
  scene.setActivePlayer('preview1');
}

function renderLocalExtraInputs() {
  const extrasNeeded = app.localPlayerCount - 1;
  dom.localExtraPlayers.innerHTML = '';

  for (let i = 0; i < extrasNeeded; i++) {
    const cfg = app.localExtraConfigs[i];
    const row = document.createElement('div');
    row.className = 'local-player-row';
    row.innerHTML = `
      <input type="text" class="text-input" maxlength="16" value="${escapeHtml(cfg.name)}" placeholder="Nama Pemain ${i + 2}" />
      <select class="local-animal-select" aria-label="Bidak Pemain ${i + 2}">
        ${ANIMALS.map(
          (a) => `<option value="${a.id}" ${a.id === cfg.animal ? 'selected' : ''}>${a.name}</option>`
        ).join('')}
      </select>
    `;
    const input = row.querySelector('input');
    const select = row.querySelector('select');
    input.addEventListener('input', () => { cfg.name = input.value; });
    select.addEventListener('change', () => { cfg.animal = select.value; });
    dom.localExtraPlayers.appendChild(row);
  }
}

function renderOnlineWaitingRoom(players, roomCode, myId, isHost) {
  dom.waitingRoomCode.textContent = roomCode || 'KUNI-0000';
  dom.waitingRoster.innerHTML = players
    .map(
      (p) => `
      <li class="roster-item">
        <div class="roster-left">
          <span class="roster-dot" style="background:${p.color}"></span>
          <strong>${escapeHtml(p.name)}${p.id === myId ? ' (Kamu)' : ''}</strong>
          <span style="font-size:0.78rem;color:var(--text-muted)">${getAnimalLabel(p.animal)}</span>
        </div>
        <span class="roster-tag ${p.isHost ? 'host' : ''}">
          ${p.isHost ? 'Host' : p.isBot ? 'Bot AI' : 'Siap'}
        </span>
      </li>
    `
    )
    .join('');

  dom.btnAddBotOnline.hidden = !(isHost && players.length < 3);
  dom.btnStartOnline.hidden = !isHost;
  dom.btnStartOnline.disabled = players.length < 2;

  if (isHost) {
    dom.waitingStatusText.textContent =
      players.length < 2
        ? 'Bagikan link atau kode ke 1–2 teman (atau tambah Bot AI) untuk mulai.'
        : `${players.length}/3 pemain terhubung — siap dimulai!`;
  } else {
    dom.waitingStatusText.textContent = `Terhubung (${players.length}/3 pemain). Menunggu Host memulai permainan...`;
  }
}

function showOnlineError(msg) {
  dom.onlineError.textContent = msg;
  dom.onlineError.hidden = false;
}

function hideOnlineError() {
  dom.onlineError.hidden = true;
}

function copyInviteLink(roomCode) {
  if (!roomCode) return;
  const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomCode)}`;
  navigator.clipboard
    ?.writeText(url)
    .then(() => {
      dom.copyInviteLabel.textContent = 'Tersalin!';
      showToast(`Link room ${roomCode} tersalin!`, 'positive');
      setTimeout(() => { dom.copyInviteLabel.textContent = 'Salin Link'; }, 1800);
    })
    .catch(() => {
      showToast(`Kode Room: ${roomCode}`, 'amber');
    });
}

// ==================== GAME VIEW & EVENT PLAYBACK ====================

function enterGameView(initialState) {
  app.inGame = true;
  app.state = initialState;
  dom.lobbyScreen.hidden = true;
  dom.gameHud.hidden = false;
  dom.modalVictory.hidden = true;

  if (app.mode === 'online' && mp.roomCode) {
    dom.hudRoomChip.hidden = false;
    dom.hudRoomCode.textContent = mp.roomCode;
  } else {
    dom.hudRoomChip.hidden = true;
  }

  // Clear preview pawns and sync real players
  scene.syncPlayers(initialState.players);
  scene.syncProperties(initialState.properties, initialState.players);
  scene.setActivePlayer(initialState.players[initialState.turnIndex]?.id);

  renderHUD();
  scheduleBotIfNeeded();
}

function exitToLobby() {
  clearTimeout(app.botTimer);
  mp.destroy();
  app.inGame = false;
  app.state = null;

  dom.gameHud.hidden = true;
  dom.modalBuy.hidden = true;
  dom.modalCard.hidden = true;
  dom.modalProps.hidden = true;
  dom.modalVictory.hidden = true;
  dom.tileInspector.hidden = true;

  dom.onlineWaiting.hidden = true;
  dom.onlineEntry.hidden = false;
  dom.lobbyScreen.hidden = false;

  syncLobbyPreviewPawn();
}

/**
 * Serializes visual animations & HUD updates so every event plays smoothly in order.
 */
function enqueueEventPlayback(event, snapshot) {
  app.animQueue = app.animQueue.then(() => playEvent(event, snapshot)).catch((err) => {
    console.error('Playback error:', err);
  });
}

async function playEvent(event, snapshot) {
  if (!app.inGame) return;

  app.state = snapshot;
  const active = snapshot.players[snapshot.turnIndex];

  switch (event.type) {
    case 'DICE_AND_MOVE': {
      app.isAnimating = true;
      renderHUD();

      dom.diceReadout.hidden = false;
      dom.dieVal1.textContent = event.d1;
      dom.dieVal2.textContent = event.d2;

      sound.playDiceRoll();
      await scene.animateDiceRoll(event.d1, event.d2);

      if (event.stayedInJail) {
        sound.playJail();
        showToast('Masih di Penjara!', 'negative');
      } else if (event.wentToJailByDoubles) {
        sound.playJail();
        showToast('3x Dadu Kembar — Masuk Penjara!', 'negative');
        await scene.animatePawnMove(event.playerId, event.path, snapshot.players, {
          onStep: () => sound.playHop(0),
        });
      } else if (event.path && event.path.length > 0) {
        await scene.animatePawnMove(event.playerId, event.path, snapshot.players, {
          onStep: (tileIdx, stepNum) => {
            sound.playHop(stepNum);
            if (tileIdx === 0 && event.passedStart) {
              sound.playCashIn();
              showToast('Lewat START +$200!', 'positive');
            }
          },
        });
      }

      app.isAnimating = false;
      renderHUD();

      // Authoritative side resolves landing after animation finishes
      if (isAuthoritative() && engine.state.phase === 'ANIMATING') {
        engine.resolveLanding();
      }
      return;
    }

    case 'CARD_MOVE': {
      app.isAnimating = true;
      dom.modalCard.hidden = true;
      renderHUD();

      if (event.path && event.path.length > 0) {
        await scene.animatePawnMove(event.playerId, event.path, snapshot.players, {
          onStep: (tileIdx, stepNum) => {
            sound.playHop(stepNum);
            if (tileIdx === 0 && event.passedStart) {
              sound.playCashIn();
              showToast('Lewat START +$200!', 'positive');
            }
          },
        });
      }

      app.isAnimating = false;
      renderHUD();

      if (isAuthoritative() && engine.state.phase === 'ANIMATING') {
        engine.resolveLanding();
      }
      return;
    }

    case 'OFFER_BUY': {
      renderHUD();
      if (canControlActivePlayer()) {
        openBuyModal(event.tileIndex);
      }
      scheduleBotIfNeeded();
      return;
    }

    case 'PROPERTY_BOUGHT': {
      dom.modalBuy.hidden = true;
      sound.playBuy();
      scene.syncProperties(snapshot.properties, snapshot.players);
      const tile = BOARD_TILES[event.tileIndex];
      showToast(`Membeli ${tile?.name} (-$${event.price})`, 'positive');
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'BUY_SKIPPED': {
      dom.modalBuy.hidden = true;
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'PROPERTY_UPGRADED': {
      sound.playBuy();
      scene.syncProperties(snapshot.properties, snapshot.players);
      const tile = BOARD_TILES[event.tileIndex];
      const lbl = event.level === 4 ? 'Hotel' : `Rumah #${event.level}`;
      showToast(`Bangun ${lbl} di ${tile?.name}!`, 'amber');
      renderHUD();
      if (!dom.modalProps.hidden) renderPropsModal();
      scheduleBotIfNeeded();
      return;
    }

    case 'RENT_PAID': {
      sound.playCashOut();
      const payer = snapshot.players.find((p) => p.id === event.fromId);
      const owner = snapshot.players.find((p) => p.id === event.toId);
      showToast(`${payer?.name} bayar sewa $${event.amount} ke ${owner?.name}`, 'negative');
      scene.syncPlayers(snapshot.players);
      scene.syncProperties(snapshot.properties, snapshot.players);
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'TAX_PAID': {
      sound.playCashOut();
      showToast(`Pajak -$${event.amount} (masuk Parkir Bebas)`, 'negative');
      scene.syncPlayers(snapshot.players);
      scene.syncProperties(snapshot.properties, snapshot.players);
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'POT_WON': {
      sound.playBuy();
      showToast(`Jackpot Parkir Bebas +$${event.amount}!`, 'positive');
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'SENT_TO_JAIL': {
      dom.modalCard.hidden = true;
      sound.playJail();
      showToast('Langsung masuk Penjara!', 'negative');
      await scene.animatePawnMove(event.playerId, [7], snapshot.players, {
        onStep: () => sound.playHop(0),
      });
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'JAIL_FREED': {
      sound.playCashIn();
      showToast('Bebas dari Penjara! Silakan lempar dadu.', 'positive');
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'CARD_DRAWN': {
      renderHUD();
      updateChanceHudWidget(event.card, active);
      openChanceCardModal(event.card, active);
      scheduleBotIfNeeded(1350);
      return;
    }

    case 'CARD_RESOLVED': {
      dom.modalCard.hidden = true;
      if (event.delta > 0) {
        sound.playCashIn();
        showToast(`Kartu Perintah: +$${event.delta}`, 'positive');
      } else if (event.delta < 0) {
        sound.playCashOut();
        showToast(`Kartu Perintah: -$${Math.abs(event.delta)}`, 'negative');
      }
      scene.syncPlayers(snapshot.players);
      scene.syncProperties(snapshot.properties, snapshot.players);
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'TURN_CHANGED': {
      dom.modalBuy.hidden = true;
      dom.modalCard.hidden = true;
      scene.setActivePlayer(event.activePlayerId);
      const nextP = snapshot.players.find((p) => p.id === event.activePlayerId);
      if (event.extraTurn) {
        showToast(`${nextP?.name} lempar lagi (Dadu Kembar)!`, 'amber');
      }
      renderHUD();
      scheduleBotIfNeeded();
      return;
    }

    case 'GAME_OVER': {
      dom.modalBuy.hidden = true;
      dom.modalCard.hidden = true;
      sound.playVictory();
      renderHUD();
      openVictoryModal(snapshot);
      return;
    }

    case 'LAND_SETTLED':
    case 'CHAT':
    default: {
      renderHUD();
      scheduleBotIfNeeded();
    }
  }
}

// ==================== ACTION DISPATCH & BOT AI ====================

function isAuthoritative() {
  if (app.mode === 'online') return mp.isHost();
  return true;
}

function canControlActivePlayer() {
  if (!app.state || app.isAnimating) return false;
  const active = app.state.players[app.state.turnIndex];
  if (!active || active.isBot || active.bankrupt) return false;
  if (app.mode === 'online') return active.id === mp.myPlayerId;
  return true;
}

function getViewerPlayer() {
  if (!app.state) return null;
  if (app.mode === 'online') {
    return app.state.players.find((p) => p.id === mp.myPlayerId) || app.state.players[0];
  }
  if (app.mode === 'solo') {
    return app.state.players[0];
  }
  // Local pass & play: active player
  return app.state.players[app.state.turnIndex];
}

function dispatchAction(action, payload = {}) {
  if (!app.state) return;
  const active = app.state.players[app.state.turnIndex];
  const actorId = action === 'CHAT' ? getViewerPlayer()?.id : active?.id;
  if (!actorId) return;

  if (app.mode === 'online' && !mp.isHost()) {
    mp.sendActionToHost(action, payload);
    return;
  }

  handleAuthoritativeAction(actorId, action, payload);
}

function handleAuthoritativeAction(playerId, action, payload = {}) {
  if (!isAuthoritative()) return;

  switch (action) {
    case 'ROLL':
      engine.rollDice(playerId);
      break;
    case 'BUY':
      engine.buyPendingProperty(playerId);
      break;
    case 'SKIP_BUY':
      engine.skipBuy(playerId);
      break;
    case 'EXEC_CARD':
      engine.executePendingCard(playerId);
      break;
    case 'UPGRADE':
      engine.upgradeProperty(playerId, payload.tileIndex);
      break;
    case 'PAY_BAIL':
      engine.payJailBail(playerId);
      break;
    case 'USE_JAIL_CARD':
      engine.useJailCard(playerId);
      break;
    case 'END_TURN':
      engine.endTurn(playerId);
      break;
    case 'CHAT': {
      const sender = engine.getPlayer(playerId);
      engine.addChat(sender?.name || 'Pemain', payload.text);
      break;
    }
    default:
      break;
  }
}

function scheduleBotIfNeeded(delayMs = 760) {
  clearTimeout(app.botTimer);
  if (!app.inGame || !isAuthoritative() || app.isAnimating) return;

  const active = engine.getActivePlayer();
  if (!active || !active.isBot || active.bankrupt) return;
  if (engine.state.phase === 'ANIMATING' || engine.state.phase === 'GAME_OVER') return;

  app.botTimer = setTimeout(() => {
    if (!app.inGame || app.isAnimating) return;
    const decision = engine.decideBotAction();
    if (!decision) return;
    handleAuthoritativeAction(active.id, decision.action, decision);
  }, delayMs);
}

// ==================== HUD RENDERING ====================

function renderHUD() {
  if (!app.state) return;
  const st = app.state;
  const active = st.players[st.turnIndex];

  dom.hudPotAmount.textContent = `$${st.freeParkingPot}`;

  // Players list
  dom.hudPlayersList.innerHTML = st.players
    .map((p) => {
      const isTurn = active && p.id === active.id && st.phase !== 'GAME_OVER';
      const propCount = Object.values(st.properties).filter((pr) => pr.ownerId === p.id).length;
      return `
        <div class="player-card ${isTurn ? 'active-turn' : ''} ${p.bankrupt ? 'bankrupt' : ''}">
          <div class="player-card-top">
            <div class="player-avatar-badge" style="background:${p.color}28; border-color:${p.color}">
              ${getAnimalSvg(p.animal)}
            </div>
            <div class="player-meta">
              <div class="player-name-line">
                <span class="player-name">${escapeHtml(p.name)}</span>
                ${isTurn ? '<span class="turn-pill-mini">Giliran</span>' : ''}
              </div>
              <div class="player-sub">${getAnimalLabel(p.animal)}${p.isBot ? ' · Bot' : ''}</div>
            </div>
          </div>
          <div class="player-stats-row">
            <span class="player-cash num">$${p.cash.toLocaleString('en-US')}</span>
            <span class="player-props-count">${propCount} Properti</span>
          </div>
          ${
            p.inJail || p.jailCards > 0 || p.bankrupt
              ? `<div class="player-status-badges">
                  ${p.bankrupt ? '<span class="mini-status-badge">Bangkrut</span>' : ''}
                  ${p.inJail ? `<span class="mini-status-badge">Penjara (${p.jailTurns}/3)</span>` : ''}
                  ${p.jailCards > 0 ? `<span class="mini-status-badge card">Bebas Penjara ×${p.jailCards}</span>` : ''}
                </div>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  // Activity Log
  dom.gameLogFeed.innerHTML = st.logs
    .map(
      (entry) => `
      <div class="log-entry event-${entry.kind}">${escapeHtml(entry.text)}</div>
    `
    )
    .join('');
  dom.gameLogFeed.scrollTop = dom.gameLogFeed.scrollHeight;

  // Bottom Action Dock
  const myTurn = canControlActivePlayer();
  dom.turnDot.style.background = active?.color || '#E9A83B';

  if (st.phase === 'GAME_OVER') {
    const win = st.players.find((p) => p.id === st.winnerId);
    dom.turnStatusText.textContent = `Pemenang: ${win?.name || '-'}`;
  } else if (app.isAnimating) {
    dom.turnStatusText.textContent = `${active?.name} sedang melangkah...`;
  } else if (myTurn) {
    if (st.phase === 'WAIT_ROLL') {
      dom.turnStatusText.textContent = active.inJail
        ? `Giliran ${active.name} (Di Penjara)`
        : `Giliran ${active.name} — Lempar Dadu!`;
    } else if (st.phase === 'POST_ACTION') {
      dom.turnStatusText.textContent = st.canRollAgain
        ? 'Dadu Kembar! Klik lanjut untuk lempar lagi.'
        : 'Bangun properti atau akhiri giliran.';
    } else {
      dom.turnStatusText.textContent = `Giliran ${active.name}`;
    }
  } else {
    dom.turnStatusText.textContent = `Menunggu ${active?.name}...`;
  }

  // Dock button states
  const showRoll = myTurn && st.phase === 'WAIT_ROLL';
  const showEnd = myTurn && st.phase === 'POST_ACTION';

  dom.btnRollDice.hidden = !showRoll;
  dom.btnRollDice.disabled = !showRoll;
  dom.rollBtnLabel.textContent = active?.inJail ? 'Lempar (Cari Kembar)' : 'Lempar Dadu';

  dom.btnJailBail.hidden = !(myTurn && st.phase === 'WAIT_ROLL' && active?.inJail);
  dom.btnJailBail.disabled = !(active && active.cash >= JAIL_BAIL);

  dom.btnJailCard.hidden = !(myTurn && st.phase === 'WAIT_ROLL' && active?.inJail && active?.jailCards > 0);

  dom.btnEndTurn.hidden = !showEnd;
  dom.btnEndTurn.disabled = !showEnd;
  dom.btnEndTurn.querySelector('span').textContent = st.canRollAgain
    ? 'Lempar Lagi!'
    : 'Akhiri Giliran';
}

// ==================== MODALS & INSPECTOR ====================

function openBuyModal(tileIndex) {
  const tile = BOARD_TILES[tileIndex];
  const active = app.state?.players[app.state.turnIndex];
  if (!tile || !active) return;

  const groupInfo = tile.group ? COLOR_GROUPS[tile.group] : null;
  const bannerColor = groupInfo ? groupInfo.color : tile.accent || '#2B5E99';

  dom.buyDeedBanner.style.background = bannerColor;
  dom.buyDeedGroup.textContent = groupInfo ? groupInfo.name : 'BANDARA INTERNASIONAL';
  dom.buyDeedCode.textContent = tile.code;
  dom.buyModalTitle.textContent = tile.name;

  if (tile.type === 'country') {
    dom.buyLandmarkArt.src = getCountryArtDataUrl(tile.code);
    dom.buyLandmarkArt.alt = `Ilustrasi landmark ${tile.name}`;
    dom.buyArtWrap.hidden = false;
  } else {
    dom.buyArtWrap.hidden = true;
  }

  dom.buyPrice.textContent = `$${tile.price}`;
  dom.buyPlayerCash.textContent = `$${active.cash.toLocaleString('en-US')}`;

  if (tile.type === 'country') {
    dom.buyRentTable.innerHTML = `
      <div class="rent-row"><span>Sewa Dasar</span><strong class="num">$${tile.rents[0]}</strong></div>
      <div class="rent-row"><span>Sewa 1 Grup Lengkap</span><strong class="num">$${tile.rents[0] * 2}</strong></div>
      <div class="rent-row"><span>1 Rumah / 2 Rumah / 3 Rumah</span><strong class="num">$${tile.rents[1]} / $${tile.rents[2]} / $${tile.rents[3]}</strong></div>
      <div class="rent-row"><span>Hotel</span><strong class="num">$${tile.rents[4]}</strong></div>
      <div class="rent-row"><span>Biaya Bangun per Level</span><strong class="num">$${tile.houseCost}</strong></div>
    `;
  } else {
    dom.buyRentTable.innerHTML = `
      <div class="rent-row"><span>Sewa (1 Bandara)</span><strong class="num">$${tile.rents[0]}</strong></div>
      <div class="rent-row"><span>Sewa (2 Bandara)</span><strong class="num">$${tile.rents[1]}</strong></div>
    `;
  }

  dom.btnConfirmBuy.disabled = active.cash < tile.price;
  dom.modalBuy.hidden = false;
}

function openChanceCardModal(card, activePlayer) {
  if (!card) return;
  const isTakdir = card.deck === 'takdir';
  dom.cardBackType.textContent = isTakdir ? 'KARTU TAKDIR' : 'KARTU KESEMPATAN';
  dom.chanceCardType.textContent = isTakdir ? 'KARTU TAKDIR' : 'KARTU KESEMPATAN';
  dom.chanceCardBadge.textContent = card.badge || '命';
  dom.chanceCardTitle.textContent = card.title;
  dom.chanceCardDesc.textContent = card.desc;

  const canAct = canControlActivePlayer();
  dom.btnCloseCard.disabled = !canAct;
  dom.btnCloseCard.textContent = canAct
    ? 'Jalankan Perintah'
    : `Menunggu ${activePlayer?.name || 'pemain'}...`;

  dom.chanceFlipCard.classList.remove('flipped');
  dom.modalCard.hidden = false;

  setTimeout(() => {
    sound.playCardFlip();
    dom.chanceFlipCard.classList.add('flipped');
  }, 240);
}

function renderPropsModal() {
  const viewer = getViewerPlayer();
  if (!viewer || !app.state) return;

  const active = app.state.players[app.state.turnIndex];
  const canUpgradeNow =
    canControlActivePlayer() &&
    active?.id === viewer.id &&
    (app.state.phase === 'WAIT_ROLL' || app.state.phase === 'POST_ACTION');

  const owned = Object.entries(app.state.properties)
    .filter(([, prop]) => prop.ownerId === viewer.id)
    .map(([idx, prop]) => ({ tile: BOARD_TILES[Number(idx)], prop }));

  if (owned.length === 0) {
    dom.propsListContainer.innerHTML = `
      <div class="empty-props">
        Kamu belum memiliki negara atau bandara. Mendaratlah di negara kosong untuk mulai membeli!
      </div>
    `;
    return;
  }

  dom.propsListContainer.innerHTML = owned
    .map(({ tile, prop }) => {
      const group = tile.group ? COLOR_GROUPS[tile.group] : null;
      const color = group ? group.color : tile.accent || '#3B82C4';
      const levelText =
        tile.type === 'airport'
          ? 'Bandara'
          : prop.level === 0
            ? 'Tanah'
            : prop.level === 4
              ? 'Hotel ★'
              : `${prop.level} Rumah`;

      const currentRent = computeRentFromSnapshot(app.state, tile.index);
      const canBuild =
        tile.type === 'country' &&
        prop.level < 4 &&
        canUpgradeNow &&
        viewer.cash >= tile.houseCost;

      const nextLabel = prop.level === 3 ? 'Bangun Hotel' : 'Bangun Rumah';

      return `
        <div class="prop-manage-card">
          <div class="prop-card-head">
            <div class="prop-title-wrap">
              <span class="prop-color-dot" style="background:${color}"></span>
              <span>${escapeHtml(tile.name)}</span>
            </div>
            <span class="prop-level-tag">${levelText}</span>
          </div>
          <div class="prop-rent-info">
            <span>Sewa saat ini</span>
            <strong class="num" style="color:var(--surface-washi)">$${currentRent}</strong>
          </div>
          ${
            tile.type === 'country'
              ? prop.level >= 4
                ? `<button class="btn btn-ghost btn-sm" disabled>Level Maksimal (Hotel)</button>`
                : `<button class="btn btn-accent btn-sm btn-upgrade-prop" data-tile="${tile.index}" ${canBuild ? '' : 'disabled'}>
                    ${nextLabel} ($${tile.houseCost})
                  </button>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  dom.propsListContainer.querySelectorAll('.btn-upgrade-prop').forEach((btn) => {
    btn.addEventListener('click', () => {
      dispatchAction('UPGRADE', { tileIndex: Number(btn.dataset.tile) });
    });
  });
}

function showTileInspector(tileIndex) {
  const tile = BOARD_TILES[tileIndex];
  if (!tile) return;

  const prop = app.state?.properties?.[tileIndex];
  const owner = prop ? app.state.players.find((p) => p.id === prop.ownerId) : null;
  const group = tile.group ? COLOR_GROUPS[tile.group] : null;
  const bandColor = group ? group.color : tile.accent || '#3B82C4';

  let rowsHtml = '';
  if (tile.type === 'country') {
    const levelLabel = !prop
      ? 'Belum dimiliki'
      : prop.level === 0
        ? 'Tanah'
        : prop.level === 4
          ? 'Hotel'
          : `${prop.level} Rumah`;
    rowsHtml = `
      <div class="inspector-row"><span>Harga</span><strong class="num">$${tile.price}</strong></div>
      <div class="inspector-row"><span>Sewa Dasar</span><strong class="num">$${tile.rents[0]}</strong></div>
      <div class="inspector-row"><span>Sewa Hotel</span><strong class="num">$${tile.rents[4]}</strong></div>
      <div class="inspector-row"><span>Pemilik</span><strong>${owner ? escapeHtml(owner.name) : '-'}</strong></div>
      <div class="inspector-row"><span>Status</span><strong>${levelLabel}</strong></div>
    `;
  } else if (tile.type === 'airport') {
    rowsHtml = `
      <div class="inspector-row"><span>Harga</span><strong class="num">$${tile.price}</strong></div>
      <div class="inspector-row"><span>Sewa (1 / 2 Bandara)</span><strong class="num">$${tile.rents[0]} / $${tile.rents[1]}</strong></div>
      <div class="inspector-row"><span>Pemilik</span><strong>${owner ? escapeHtml(owner.name) : '-'}</strong></div>
    `;
  } else {
    rowsHtml = `<div class="inspector-row"><span>Efek</span><strong>${escapeHtml(tile.sub || tile.name)}</strong></div>`;
  }

  const artHtml =
    tile.type === 'country'
      ? `<img class="inspector-art-img" src="${getCountryArtDataUrl(tile.code)}" alt="Landmark ${escapeHtml(tile.name)}" />`
      : '';

  dom.inspectorContent.innerHTML = `
    <div class="inspector-band" style="background:${bandColor}"></div>
    ${artHtml}
    <h4 class="inspector-name">${escapeHtml(tile.name)}</h4>
    <p class="inspector-sub">${group ? group.name : tile.code}</p>
    <div class="inspector-rows">${rowsHtml}</div>
  `;
  dom.tileInspector.hidden = false;
}

function openVictoryModal(snapshot) {
  const winner = snapshot.players.find((p) => p.id === snapshot.winnerId);
  dom.victoryTitle.textContent = winner ? winner.name : 'Pemenang';
  dom.victorySummary.textContent = `${winner?.name || 'Pemenang'} berhasil bertahan terakhir dan menguasai KuniPoly!`;

  const ranked = [...snapshot.players].sort((a, b) => {
    if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
    return b.cash - a.cash;
  });

  dom.victoryStandings.innerHTML = ranked
    .map(
      (p, i) => `
      <div class="standing-row">
        <span>#${i + 1} ${escapeHtml(p.name)} (${getAnimalLabel(p.animal)})</span>
        <span class="num">${p.bankrupt ? 'Bangkrut' : `$${p.cash.toLocaleString('en-US')}`}</span>
      </div>
    `
    )
    .join('');

  dom.modalVictory.hidden = false;
}

// ==================== FLOATING TOAST & HELPERS ====================

function showToast(text, tone = 'info') {
  const el = document.createElement('div');
  el.className = `float-toast ${tone}`;
  el.textContent = text;
  dom.floatingFx.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function getAnimalLabel(id) {
  return ANIMALS.find((a) => a.id === id)?.name || 'Hewan';
}

function computeRentFromSnapshot(snapshot, tileIndex) {
  const tile = BOARD_TILES[tileIndex];
  const prop = snapshot.properties[tileIndex];
  if (!tile || !prop) return 0;
  if (tile.type === 'airport') {
    const cnt = BOARD_TILES.filter(
      (t) => t.type === 'airport' && snapshot.properties[t.index]?.ownerId === prop.ownerId
    ).length;
    return tile.rents[Math.max(0, cnt - 1)] || tile.rents[0];
  }
  const base = tile.rents[prop.level] || tile.rents[0];
  if (prop.level === 0 && tile.group) {
    const allOwned = BOARD_TILES.filter((t) => t.group === tile.group).every(
      (t) => snapshot.properties[t.index]?.ownerId === prop.ownerId
    );
    if (allOwned) return base * 2;
  }
  return base;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==================== CHANCE HUD & MUSIC JUKEBOX ====================

function updateChanceHudWidget(card, activePlayer) {
  if (!card) return;
  const deckLabel = card.deck === 'takdir' ? 'KARTU TAKDIR' : 'KARTU KESEMPATAN';
  dom.chanceHudEyebrow.textContent = `${deckLabel} · ${activePlayer?.name || ''}`;
  dom.chanceHudTitle.textContent = card.title;
  dom.chanceHudDesc.textContent = card.desc;
  dom.chanceHudWidget.classList.remove('pulse');
  void dom.chanceHudWidget.offsetWidth;
  dom.chanceHudWidget.classList.add('pulse');
  setTimeout(() => dom.chanceHudWidget.classList.remove('pulse'), 2400);
}

function renderDeckListModal() {
  dom.deckListGrid.innerHTML = COMMAND_CARDS.map((c) => {
    const isTakdir = c.deck === 'takdir';
    return `
      <div class="prop-manage-card">
        <div class="prop-card-head">
          <div class="prop-title-wrap">
            <span class="prop-color-dot" style="background:${isTakdir ? '#E04738' : '#EBAA36'}"></span>
            <span>${escapeHtml(c.title)}</span>
          </div>
          <span class="prop-level-tag">${isTakdir ? 'Takdir' : 'Kesempatan'}</span>
        </div>
        <p style="margin:0;font-size:0.78rem;color:var(--text-muted);line-height:1.45">${escapeHtml(c.desc)}</p>
      </div>
    `;
  }).join('');
}

function renderMusicQueue(musicState) {
  const { queue, currentIndex, currentTrack, isPlaying } = musicState;

  if (queue.length > 0) {
    dom.musicQueueBadge.hidden = false;
    dom.musicQueueBadge.textContent = String(queue.length);
  } else {
    dom.musicQueueBadge.hidden = true;
    dom.musicPlayerMount.innerHTML =
      '<div class="music-empty-player">Tempel link YouTube atau Spotify di atas untuk memutar musik bebas selama main.</div>';
  }

  dom.btnMusicPrev.disabled = queue.length < 2;
  dom.btnMusicNext.disabled = queue.length < 2;
  const isYt = currentTrack?.source === 'youtube';
  dom.btnMusicPlayPause.disabled = !isYt;
  dom.btnMusicPlayPause.textContent = isYt
    ? isPlaying
      ? 'Pause'
      : 'Play'
    : currentTrack?.source === 'spotify'
      ? 'Kontrol di Spotify'
      : 'Play / Pause';

  dom.musicQueueList.innerHTML = queue
    .map(
      (item, idx) => `
      <li class="music-queue-item ${idx === currentIndex ? 'playing' : ''}">
        <span class="music-source-tag ${item.source}">${item.source === 'youtube' ? 'YT' : 'SP'}</span>
        <button type="button" class="music-track-btn" data-play-idx="${idx}" title="${escapeHtml(item.title)}">
          ${idx === currentIndex ? '▶ ' : ''}${escapeHtml(item.title)}
        </button>
        <button type="button" class="music-remove-btn" data-remove-idx="${idx}" aria-label="Hapus dari antrian">&times;</button>
      </li>
    `
    )
    .join('');

  dom.musicQueueList.querySelectorAll('[data-play-idx]').forEach((btn) => {
    btn.addEventListener('click', () => jukebox.playIndex(Number(btn.dataset.playIdx)));
  });
  dom.musicQueueList.querySelectorAll('[data-remove-idx]').forEach((btn) => {
    btn.addEventListener('click', () => jukebox.removeAt(Number(btn.dataset.removeIdx)));
  });
}

// ==================== BIND HUD BUTTONS ====================

function bindHudEvents() {
  // Music Jukebox Controls
  dom.btnToggleMusic.addEventListener('click', () => {
    const opening = dom.musicDrawer.hidden;
    dom.musicDrawer.hidden = !opening;
    dom.btnToggleMusic.setAttribute('aria-expanded', String(opening));
  });
  dom.btnCloseMusic.addEventListener('click', () => {
    dom.musicDrawer.hidden = true;
    dom.btnToggleMusic.setAttribute('aria-expanded', 'false');
  });
  dom.musicAddForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    dom.musicError.hidden = true;
    const url = dom.musicUrlInput.value.trim();
    if (!url) return;
    try {
      await jukebox.addUrl(url);
      dom.musicUrlInput.value = '';
      showToast('Lagu ditambahkan ke antrian musik!', 'positive');
    } catch (err) {
      dom.musicError.textContent = err.message;
      dom.musicError.hidden = false;
    }
  });
  document.querySelectorAll('.preset-chip').forEach((btn) => {
    btn.addEventListener('click', async () => {
      dom.musicError.hidden = true;
      try {
        await jukebox.addUrl(btn.dataset.url, btn.dataset.title);
        showToast(`Ditambahkan: ${btn.dataset.title}`, 'amber');
      } catch (err) {
        dom.musicError.textContent = err.message;
        dom.musicError.hidden = false;
      }
    });
  });
  dom.btnMusicPrev.addEventListener('click', () => jukebox.prev());
  dom.btnMusicNext.addEventListener('click', () => jukebox.next());
  dom.btnMusicPlayPause.addEventListener('click', () => jukebox.togglePlayPause());

  // Chance Deck Reference Modal
  dom.btnOpenDeckList.addEventListener('click', () => {
    renderDeckListModal();
    dom.modalDeckList.hidden = false;
  });
  dom.btnCloseDeckList.addEventListener('click', () => {
    dom.modalDeckList.hidden = true;
  });
  dom.modalDeckList.addEventListener('click', (e) => {
    if (e.target === dom.modalDeckList) dom.modalDeckList.hidden = true;
  });

  dom.btnRollDice.addEventListener('click', () => dispatchAction('ROLL'));
  dom.btnJailBail.addEventListener('click', () => dispatchAction('PAY_BAIL'));
  dom.btnJailCard.addEventListener('click', () => dispatchAction('USE_JAIL_CARD'));
  dom.btnEndTurn.addEventListener('click', () => dispatchAction('END_TURN'));

  dom.btnConfirmBuy.addEventListener('click', () => dispatchAction('BUY'));
  dom.btnSkipBuy.addEventListener('click', () => dispatchAction('SKIP_BUY'));
  dom.btnCloseCard.addEventListener('click', () => dispatchAction('EXEC_CARD'));

  dom.btnManageProps.addEventListener('click', () => {
    renderPropsModal();
    dom.modalProps.hidden = false;
  });
  dom.btnCloseProps.addEventListener('click', () => { dom.modalProps.hidden = true; });
  dom.modalProps.addEventListener('click', (e) => {
    if (e.target === dom.modalProps) dom.modalProps.hidden = true;
  });

  dom.btnRules.addEventListener('click', () => { dom.modalRules.hidden = false; });
  dom.btnCloseRules.addEventListener('click', () => { dom.modalRules.hidden = true; });
  dom.modalRules.addEventListener('click', (e) => {
    if (e.target === dom.modalRules) dom.modalRules.hidden = true;
  });

  dom.btnCloseInspector.addEventListener('click', () => { dom.tileInspector.hidden = true; });

  dom.btnCamMode.addEventListener('click', () => {
    const mode = scene.cycleCameraMode();
    const names = { isometric: 'Isometrik', follow: 'Ikuti Bidak', topdown: 'Atas' };
    dom.camModeLabel.textContent = names[mode] || mode;
  });

  dom.btnToggleSound.addEventListener('click', () => {
    app.soundOn = !app.soundOn;
    sound.setEnabled(app.soundOn);
    dom.iconSoundOn.hidden = !app.soundOn;
    dom.iconSoundOff.hidden = app.soundOn;
    dom.btnToggleSound.setAttribute('aria-pressed', String(app.soundOn));
  });

  dom.btnToggleLog.addEventListener('click', () => {
    dom.hudLogPanel.classList.toggle('collapsed');
  });

  dom.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const txt = dom.chatInput.value.trim();
    if (!txt) return;
    dom.chatInput.value = '';
    dispatchAction('CHAT', { text: txt });
  });

  dom.btnExitGame.addEventListener('click', () => {
    if (confirm('Keluar dari permainan dan kembali ke Lobby?')) {
      exitToLobby();
    }
  });

  dom.btnVictoryLobby.addEventListener('click', () => exitToLobby());
}

// ==================== BOOTSTRAP ====================
initLobbyUI();
bindHudEvents();
