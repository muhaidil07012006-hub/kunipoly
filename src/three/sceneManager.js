// ==========================================================================
// KuniPoly 3D World — Modern Japanese Environment + 28-Tile World Board
// Features: Fuji silhouette, Torii gate, glowing Chochin lanterns, drifting Sakura petals,
// 3D animal pawns with parabolic hop & idle breathing, 3D bouncing dice, pop-in houses/hotels.
// ==========================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BOARD_TILES } from '../data/boardData.js';
import { createAnimalPawn } from './animalFactory.js';
import {
  createTileTexture,
  createCenterBoardTexture,
  createDiceMaterials,
} from './boardTextures.js';

const TILE_SIZE = 2.05;
const GRID_N = 8; // 8x8 perimeter = 28 tiles (indices 0..27)
const BOARD_SPAN = GRID_N * TILE_SIZE;
const BOARD_HALF = BOARD_SPAN / 2;

function tileIndexToGrid(index) {
  const i = ((index % 28) + 28) % 28;
  if (i <= 7) return { col: 7 - i, row: 7, rotY: 0 };
  if (i <= 14) return { col: 0, row: 7 - (i - 7), rotY: -Math.PI / 2 };
  if (i <= 21) return { col: i - 14, row: 0, rotY: Math.PI };
  return { col: 7, row: i - 21, rotY: Math.PI / 2 };
}

function tileIndexToWorld(index) {
  const { col, row, rotY } = tileIndexToGrid(index);
  const x = (col - (GRID_N - 1) / 2) * TILE_SIZE;
  const z = (row - (GRID_N - 1) / 2) * TILE_SIZE;
  return { x, z, rotY };
}

// Target Euler rotation so the requested dice number faces straight UP (+Y)
// Matches faceNumbers = [3, 4, 1, 6, 2, 5] for [+x, -x, +y, -y, +z, -z]
function getDiceTargetEuler(val) {
  switch (val) {
    case 1: return new THREE.Euler(0, 0, 0);
    case 6: return new THREE.Euler(Math.PI, 0, 0);
    case 2: return new THREE.Euler(-Math.PI / 2, 0, 0);
    case 5: return new THREE.Euler(Math.PI / 2, 0, 0);
    case 3: return new THREE.Euler(0, 0, Math.PI / 2);
    case 4: return new THREE.Euler(0, 0, -Math.PI / 2);
    default: return new THREE.Euler(0, 0, 0);
  }
}

export class SceneManager {
  constructor(container, { onTileClick } = {}) {
    this.container = container;
    this.onTileClick = onTileClick;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f1626);
    this.scene.fog = new THREE.FogExp2(0x0f1626, 0.012);

    this.camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      180
    );
    this.camera.position.set(0, 17.5, 19.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.maxPolarAngle = Math.PI / 2.25;
    this.controls.minPolarAngle = 0.28;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 36;
    this.controls.target.set(0, 0, 0);

    this.cameraMode = 'isometric'; // 'isometric' | 'follow' | 'topdown'
    this.cameraGoalPos = null;
    this.cameraGoalTarget = new THREE.Vector3(0, 0, 0);

    this.tileMeshes = [];
    this.tileExtras = new Map(); // tileIndex -> { ownerMesh, buildingsGroup }
    this.pawns = new Map(); // playerId -> THREE.Group
    this.pawnPositions = new Map(); // playerId -> tileIndex
    this.sakuraPetals = [];
    this.lanternLights = [];
    this.ripples = [];
    this.popAnimations = [];
    this.diceMeshes = [];

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this._buildLights();
    this._buildJapaneseAtmosphere();
    this._buildWorldBoard();
    this._buildDice();

    this._bindEvents();
    this._animate();
  }

  _buildLights() {
    const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x1c1724, 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e2, 1.35);
    key.position.set(11, 22, 13);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.near = 4;
    key.shadow.camera.far = 52;
    const d = 14;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    // Soft cool moonlight rim from behind Mount Fuji
    const rim = new THREE.DirectionalLight(0x7aa4f0, 0.55);
    rim.position.set(-14, 12, -18);
    this.scene.add(rim);
  }

  _buildJapaneseAtmosphere() {
    // 1. Calm Indigo Reflecting Pond / Zen Floor far below the floating board
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(72, 48),
      new THREE.MeshStandardMaterial({
        color: 0x0b101b,
        roughness: 0.35,
        metalness: 0.45,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // 2. Distant Full Moon Glow
    const moon = new THREE.Mesh(
      new THREE.CircleGeometry(5.6, 36),
      new THREE.MeshBasicMaterial({ color: 0xfbe9c6, fog: false })
    );
    moon.position.set(-13, 16, -42);
    this.scene.add(moon);

    const moonHalo = new THREE.Mesh(
      new THREE.CircleGeometry(9.2, 36),
      new THREE.MeshBasicMaterial({
        color: 0xe9a83b,
        transparent: true,
        opacity: 0.12,
        fog: false,
      })
    );
    moonHalo.position.set(-13, 16, -42.2);
    this.scene.add(moonHalo);

    // 3. Distant Stylized Mount Fuji + Snow Cap
    const fujiGroup = new THREE.Group();
    const fujiBody = new THREE.Mesh(
      new THREE.ConeGeometry(13.5, 11.5, 28),
      new THREE.MeshStandardMaterial({ color: 0x223250, roughness: 0.85 })
    );
    fujiBody.position.set(0, 4.2, 0);
    fujiGroup.add(fujiBody);

    const fujiSnow = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, 3.85, 28),
      new THREE.MeshStandardMaterial({
        color: 0xeaf0fa,
        emissive: 0x3b4d70,
        emissiveIntensity: 0.25,
        roughness: 0.55,
      })
    );
    fujiSnow.position.set(0, 8.15, 0);
    fujiGroup.add(fujiSnow);

    fujiGroup.position.set(6.5, -2.2, -26.5);
    this.scene.add(fujiGroup);

    // Layered side ridges
    const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x121a2b, roughness: 0.95 });
    [[-22, -32, 12, 7.5], [25, -31, 13, 8.2]].forEach(([x, z, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 16), ridgeMat);
      m.position.set(x, -2.2 + h / 2, z);
      this.scene.add(m);
    });

    // 4. Stylized Vermilion Torii Gate framing the distant horizon
    const torii = new THREE.Group();
    const vermilionMat = new THREE.MeshStandardMaterial({ color: 0xd64536, roughness: 0.45 });
    const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x1b202b, roughness: 0.55 });

    [-3.6, 3.6].forEach((x) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 7.2, 14), vermilionMat);
      pillar.position.set(x, 1.4, 0);
      torii.add(pillar);
    });

    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.55, 0.8), vermilionMat);
    kasagi.position.set(0, 5.1, 0);
    torii.add(kasagi);

    const kasagiCap = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.28, 0.92), darkRoofMat);
    kasagiCap.position.set(0, 5.45, 0);
    torii.add(kasagiCap);

    const nuki = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.42, 0.55), vermilionMat);
    nuki.position.set(0, 3.7, 0);
    torii.add(nuki);

    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.58), darkRoofMat);
    plaque.position.set(0, 4.4, 0);
    torii.add(plaque);

    torii.position.set(0, -1.5, -16.8);
    this.scene.add(torii);

    // 5. Four Corner Chochin Lantern Posts around the board (Warm Amber Glow)
    const postMat = new THREE.MeshStandardMaterial({ color: 0x201a1b, roughness: 0.55 });
    const lanternPaper = new THREE.MeshStandardMaterial({
      color: 0xffd28a,
      emissive: 0xf08c2b,
      emissiveIntensity: 1.5,
      roughness: 0.4,
    });
    const cornerDist = BOARD_HALF + 2.3;
    [
      [-cornerDist, -cornerDist],
      [cornerDist, -cornerDist],
      [-cornerDist, cornerDist],
      [cornerDist, cornerDist],
    ].forEach(([lx, lz], idx) => {
      const group = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.8, 10), postMat);
      post.position.y = 0.6;
      group.add(post);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.1), postMat);
      arm.position.set(lx > 0 ? -0.32 : 0.32, 2.45, 0);
      group.add(arm);

      const lantern = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.45, 8, 14), lanternPaper);
      lantern.position.set(lx > 0 ? -0.62 : 0.62, 1.9, 0);
      group.add(lantern);

      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12), postMat);
      capTop.position.set(lx > 0 ? -0.62 : 0.62, 2.38, 0);
      group.add(capTop);

      const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12), postMat);
      capBot.position.set(lx > 0 ? -0.62 : 0.62, 1.4, 0);
      group.add(capBot);

      // Warm point lights on 2 diagonal corners for performance + warm ambiance
      if (idx === 0 || idx === 3) {
        const pt = new THREE.PointLight(0xffa748, 4.5, 16, 1.5);
        pt.position.set(lx > 0 ? -0.62 : 0.62, 1.9, 0);
        group.add(pt);
        this.lanternLights.push(pt);
      }

      group.position.set(lx, -0.5, lz);
      this.scene.add(group);
    });

    // 6. Floating 3D Sakura Petals drifting lazily through the room
    const petalGeo = new THREE.CircleGeometry(0.16, 5);
    petalGeo.scale(1.3, 0.72, 1);
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xf9b7c8,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });

    for (let i = 0; i < 110; i++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(
        (Math.random() - 0.5) * 34,
        1 + Math.random() * 14,
        (Math.random() - 0.5) * 32
      );
      p.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      p.userData = {
        vx: 0.28 + Math.random() * 0.35,
        vy: -(0.22 + Math.random() * 0.26),
        vz: (Math.random() - 0.5) * 0.2,
        rotSpeed: 0.6 + Math.random() * 1.1,
        swayOffset: Math.random() * Math.PI * 2,
      };
      this.scene.add(p);
      this.sakuraPetals.push(p);
    }
  }

  _buildWorldBoard() {
    // Dark Lacquer & Brass Outer Platform
    const baseFrame = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_SPAN + 1.35, 0.72, BOARD_SPAN + 1.35),
      new THREE.MeshStandardMaterial({ color: 0x1a202d, roughness: 0.35, metalness: 0.22 })
    );
    baseFrame.position.y = -0.38;
    baseFrame.receiveShadow = true;
    baseFrame.castShadow = true;
    this.scene.add(baseFrame);

    // Subtle warm brass trim rim around board frame
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_SPAN + 1.42, 0.1, BOARD_SPAN + 1.42),
      new THREE.MeshStandardMaterial({ color: 0xc9963d, roughness: 0.35, metalness: 0.65 })
    );
    trim.position.y = -0.04;
    this.scene.add(trim);

    // Center Board Inlay (6x6 inner square)
    const centerSpan = (GRID_N - 2) * TILE_SIZE - 0.06;
    const centerTex = createCenterBoardTexture();
    const centerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(centerSpan, 0.14, centerSpan),
      [
        new THREE.MeshStandardMaterial({ color: 0x182131 }),
        new THREE.MeshStandardMaterial({ color: 0x182131 }),
        new THREE.MeshStandardMaterial({ map: centerTex, roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x182131 }),
        new THREE.MeshStandardMaterial({ color: 0x182131 }),
        new THREE.MeshStandardMaterial({ color: 0x182131 }),
      ]
    );
    centerMesh.position.y = -0.05;
    centerMesh.receiveShadow = true;
    this.scene.add(centerMesh);

    // 28 Individual 3D Tiles
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xd9d1c0, roughness: 0.55 });
    BOARD_TILES.forEach((tile) => {
      const { x, z, rotY } = tileIndexToWorld(tile.index);
      const topTex = createTileTexture(tile);
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.45 });

      const tileGeo = new THREE.BoxGeometry(TILE_SIZE - 0.08, 0.16, TILE_SIZE - 0.08);
      const tileMesh = new THREE.Mesh(tileGeo, [
        sideMat, sideMat, topMat, sideMat, sideMat, sideMat,
      ]);
      tileMesh.position.set(x, -0.02, z);
      tileMesh.rotation.y = rotY;
      tileMesh.receiveShadow = true;
      tileMesh.castShadow = true;
      tileMesh.userData = { tileIndex: tile.index };

      this.scene.add(tileMesh);
      this.tileMeshes.push(tileMesh);

      // Container for dynamic ownership bar & 3D houses/hotel on this tile
      const extraGroup = new THREE.Group();
      extraGroup.position.set(x, 0.06, z);
      extraGroup.rotation.y = rotY;
      this.scene.add(extraGroup);

      this.tileExtras.set(tile.index, {
        group: extraGroup,
        ownerBar: null,
        buildings: new THREE.Group(),
        currentLevel: -1,
        currentOwner: null,
      });
      extraGroup.add(this.tileExtras.get(tile.index).buildings);
    });
  }

  _buildDice() {
    const mats = createDiceMaterials();
    for (let i = 0; i < 2; i++) {
      const die = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), mats);
      die.position.set(i === 0 ? -0.78 : 0.78, 0.48, 0.35);
      die.castShadow = true;
      die.receiveShadow = true;
      this.scene.add(die);
      this.diceMeshes.push(die);
    }
  }

  // ==================== PUBLIC API ====================

  syncPlayers(players) {
    const validIds = new Set(players.map((p) => p.id));

    // Remove stale pawns
    for (const [id, mesh] of this.pawns.entries()) {
      if (!validIds.has(id)) {
        this.scene.remove(mesh);
        this.pawns.delete(id);
        this.pawnPositions.delete(id);
      }
    }

    // Create missing pawns or update bankrupt visibility
    players.forEach((p) => {
      let pawn = this.pawns.get(p.id);
      if (!pawn) {
        pawn = createAnimalPawn(p.animal, p.color);
        this.scene.add(pawn);
        this.pawns.set(p.id, pawn);
        this.pawnPositions.set(p.id, p.position);
      }
      pawn.visible = !p.bankrupt;
    });

    this.repositionAllPawns(players);
  }

  repositionAllPawns(players) {
    // Group players by tile so multiple pawns on the same tile sit neatly side-by-side
    const buckets = new Map();
    players.forEach((p) => {
      if (p.bankrupt) return;
      const pos = this.pawnPositions.has(p.id) ? this.pawnPositions.get(p.id) : p.position;
      if (!buckets.has(pos)) buckets.set(pos, []);
      buckets.get(pos).push(p.id);
    });

    for (const [tileIdx, ids] of buckets.entries()) {
      const { x, z, rotY } = tileIndexToWorld(tileIdx);
      const count = ids.length;
      ids.forEach((id, slot) => {
        const pawn = this.pawns.get(id);
        if (!pawn || pawn.userData.isMoving) return;

        const offsets =
          count === 1
            ? [[0, 0.14]]
            : count === 2
              ? [[-0.42, 0.14], [0.42, 0.14]]
              : [[-0.45, 0.25], [0.45, 0.25], [0, -0.35]];

        const [ox, oz] = offsets[slot] || [0, 0];
        const cos = Math.cos(rotY);
        const sin = Math.sin(rotY);
        const wx = x + ox * cos + oz * sin;
        const wz = z - ox * sin + oz * cos;

        pawn.position.set(wx, 0.06, wz);
        pawn.rotation.y = rotY + Math.PI;
      });
    }
  }

  setActivePlayer(playerId) {
    for (const [id, pawn] of this.pawns.entries()) {
      const active = id === playerId;
      pawn.userData.isActive = active;
      if (pawn.userData.aura) {
        pawn.userData.aura.visible = active;
      }
    }
    if (this.cameraMode === 'follow' && playerId) {
      const pawn = this.pawns.get(playerId);
      if (pawn) {
        this.cameraGoalTarget.set(pawn.position.x * 0.5, 0, pawn.position.z * 0.5);
      }
    }
  }

  /**
   * Sync ownership markers & 3D Houses (1-3) / Hotel (4) on every property tile
   */
  syncProperties(properties, players) {
    const colorByPlayer = new Map(players.map((p) => [p.id, p.color]));

    for (const [tileIndex, extra] of this.tileExtras.entries()) {
      const prop = properties[tileIndex];
      const ownerId = prop?.ownerId || null;
      const level = prop?.level || 0;

      if (extra.currentOwner === ownerId && extra.currentLevel === level) continue;
      extra.currentOwner = ownerId;
      extra.currentLevel = level;

      // Clear previous owner bar & buildings
      if (extra.ownerBar) {
        extra.group.remove(extra.ownerBar);
        extra.ownerBar = null;
      }
      while (extra.buildings.children.length > 0) {
        extra.buildings.remove(extra.buildings.children[0]);
      }

      if (!ownerId) continue;

      const ownerColor = new THREE.Color(colorByPlayer.get(ownerId) || '#E04F3E');

      // Glowing colored ownership bar at the outer edge of the tile
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(TILE_SIZE - 0.2, 0.07, 0.14),
        new THREE.MeshStandardMaterial({
          color: ownerColor,
          emissive: ownerColor,
          emissiveIntensity: 0.35,
          roughness: 0.3,
        })
      );
      bar.position.set(0, 0.035, TILE_SIZE / 2 - 0.14);
      extra.group.add(bar);
      extra.ownerBar = bar;

      // Build 3D Houses (1..3) or Golden Hotel Landmark (4)
      if (level >= 1 && level <= 3) {
        const spacing = 0.48;
        const startX = -((level - 1) * spacing) / 2;
        for (let i = 0; i < level; i++) {
          const house = this._createMiniHouse(ownerColor);
          house.position.set(startX + i * spacing, 0, -TILE_SIZE / 2 + 0.25);
          house.scale.set(0.01, 0.01, 0.01);
          extra.buildings.add(house);
          this.popAnimations.push({ mesh: house, elapsed: 0, duration: 0.42 });
        }
      } else if (level === 4) {
        const hotel = this._createMiniHotel(ownerColor);
        hotel.position.set(0, 0, -TILE_SIZE / 2 + 0.26);
        hotel.scale.set(0.01, 0.01, 0.01);
        extra.buildings.add(hotel);
        this.popAnimations.push({ mesh: hotel, elapsed: 0, duration: 0.5 });
      }
    }
  }

  _createMiniHouse(roofColor) {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.24, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.5 })
    );
    wall.position.y = 0.12;
    wall.castShadow = true;
    g.add(wall);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.27, 0.19, 4),
      new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.38 })
    );
    roof.position.y = 0.32;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
    return g;
  }

  _createMiniHotel(accentColor) {
    const g = new THREE.Group();
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.62, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xf5e5bf, roughness: 0.32, metalness: 0.18 })
    );
    tower.position.y = 0.31;
    tower.castShadow = true;
    g.add(tower);

    // Pagoda-modern layered gold crown roof
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.11, 0.44),
      new THREE.MeshStandardMaterial({
        color: 0xe9a83b,
        emissive: 0x8f5d0e,
        emissiveIntensity: 0.3,
        roughness: 0.25,
        metalness: 0.5,
      })
    );
    crown.position.y = 0.66;
    crown.castShadow = true;
    g.add(crown);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.09, 0.38),
      new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35 })
    );
    stripe.position.y = 0.14;
    g.add(stripe);
    return g;
  }

  /**
   * 3D Dice Toss & Bounce Animation landing precisely on [d1, d2]
   */
  animateDiceRoll(d1, d2) {
    return new Promise((resolve) => {
      const duration = 0.92;
      const startTime = performance.now();
      const targets = [getDiceTargetEuler(d1), getDiceTargetEuler(d2)];
      const startPositions = [
        new THREE.Vector3(-0.9, 0.48, 0.4),
        new THREE.Vector3(0.9, 0.48, 0.4),
      ];
      const endPositions = [
        new THREE.Vector3(-0.82 + (Math.random() - 0.5) * 0.35, 0.48, 0.25 + (Math.random() - 0.5) * 0.4),
        new THREE.Vector3(0.82 + (Math.random() - 0.5) * 0.35, 0.48, 0.25 + (Math.random() - 0.5) * 0.4),
      ];
      const spinTurns = [
        { x: Math.PI * 6, y: Math.PI * 4, z: Math.PI * 4 },
        { x: Math.PI * 6, y: -Math.PI * 4, z: Math.PI * 4 },
      ];

      const tick = (now) => {
        const t = Math.min((now - startTime) / (duration * 1000), 1);
        const easeOut = 1 - Math.pow(1 - t, 3);

        // Two natural bounces
        let bounceY = 0;
        if (t < 0.62) {
          const u = t / 0.62;
          bounceY = Math.sin(u * Math.PI) * 3.4;
        } else if (t < 0.86) {
          const u = (t - 0.62) / 0.24;
          bounceY = Math.sin(u * Math.PI) * 0.95;
        } else {
          const u = (t - 0.86) / 0.14;
          bounceY = Math.sin(u * Math.PI) * 0.22;
        }

        this.diceMeshes.forEach((die, idx) => {
          die.position.lerpVectors(startPositions[idx], endPositions[idx], easeOut);
          die.position.y = 0.48 + bounceY;

          const remaining = 1 - easeOut;
          die.rotation.set(
            targets[idx].x + spinTurns[idx].x * remaining,
            targets[idx].y + spinTurns[idx].y * remaining,
            targets[idx].z + spinTurns[idx].z * remaining
          );
        });

        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          this.diceMeshes.forEach((die, idx) => {
            die.position.copy(endPositions[idx]);
            die.rotation.copy(targets[idx]);
          });
          resolve();
        }
      };

      requestAnimationFrame(tick);
    });
  }

  /**
   * Animate a pawn hopping step-by-step along pathIndices with squash & stretch + ripple ring!
   */
  async animatePawnMove(playerId, pathIndices, players, { onStep } = {}) {
    const pawn = this.pawns.get(playerId);
    if (!pawn || !pathIndices.length) return;

    pawn.userData.isMoving = true;

    for (let s = 0; s < pathIndices.length; s++) {
      const nextTile = pathIndices[s];
      const dest = tileIndexToWorld(nextTile);
      const startPos = pawn.position.clone();
      const endPos = new THREE.Vector3(dest.x, 0.06, dest.z);

      // Rotate smoothly toward travel direction
      const dx = endPos.x - startPos.x;
      const dz = endPos.z - startPos.z;
      if (Math.hypot(dx, dz) > 0.05) {
        pawn.rotation.y = Math.atan2(dx, dz);
      }

      if (this.cameraMode === 'follow') {
        this.cameraGoalTarget.set(endPos.x * 0.55, 0, endPos.z * 0.55);
      }

      await this._hopOneStep(pawn, startPos, endPos, pathIndices.length > 8 ? 145 : 210);
      this.pawnPositions.set(playerId, nextTile);
      this._spawnRipple(endPos.x, endPos.z);
      if (onStep) onStep(nextTile, s);
    }

    pawn.userData.isMoving = false;
    pawn.scale.set(1, 1, 1);
    this.repositionAllPawns(players);
  }

  _hopOneStep(pawn, startPos, endPos, durationMs = 210) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      const arcHeight = 1.15;

      const step = (now) => {
        const t = Math.min((now - t0) / durationMs, 1);
        pawn.position.lerpVectors(startPos, endPos, t);
        pawn.position.y = 0.06 + Math.sin(t * Math.PI) * arcHeight;

        // Playful squash & stretch for lively animal feel
        if (t < 0.2) {
          const u = t / 0.2;
          pawn.scale.set(1 + 0.12 * (1 - u), 1 - 0.16 * (1 - u), 1 + 0.12 * (1 - u));
        } else if (t < 0.78) {
          pawn.scale.set(0.93, 1.12, 0.93);
        } else {
          const u = (t - 0.78) / 0.22;
          const squash = Math.sin(u * Math.PI) * 0.15;
          pawn.scale.set(1 + squash, 1 - squash * 1.1, 1 + squash);
        }

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          pawn.position.copy(endPos);
          pawn.scale.set(1, 1, 1);
          resolve();
        }
      };

      requestAnimationFrame(step);
    });
  }

  _spawnRipple(x, z) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.34, 24),
      new THREE.MeshBasicMaterial({
        color: 0xf7dca0,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.09, z);
    this.scene.add(ring);
    this.ripples.push({ mesh: ring, age: 0, maxAge: 0.45 });
  }

  cycleCameraMode() {
    const order = ['isometric', 'follow', 'topdown'];
    const nextIdx = (order.indexOf(this.cameraMode) + 1) % order.length;
    this.cameraMode = order[nextIdx];

    if (this.cameraMode === 'isometric') {
      this.cameraGoalPos = new THREE.Vector3(0, 17.5, 19.5);
      this.cameraGoalTarget.set(0, 0, 0);
    } else if (this.cameraMode === 'topdown') {
      this.cameraGoalPos = new THREE.Vector3(0, 26, 2.2);
      this.cameraGoalTarget.set(0, 0, 0);
    } else if (this.cameraMode === 'follow') {
      this.cameraGoalPos = new THREE.Vector3(0, 12.5, 13.5);
    }

    return this.cameraMode;
  }

  // ==================== LOOP & EVENTS ====================

  _bindEvents() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth;
      const h = Math.max(this.container.clientHeight, 1);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.cameraGoalPos = null; // user manual orbit takes over immediately
    });

    el.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 6 || !this.onTileClick) return;

      const rect = el.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.tileMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.tileIndex;
        if (typeof idx === 'number') this.onTileClick(idx);
      }
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // 1. Drifting Sakura Petals
    for (const p of this.sakuraPetals) {
      const d = p.userData;
      p.position.x += d.vx * dt + Math.sin(t * 1.1 + d.swayOffset) * 0.25 * dt;
      p.position.y += d.vy * dt;
      p.position.z += d.vz * dt;
      p.rotation.x += d.rotSpeed * dt;
      p.rotation.y += d.rotSpeed * 0.7 * dt;

      if (p.position.y < -1.8 || p.position.x > 18) {
        p.position.set(-16 + Math.random() * 24, 12 + Math.random() * 4, (Math.random() - 0.5) * 28);
      }
    }

    // 2. Subtle warm lantern flicker
    this.lanternLights.forEach((l, i) => {
      l.intensity = 4.3 + Math.sin(t * 2.7 + i * 2.1) * 0.35;
    });

    // 3. Alive Idle Breathing & Active Turn Bounce for Animal Pawns
    for (const pawn of this.pawns.values()) {
      if (!pawn.visible || pawn.userData.isMoving) continue;
      const fig = pawn.userData.figure;
      const phase = pawn.userData.phase;

      if (pawn.userData.isActive) {
        // Energetic gentle hop-bob + pulsing aura
        const pulse = Math.abs(Math.sin(t * 3.4));
        fig.position.y = 0.06 + pulse * 0.14;
        fig.rotation.z = Math.sin(t * 3.4) * 0.06;
        if (pawn.userData.aura) {
          const s = 1 + Math.sin(t * 4.2) * 0.12;
          pawn.userData.aura.scale.set(s, s, 1);
          pawn.userData.aura.material.opacity = 0.55 + Math.sin(t * 4.2) * 0.3;
        }
      } else {
        // Calm subtle breathing
        fig.position.y = 0.06 + Math.sin(t * 2.0 + phase) * 0.025;
        fig.rotation.z = 0;
      }
    }

    // 4. Landing Ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.age += dt;
      const p = r.age / r.maxAge;
      if (p >= 1) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        this.ripples.splice(i, 1);
      } else {
        const s = 1 + p * 2.4;
        r.mesh.scale.set(s, s, 1);
        r.mesh.material.opacity = (1 - p) * 0.72;
      }
    }

    // 5. Elastic Pop-In for Newly Built 3D Houses / Hotels
    for (let i = this.popAnimations.length - 1; i >= 0; i--) {
      const a = this.popAnimations[i];
      a.elapsed += dt;
      const p = Math.min(a.elapsed / a.duration, 1);
      // Overshoot elastic ease-out
      const s = p === 1 ? 1 : 1 - Math.pow(2, -9 * p) * Math.cos(p * Math.PI * 2.5);
      a.mesh.scale.set(s, s, s);
      if (p >= 1) {
        a.mesh.scale.set(1, 1, 1);
        this.popAnimations.splice(i, 1);
      }
    }

    // 6. Smooth Camera Transitions
    if (this.cameraGoalPos) {
      this.camera.position.lerp(this.cameraGoalPos, 0.06);
      if (this.camera.position.distanceTo(this.cameraGoalPos) < 0.08) {
        this.cameraGoalPos = null;
      }
    }
    this.controls.target.lerp(this.cameraGoalTarget, 0.06);
    this.controls.update();

    this.renderer.render(this.scene, this.camera);
  }
}
