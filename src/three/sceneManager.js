// ==========================================================================
// KuniPoly 3D World — Rich Kyoto Sanctuary & Zen Koi Garden
// Features: 5-Story Pagoda, Vermilion Torii + Arched Bridge, Tea Pavilion,
// Animated Swimming Koi Fish, Lotus Pads, Bamboo Groves, Sakura Trees,
// Hanging Festival Lanterns, Mount Fuji, and Articulated Living 3D Animals.
// ==========================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BOARD_TILES } from '../data/boardData.js';
import { createAnimalPawn, animateLivingAnimal } from './animalFactory.js';
import {
  createTileTexture,
  createCenterBoardTexture,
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
    this.scene.fog = new THREE.FogExp2(0xdce6f4, 0.0064);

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
    this.renderer.toneMappingExposure = 1.14;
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
    this.diceMeshes = [];

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this._buildLights();
    this._buildKyotoSanctuary();
    this._buildWorldBoard();
    this._buildDice();

    this._bindEvents();
    this._animate();
  }

  _buildLights() {
    const hemi = new THREE.HemisphereLight(0xf6faff, 0xd8c3a5, 1.38);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e5, 1.75);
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

    const rim = new THREE.DirectionalLight(0xffcdb0, 0.78);
    rim.position.set(-14, 11, -18);
    this.scene.add(rim);
  }

  _buildKyotoSanctuary() {
    // 1. Bright Kyoto Spring Sky Dome
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(95, 32, 20),
      new THREE.MeshBasicMaterial({
        map: createJapaneseSkyTexture(),
        side: THREE.BackSide,
        fog: false,
      })
    );
    this.scene.add(skyDome);

    // 2. Sunlit Zen Koi Pond Plane
    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(84, 52),
      new THREE.MeshStandardMaterial({
        color: 0x5c96bd,
        roughness: 0.22,
        metalness: 0.26,
      })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.y = -1.65;
    pond.receiveShadow = true;
    this.scene.add(pond);

    // 3. Soft Golden Sun + Mount Fuji + Soft Clouds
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

    // 4. Grand Vermilion Torii Gate + Arched Red Wooden Bridge (Taiko-bashi)
    const vermilionMat = new THREE.MeshStandardMaterial({ color: 0xde3f31, roughness: 0.38 });
    const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x262e3f, roughness: 0.5 });
    const woodDeckMat = new THREE.MeshStandardMaterial({ color: 0x9c6844, roughness: 0.55 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab43c, roughness: 0.3, metalness: 0.55 });

    const torii = new THREE.Group();
    [-3.5, 3.5].forEach((x) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 7.0, 14), vermilionMat);
      pillar.position.set(x, 1.8, 0);
      pillar.castShadow = true;
      torii.add(pillar);
      // Black stone pedestal base (Nemaki)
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

    // Curved Red Japanese Bridge leading from the Board toward the Torii Gate!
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

    // 5. 5-Story Kyoto Pagoda (Goju-no-to) on Left Zen Island!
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

      // Red framing pillars
      [-1, 1].forEach((sx) => {
        [-1, 1].forEach((sz) => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.18), vermilionMat);
          col.position.set(sx * 1.18 * scale, y, sz * 1.18 * scale);
          pagoda.add(col);
        });
      });

      // Wide sweeping dark temple eaves
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(2.6 * scale, 0.75, 4),
        darkRoofMat
      );
      roof.position.y = y + 0.85;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      pagoda.add(roof);
    }
    // Golden Sorin Spire on top of Pagoda
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 2.2, 10), goldMat);
    spire.position.y = 7.7;
    pagoda.add(spire);
    pagoda.position.set(-14.2, 0, -11.5);
    this.scene.add(pagoda);

    // 6. Traditional Kyoto Tea Pavilion (Azumaya) with Glowing Shoji Screens on Right Island!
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

    // Dark timber Shoji lattice frame around room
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

    // 7. Lush Sakura Blossom Trees framing all 4 back/side vistas!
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

    // 8. Swaying Japanese Bamboo Groves (Takebayashi) on the sides!
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x4b9450, roughness: 0.45 });
    const bambooLeafMat = new THREE.MeshStandardMaterial({ color: 0x67b863, roughness: 0.55 });
    const groveCenters = [
      [-13.5, 6.2],
      [13.5, 6.2],
      [-12.8, -6.8],
      [12.8, -6.8],
    ];
    groveCenters.forEach(([gx, gz]) => {
      for (let b = 0; b < 5; b++) {
        const stalk = new THREE.Group();
        const h = 4.6 + Math.random() * 2.8;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, h, 8), bambooMat);
        pole.position.y = h / 2;
        stalk.add(pole);
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.2, 5), bambooLeafMat);
        tuft.position.y = h + 0.3;
        stalk.add(tuft);
        stalk.position.set(
          gx + (Math.random() - 0.5) * 2.2,
          -1.6,
          gz + (Math.random() - 0.5) * 2.2
        );
        stalk.userData = { phase: Math.random() * Math.PI * 2 };
        this.scene.add(stalk);
        this.bambooStalks.push(stalk);
      }
    });

    // 9. Traditional Stone Lanterns (Toro) + Hanging Chochin Lanterns around the board
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9ca4ad, roughness: 0.85 });
    const lanternRedPaper = new THREE.MeshStandardMaterial({
      color: 0xff6e5a,
      emissive: 0xe04832,
      emissiveIntensity: 0.75,
      roughness: 0.35,
    });
    const lanternCreamPaper = new THREE.MeshStandardMaterial({
      color: 0xffe8ba,
      emissive: 0xf4a23a,
      emissiveIntensity: 0.85,
      roughness: 0.35,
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

      // Stone Toro lantern beside the wooden post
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

    // 10. Animated Swimming Koi Fish + Floating Lotus Pads in the Zen Pond!
    const koiColors = [0xf25c2a, 0xff9838, 0xffffff, 0xf2c14e, 0xe84838];
    for (let k = 0; k < 10; k++) {
      const koi = new THREE.Group();
      const kColor = koiColors[k % koiColors.length];
      const kMat = new THREE.MeshStandardMaterial({ color: kColor, roughness: 0.3 });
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
        radius,
        angle,
        speed: (0.14 + (k % 3) * 0.05) * (k % 2 === 0 ? 1 : -1),
        tailPivot,
        phase: Math.random() * Math.PI * 2,
      };
      this.scene.add(koi);
      this.koiFish.push(koi);
    }

    // Floating Water Lilies & Pink Lotus Blossoms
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

    // 11. Drifting 3D Sakura Petals across the Sanctuary
    const petalGeo = new THREE.CircleGeometry(0.17, 5);
    petalGeo.scale(1.3, 0.72, 1);
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffaec4,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });

    for (let i = 0; i < 140; i++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(
        (Math.random() - 0.5) * 36,
        1 + Math.random() * 14,
        (Math.random() - 0.5) * 34
      );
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
    // Warm Hinoki Cedar Board Platform floating cleanly above the Zen Koi Pond
    const baseFrame = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_SPAN + 1.4, 0.74, BOARD_SPAN + 1.4),
      new THREE.MeshStandardMaterial({ color: 0x7d5336, roughness: 0.45, metalness: 0.08 })
    );
    baseFrame.position.y = -0.39;
    baseFrame.receiveShadow = true;
    baseFrame.castShadow = true;
    this.scene.add(baseFrame);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_SPAN + 1.48, 0.1, BOARD_SPAN + 1.48),
      new THREE.MeshStandardMaterial({ color: 0xdda849, roughness: 0.3, metalness: 0.55 })
    );
    trim.position.y = -0.04;
    this.scene.add(trim);

    const centerSpan = (GRID_N - 2) * TILE_SIZE - 0.06;
    const centerTex = createCenterBoardTexture();
    const centerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(centerSpan, 0.14, centerSpan),
      [
        new THREE.MeshStandardMaterial({ color: 0xd9ccb2 }),
        new THREE.MeshStandardMaterial({ color: 0xd9ccb2 }),
        new THREE.MeshStandardMaterial({ map: centerTex, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ color: 0xd9ccb2 }),
        new THREE.MeshStandardMaterial({ color: 0xd9ccb2 }),
        new THREE.MeshStandardMaterial({ color: 0xd9ccb2 }),
      ]
    );
    centerMesh.position.y = -0.05;
    centerMesh.receiveShadow = true;
    this.scene.add(centerMesh);

    const makeDeckStack = (cx, cz, topColor) => {
      const stack = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.24, 1.35),
        [
          new THREE.MeshStandardMaterial({ color: 0xf6f0e4 }),
          new THREE.MeshStandardMaterial({ color: 0xf6f0e4 }),
          new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.35 }),
          new THREE.MeshStandardMaterial({ color: 0xf6f0e4 }),
          new THREE.MeshStandardMaterial({ color: 0xf6f0e4 }),
          new THREE.MeshStandardMaterial({ color: 0xf6f0e4 }),
        ]
      );
      stack.position.set(cx, 0.14, cz);
      stack.castShadow = true;
      stack.receiveShadow = true;
      this.scene.add(stack);
    };
    makeDeckStack(-2.65, 2.78, 0xe89b2d);
    makeDeckStack(2.65, 2.78, 0xd94436);

    const sideMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc7, roughness: 0.5 });
    BOARD_TILES.forEach((tile) => {
      const { x, z, rotY } = tileIndexToWorld(tile.index);
      const topTex = createTileTexture(tile);
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.42 });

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
  }

  _buildDice() {
    const mats = createDiceMaterials();
    for (let i = 0; i < 2; i++) {
      const die = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), mats);
      die.position.set(i === 0 ? -0.78 : 0.78, 0.48, 0.25);
      die.castShadow = true;
      die.receiveShadow = true;
      this.scene.add(die);
      this.diceMeshes.push(die);
    }
  }

  // ==================== PUBLIC API ====================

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
        new THREE.BoxGeometry(TILE_SIZE - 0.18, 0.08, 0.15),
        new THREE.MeshStandardMaterial({
          color: ownerColor,
          emissive: ownerColor,
          emissiveIntensity: 0.25,
          roughness: 0.3,
        })
      );
      bar.position.set(0, 0.04, TILE_SIZE / 2 - 0.14);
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
      new THREE.MeshStandardMaterial({ color: 0xfff2d6, roughness: 0.3, metalness: 0.15 })
    );
    tower.position.y = 0.31;
    tower.castShadow = true;
    g.add(tower);

    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.11, 0.44),
      new THREE.MeshStandardMaterial({
        color: 0xe9a83b,
        emissive: 0x8f5d0e,
        emissiveIntensity: 0.2,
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

  animateDiceRoll(d1, d2) {
    return new Promise((resolve) => {
      const duration = 0.92;
      const startTime = performance.now();
      const targets = [getDiceTargetEuler(d1), getDiceTargetEuler(d2)];
      const startPositions = [
        new THREE.Vector3(-0.9, 0.48, 0.35),
        new THREE.Vector3(0.9, 0.48, 0.35),
      ];
      const endPositions = [
        new THREE.Vector3(-0.82 + (Math.random() - 0.5) * 0.35, 0.48, 0.2 + (Math.random() - 0.5) * 0.4),
        new THREE.Vector3(0.82 + (Math.random() - 0.5) * 0.35, 0.48, 0.2 + (Math.random() - 0.5) * 0.4),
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
          bounceY = Math.sin((t / 0.62) * Math.PI) * 3.4;
        } else if (t < 0.86) {
          bounceY = Math.sin(((t - 0.62) / 0.24) * Math.PI) * 0.95;
        } else {
          bounceY = Math.sin(((t - 0.86) / 0.14) * Math.PI) * 0.22;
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
      new THREE.RingGeometry(0.18, 0.34, 24),
      new THREE.MeshBasicMaterial({
        color: 0xe9a83b,
        transparent: true,
        opacity: 0.72,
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

    // 1. Drifting Sakura Petals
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

    // 2. Swimming Koi Fish around the Zen Pond!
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

    // 3. Gentle Bamboo Sway in Spring Breeze
    for (const stalk of this.bambooStalks) {
      stalk.rotation.z = Math.sin(t * 1.4 + stalk.userData.phase) * 0.04;
    }

    // 4. Warm Lantern Flicker
    this.lanternLights.forEach((l, i) => {
      l.intensity = 2.5 + Math.sin(t * 2.5 + i * 2.1) * 0.25;
    });

    // 5. Living Articulated Animals
    for (const pawn of this.pawns.values()) {
      if (!pawn.visible) continue;
      animateLivingAnimal(pawn, dt, t);
    }

    // 6. Landing Ripples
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
        r.mesh.material.opacity = (1 - p) * 0.68;
      }
    }

    // 7. Pop-in Houses/Hotels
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

    // 8. Smooth Camera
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
