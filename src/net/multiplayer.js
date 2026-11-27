// ==========================================================================
// KuniPoly — Host-Authoritative WebRTC Multiplayer via PeerJS
// Supports 2-4 Players (Standard 28 Tiles) AND 2-8 Players (Mega 36 Tiles)!
// ==========================================================================

import { PLAYER_COLORS, ANIMALS } from '../data/boardData.js';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode() {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return `KUNI-${code}`;
}

function roomCodeToPeerId(code) {
  const clean = String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const suffix = clean.startsWith('KUNI-') ? clean.slice(5) : clean;
  return `kunipoly-v1-${suffix.toLowerCase()}`;
}

export class MultiplayerManager {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.peer = null;
    this.role = null; // 'host' | 'guest'
    this.roomCode = null;
    this.myPlayerId = null;
    this.maxPlayers = 4; // 4 (28 tiles) or 8 (36 tiles)
    this.boardSize = 28;

    this.connections = new Map();
    this.lobbyPlayers = [];
    this.hostConn = null;
  }

  isActive() {
    return Boolean(this.peer && !this.peer.destroyed);
  }

  isHost() {
    return this.role === 'host';
  }

  destroy() {
    this.connections.forEach((c) => {
      try { c.close(); } catch (_) {}
    });
    this.connections.clear();
    if (this.hostConn) {
      try { this.hostConn.close(); } catch (_) {}
      this.hostConn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
    this.role = null;
    this.roomCode = null;
    this.myPlayerId = null;
    this.lobbyPlayers = [];
  }

  _nextFreePlayerId() {
    const used = new Set(this.lobbyPlayers.map((p) => p.id));
    for (let i = 2; i <= this.maxPlayers; i++) {
      if (!used.has(`p${i}`)) return `p${i}`;
    }
    return `p${this.lobbyPlayers.length + 1}`;
  }

  // ==================== HOST ====================

  createRoom(hostProfile, maxPlayers = 4) {
    return new Promise((resolve, reject) => {
      if (typeof window.Peer !== 'function') {
        reject(new Error('PeerJS belum termuat. Cek koneksi internet kamu.'));
        return;
      }

      this.destroy();
      const cap = maxPlayers >= 8 ? 8 : 4;
      this.maxPlayers = cap;
      this.boardSize = cap >= 8 ? 36 : 28;

      const code = generateRoomCode();
      const peerId = roomCodeToPeerId(code);
      this.role = 'host';
      this.roomCode = code;
      this.myPlayerId = 'p1';

      this.lobbyPlayers = [
        {
          id: 'p1',
          name: hostProfile.name || 'Host',
          animal: hostProfile.animal || 'neko',
          color: hostProfile.color || PLAYER_COLORS[0].hex,
          isHost: true,
          isBot: false,
        },
      ];

      const peer = new window.Peer(peerId, { debug: 0 });
      this.peer = peer;

      const timeout = setTimeout(() => {
        reject(new Error('Gagal terhubung ke server signaling PeerJS (timeout).'));
      }, 12000);

      peer.on('open', () => {
        clearTimeout(timeout);
        this.callbacks.onLobbyUpdate?.(
          this.lobbyPlayers,
          this.roomCode,
          this.myPlayerId,
          true,
          this.maxPlayers,
          this.boardSize
        );
        resolve({ roomCode: this.roomCode, playerId: this.myPlayerId, maxPlayers: this.maxPlayers });
      });

      peer.on('connection', (conn) => this._handleIncomingGuest(conn));

      peer.on('error', (err) => {
        clearTimeout(timeout);
        const msg =
          err.type === 'unavailable-id'
            ? 'Kode room bentrok, silakan klik Buat Room lagi.'
            : `Koneksi multiplayer bermasalah: ${err.message || err.type}`;
        this.callbacks.onError?.(msg);
        reject(new Error(msg));
      });
    });
  }

  _handleIncomingGuest(conn) {
    conn.on('data', (msg) => {
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'HELLO') {
        if (this.lobbyPlayers.length >= this.maxPlayers) {
          conn.send({
            type: 'REJECT',
            reason: `Room sudah penuh (maksimal ${this.maxPlayers} pemain).`,
          });
          setTimeout(() => conn.close(), 250);
          return;
        }

        const assignedId = this._nextFreePlayerId();
        const usedColors = new Set(this.lobbyPlayers.map((p) => p.color));
        let chosenColor = msg.profile?.color || PLAYER_COLORS[this.lobbyPlayers.length % PLAYER_COLORS.length].hex;
        if (usedColors.has(chosenColor)) {
          const free = PLAYER_COLORS.find((c) => !usedColors.has(c.hex));
          if (free) chosenColor = free.hex;
        }

        const guestEntry = {
          id: assignedId,
          name: (msg.profile?.name || `Pemain ${this.lobbyPlayers.length + 1}`).slice(0, 16),
          animal: msg.profile?.animal || ANIMALS[this.lobbyPlayers.length % ANIMALS.length].id,
          color: chosenColor,
          isHost: false,
          isBot: false,
        };

        this.connections.set(assignedId, conn);
        this.lobbyPlayers.push(guestEntry);

        conn.send({
          type: 'WELCOME',
          yourId: assignedId,
          roomCode: this.roomCode,
          maxPlayers: this.maxPlayers,
          boardSize: this.boardSize,
          lobbyPlayers: this.lobbyPlayers,
        });
        this._broadcastLobby();

        conn.on('close', () => {
          this.connections.delete(assignedId);
          this.lobbyPlayers = this.lobbyPlayers.filter((p) => p.id !== assignedId);
          this._broadcastLobby();
          this.callbacks.onDisconnected?.(assignedId, guestEntry.name);
        });
        return;
      }

      if (msg.type === 'PROFILE_UPDATE') {
        const target = this.lobbyPlayers.find((p) => p.id === msg.playerId);
        if (target) {
          if (msg.profile?.name) target.name = msg.profile.name.slice(0, 16);
          if (msg.profile?.animal) target.animal = msg.profile.animal;
          if (msg.profile?.color) target.color = msg.profile.color;
          this._broadcastLobby();
        }
        return;
      }

      if (msg.type === 'ACTION') {
        this.callbacks.onRemoteAction?.(msg.playerId, msg.action, msg.payload);
      }
    });
  }

  updateHostProfile(profile) {
    if (this.role === 'host') {
      const host = this.lobbyPlayers.find((p) => p.id === 'p1');
      if (host) {
        host.name = (profile.name || 'Host').slice(0, 16);
        host.animal = profile.animal || host.animal;
        host.color = profile.color || host.color;
        this._broadcastLobby();
      }
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'PROFILE_UPDATE',
        playerId: this.myPlayerId,
        profile,
      });
    }
  }

  addBotToOnlineLobby() {
    if (this.role !== 'host' || this.lobbyPlayers.length >= this.maxPlayers) return;
    const botId = this._nextFreePlayerId();
    const usedColors = new Set(this.lobbyPlayers.map((p) => p.color));
    const usedAnimals = new Set(this.lobbyPlayers.map((p) => p.animal));
    const freeColor =
      PLAYER_COLORS.find((c) => !usedColors.has(c.hex)) ||
      PLAYER_COLORS[this.lobbyPlayers.length % PLAYER_COLORS.length];
    const freeAnimal =
      ANIMALS.find((a) => !usedAnimals.has(a.id)) ||
      ANIMALS[this.lobbyPlayers.length % ANIMALS.length];

    this.lobbyPlayers.push({
      id: botId,
      name: `Bot ${freeAnimal.name}`,
      animal: freeAnimal.id,
      color: freeColor.hex,
      isHost: false,
      isBot: true,
    });
    this._broadcastLobby();
  }

  _broadcastLobby() {
    this.callbacks.onLobbyUpdate?.(
      this.lobbyPlayers,
      this.roomCode,
      this.myPlayerId,
      true,
      this.maxPlayers,
      this.boardSize
    );
    this.broadcast({
      type: 'LOBBY_UPDATE',
      lobbyPlayers: this.lobbyPlayers,
      maxPlayers: this.maxPlayers,
      boardSize: this.boardSize,
    });
  }

  broadcast(packet) {
    if (this.role !== 'host') return;
    this.connections.forEach((conn) => {
      if (conn.open) {
        try { conn.send(packet); } catch (_) {}
      }
    });
  }

  broadcastGameStart(state) {
    this.broadcast({ type: 'GAME_START', state });
  }

  broadcastSync(event, state) {
    this.broadcast({ type: 'SYNC', event, state });
  }

  // ==================== GUEST ====================

  joinRoom(rawCode, guestProfile) {
    return new Promise((resolve, reject) => {
      if (typeof window.Peer !== 'function') {
        reject(new Error('PeerJS belum termuat. Cek koneksi internet kamu.'));
        return;
      }

      const normalized = String(rawCode || '').trim().toUpperCase();
      if (!normalized || normalized.length < 4) {
        reject(new Error('Masukkan kode room yang valid (contoh: KUNI-4829).'));
        return;
      }

      this.destroy();
      this.role = 'guest';
      const targetPeerId = roomCodeToPeerId(normalized);
      const peer = new window.Peer(undefined, { debug: 0 });
      this.peer = peer;

      let settled = false;
      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.destroy();
          reject(new Error('Room tidak ditemukan atau Host sedang offline.'));
        }
      }, 12000);

      peer.on('open', () => {
        const conn = peer.connect(targetPeerId, { reliable: true });
        this.hostConn = conn;

        conn.on('open', () => {
          conn.send({ type: 'HELLO', profile: guestProfile });
        });

        conn.on('data', (msg) => {
          if (!msg || typeof msg !== 'object') return;

          if (msg.type === 'REJECT') {
            clearTimeout(timeout);
            if (!settled) {
              settled = true;
              this.destroy();
              reject(new Error(msg.reason || 'Tidak bisa bergabung ke room.'));
            }
            return;
          }

          if (msg.type === 'WELCOME') {
            clearTimeout(timeout);
            this.myPlayerId = msg.yourId;
            this.roomCode = msg.roomCode;
            this.maxPlayers = msg.maxPlayers || 4;
            this.boardSize = msg.boardSize || 28;
            this.lobbyPlayers = msg.lobbyPlayers || [];
            this.callbacks.onLobbyUpdate?.(
              this.lobbyPlayers,
              this.roomCode,
              this.myPlayerId,
              false,
              this.maxPlayers,
              this.boardSize
            );
            if (!settled) {
              settled = true;
              resolve({ roomCode: this.roomCode, playerId: this.myPlayerId });
            }
            return;
          }

          if (msg.type === 'LOBBY_UPDATE') {
            this.lobbyPlayers = msg.lobbyPlayers || [];
            if (msg.maxPlayers) this.maxPlayers = msg.maxPlayers;
            if (msg.boardSize) this.boardSize = msg.boardSize;
            this.callbacks.onLobbyUpdate?.(
              this.lobbyPlayers,
              this.roomCode,
              this.myPlayerId,
              false,
              this.maxPlayers,
              this.boardSize
            );
            return;
          }

          if (msg.type === 'GAME_START') {
            this.callbacks.onGameStart?.(msg.state);
            return;
          }

          if (msg.type === 'SYNC') {
            this.callbacks.onSync?.(msg.event, msg.state);
          }
        });

        conn.on('close', () => {
          this.callbacks.onDisconnected?.('host', 'Host');
        });

        conn.on('error', () => {
          if (!settled) {
            clearTimeout(timeout);
            settled = true;
            reject(new Error('Gagal menyambung ke Host.'));
          }
        });
      });

      peer.on('error', (err) => {
        if (!settled) {
          clearTimeout(timeout);
          settled = true;
          reject(new Error(`Room tidak dapat dihubungi (${err.type || 'error'}).`));
        }
      });
    });
  }

  sendActionToHost(action, payload = {}) {
    if (this.role !== 'guest' || !this.hostConn?.open) return;
    this.hostConn.send({
      type: 'ACTION',
      playerId: this.myPlayerId,
      action,
      payload,
    });
  }
}
