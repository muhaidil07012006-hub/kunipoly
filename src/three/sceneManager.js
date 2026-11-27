// ==========================================================================
// KuniPoly 3D World — Luminous Kyoto Sanctuary + Luxury Glowing World Board
// Features: Spinning 3D Globe + Orbiting Airplane, Gold-Rimmed Dice Arena,
// Illustrated 3D Card Decks, Corner Miniatures (START Arch, Jail Bars,
// Dynamic Free Parking Gold Coins), Active Tile Glow, & 3D Coin/Star Bursts!
// ==========================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BOARD_TILES } from '../data/boardData.js';
import { createAnimalPawn, animateLivingAnimal } from './animalFactory.js';
import {
  createTileTexture,
  createCenterBoardTexture,
  createCardDeckTexture,
  createWoodFrameTexture,
  createGlobeTexture,
  createDiceMaterials,
} from './boardTextures.js';

const TILE_SIZE = 2.05;
const GRID_N = 8;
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

function createJapaneseSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#4E82BF');
  g.addColorStop(0.36, '#8BBBE8');
  g.addColorStop(0.62, '#F7D2CC');
  g.addColorStop(0.8, '#FDE3C2');
  g.addColorStop(1.0, '#D9E8F6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SceneManager {
  constructor(container, { onTileClick } = {}) {
    this.container = container;
    this.onTileClick = onTileClick;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xc8dcf0);
    this.scene.fog = new THREE.FogExp2(0xdce6f4, 0.0062);

    this.camera = new THREE.PerspectiveCamera(
      43,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      200
    );
    this.camera.position.set(0, 19.2, 22.4);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.maxPolarAngle = Math.PI / 2.22;
    this.controls.minPolarAngle = 0.28;
    this.controls.minDistance = 9.5;
    this.controls.maxDistance = 36;
    this.controls.target.set(0, 0, 0);

    this.cameraMode = 'isometric';
    this.cameraGoalPos = null;
    this.cameraGoalTarget = new THREE.Vector3(0, 0, 0);

    this.tileMeshes = [];
    this.tileExtras = new Map();
    this.pawns = new Map();
    this.pawnPositions = new Map();
    this.sakuraPetals = [];
    this.lanternLights = [];
    this.koiFish = [];
    this.bambooStalks = [];
    this.ripples = [];
    this.popAnimations = [];
    this.burstParticles = [];
    this.diceMeshes = [];

    // Animated centerpiece references
    this.globeMesh = null;
    this.globeOrbitGroup = null;
    this.diceArenaRing = null;
    this.deckMeshes = {};
    this.deckPulse = { kesempatan: 0, takdir: 0 };
    this.freeParkingCoinsGroup = null;
    this.activeTileGlow = null;
    this.activeTileGlowTarget = new THREE.Vector3(0, -10, 0);

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this._buildLights();
    this._buildKyotoSanctuary();
    this._buildWorldBoard();
    this._buildCenterpieceAndCorners();
    this._buildDice();

    this._bindEvents();
    this._animate();
  }

  _buildLights() {
    const hemi = new THREE.HemisphereLight(0xf6faff, 0xd8c3a5, 1.38);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e5, 1.78);
    sun.position.set(12, 24, 15);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 56;
    const d = 16;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0xffcdb0, 0.8);
    rim.position.set(-14, 11, -18);
    this.scene.add(rim);

    // Warm golden glow right over the Dice Arena & Spinning Globe!
    const centerGlow = new THREE.PointLight(0xffd27a, 3.2, 13, 1.5);
    centerGlow.position.set(0, 3.8, 0);
    this.scene.add(centerGlow);
  }

  _buildKyotoSanctuary() {
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(95, 32, 20),
      new THREE.MeshBasicMaterial({
        map: createJapaneseSkyTexture(),
        side: THREE.BackSide,
        fog: false,
      })
    );
    this.scene.add(skyDome);

    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(84, 52),
      new THREE.MeshStandardMaterial({ color: 0x5c96bd, roughness: 0.22, metalness: 0.26 })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.y = -1.65;
    pond.receiveShadow = true;
    this.scene.add(pond);

    const sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(5.8, 36),
      new THREE.MeshBasicMaterial({ color: 0xfff3d4, fog: false })
    );
    sunDisc.position.set(-9, 13.5, -40);
    this.scene.add(sunDisc);

    const fujiGroup = new THREE.Group();
    const fujiBody = new THREE.Mesh(
      new THREE.ConeGeometry(15, 12.6, 32),
      new THREE.MeshStandardMaterial({ color: 0x486690, roughness: 0.85 })
    );
    fujiBody.position.set(0, 4.4, 0);
    fujiGroup.add(fujiBody);
    const fujiSnow = new THREE.Mesh(
      new THREE.ConeGeometry(5.0, 4.2, 32),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 })
    );
    fujiSnow.position.set(0, 8.7, 0);
    fujiGroup.add(fujiSnow);
    fujiGroup.position.set(4.5, -1.7, -27);
    this.scene.add(fujiGroup);

    const vermilionMat = new THREE.MeshStandardMaterial({ color: 0xde3f31, roughness: 0.38 });
    const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x262e3f, roughness: 0.5 });
    const woodDeckMat = new THREE.MeshStandardMaterial({ color: 0x9c6844, roughness: 0.55 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab43c, roughness: 0.28, metalness: 0.6 });

    // Grand Torii Gate
    const torii = new THREE.Group();
    [-3.5, 3.5].forEach((x) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 7.0, 14), vermilionMat);
      pillar.position.set(x, 1.8, 0);
      pillar.castShadow = true;
      torii.add(pillar);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.7, 12), darkRoofMat);
      base.position.set(x, -1.4, 0);
      torii.add(base);
    });
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.55, 0.8), vermilionMat);
    kasagi.position.set(0, 5.4, 0);
    torii.add(kasagi);
    const kasagiCap = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.28, 0.92), darkRoofMat);
    kasagiCap.position.set(0, 5.75, 0);
    torii.add(kasagiCap);
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.42, 0.55), vermilionMat);
    nuki.position.set(0, 4.0, 0);
    torii.add(nuki);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.58), darkRoofMat);
    plaque.position.set(0, 4.7, 0);
    torii.add(plaque);
    torii.position.set(0, -0.3, -15.6);
    this.scene.add(torii);

    // Arched Red Wooden Bridge (Taiko-bashi)
    const bridge = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const z = -9.2 - u * 5.8;
      const archY = -1.25 + Math.sin(u * Math.PI) * 1.15;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.68), woodDeckMat);
      plank.position.set(0, archY, z);
      plank.rotation.x = Math.cos(u * Math.PI) * 0.22;
      plank.receiveShadow = true;
      bridge.add(plank);

      [-1.5, 1.5].forEach((rx) => {
        if (i % 2 === 0) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 8), vermilionMat);
          post.position.set(rx, archY + 0.48, z);
          bridge.add(post);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), goldMat);
          cap.position.set(rx, archY + 0.98, z);
          bridge.add(cap);
        }
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.78), vermilionMat);
        rail.position.set(rx, archY + 0.82, z);
        bridge.add(rail);
      });
    }
    this.scene.add(bridge);

    // 5-Story Pagoda (Left Island)
    const pagoda = new THREE.Group();
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x568d54, roughness: 0.85 });
    const whiteWallMat = new THREE.MeshStandardMaterial({ color: 0xfaf6ec, roughness: 0.6 });
    const islandL = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.2, 0.7, 16), mossMat);
    islandL.position.y = -1.35;
    pagoda.add(islandL);
    for (let tier = 0; tier < 5; tier++) {
      const scale = 1 - tier * 0.13;
      const y = -0.5 + tier * 1.48;
      const core = new THREE.Mesh(new THREE.BoxGeometry(2.4 * scale, 1.1, 2.4 * scale), whiteWallMat);
      core.position.y = y;
      core.castShadow = true;
      pagoda.add(core);
      [-1, 1].forEach((sx) => {
        [-1, 1].forEach((sz) => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.18), vermilionMat);
          col.position.set(sx * 1.18 * scale, y, sz * 1.18 * scale);
          pagoda.add(col);
        });
      });
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6 * scale, 0.75, 4), darkRoofMat);
      roof.position.y = y + 0.85;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      pagoda.add(roof);
    }
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 2.2, 10), goldMat);
    spire.position.y = 7.7;
    pagoda.add(spire);
    pagoda.position.set(-14.2, 0, -11.5);
    this.scene.add(pagoda);

    // Tea Pavilion (Right Island)
    const pavilion = new THREE.Group();
    const islandR = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.0, 0.7, 16), mossMat);
    islandR.position.y = -1.35;
    pavilion.add(islandR);
    const shojiGlow = new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: 0xf4a842,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 3.6), woodDeckMat);
    deck.position.y = -0.82;
    pavilion.add(deck);
    const room = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.1, 2.7), shojiGlow);
    room.position.y = 0.4;
    pavilion.add(room);
    [-1.6, 0, 1.6].forEach((x) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 2.8), darkRoofMat);
      p.position.set(x, 0.4, 0);
      pavilion.add(p);
    });
    const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.5, 4), darkRoofMat);
    pavRoof.position.y = 2.15;
    pavRoof.rotation.y = Math.PI / 4;
    pavRoof.castShadow = true;
    pavilion.add(pavRoof);
    pavilion.position.set(14.2, 0, -11.5);
    this.scene.add(pavilion);

    // Sakura Blossom Trees
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e32, roughness: 0.85 });
    const blossomMat1 = new THREE.MeshStandardMaterial({ color: 0xffb3c8, roughness: 0.6 });
    const blossomMat2 = new THREE.MeshStandardMaterial({ color: 0xffd2e0, roughness: 0.6 });
    [
      [-9.8, -13.2, 1.15],
      [9.8, -13.2, 1.15],
      [-14.5, -2.5, 0.95],
      [14.5, -2.5, 0.95],
    ].forEach(([tx, tz, sc]) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 4.3, 10), trunkMat);
      trunk.position.y = 0.9;
      tree.add(trunk);
      [
        [0, 3.6, 0, 2.2, blossomMat1],
        [-1.35, 3.1, 0.4, 1.55, blossomMat2],
        [1.35, 3.2, -0.3, 1.6, blossomMat2],
        [0.2, 4.6, 0.2, 1.45, blossomMat1],
        [-0.4, 3.0, -1.1, 1.35, blossomMat1],
      ].forEach(([cx, cy, cz, r, m]) => {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m);
        puff.position.set(cx, cy, cz);
        tree.add(puff);
      });
      tree.scale.setScalar(sc);
      tree.position.set(tx, -1.0, tz);
      this.scene.add(tree);
    });

    // Swaying Bamboo Groves
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x4b9450, roughness: 0.45 });
    const bambooLeafMat = new THREE.MeshStandardMaterial({ color: 0x67b863, roughness: 0.55 });
    [[-13.5, 6.2], [13.5, 6.2], [-12.8, -6.8], [12.8, -6.8]].forEach(([gx, gz]) => {
      for (let b = 0; b < 5; b++) {
        const stalk = new THREE.Group();
        const h = 4.6 + Math.random() * 2.8;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, h, 8), bambooMat);
        pole.position.y = h / 2;
        stalk.add(pole);
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.2, 5), bambooLeafMat);
        tuft.position.y = h + 0.3;
        stalk.add(tuft);
        stalk.position.set(gx + (Math.random() - 0.5) * 2.2, -1.6, gz + (Math.random() - 0.5) * 2.2);
        stalk.userData = { phase: Math.random() * Math.PI * 2 };
        this.scene.add(stalk);
        this.bambooStalks.push(stalk);
      }
    });

    // Corner Stone Lanterns & Chochin Lanterns
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9ca4ad, roughness: 0.85 });
    const lanternRedPaper = new THREE.MeshStandardMaterial({
      color: 0xff6e5a, emissive: 0xe04832, emissiveIntensity: 0.78, roughness: 0.35,
    });
    const lanternCreamPaper = new THREE.MeshStandardMaterial({
      color: 0xffe8ba, emissive: 0xf4a23a, emissiveIntensity: 0.85, roughness: 0.35,
    });
    const cornerDist = BOARD_HALF + 2.2;
    [
      [-cornerDist, -cornerDist, true],
      [cornerDist, -cornerDist, false],
      [-cornerDist, cornerDist, false],
      [cornerDist, cornerDist, true],
    ].forEach(([lx, lz, isRed], idx) => {
      const group = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.8, 10), darkRoofMat);
      post.position.y = 0.55;
      group.add(post);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.1), darkRoofMat);
      arm.position.set(lx > 0 ? -0.34 : 0.34, 2.42, 0);
      group.add(arm);
      const lantern = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.32, 0.46, 8, 14),
        isRed ? lanternRedPaper : lanternCreamPaper
      );
      lantern.position.set(lx > 0 ? -0.62 : 0.62, 1.85, 0);
      group.add(lantern);
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 12), darkRoofMat);
      capTop.position.set(lx > 0 ? -0.62 : 0.62, 2.34, 0);
      group.add(capTop);
      const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.09, 12), darkRoofMat);
      capBot.position.set(lx > 0 ? -0.62 : 0.62, 1.36, 0);
      group.add(capBot);

      const toroBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.9, 6), stoneMat);
      toroBase.position.set(lx > 0 ? 0.6 : -0.6, -1.15, 0);
      group.add(toroBase);
      const toroBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), lanternCreamPaper);
      toroBox.position.set(lx > 0 ? 0.6 : -0.6, -0.55, 0);
      group.add(toroBox);
      const toroCap = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.32, 6), stoneMat);
      toroCap.position.set(lx > 0 ? 0.6 : -0.6, -0.22, 0);
      group.add(toroCap);

      if (idx === 0 || idx === 3) {
        const pt = new THREE.PointLight(0xffb85e, 2.6, 15, 1.5);
        pt.position.set(lx > 0 ? -0.62 : 0.62, 1.85, 0);
        group.add(pt);
        this.lanternLights.push(pt);
      }
      group.position.set(lx, -0.45, lz);
      this.scene.add(group);
    });

    // Swimming Koi Fish
    const koiColors = [0xf25c2a, 0xff9838, 0xffffff, 0xf2c14e, 0xe84838];
    for (let k = 0; k < 10; k++) {
      const koi = new THREE.Group();
      const kMat = new THREE.MeshStandardMaterial({ color: koiColors[k % koiColors.length], roughness: 0.3 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.45, 6, 10), kMat);
      body.rotation.x = Math.PI / 2;
      koi.add(body);
      const tailPivot = new THREE.Group();
      tailPivot.position.z = -0.34;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 4), kMat);
      tail.rotation.x = Math.PI / 2;
      tail.scale.set(0.35, 1, 1);
      tailPivot.add(tail);
      koi.add(tailPivot);

      const radius = 11.2 + (k % 4) * 1.45;
      const angle = (k / 10) * Math.PI * 2;
      koi.position.set(Math.cos(angle) * radius, -1.52, Math.sin(angle) * radius);
      koi.userData = {
        radius, angle,
        speed: (0.14 + (k % 3) * 0.05) * (k % 2 === 0 ? 1 : -1),
        tailPivot, phase: Math.random() * Math.PI * 2,
      };
      this.scene.add(koi);
      this.koiFish.push(koi);
    }

    // Lotus Pads & Pink Lotus Flowers
    const padMat = new THREE.MeshStandardMaterial({ color: 0x3f8f54, roughness: 0.6 });
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0xffa6c1, roughness: 0.45 });
    [
      [-11.2, 2.2], [-10.6, 3.1], [11.4, 2.6], [10.8, -5.2],
      [-5.2, 11.5], [5.8, 11.4], [-6.4, -11.6], [6.2, -11.4],
    ].forEach(([px, pz], idx) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 14), padMat);
      pad.position.set(px, -1.61, pz);
      this.scene.add(pad);
      if (idx % 2 === 0) {
        const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), lotusMat);
        flower.position.set(px, -1.46, pz);
        this.scene.add(flower);
      }
    });

    // Drifting Sakura Petals
    const petalGeo = new THREE.CircleGeometry(0.17, 5);
    petalGeo.scale(1.3, 0.72, 1);
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffaec4, transparent: true, opacity: 0.88, side: THREE.DoubleSide,
    });
    for (let i = 0; i < 140; i++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set((Math.random() - 0.5) * 36, 1 + Math.random() * 14, (Math.random() - 0.5) * 34);
      p.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      p.userData = {
        vx: 0.32 + Math.random() * 0.36,
        vy: -(0.22 + Math.random() * 0.25),
        vz: (Math.random() - 0.5) * 0.22,
        rotSpeed: 0.65 + Math.random() * 1.15,
        swayOffset: Math.random() * Math.PI * 2,
      };
      this.scene.add(p);
      this.sakuraPetals.push(p);
    }
  }

  _buildWorldBoard() {
    // Rich Wood-Grain Rosewood/Hinoki Board Platform
    const woodTex = createWoodFrameTexture();
    const baseFrame = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_SPAN + 1.5, 0.76, BOARD_SPAN + 1.5),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.4, metalness: 0.08 })
    );
    baseFrame.position.y = -0.4;
    baseFrame.receiveShadow = true;
    baseFrame.castShadow = true;
    this.scene.add(baseFrame);

    // Gleaming Brass Outer Rim + 4 Corner Ornaments!
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf0be54,
      emissive: 0x8f6212,
      emissiveIntensity: 0.22,
      roughness: 0.24,
      metalness: 0.72,
    });
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_SPAN + 1.6, 0.12, BOARD_SPAN + 1.6),
      brassMat
    );
    trim.position.y = -0.04;
    this.scene.add(trim);

    const cPos = BOARD_HALF + 0.66;
    [[-cPos, -cPos], [cPos, -cPos], [-cPos, cPos], [cPos, cPos]].forEach(([cx, cz]) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.22, 8), brassMat);
      cap.position.set(cx, 0.05, cz);
      cap.castShadow = true;
      this.scene.add(cap);
    });

    // Deep-Ocean & Gold World Atlas Center Plate
    const centerSpan = (GRID_N - 2) * TILE_SIZE - 0.06;
    const centerTex = createCenterBoardTexture();
    const centerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(centerSpan, 0.14, centerSpan),
      [
        new THREE.MeshStandardMaterial({ color: 0x122947 }),
        new THREE.MeshStandardMaterial({ color: 0x122947 }),
        new THREE.MeshStandardMaterial({ map: centerTex, roughness: 0.38, metalness: 0.08 }),
        new THREE.MeshStandardMaterial({ color: 0x122947 }),
        new THREE.MeshStandardMaterial({ color: 0x122947 }),
        new THREE.MeshStandardMaterial({ color: 0x122947 }),
      ]
    );
    centerMesh.position.y = -0.05;
    centerMesh.receiveShadow = true;
    this.scene.add(centerMesh);

    // Warm Emissive Golden Rim Strip framing the Inner Atlas!
    const innerEdge = centerSpan / 2 + 0.02;
    const glowStripMat = new THREE.MeshStandardMaterial({
      color: 0xffd770,
      emissive: 0xffb536,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    [
      [0, innerEdge, centerSpan + 0.12, 0.1],
      [0, -innerEdge, centerSpan + 0.12, 0.1],
      [innerEdge, 0, 0.1, centerSpan + 0.12],
      [-innerEdge, 0, 0.1, centerSpan + 0.12],
    ].forEach(([gx, gz, gw, gd]) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.08, gd), glowStripMat);
      strip.position.set(gx, 0.05, gz);
      this.scene.add(strip);
    });

    // 28 Individual World Capital Tiles
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc7, roughness: 0.5 });
    BOARD_TILES.forEach((tile) => {
      const { x, z, rotY } = tileIndexToWorld(tile.index);
      const topTex = createTileTexture(tile);
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.38 });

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

    // Glowing Active Tile Highlight Border (moves to active player's current tile!)
    const hlMat = new THREE.MeshBasicMaterial({
      color: 0xffc847,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const hlGroup = new THREE.Group();
    const s = TILE_SIZE - 0.04;
    const t = 0.09;
    [
      [0, s / 2, s, t],
      [0, -s / 2, s, t],
      [s / 2, 0, t, s],
      [-s / 2, 0, t, s],
    ].forEach(([hx, hz, hw, hd]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.06, hd), hlMat);
      bar.position.set(hx, 0.08, hz);
      hlGroup.add(bar);
    });
    hlGroup.position.set(0, -10, 0);
    hlGroup.userData = { mat: hlMat };
    this.scene.add(hlGroup);
    this.activeTileGlow = hlGroup;
  }

  /**
   * Builds the Showstopping 3D Centerpiece & 4 Corner Miniatures so the board NEVER looks plain!
   */
  _buildCenterpieceAndCorners() {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf4c44e,
      emissive: 0x8f6012,
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.75,
    });

    // 1. Circular Gold-Trimmed Luxury Dice Arena right in the Center!
    const arenaGroup = new THREE.Group();
    const arenaPad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.3, 0.14, 40),
      new THREE.MeshStandardMaterial({ color: 0x0f2038, roughness: 0.65 })
    );
    arenaPad.position.y = 0.06;
    arenaPad.receiveShadow = true;
    arenaGroup.add(arenaPad);

    const arenaRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.22, 0.11, 14, 48),
      new THREE.MeshStandardMaterial({
        color: 0xffd260,
        emissive: 0xe69f24,
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.7,
      })
    );
    arenaRing.rotation.x = Math.PI / 2;
    arenaRing.position.y = 0.13;
    arenaGroup.add(arenaRing);
    this.diceArenaRing = arenaRing;
    this.scene.add(arenaGroup);

    // 2. 3D Spinning Golden-Ocean World Globe + Orbiting Mini Airplane (Top-Center above Logo!)
    const globeStand = new THREE.Group();
    globeStand.position.set(0, 0.05, -4.65);

    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 0.2, 24), goldMat);
    pedBase.position.y = 0.1;
    globeStand.add(pedBase);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.55, 12), goldMat);
    stem.position.y = 0.42;
    globeStand.add(stem);

    // Meridian arc ring
    const meridian = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.055, 10, 32), goldMat);
    meridian.position.y = 1.55;
    meridian.rotation.z = 0.35;
    globeStand.add(meridian);

    // Spinning Globe Sphere
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 28, 22),
      new THREE.MeshStandardMaterial({
        map: createGlobeTexture(),
        roughness: 0.28,
        metalness: 0.18,
      })
    );
    globe.position.y = 1.55;
    globe.castShadow = true;
    globeStand.add(globe);
    this.globeMesh = globe;

    // Orbiting Mini Golden Airplane & Star Ring around the Globe!
    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.55;
    const plane = new THREE.Group();
    const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 4, 8), goldMat);
    fuselage.rotation.x = Math.PI / 2;
    plane.add(fuselage);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.1), goldMat);
    plane.add(wing);
    plane.position.set(1.32, 0.18, 0);
    plane.rotation.y = Math.PI;
    orbitGroup.add(plane);
    globeStand.add(orbitGroup);
    this.globeOrbitGroup = orbitGroup;

    this.scene.add(globeStand);

    // 3. Illustrated 3D Card Stacks (KESEMPATAN & KARTU TAKDIR — NO MORE PLAIN BOXES!)
    const makeIllustratedDeck = (cx, cz, kind, rotY) => {
      const topTex = createCardDeckTexture(kind);
      const edgeMat = new THREE.MeshStandardMaterial({ color: 0xfbf5e6, roughness: 0.5 });
      const topMat = new THREE.MeshStandardMaterial({
        map: topTex,
        roughness: 0.28,
        metalness: 0.08,
      });

      const stackGroup = new THREE.Group();
      stackGroup.position.set(cx, 0.05, cz);
      stackGroup.rotation.y = rotY;

      // 3 stacked layered cards for authentic tabletop depth
      for (let layer = 0; layer < 3; layer++) {
        const isTop = layer === 2;
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(2.55, 0.1, 1.58),
          [edgeMat, edgeMat, isTop ? topMat : edgeMat, edgeMat, edgeMat, edgeMat]
        );
        card.position.set((layer - 1) * 0.03, 0.05 + layer * 0.1, (layer - 1) * 0.02);
        card.rotation.y = (layer - 1) * 0.025;
        card.castShadow = true;
        card.receiveShadow = true;
        stackGroup.add(card);
      }

      this.scene.add(stackGroup);
      this.deckMeshes[kind] = stackGroup;
    };

    makeIllustratedDeck(-2.78, 3.28, 'kesempatan', 0.11);
    makeIllustratedDeck(2.78, 3.28, 'takdir', -0.11);

    // 4. Corner 3D Miniatures (START Arch, Penjara Bars, Parkir Bebas Gold Coins, Stop Sign)
    // START (Tile 0): Glowing Emerald & Gold Mini Arch on outer corner
    const startW = tileIndexToWorld(0);
    const startArch = new THREE.Group();
    const emMat = new THREE.MeshStandardMaterial({
      color: 0x35b374, emissive: 0x1b7a4a, emissiveIntensity: 0.45, roughness: 0.3,
    });
    [-0.65, 0.65].forEach((ox) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.05, 8), goldMat);
      p.position.set(ox, 0.52, 0.78);
      startArch.add(p);
    });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.16), emMat);
    topBar.position.set(0, 1.04, 0.78);
    startArch.add(topBar);
    startArch.position.set(startW.x, 0.06, startW.z);
    this.scene.add(startArch);

    // PENJARA (Tile 7): Mini 3D Iron Jail Cage at outer corner
    const jailW = tileIndexToWorld(7);
    const jailMini = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x384354, roughness: 0.4, metalness: 0.65 });
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.82, 8), ironMat);
      bar.position.set(-0.74 + i * 0.18, 0.42, 0.76);
      jailMini.add(bar);
    }
    const barCap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 0.12), ironMat);
    barCap.position.set(-0.47, 0.84, 0.76);
    jailMini.add(barCap);
    jailMini.position.set(jailW.x, 0.06, jailW.z);
    this.scene.add(jailMini);

    // PARKIR BEBAS (Tile 14): Dynamic Gold Coin Treasure Pile!
    const freeW = tileIndexToWorld(14);
    this.freeParkingCoinsGroup = new THREE.Group();
    this.freeParkingCoinsGroup.position.set(freeW.x - 0.55, 0.06, freeW.z - 0.55);
    this.scene.add(this.freeParkingCoinsGroup);
    this.syncFreeParkingPot(0);

    // MASUK PENJARA (Tile 21): Red-Gold Warning Beacon Post at outer corner
    const goJailW = tileIndexToWorld(21);
    const stopPost = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 8), ironMat);
    pole.position.set(0.7, 0.42, -0.7);
    stopPost.add(pole);
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({
        color: 0xff4b3a, emissive: 0xe02818, emissiveIntensity: 0.7, roughness: 0.25,
      })
    );
    beacon.position.set(0.7, 0.94, -0.7);
    stopPost.add(beacon);
    stopPost.position.set(goJailW.x, 0.06, goJailW.z);
    this.scene.add(stopPost);
  }

  _buildDice() {
    const mats = createDiceMaterials();
    for (let i = 0; i < 2; i++) {
      const die = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), mats);
      die.position.set(i === 0 ? -0.76 : 0.76, 0.58, 0.08);
      die.castShadow = true;
      die.receiveShadow = true;
      this.scene.add(die);
      this.diceMeshes.push(die);
    }
  }

  // ==================== PUBLIC VISUAL FX & SYNC API ====================

  /**
   * Updates the 3D Gold Coin Treasure Stack on Free Parking (Tile 14) based on current pot!
   */
  syncFreeParkingPot(amount = 0) {
    if (!this.freeParkingCoinsGroup) return;
    while (this.freeParkingCoinsGroup.children.length > 0) {
      this.freeParkingCoinsGroup.remove(this.freeParkingCoinsGroup.children[0]);
    }

    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffc83d,
      emissive: 0x99650b,
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.8,
    });
    const stacks = amount <= 0 ? 1 : Math.min(3, 1 + Math.floor(amount / 120));
    const coinsPerStack = amount <= 0 ? 2 : Math.min(9, 3 + Math.floor(amount / 50));
    const offsets = [[0, 0], [0.34, 0.08], [0.15, 0.34]];

    for (let s = 0; s < stacks; s++) {
      const count = Math.max(2, coinsPerStack - s * 2);
      for (let c = 0; c < count; c++) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.065, 16), coinMat);
        coin.position.set(offsets[s][0], 0.04 + c * 0.072, offsets[s][1]);
        coin.castShadow = true;
        this.freeParkingCoinsGroup.add(coin);
      }
    }
  }

  /**
   * Lifts and pulses the 3D Chance / Takdir card deck when a card is drawn!
   */
  pulseCardDeck(deckKind = 'kesempatan') {
    this.deckPulse[deckKind === 'takdir' ? 'takdir' : 'kesempatan'] = 1.0;
  }

  /**
   * Spawns a dazzling 3D burst of spinning gold coins & sparkling stars above a tile!
   */
  spawnCelebrationBurst(tileIndex, colorHex = '#FFC83D') {
    const { x, z } = tileIndexToWorld(tileIndex);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd24c,
      emissive: 0xd98e12,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.75,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      emissive: new THREE.Color(colorHex),
      emissiveIntensity: 0.45,
      roughness: 0.25,
    });

    for (let i = 0; i < 18; i++) {
      const isCoin = i % 2 === 0;
      const geo = isCoin
        ? new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12)
        : new THREE.OctahedronGeometry(0.13, 0);
      const mesh = new THREE.Mesh(geo, isCoin ? goldMat : accentMat);
      mesh.position.set(x, 0.45, z);
      const angle = (i / 18) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.8 + Math.random() * 2.2;
      this.scene.add(mesh);
      this.burstParticles.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: 4.5 + Math.random() * 2.6,
        vz: Math.sin(angle) * speed,
        age: 0,
        maxAge: 0.95 + Math.random() * 0.35,
      });
    }
  }

  syncPlayers(players) {
    const validIds = new Set(players.map((p) => p.id));

    for (const [id, mesh] of this.pawns.entries()) {
      if (!validIds.has(id)) {
        this.scene.remove(mesh);
        this.pawns.delete(id);
        this.pawnPositions.delete(id);
      }
    }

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
              ? [[-0.44, 0.14], [0.44, 0.14]]
              : [[-0.45, 0.26], [0.45, 0.26], [0, -0.36]];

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

  setActivePlayer(playerId, playerColor = '#FFC847') {
    for (const [id, pawn] of this.pawns.entries()) {
      const active = id === playerId;
      pawn.userData.isActive = active;
      if (pawn.userData.aura) {
        pawn.userData.aura.visible = active;
      }
    }
    if (playerId && this.pawnPositions.has(playerId)) {
      const idx = this.pawnPositions.get(playerId);
      const { x, z } = tileIndexToWorld(idx);
      this.activeTileGlowTarget.set(x, 0.04, z);
      if (this.activeTileGlow) {
        this.activeTileGlow.userData.mat.color.set(playerColor);
      }
    }
    if (this.cameraMode === 'follow' && playerId) {
      const pawn = this.pawns.get(playerId);
      if (pawn) {
        this.cameraGoalTarget.set(pawn.position.x * 0.5, 0, pawn.position.z * 0.5);
      }
    }
  }

  syncProperties(properties, players) {
    const colorByPlayer = new Map(players.map((p) => [p.id, p.color]));

    for (const [tileIndex, extra] of this.tileExtras.entries()) {
      const prop = properties[tileIndex];
      const ownerId = prop?.ownerId || null;
      const level = prop?.level || 0;

      if (extra.currentOwner === ownerId && extra.currentLevel === level) continue;
      extra.currentOwner = ownerId;
      extra.currentLevel = level;

      if (extra.ownerBar) {
        extra.group.remove(extra.ownerBar);
        extra.ownerBar = null;
      }
      while (extra.buildings.children.length > 0) {
        extra.buildings.remove(extra.buildings.children[0]);
      }

      if (!ownerId) continue;

      const ownerColor = new THREE.Color(colorByPlayer.get(ownerId) || '#D94436');

      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(TILE_SIZE - 0.16, 0.09, 0.16),
        new THREE.MeshStandardMaterial({
          color: ownerColor,
          emissive: ownerColor,
          emissiveIntensity: 0.45,
          roughness: 0.25,
        })
      );
      bar.position.set(0, 0.045, TILE_SIZE / 2 - 0.14);
      extra.group.add(bar);
      extra.ownerBar = bar;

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
      new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.45 })
    );
    wall.position.y = 0.12;
    wall.castShadow = true;
    g.add(wall);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.27, 0.19, 4),
      new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.35 })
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
      new THREE.MeshStandardMaterial({ color: 0xfff2d6, roughness: 0.3, metalness: 0.15 })
    );
    tower.position.y = 0.31;
    tower.castShadow = true;
    g.add(tower);

    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.11, 0.44),
      new THREE.MeshStandardMaterial({
        color: 0xffc642, emissive: 0xb8740e, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.6,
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

  animateDiceRoll(d1, d2) {
    return new Promise((resolve) => {
      const duration = 0.92;
      const startTime = performance.now();
      const targets = [getDiceTargetEuler(d1), getDiceTargetEuler(d2)];
      const startPositions = [
        new THREE.Vector3(-0.85, 0.58, 0.15),
        new THREE.Vector3(0.85, 0.58, 0.15),
      ];
      const endPositions = [
        new THREE.Vector3(-0.78 + (Math.random() - 0.5) * 0.28, 0.58, (Math.random() - 0.5) * 0.35),
        new THREE.Vector3(0.78 + (Math.random() - 0.5) * 0.28, 0.58, (Math.random() - 0.5) * 0.35),
      ];
      const spinTurns = [
        { x: Math.PI * 6, y: Math.PI * 4, z: Math.PI * 4 },
        { x: Math.PI * 6, y: -Math.PI * 4, z: Math.PI * 4 },
      ];

      const tick = (now) => {
        const t = Math.min((now - startTime) / (duration * 1000), 1);
        const easeOut = 1 - Math.pow(1 - t, 3);

        let bounceY = 0;
        if (t < 0.62) {
          bounceY = Math.sin((t / 0.62) * Math.PI) * 3.5;
        } else if (t < 0.86) {
          bounceY = Math.sin(((t - 0.62) / 0.24) * Math.PI) * 0.95;
        } else {
          bounceY = Math.sin(((t - 0.86) / 0.14) * Math.PI) * 0.22;
        }

        this.diceMeshes.forEach((die, idx) => {
          die.position.lerpVectors(startPositions[idx], endPositions[idx], easeOut);
          die.position.y = 0.58 + bounceY;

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

  async animatePawnMove(playerId, pathIndices, players, { onStep } = {}) {
    const pawn = this.pawns.get(playerId);
    if (!pawn || !pathIndices.length) return;

    pawn.userData.isMoving = true;
    const gait = pawn.userData.parts?.gait || 'quadruped';
    const isLeaper = gait === 'hopper' || gait === 'frog';
    const arcHeight = isLeaper ? 1.25 : 0.42;

    for (let s = 0; s < pathIndices.length; s++) {
      const nextTile = pathIndices[s];
      const dest = tileIndexToWorld(nextTile);
      const startPos = pawn.position.clone();
      const endPos = new THREE.Vector3(dest.x, 0.06, dest.z);

      const dx = endPos.x - startPos.x;
      const dz = endPos.z - startPos.z;
      if (Math.hypot(dx, dz) > 0.05) {
        pawn.rotation.y = Math.atan2(dx, dz);
      }

      this.activeTileGlowTarget.set(dest.x, 0.04, dest.z);
      if (this.cameraMode === 'follow') {
        this.cameraGoalTarget.set(endPos.x * 0.55, 0, endPos.z * 0.55);
      }

      const stepMs = pathIndices.length > 8 ? 160 : 235;
      await this._stepAnimal(pawn, startPos, endPos, stepMs, arcHeight, isLeaper);
      this.pawnPositions.set(playerId, nextTile);
      this._spawnRipple(endPos.x, endPos.z);
      if (onStep) onStep(nextTile, s);
    }

    pawn.userData.isMoving = false;
    pawn.userData.figure.rotation.x = 0;
    pawn.userData.figure.rotation.z = 0;
    this.repositionAllPawns(players);
  }

  _stepAnimal(pawn, startPos, endPos, durationMs, arcHeight, isLeaper) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      const fig = pawn.userData.figure;

      const step = (now) => {
        const t = Math.min((now - t0) / durationMs, 1);
        pawn.position.lerpVectors(startPos, endPos, t);

        if (isLeaper) {
          pawn.position.y = 0.06 + Math.sin(t * Math.PI) * arcHeight;
          fig.rotation.x = -Math.cos(t * Math.PI) * 0.28;
        } else {
          pawn.position.y = 0.06 + Math.abs(Math.sin(t * Math.PI * 2)) * arcHeight;
          fig.rotation.x = 0.08;
        }

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          pawn.position.copy(endPos);
          fig.rotation.x = 0;
          resolve();
        }
      };

      requestAnimationFrame(step);
    });
  }

  _spawnRipple(x, z) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.36, 24),
      new THREE.MeshBasicMaterial({
        color: 0xffcc4d,
        transparent: true,
        opacity: 0.85,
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
      this.cameraGoalPos = new THREE.Vector3(0, 19.2, 22.4);
      this.cameraGoalTarget.set(0, 0, 0);
    } else if (this.cameraMode === 'topdown') {
      this.cameraGoalPos = new THREE.Vector3(0, 26, 2.2);
      this.cameraGoalTarget.set(0, 0, 0);
    } else if (this.cameraMode === 'follow') {
      this.cameraGoalPos = new THREE.Vector3(0, 12.2, 13.2);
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
      this.cameraGoalPos = null;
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

    // 1. Spinning 3D World Globe + Orbiting Airplane + Pulsing Dice Arena Glow!
    if (this.globeMesh) {
      this.globeMesh.rotation.y += dt * 0.45;
    }
    if (this.globeOrbitGroup) {
      this.globeOrbitGroup.rotation.y -= dt * 1.15;
    }
    if (this.diceArenaRing) {
      this.diceArenaRing.material.emissiveIntensity = 0.5 + Math.sin(t * 3.0) * 0.22;
    }

    // 2. Deck Lift Pulse on Card Draw
    ['kesempatan', 'takdir'].forEach((k) => {
      if (this.deckPulse[k] > 0 && this.deckMeshes[k]) {
        this.deckPulse[k] = Math.max(0, this.deckPulse[k] - dt * 1.4);
        this.deckMeshes[k].position.y = 0.05 + Math.sin(this.deckPulse[k] * Math.PI) * 0.55;
      }
    });

    // 3. Smooth Glowing Active Tile Highlight
    if (this.activeTileGlow) {
      this.activeTileGlow.position.lerp(this.activeTileGlowTarget, 0.2);
      this.activeTileGlow.userData.mat.opacity = 0.65 + Math.sin(t * 5.0) * 0.3;
    }

    // 4. Drifting Sakura Petals
    for (const p of this.sakuraPetals) {
      const d = p.userData;
      p.position.x += d.vx * dt + Math.sin(t * 1.1 + d.swayOffset) * 0.25 * dt;
      p.position.y += d.vy * dt;
      p.position.z += d.vz * dt;
      p.rotation.x += d.rotSpeed * dt;
      p.rotation.y += d.rotSpeed * 0.7 * dt;
      if (p.position.y < -1.6 || p.position.x > 19) {
        p.position.set(-17 + Math.random() * 26, 12 + Math.random() * 4, (Math.random() - 0.5) * 30);
      }
    }

    // 5. Swimming Koi Fish
    for (const koi of this.koiFish) {
      const d = koi.userData;
      d.angle += d.speed * dt;
      const nx = Math.cos(d.angle) * d.radius;
      const nz = Math.sin(d.angle) * d.radius;
      const dx = nx - koi.position.x;
      const dz = nz - koi.position.z;
      koi.position.x = nx;
      koi.position.z = nz;
      koi.rotation.y = Math.atan2(dx, dz);
      d.tailPivot.rotation.y = Math.sin(t * 8.0 + d.phase) * 0.45;
    }

    // 6. Bamboo Sway
    for (const stalk of this.bambooStalks) {
      stalk.rotation.z = Math.sin(t * 1.4 + stalk.userData.phase) * 0.04;
    }

    // 7. Warm Lantern Flicker
    this.lanternLights.forEach((l, i) => {
      l.intensity = 2.5 + Math.sin(t * 2.5 + i * 2.1) * 0.25;
    });

    // 8. Living Articulated Animals
    for (const pawn of this.pawns.values()) {
      if (!pawn.visible) continue;
      animateLivingAnimal(pawn, dt, t);
    }

    // 9. 3D Celebration Coin & Star Bursts!
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const b = this.burstParticles[i];
      b.age += dt;
      const p = b.age / b.maxAge;
      if (p >= 1) {
        this.scene.remove(b.mesh);
        b.mesh.geometry.dispose();
        this.burstParticles.splice(i, 1);
      } else {
        b.vy -= 11.5 * dt;
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y = Math.max(0.12, b.mesh.position.y + b.vy * dt);
        b.mesh.position.z += b.vz * dt;
        b.mesh.rotation.x += 7 * dt;
        b.mesh.rotation.y += 9 * dt;
        const sc = 1 - p * 0.65;
        b.mesh.scale.setScalar(sc);
      }
    }

    // 10. Landing Ripples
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
        const s = 1 + p * 2.5;
        r.mesh.scale.set(s, s, 1);
        r.mesh.material.opacity = (1 - p) * 0.78;
      }
    }

    // 11. Pop-in Houses/Hotels
    for (let i = this.popAnimations.length - 1; i >= 0; i--) {
      const a = this.popAnimations[i];
      a.elapsed += dt;
      const p = Math.min(a.elapsed / a.duration, 1);
      const s = p === 1 ? 1 : 1 - Math.pow(2, -9 * p) * Math.cos(p * Math.PI * 2.5);
      a.mesh.scale.set(s, s, s);
      if (p >= 1) {
        a.mesh.scale.set(1, 1, 1);
        this.popAnimations.splice(i, 1);
      }
    }

    // 12. Smooth Camera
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
