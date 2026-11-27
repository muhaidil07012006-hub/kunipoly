// ==========================================================================
// KuniPoly 3D World — Studio-Grade Realistic Kyoto Garden Courtyard
// - ZERO Z-Fighting: Strict non-coplanar elevation layers + near=1.0 depth precision
// - RoomEnvironment PBR studio reflections for realistic gold, wood, stone & water
// - Grounded architecture: Hinoki veranda deck, Kyoto stone terrace, stone-edged
//   Koi pond, Karesansui raked Zen gravel gardens, Tsukiji-bei temple wall,
//   5-story Pagoda, Shoji Tea Pavilion, arched bridge & stone-mounted lanterns
// - Real botanical Sakura trees (curved bark branches + layered blossom foliage)
//   and real segmented node bamboo with feathery leaf sprays
// - Clickable living 3D animals with bespoke species reactions!
// ==========================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getBoardTiles, getJailIndex, getFreeParkingIndex } from '../data/boardData.js';
import {
  createAnimalPawn,
  animateLivingAnimal,
  startAnimalReaction,
} from './animalFactory.js';
import {
  createTileTexture,
  createCenterBoardTexture,
  createCardDeckTexture,
  createWoodFrameTexture,
  createGlobeTexture,
  createEarthCloudTexture,
  createDiceMaterials,
} from './boardTextures.js';
import {
  createHinokiDeckTexture,
  createKyotoStoneTexture,
  createZenGravelTexture,
  createPondWaterTexture,
  createSakuraClusterTexture,
  createBambooLeafTexture,
  createCherryBarkTexture,
  createRoofTileTexture,
  createFujiTexture,
  createSkyscraperFacadeTexture,
} from './environmentTextures.js';

const BASE_BOARD_SPAN = 16.4;
const BASE_BOARD_HALF = BASE_BOARD_SPAN / 2;
const TILE_TOP_Y = 0.10; // Exact clean elevation of tile top surface

function computeGridLayout(index, gridN, tileSize) {
  const side = gridN - 1;
  const total = side * 4;
  const i = ((index % total) + total) % total;
  let col, row, rotY;
  if (i <= side) {
    col = side - i;
    row = side;
    rotY = 0;
  } else if (i <= side * 2) {
    col = 0;
    row = side - (i - side);
    rotY = -Math.PI / 2;
  } else if (i <= side * 3) {
    col = i - side * 2;
    row = 0;
    rotY = Math.PI;
  } else {
    col = side;
    row = i - side * 3;
    rotY = Math.PI / 2;
  }
  const x = (col - (gridN - 1) / 2) * tileSize;
  const z = (row - (gridN - 1) / 2) * tileSize;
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
  g.addColorStop(0.0, '#467BB8');
  g.addColorStop(0.35, '#86B6E5');
  g.addColorStop(0.6, '#F4D4CB');
  g.addColorStop(0.78, '#FCE4C6');
  g.addColorStop(1.0, '#DCE7F2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Soft painterly golden spring clouds
  ctx.fillStyle = 'rgba(255, 250, 244, 0.28)';
  [
    [110, 210, 95, 22], [350, 185, 115, 25], [240, 260, 130, 20],
    [430, 275, 85, 18], [75, 290, 90, 18],
  ].forEach(([cx, cy, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function detectMobileDevice() {
  return (
    window.innerWidth <= 900 ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '')
  );
}

export class SceneManager {
  constructor(container, { onTileClick, onPawnClick } = {}) {
    this.container = container;
    this.onTileClick = onTileClick;
    this.onPawnClick = onPawnClick;
    this.isMobile = detectMobileDevice();
    this.lowPowerMode = this.isMobile;
    this.isTabHidden = false;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xc8dcf0);
    this.scene.fog = new THREE.FogExp2(0xdde6f2, 0.0052);

    const aspect = container.clientWidth / Math.max(container.clientHeight, 1);
    const fov = aspect < 0.9 ? 48 : 42;
    // near = 1.0 gives 10x higher depth-buffer precision -> ZERO Z-fighting!
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 1.0, 190);
    this._applyResponsiveDefaultCamera(aspect, true);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.lowPowerMode, // MSAA off on mobile saves massive GPU bandwidth
      powerPreference: this.lowPowerMode ? 'default' : 'high-performance',
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, this.lowPowerMode ? 1.15 : 2)
    );
    // Disable full-scene real-time shadow pass in Lite (mobile) mode for silky 60fps touch drag!
    this.renderer.shadowMap.enabled = !this.lowPowerMode;
    this.renderer.shadowMap.type = this.lowPowerMode
      ? THREE.PCFShadowMap
      : THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // Studio IBL environment map on Desktop; skip costly cubemap shader lookup on Mobile GPUs
    this.envTexture = null;
    if (!this.lowPowerMode) {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environment = this.envTexture;
      this.scene.environmentIntensity = 0.45;
      pmrem.dispose();
    }

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = this.isMobile ? 0.14 : 0.08;
    this.controls.screenSpacePanning = false;
    this.controls.rotateSpeed = aspect < 0.9 ? 1.85 : 0.95;
    this.controls.panSpeed = aspect < 0.9 ? 1.45 : 1.0;
    this.controls.zoomSpeed = aspect < 0.9 ? 1.35 : 1.0;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.maxPolarAngle = Math.PI / 2.22;
    this.controls.minPolarAngle = 0.22;
    this.controls.minDistance = 7.5;
    this.controls.maxDistance = aspect < 0.9 ? 46 : 38;
    this.controls.target.set(0, 0, 0);

    this.cameraMode = 'isometric'; // 'isometric' | 'follow' | 'topdown'
    this.cameraGoalPos = null;
    this.cameraGoalTarget = null; // null when user has free pan/orbit control!
    this.focusedPlayerId = null;
    this.userDraggingCamera = false;
    this.sunLight = null;

    this.boardSize = 28; // 28 (8x8) or 36 (10x10 Mega Board)
    this.gridN = 8;
    this.tileSize = 2.05;
    this.boardSpan = this.gridN * this.tileSize;
    this.boardRootGroup = new THREE.Group();
    this.scene.add(this.boardRootGroup);
    this.courtyardPlatformGroup = new THREE.Group();
    this.scene.add(this.courtyardPlatformGroup);

    this.tileMeshes = [];
    this.tileExtras = new Map();
    this.pawns = new Map();
    this.pawnPositions = new Map();
    this.sakuraInstanced = null;
    this.sakuraData = [];
    this._petalDummy = new THREE.Object3D();
    this.lanternLights = [];
    this.koiFish = [];
    this.bambooStalks = [];
    this.ripples = [];
    this.popAnimations = [];
    this.burstParticles = [];
    this.diceMeshes = [];
    this.pondWaterTex = null;

    this.globeMesh = null;
    this.earthCloudsMesh = null;
    this.globeOrbitGroup = null;
    this.fujiCloudsGroup = null;
    this.floatingTileProps = [];
    this.skylineBeacons = [];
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
    this._buildRealisticKyotoCourtyard();
    this._buildEpicMountFuji();
    this._buildModernTokyoSkyline();
    this._buildZeroFlickerBoard();
    this._buildCenterpieceAndCorners();
    this._buildDice();

    this._bindEvents();
    this._animate();
  }

  _getIsometricCameraPosition(aspect) {
    // Automatically pull back on narrow portrait phones so the full 28-tile board fits edge-to-edge!
    if (aspect < 0.85) {
      const pull = Math.min(1.75, Math.max(1.15, 0.96 / Math.max(aspect, 0.42)));
      return new THREE.Vector3(0, 21.5 * pull * 0.85, 22.8 * pull);
    }
    return new THREE.Vector3(0, 19.5, 22.8);
  }

  _applyResponsiveDefaultCamera(aspect, immediate = false) {
    const pos = this._getIsometricCameraPosition(aspect);
    if (immediate) {
      this.camera.position.copy(pos);
    } else {
      this.cameraGoalPos = pos;
    }
  }

  _buildLights() {
    // Slightly higher ambient fill on mobile (where RoomEnvironment IBL is skipped for 2x FPS)
    const hemi = new THREE.HemisphereLight(0xf6faff, 0xcab9a2, this.lowPowerMode ? 1.32 : 0.95);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4e0, this.lowPowerMode ? 1.65 : 1.55);
    sun.position.set(14, 26, 16);
    sun.castShadow = !this.lowPowerMode;
    const shadowSize = this.lowPowerMode ? 1024 : 2048;
    sun.shadow.mapSize.width = shadowSize;
    sun.shadow.mapSize.height = shadowSize;
    sun.shadow.camera.near = 6;
    sun.shadow.camera.far = 58;
    const d = this.lowPowerMode ? 14 : 22;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.sunLight = sun;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0xffcfb0, 0.6);
    rim.position.set(-16, 12, -20);
    this.scene.add(rim);

    if (!this.lowPowerMode) {
      const centerGlow = new THREE.PointLight(0xffd27a, 2.6, 12, 1.5);
      centerGlow.position.set(0, 3.6, 0);
      this.scene.add(centerGlow);
    }
  }

  // ==================== REALISTIC BOTANICAL TREES & BAMBOO ====================

  _createRealisticSakuraTree(barkMat, blossomMat) {
    const tree = new THREE.Group();

    const addLimb = (p1, p2, rBot, rTop) => {
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 8), barkMat);
      cyl.position.copy(p1).add(p2).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      tree.add(cyl);
    };

    // Gnarled curved main cherry trunk
    const t0 = new THREE.Vector3(0, 0, 0);
    const t1 = new THREE.Vector3(0.22, 1.6, 0.12);
    const t2 = new THREE.Vector3(-0.08, 3.1, -0.05);
    addLimb(t0, t1, 0.44, 0.32);
    addLimb(t1, t2, 0.32, 0.21);

    // Exposed gnarled roots gripping the soil
    for (let r = 0; r < 4; r++) {
      const a = (r / 4) * Math.PI * 2 + 0.4;
      addLimb(
        new THREE.Vector3(Math.cos(a) * 0.25, 0.38, Math.sin(a) * 0.25),
        new THREE.Vector3(Math.cos(a) * 0.85, -0.05, Math.sin(a) * 0.85),
        0.15,
        0.07
      );
    }

    // 5 Sweeping asymmetrical cherry branches + sub-twigs
    const branchTips = [
      new THREE.Vector3(-2.0, 4.4, 0.7),
      new THREE.Vector3(1.9, 4.5, 0.6),
      new THREE.Vector3(-1.3, 4.9, -1.4),
      new THREE.Vector3(1.6, 4.2, -1.5),
      new THREE.Vector3(0.15, 5.4, 0.15),
    ];

    const planeGeo = new THREE.PlaneGeometry(1.75, 1.75);
    branchTips.forEach((tip, bIdx) => {
      const mid = t2.clone().lerp(tip, 0.52);
      mid.y += 0.28;
      addLimb(t2, mid, 0.17, 0.11);
      addLimb(mid, tip, 0.11, 0.05);

      // Sub-twig fork
      const subTip = tip.clone().add(new THREE.Vector3((bIdx % 2 === 0 ? -0.7 : 0.7), 0.45, 0.45));
      addLimb(mid, subTip, 0.09, 0.04);

      // Layered criss-crossing botanical blossom foliage cards around each branch tip!
      [tip, subTip, mid.clone().add(new THREE.Vector3(0, 0.35, 0))].forEach((anchor) => {
        for (let c = 0; c < 4; c++) {
          const card = new THREE.Mesh(planeGeo, blossomMat);
          card.position.set(
            anchor.x + (Math.random() - 0.5) * 0.9,
            anchor.y + (Math.random() - 0.5) * 0.55,
            anchor.z + (Math.random() - 0.5) * 0.9
          );
          card.rotation.set(
            (Math.random() - 0.5) * 1.1,
            Math.random() * Math.PI * 2,
            (Math.random() - 0.5) * 0.8
          );
          const sc = 0.78 + Math.random() * 0.52;
          card.scale.setScalar(sc);
          tree.add(card);
        }
      });
    });

    return tree;
  }

  _createRealisticBambooStalk(culmMat, nodeMat, leafMat, height) {
    const stalk = new THREE.Group();
    const segLen = 0.85;
    const segCount = Math.max(4, Math.floor(height / segLen));

    for (let i = 0; i < segCount; i++) {
      const r = 0.085 - i * 0.005;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r, segLen - 0.03, 8), culmMat);
      seg.position.y = i * segLen + segLen / 2;
      seg.castShadow = true;
      stalk.add(seg);

      // Characteristic raised bamboo node ring (Fushi)
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, 0.018, 6, 12), nodeMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = (i + 1) * segLen;
      stalk.add(ring);

      // Delicate feathery bamboo leaf sprays on the upper segments
      if (i >= segCount - 3) {
        const leafGeo = new THREE.PlaneGeometry(1.55, 1.55);
        for (let l = 0; l < 2; l++) {
          const spray = new THREE.Mesh(leafGeo, leafMat);
          const angle = i * 2.1 + l * Math.PI;
          spray.position.set(Math.cos(angle) * 0.48, (i + 1) * segLen + 0.15, Math.sin(angle) * 0.48);
          spray.rotation.set(0.25, angle, -0.2);
          stalk.add(spray);
        }
      }
    }

    return stalk;
  }

  _createStoneToroLantern(stoneMat, glowMat) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.25, 6), stoneMat);
    base.position.y = 0.125;
    base.castShadow = true;
    g.add(base);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.92, 6), stoneMat);
    post.position.y = 0.7;
    post.castShadow = true;
    g.add(post);

    const shelf = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.18, 6), stoneMat);
    shelf.position.y = 1.24;
    g.add(shelf);

    // Carved Firebox with warm candle light inside
    const fire = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.4, 0.36), glowMat);
    fire.position.y = 1.52;
    g.add(fire);

    // Corner carved stone posts around firebox
    [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), stoneMat);
      p.position.set(px, 1.52, pz);
      g.add(p);
    });

    // Sweeping hexagonal stone roof + jewel finial (Hoju)
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.38, 6), stoneMat);
    roof.position.y = 1.9;
    roof.castShadow = true;
    g.add(roof);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), stoneMat);
    finial.position.y = 2.13;
    g.add(finial);
    return g;
  }

  // ==================== GROUNDED REALISTIC KYOTO COURTYARD ====================

  _buildRealisticKyotoCourtyard() {
    // 1. Sky Dome
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(100, 32, 20),
      new THREE.MeshBasicMaterial({
        map: createJapaneseSkyTexture(),
        side: THREE.BackSide,
        fog: false,
      })
    );
    this.scene.add(skyDome);

    // Shared Realistic PBR Materials
    const hinokiMat = new THREE.MeshStandardMaterial({ map: createHinokiDeckTexture(), roughness: 0.62 });
    const stonePaveMat = new THREE.MeshStandardMaterial({ map: createKyotoStoneTexture(), roughness: 0.85 });
    const zenGravelMat = new THREE.MeshStandardMaterial({ map: createZenGravelTexture(), roughness: 0.92 });
    const barkMat = new THREE.MeshStandardMaterial({ map: createCherryBarkTexture(), roughness: 0.88 });
    const roofTileMat = new THREE.MeshStandardMaterial({ map: createRoofTileTexture(), roughness: 0.55 });
    const darkTimberMat = new THREE.MeshStandardMaterial({ color: 0x2c221d, roughness: 0.65 });
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf4efe3, roughness: 0.78 });
    const vermilionMat = new THREE.MeshStandardMaterial({ color: 0xd63b2f, roughness: 0.36 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab43c, roughness: 0.25, metalness: 0.7 });
    const stoneRockMat = new THREE.MeshStandardMaterial({ color: 0x7b8287, roughness: 0.9 });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x4d7d47, roughness: 0.88 });
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffebbd, emissive: 0xf5a63d, emissiveIntensity: 0.95, roughness: 0.35,
    });

    const blossomMat = new THREE.MeshStandardMaterial({
      map: createSakuraClusterTexture(),
      alphaTest: 0.28,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.75,
    });
    const bambooCulmMat = new THREE.MeshStandardMaterial({ color: 0x5c8c46, roughness: 0.42 });
    const bambooNodeMat = new THREE.MeshStandardMaterial({ color: 0x3a5e2c, roughness: 0.55 });
    const bambooLeafMat = new THREE.MeshStandardMaterial({
      map: createBambooLeafTexture(),
      alphaTest: 0.26,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.7,
    });

    // 2. Outer Zen Gravel Courtyard Ground (Raked Karesansui Garden — NO infinite flat blue void!)
    const outerGarden = new THREE.Mesh(new THREE.CircleGeometry(90, 56), zenGravelMat);
    outerGarden.rotation.x = -Math.PI / 2;
    outerGarden.position.y = -1.75;
    outerGarden.receiveShadow = true;
    this.scene.add(outerGarden);

    // 3. Sculpted Kyoto Koi Pond Basin (Nested naturally around the Courtyard Terrace!)
    // Outer stone curb ring around the pond
    const pondOuterCurb = new THREE.Mesh(
      new THREE.RingGeometry(15.6, 17.6, 48),
      stonePaveMat
    );
    pondOuterCurb.rotation.x = -Math.PI / 2;
    pondOuterCurb.position.y = -1.72;
    pondOuterCurb.receiveShadow = true;
    this.scene.add(pondOuterCurb);

    // Shimmering Koi Pond Water Surface confined cleanly inside radius 16.0
    this.pondWaterTex = createPondWaterTexture();
    const pondWater = new THREE.Mesh(
      new THREE.CircleGeometry(15.9, 48),
      new THREE.MeshStandardMaterial({
        map: this.pondWaterTex,
        roughness: 0.14,
        metalness: 0.22,
      })
    );
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.y = -1.66;
    pondWater.receiveShadow = true;
    this.scene.add(pondWater);

    // 4. REAL Grounded Courtyard Platform Holding the Board (scales smoothly for 36-tile Mega Board!)
    const stoneIsland = new THREE.Mesh(
      new THREE.BoxGeometry(BASE_BOARD_SPAN + 5.6, 0.72, BASE_BOARD_SPAN + 5.6),
      stonePaveMat
    );
    stoneIsland.position.y = -1.48;
    stoneIsland.receiveShadow = true;
    stoneIsland.castShadow = true;
    this.courtyardPlatformGroup.add(stoneIsland);

    const woodDeck = new THREE.Mesh(
      new THREE.BoxGeometry(BASE_BOARD_SPAN + 3.2, 0.34, BASE_BOARD_SPAN + 3.2),
      hinokiMat
    );
    woodDeck.position.y = -0.96;
    woodDeck.receiveShadow = true;
    woodDeck.castShadow = true;
    this.courtyardPlatformGroup.add(woodDeck);

    const deckRimMat = darkTimberMat;
    const deckHalf = (BASE_BOARD_SPAN + 3.2) / 2;
    [
      [0, deckHalf, BASE_BOARD_SPAN + 3.4, 0.22],
      [0, -deckHalf, BASE_BOARD_SPAN + 3.4, 0.22],
      [deckHalf, 0, 0.22, BASE_BOARD_SPAN + 3.4],
      [-deckHalf, 0, 0.22, BASE_BOARD_SPAN + 3.4],
    ].forEach(([rx, rz, rw, rd]) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.38, rd), deckRimMat);
      beam.position.set(rx, -0.96, rz);
      this.courtyardPlatformGroup.add(beam);
    });

    // 5. GROUNDED Stone Toro Lanterns at the 4 Stone Courtyard Corners
    const lanternCorner = BASE_BOARD_HALF + 2.15;
    [
      [-lanternCorner, -lanternCorner],
      [lanternCorner, -lanternCorner],
      [-lanternCorner, lanternCorner],
      [lanternCorner, lanternCorner],
    ].forEach(([lx, lz], idx) => {
      const toro = this._createStoneToroLantern(stoneRockMat, lanternGlowMat);
      toro.position.set(lx, -1.12, lz);
      this.courtyardPlatformGroup.add(toro);

      if (!this.lowPowerMode && (idx === 0 || idx === 3)) {
        const pt = new THREE.PointLight(0xffb85e, 2.2, 13, 1.6);
        pt.position.set(lx, 0.5, lz);
        this.courtyardPlatformGroup.add(pt);
        this.lanternLights.push(pt);
      }
    });

    // Natural River Boulders & Mossy Rocks lining the stone pond shoreline
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      // Leave clean opening at the north bridge entrance
      if (Math.abs(Math.sin(angle) + 1) < 0.08 && Math.abs(Math.cos(angle)) < 0.22) continue;
      const dist = 15.8 + (i % 3) * 0.45;
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45 + (i % 4) * 0.16, 1),
        i % 3 === 0 ? mossMat : stoneRockMat
      );
      rock.scale.set(1.25, 0.62, 1.0);
      rock.position.set(Math.cos(angle) * dist, -1.52, Math.sin(angle) * dist);
      rock.rotation.y = i * 1.1;
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.scene.add(rock);
    }

    // 6. Arched Red Wooden Bridge (Grounded from North Stone Terrace across Pond to Outer Bank!)
    const bridge = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const z = -10.8 - u * 5.6;
      const archY = -1.2 + Math.sin(u * Math.PI) * 1.05;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 0.65), hinokiMat);
      plank.position.set(0, archY, z);
      plank.rotation.x = Math.cos(u * Math.PI) * 0.2;
      plank.receiveShadow = true;
      plank.castShadow = true;
      bridge.add(plank);

      [-1.58, 1.58].forEach((rx) => {
        if (i % 3 === 0 || i === 9) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.96, 8), vermilionMat);
          post.position.set(rx, archY + 0.48, z);
          bridge.add(post);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 8), goldMat);
          cap.position.set(rx, archY + 0.98, z);
          bridge.add(cap);
        }
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.72), vermilionMat);
        rail.position.set(rx, archY + 0.82, z);
        bridge.add(rail);
      });
    }
    this.scene.add(bridge);

    // Paved Stone Walkway beyond bridge under the Torii Gate
    const pathWalk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 8.5), stonePaveMat);
    pathWalk.position.set(0, -1.7, -20.2);
    pathWalk.receiveShadow = true;
    this.scene.add(pathWalk);

    // 7. Grand Vermilion Torii Gate grounded solidly on the North Stone Path!
    const torii = new THREE.Group();
    [-3.4, 3.4].forEach((x) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.75, 12), darkTimberMat);
      base.position.set(x, 0.35, 0);
      torii.add(base);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 6.8, 14), vermilionMat);
      pillar.position.set(x, 3.6, 0);
      pillar.castShadow = true;
      torii.add(pillar);
    });
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.52, 0.8), vermilionMat);
    kasagi.position.set(0, 7.1, 0);
    torii.add(kasagi);
    const kasagiCap = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.28, 0.95), roofTileMat);
    kasagiCap.position.set(0, 7.45, 0);
    torii.add(kasagiCap);
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.4, 0.52), vermilionMat);
    nuki.position.set(0, 5.7, 0);
    torii.add(nuki);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.56), darkTimberMat);
    plaque.position.set(0, 6.4, 0);
    torii.add(plaque);
    torii.position.set(0, -1.72, -18.2);
    this.scene.add(torii);

    // 8. Traditional Kyoto Temple Courtyard Wall (Tsukiji-bei) flanking the Torii Gate!
    [-1, 1].forEach((side) => {
      const wallGroup = new THREE.Group();
      const baseStone = new THREE.Mesh(new THREE.BoxGeometry(14, 0.8, 0.7), stonePaveMat);
      baseStone.position.y = 0.4;
      wallGroup.add(baseStone);
      const plaster = new THREE.Mesh(new THREE.BoxGeometry(14, 2.2, 0.55), plasterMat);
      plaster.position.y = 1.9;
      plaster.castShadow = true;
      plaster.receiveShadow = true;
      wallGroup.add(plaster);
      // Timber vertical beams on plaster wall
      for (let bx = -6; bx <= 6; bx += 3) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.25, 0.62), darkTimberMat);
        beam.position.set(bx, 1.9, 0);
        wallGroup.add(beam);
      }
      const wallRoof = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.35, 1.25), roofTileMat);
      wallRoof.position.y = 3.12;
      wallRoof.castShadow = true;
      wallGroup.add(wallRoof);

      wallGroup.position.set(side * 12.2, -1.75, -19.2);
      this.scene.add(wallGroup);
    });

    // 9. 5-Story Kyoto Pagoda perched on Left Mossy Garden Hillock
    const pagoda = new THREE.Group();
    const hillL = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 6.2, 1.2, 18), mossMat);
    hillL.position.y = 0.6;
    hillL.receiveShadow = true;
    pagoda.add(hillL);
    const foundationL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.6, 4.4), stonePaveMat);
    foundationL.position.y = 1.4;
    pagoda.add(foundationL);

    for (let tier = 0; tier < 5; tier++) {
      const scale = 1 - tier * 0.13;
      const y = 2.25 + tier * 1.48;
      const core = new THREE.Mesh(new THREE.BoxGeometry(2.5 * scale, 1.08, 2.5 * scale), plasterMat);
      core.position.y = y;
      core.castShadow = true;
      pagoda.add(core);
      [-1, 1].forEach((sx) => {
        [-1, 1].forEach((sz) => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.12, 0.18), vermilionMat);
          col.position.set(sx * 1.22 * scale, y, sz * 1.22 * scale);
          pagoda.add(col);
        });
      });
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.7 * scale, 0.78, 4), roofTileMat);
      roof.position.y = y + 0.86;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      pagoda.add(roof);
    }
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 2.3, 10), goldMat);
    spire.position.y = 10.6;
    pagoda.add(spire);
    pagoda.position.set(-16.5, -1.75, -15.5);
    this.scene.add(pagoda);

    // 10. Shoji Tea Pavilion (Azumaya) grounded on Right Mossy Garden Hillock
    const pavilion = new THREE.Group();
    const hillR = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 6.0, 1.1, 18), mossMat);
    hillR.position.y = 0.55;
    hillR.receiveShadow = true;
    pavilion.add(hillR);
    const pavDeck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.36, 4.0), hinokiMat);
    pavDeck.position.y = 1.25;
    pavilion.add(pavDeck);
    const shojiRoom = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.15, 2.9), lanternGlowMat);
    shojiRoom.position.y = 2.5;
    pavilion.add(shojiRoom);
    [-1.75, -0.58, 0.58, 1.75].forEach((x) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 3.0), darkTimberMat);
      p.position.set(x, 2.5, 0);
      pavilion.add(p);
    });
    const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.55, 4), roofTileMat);
    pavRoof.position.y = 4.3;
    pavRoof.rotation.y = Math.PI / 4;
    pavRoof.castShadow = true;
    pavilion.add(pavRoof);
    pavilion.position.set(16.5, -1.75, -15.5);
    this.scene.add(pavilion);

    // 11. REAL Botanical Japanese Sakura Trees grounded on Mossy Garden Mounds!
    [
      [-10.2, -16.8, 1.08, 0.3],
      [10.2, -16.8, 1.08, -0.5],
      [-18.8, -3.5, 1.0, 1.1],
      [18.8, -3.5, 1.0, -1.2],
    ].forEach(([tx, tz, sc, rotY]) => {
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.8, 0.55, 14), mossMat);
      mound.position.set(tx, -1.5, tz);
      mound.receiveShadow = true;
      this.scene.add(mound);

      const sakura = this._createRealisticSakuraTree(barkMat, blossomMat);
      sakura.scale.setScalar(sc);
      sakura.rotation.y = rotY;
      sakura.position.set(tx, -1.3, tz);
      this.scene.add(sakura);
    });

    // 12. REAL Segmented Bamboo Groves with Feathery Leaves grounded in the Outer Zen Garden!
    [[-18.2, 6.8], [18.2, 6.8], [-18.5, -9.2], [18.5, -9.2]].forEach(([gx, gz]) => {
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 0.25, 12), mossMat);
      patch.position.set(gx, -1.66, gz);
      this.scene.add(patch);
      for (let b = 0; b < 5; b++) {
        const h = 4.4 + (b % 3) * 1.15;
        const stalk = this._createRealisticBambooStalk(bambooCulmMat, bambooNodeMat, bambooLeafMat, h);
        stalk.position.set(
          gx + Math.cos(b * 1.3) * 1.05,
          -1.6,
          gz + Math.sin(b * 1.3) * 1.05
        );
        stalk.userData = { phase: Math.random() * Math.PI * 2 };
        this.scene.add(stalk);
        this.bambooStalks.push(stalk);
      }
    });

    // 13. Sun Disc in Northern Sky (Mount Fuji is built in _buildEpicMountFuji!)
    const sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(6.6, 36),
      new THREE.MeshBasicMaterial({ color: 0xfff5dc, fog: false })
    );
    sunDisc.position.set(-13, 17, -54);
    this.scene.add(sunDisc);

    // 14. Swimming Koi Fish confined cleanly to the Pond Channel (fewer on mobile for 60fps)
    const koiColors = [0xf25c2a, 0xff9838, 0xffffff, 0xf2c14e, 0xe84838];
    const koiCount = this.lowPowerMode ? 5 : 10;
    for (let k = 0; k < koiCount; k++) {
      const koi = new THREE.Group();
      const kMat = new THREE.MeshStandardMaterial({ color: koiColors[k % koiColors.length], roughness: 0.25 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.42, 4, 8), kMat);
      body.rotation.x = Math.PI / 2;
      koi.add(body);
      const tailPivot = new THREE.Group();
      tailPivot.position.z = -0.32;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), kMat);
      tail.rotation.x = Math.PI / 2;
      tail.scale.set(0.32, 1, 1);
      tailPivot.add(tail);
      koi.add(tailPivot);

      const radius = 13.2 + (k % 3) * 0.65;
      const angle = (k / koiCount) * Math.PI * 2;
      koi.position.set(Math.cos(angle) * radius, -1.56, Math.sin(angle) * radius);
      koi.userData = {
        radius, angle,
        speed: (0.12 + (k % 3) * 0.04) * (k % 2 === 0 ? 1 : -1),
        tailPivot, phase: Math.random() * Math.PI * 2,
      };
      this.scene.add(koi);
      this.koiFish.push(koi);
    }

    // Water Lilies floating gently inside the pond channel
    const padMat = new THREE.MeshStandardMaterial({ color: 0x3b8a4e, roughness: 0.6 });
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0xffadc6, roughness: 0.45 });
    [
      [-13.5, 2.2], [-12.9, 3.2], [13.6, 2.4], [13.2, -5.0],
      [-5.4, 13.5], [5.8, 13.4], [-6.8, -13.2], [6.8, -13.2],
    ].forEach(([px, pz], idx) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.04, 10), padMat);
      pad.position.set(px, -1.62, pz);
      this.scene.add(pad);
      if (idx % 2 === 0) {
        const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), lotusMat);
        flower.position.set(px, -1.49, pz);
        this.scene.add(flower);
      }
    });

    // 15. GPU-Instanced Drifting Sakura Petals (1 SINGLE draw call instead of 120!)
    const petalCount = this.lowPowerMode ? 48 : 110;
    const petalGeo = new THREE.CircleGeometry(0.15, 5);
    petalGeo.scale(1.3, 0.72, 1);
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffb7cc, transparent: true, opacity: 0.86, side: THREE.DoubleSide,
    });
    const inst = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < petalCount; i++) {
      this.sakuraData.push({
        x: (Math.random() - 0.5) * 38,
        y: 1 + Math.random() * 14,
        z: (Math.random() - 0.5) * 36,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        vx: 0.3 + Math.random() * 0.35,
        vy: -(0.2 + Math.random() * 0.24),
        vz: (Math.random() - 0.5) * 0.2,
        rotSpeed: 0.65 + Math.random() * 1.1,
        swayOffset: Math.random() * Math.PI * 2,
      });
    }
    this.scene.add(inst);
    this.sakuraInstanced = inst;
  }

  // ==================== EPIC SCULPTED MOUNT FUJI ====================

  _buildEpicMountFuji() {
    const fujiRoot = new THREE.Group();

    // Authentic sweeping concave catenary stratovolcano profile with flattened crater summit!
    const profile = [
      new THREE.Vector2(25.0, 0.0),
      new THREE.Vector2(20.5, 1.6),
      new THREE.Vector2(16.0, 4.0),
      new THREE.Vector2(12.2, 7.2),
      new THREE.Vector2(8.8, 11.0),
      new THREE.Vector2(6.0, 14.8),
      new THREE.Vector2(3.8, 17.6),
      new THREE.Vector2(2.4, 18.4), // Iconic wide flattened Fuji summit rim!
      new THREE.Vector2(1.4, 17.85), // Subtle volcanic crater depression
      new THREE.Vector2(0.0, 17.7),
    ];

    const fujiGeo = new THREE.LatheGeometry(profile, 64);

    // Perturb radial vertices organically to carve real volcanic ridges & ravines!
    const pos = fujiGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const r = Math.hypot(vx, vz);
      if (r > 1.8 && vy > 0.4) {
        const theta = Math.atan2(vz, vx);
        const ridge =
          Math.sin(theta * 9) * 0.48 +
          Math.cos(theta * 15 + vy * 0.15) * 0.28 +
          Math.sin(theta * 23) * 0.14;
        const factor = 1 + (ridge * (vy / 18.4)) / Math.max(r, 4);
        pos.setX(i, vx * factor);
        pos.setZ(i, vz * factor);
      }
    }
    fujiGeo.computeVertexNormals();

    const fujiMat = new THREE.MeshStandardMaterial({
      map: createFujiTexture(),
      roughness: 0.84,
      metalness: 0.04,
    });
    const fujiMesh = new THREE.Mesh(fujiGeo, fujiMat);
    fujiRoot.add(fujiMesh);

    // Flanking misty Japanese Alpine foothills so Fuji sits naturally in a mountain range
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x4b6a8a, roughness: 0.92 });
    const foothillSpecs = [
      [-26, -3, 18, 7.2],
      [28, -2, 19, 8.0],
      [-38, 4, 16, 6.2],
      [40, 3, 17, 6.8],
    ];
    foothillSpecs.forEach(([fx, fz, fr, fh]) => {
      const hGeo = new THREE.ConeGeometry(fr, fh, 18);
      const hm = new THREE.Mesh(hGeo, hillMat);
      hm.position.set(fx, fh / 2 - 0.5, fz);
      hm.scale.set(1.25, 1, 0.85);
      fujiRoot.add(hm);
    });

    // Drifting Translucent Cloud Belt (Kasa-gumo) around Mount Fuji's waist!
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0xfff8f2,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    for (let c = 0; c < 14; c++) {
      const a = (c / 14) * Math.PI * 2;
      const dist = 10.5 + (c % 3) * 1.4;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(2.4 + (c % 3) * 0.7, 14, 10), cloudMat);
      puff.scale.set(2.2, 0.34, 1.3);
      puff.position.set(Math.cos(a) * dist, 9.2 + Math.sin(c * 1.7) * 0.8, Math.sin(a) * dist);
      puff.rotation.y = -a;
      cloudsGroup.add(puff);
    }
    fujiRoot.add(cloudsGroup);
    this.fujiCloudsGroup = cloudsGroup;

    fujiRoot.position.set(2.5, -2.2, -55);
    fujiRoot.scale.setScalar(1.06);
    this.scene.add(fujiRoot);
  }

  // ==================== REALISTIC MODERN TOKYO SKYLINE (SOUTH +Z VISTA!) ====================

  _buildModernTokyoSkyline() {
    const skyline = new THREE.Group();

    const facadeMats = [0, 1, 2].map(
      (v) =>
        new THREE.MeshStandardMaterial({
          map: createSkyscraperFacadeTexture(v),
          roughness: 0.24,
          metalness: 0.48,
        })
    );
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.3, metalness: 0.65 });
    const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x263242, roughness: 0.5, metalness: 0.35 });
    const deckGlowMat = new THREE.MeshStandardMaterial({
      color: 0xe6f7ff,
      emissive: 0x72c8ff,
      emissiveIntensity: 0.8,
      roughness: 0.15,
    });
    const warmBandMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xf2a638,
      emissiveIntensity: 0.75,
      roughness: 0.2,
    });

    const addBeacon = (parent, x, y, z) => {
      const bMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bMat);
      b.position.set(x, y, z);
      parent.add(b);
      this.skylineBeacons.push({ mat: bMat, phase: Math.random() * Math.PI * 2 });
    };

    // Sculpted Architectural Skyscraper Builder (Stepped, Slanted, Octagonal — NEVER stiff plain boxes!)
    const addSculptedTower = ({ x, z, w, d, h, style, variant }) => {
      const g = new THREE.Group();
      const fMat = facadeMats[variant % facadeMats.length];

      if (style === 'stepped') {
        // 3-tier Roppongi Mori Tower stepped silhouette
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.56, d), fMat);
        b1.position.y = h * 0.28;
        b1.castShadow = true;
        g.add(b1);
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, h * 0.28, d * 0.8), fMat);
        b2.position.y = h * 0.56 + h * 0.14;
        g.add(b2);
        const b3 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.58, h * 0.16, d * 0.58), fMat);
        b3.position.y = h * 0.84 + h * 0.08;
        g.add(b3);
        const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.22, d * 0.62), warmBandMat);
        crown.position.y = h + 0.08;
        g.add(crown);
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 2.8, 8), steelMat);
        spire.position.y = h + 1.5;
        g.add(spire);
        addBeacon(g, 0, h + 2.95, 0);
      } else if (style === 'slanted') {
        // Sleek chamfered glass skyscraper with diagonal sunlit crown (Toranomon / Shinjuku style)
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fMat);
        body.position.y = h / 2;
        body.castShadow = true;
        g.add(body);
        // Sculpted angled steel/glass roof prism
        const crownGeo = new THREE.CylinderGeometry(0.1, Math.hypot(w, d) * 0.5, 2.2, 4);
        const crown = new THREE.Mesh(crownGeo, fMat);
        crown.rotation.y = Math.PI / 4;
        crown.position.y = h + 1.1;
        g.add(crown);
        // Warm illuminated sky-lobby ring
        const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.35, d + 0.12), deckGlowMat);
        band.position.y = h * 0.72;
        g.add(band);
        addBeacon(g, 0, h + 2.3, 0);
      } else if (style === 'cylinder') {
        // Curved cylindrical glass tower (Tokyo Bay waterfront style)
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.52, w * 0.58, h, 20), fMat);
        cyl.position.y = h / 2;
        cyl.castShadow = true;
        g.add(cyl);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.52, 0.5, 20), darkRoofMat);
        cap.position.y = h + 0.25;
        g.add(cap);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(w * 0.53, 0.09, 8, 24), warmBandMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = h - 0.1;
        g.add(ring);
      } else {
        // Twin-fin modern Tokyo office tower
        const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fMat);
        core.position.y = h / 2;
        core.castShadow = true;
        g.add(core);
        [-w * 0.46, w * 0.46].forEach((fx) => {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, h + 0.8, d * 0.9), steelMat);
          fin.position.set(fx, (h + 0.8) / 2, 0);
          g.add(fin);
        });
        const pent = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 0.9, d * 0.65), darkRoofMat);
        pent.position.y = h + 0.45;
        g.add(pent);
      }

      g.position.set(x, -1.75, z);
      g.rotation.y = Math.atan2(-x, -z) * 0.22; // Gently curves facing the courtyard!
      skyline.add(g);
    };

    // Iconic Tokyo Skytree-Inspired Tapered Observation Spire (Centerpiece of South Horizon!)
    const skytree = new THREE.Group();
    const baseLegs = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 2.3, 9.5, 6), steelMat);
    baseLegs.position.y = 4.75;
    baseLegs.castShadow = true;
    skytree.add(baseLegs);
    const midShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.0, 9.0, 12), steelMat);
    midShaft.position.y = 14.0;
    skytree.add(midShaft);
    // Lower glowing circular Tembo Deck
    const deck1 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.25, 1.15, 20), deckGlowMat);
    deck1.position.y = 12.2;
    skytree.add(deck1);
    const deck1Rim = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.1, 8, 24), darkRoofMat);
    deck1Rim.rotation.x = Math.PI / 2;
    deck1Rim.position.y = 12.75;
    skytree.add(deck1Rim);
    // Upper glowing Tembo Galleria
    const deck2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 0.85, 18), warmBandMat);
    deck2.position.y = 17.6;
    skytree.add(deck2);
    // Soaring Broadcast Antenna Spire
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.32, 7.5, 10), steelMat);
    needle.position.y = 22.0;
    skytree.add(needle);
    addBeacon(skytree, 0, 25.9, 0);
    skytree.position.set(3.2, -1.75, 34.5);
    skyline.add(skytree);

    // 16 Architecturally Varied Modern Skyscrapers forming a sweeping Tokyo panorama (+Z arc)
    const towers = [
      { x: -24, z: 27, w: 3.4, d: 3.2, h: 11.5, style: 'stepped', variant: 0 },
      { x: -19, z: 31, w: 3.8, d: 3.5, h: 15.8, style: 'slanted', variant: 1 },
      { x: -14, z: 29, w: 3.2, d: 3.0, h: 13.0, style: 'cylinder', variant: 2 },
      { x: -9.5, z: 33.5, w: 4.0, d: 3.6, h: 18.2, style: 'stepped', variant: 0 },
      { x: -4.8, z: 31, w: 3.5, d: 3.2, h: 14.2, style: 'fin', variant: 1 },
      { x: -0.8, z: 36, w: 4.2, d: 3.8, h: 19.5, style: 'slanted', variant: 2 },
      { x: 8.0, z: 32, w: 3.8, d: 3.4, h: 16.5, style: 'stepped', variant: 1 },
      { x: 13.0, z: 29.5, w: 3.3, d: 3.3, h: 13.8, style: 'cylinder', variant: 0 },
      { x: 18.0, z: 31.5, w: 4.0, d: 3.4, h: 17.2, style: 'slanted', variant: 2 },
      { x: 23.5, z: 27.5, w: 3.6, d: 3.2, h: 12.5, style: 'fin', variant: 0 },
      // Mid-rise foreground towers for rich city depth
      { x: -16.5, z: 24.5, w: 2.8, d: 2.6, h: 7.8, style: 'fin', variant: 2 },
      { x: -7.5, z: 25.5, w: 3.0, d: 2.8, h: 8.6, style: 'cylinder', variant: 1 },
      { x: 1.8, z: 26.5, w: 3.0, d: 2.6, h: 7.4, style: 'fin', variant: 0 },
      { x: 11.2, z: 25.0, w: 2.9, d: 2.8, h: 9.2, style: 'slanted', variant: 1 },
      { x: 20.5, z: 24.0, w: 2.8, d: 2.6, h: 7.6, style: 'stepped', variant: 2 },
    ];
    towers.forEach(addSculptedTower);

    // Subtle modern waterfront seawall embankment & greenery belt framing the city foreground
    const parkBeltMat = new THREE.MeshStandardMaterial({ color: 0x4b7f49, roughness: 0.88 });
    for (let i = -24; i <= 24; i += 4.8) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + (Math.abs(i) % 3) * 0.25, 1), parkBeltMat);
      bush.scale.set(1.4, 0.72, 1.1);
      bush.position.set(i, -1.15, 22.8 + Math.abs(i) * 0.08);
      skyline.add(bush);
    }

    // Push skyline cleanly beyond max camera orbit radius (z > 40) so camera NEVER clips a building!
    skyline.position.set(0, 0, 15.5);
    skyline.scale.set(1.22, 1.24, 1.12);
    this.scene.add(skyline);
  }

  // ==================== DYNAMIC 28 / 36-TILE ZERO-FLICKER BOARD ====================

  _tileToWorld(index) {
    return computeGridLayout(index, this.gridN, this.tileSize);
  }

  /**
   * Dynamically switches between 28-Tile Standard Board (2-4P) and
   * 36-Tile Expanded Mega Board (5-8P) in real time!
   */
  configureBoard(boardSize = 28) {
    const targetSize = boardSize === 36 ? 36 : 28;
    if (this.boardSize === targetSize && this.tileMeshes.length === targetSize) return;

    this.boardSize = targetSize;
    this.gridN = targetSize === 36 ? 10 : 8;
    this.tileSize = targetSize === 36 ? 1.84 : 2.05;
    this.boardSpan = this.gridN * this.tileSize;

    // Clear previous board meshes
    while (this.boardRootGroup.children.length > 0) {
      this.boardRootGroup.remove(this.boardRootGroup.children[0]);
    }
    this.tileMeshes = [];
    this.tileExtras.clear();
    this.floatingTileProps = [];
    this.deckMeshes = {};

    // Expand wooden veranda & stone terrace subtly to frame the 36-tile Mega Board
    const deckScale = targetSize === 36 ? 1.095 : 1.0;
    this.courtyardPlatformGroup.scale.set(deckScale, 1, deckScale);

    this._buildZeroFlickerBoard();
    this._buildCenterpieceAndCorners();
  }

  _buildZeroFlickerBoard() {
    const span = this.boardSpan;
    const tSize = this.tileSize;
    const tiles = getBoardTiles(this.boardSize);

    // 1. Solid Rosewood Table Body: spans y = [-0.80 .. 0.00]
    const woodTex = createWoodFrameTexture();
    const baseFrame = new THREE.Mesh(
      new THREE.BoxGeometry(span + 1.4, 0.8, span + 1.4),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.38, metalness: 0.08 })
    );
    baseFrame.position.y = -0.4;
    baseFrame.receiveShadow = true;
    baseFrame.castShadow = true;
    this.boardRootGroup.add(baseFrame);

    // 2. Outer Brass Molding — 4 SEPARATE EDGE RAILS
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf0be54,
      emissive: 0x7a510c,
      emissiveIntensity: 0.18,
      roughness: 0.24,
      metalness: 0.78,
    });
    const outerSpan = span + 1.56;
    const outerEdge = outerSpan / 2;
    [
      [0, outerEdge, outerSpan + 0.14, 0.16],
      [0, -outerEdge, outerSpan + 0.14, 0.16],
      [outerEdge, 0, 0.16, outerSpan + 0.14],
      [-outerEdge, 0, 0.16, outerSpan + 0.14],
    ].forEach(([bx, bz, bw, bd]) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.22, bd), brassMat);
      rail.position.set(bx, -0.02, bz);
      this.boardRootGroup.add(rail);
    });

    const cPos = outerEdge;
    [[-cPos, -cPos], [cPos, -cPos], [-cPos, cPos], [cPos, cPos]].forEach(([cx, cz]) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.26, 8), brassMat);
      cap.position.set(cx, 0.04, cz);
      cap.castShadow = true;
      this.boardRootGroup.add(cap);
    });

    // 3. Center World Atlas Plate — CLEANLY separated at y = [0.005 .. 0.045]
    const centerSpan = (this.gridN - 2) * tSize - 0.12;
    const centerTex = createCenterBoardTexture();
    const centerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(centerSpan, 0.04, centerSpan),
      [
        new THREE.MeshStandardMaterial({ color: 0x102540 }),
        new THREE.MeshStandardMaterial({ color: 0x102540 }),
        new THREE.MeshStandardMaterial({ map: centerTex, roughness: 0.42, metalness: 0.06 }),
        new THREE.MeshStandardMaterial({ color: 0x102540 }),
        new THREE.MeshStandardMaterial({ color: 0x102540 }),
        new THREE.MeshStandardMaterial({ color: 0x102540 }),
      ]
    );
    centerMesh.position.y = 0.025;
    centerMesh.receiveShadow = true;
    this.boardRootGroup.add(centerMesh);

    // 4. Inner Emissive Gold Seam Frame
    const innerEdge = centerSpan / 2 + 0.035;
    const glowStripMat = new THREE.MeshStandardMaterial({
      color: 0xffd770,
      emissive: 0xe69f22,
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.55,
    });
    [
      [0, innerEdge, centerSpan + 0.14, 0.07],
      [0, -innerEdge, centerSpan + 0.14, 0.07],
      [innerEdge, 0, 0.07, centerSpan + 0.14],
      [-innerEdge, 0, 0.07, centerSpan + 0.14],
    ].forEach(([gx, gz, gw, gd]) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.09, gd), glowStripMat);
      strip.position.set(gx, 0.05, gz);
      this.boardRootGroup.add(strip);
    });

    // 5. Individual World Capital Tiles (28 or 36 tiles!)
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc7, roughness: 0.5 });
    const groupColors = {
      sea: 0xd97736, eastAsia: 0xd94b4b, europeWest: 0x3f7ec2,
      europeNorth: 0x7d5ba6, europeSouth: 0xc45582, americas: 0x3e9a6f,
      latam: 0x228f9e, worldIcons: 0xc9972b,
    };

    tiles.forEach((tile) => {
      const { x, z, rotY } = this._tileToWorld(tile.index);
      const topTex = createTileTexture(tile);
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.36 });

      const tileGeo = new THREE.BoxGeometry(tSize - 0.06, TILE_TOP_Y, tSize - 0.06);
      const tileMesh = new THREE.Mesh(tileGeo, [
        sideMat, sideMat, topMat, sideMat, sideMat, sideMat,
      ]);
      tileMesh.position.set(x, TILE_TOP_Y / 2, z);
      tileMesh.rotation.y = rotY;
      tileMesh.receiveShadow = true;
      tileMesh.castShadow = true;
      tileMesh.userData = { tileIndex: tile.index };

      this.boardRootGroup.add(tileMesh);
      this.tileMeshes.push(tileMesh);

      const extraGroup = new THREE.Group();
      extraGroup.position.set(x, TILE_TOP_Y, z);
      extraGroup.rotation.y = rotY;
      this.boardRootGroup.add(extraGroup);

      if (tile.type === 'country') {
        const col = groupColors[tile.group] || 0x3f7ec2;
        const headerRail = new THREE.Mesh(
          new THREE.BoxGeometry(tSize - 0.2, 0.045, 0.13),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.32, metalness: 0.12 })
        );
        headerRail.position.set(0, 0.022, -tSize / 2 + 0.11);
        extraGroup.add(headerRail);
      } else if (tile.type === 'airport') {
        const jet = new THREE.Group();
        const jetBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.25, metalness: 0.35 });
        const jetBlueMat = new THREE.MeshStandardMaterial({ color: 0x1f66b5, roughness: 0.35 });
        const fuse = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.34, 6, 10), jetBodyMat);
        fuse.rotation.x = Math.PI / 2;
        jet.add(fuse);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.024, 0.13), jetBodyMat);
        wing.position.set(0, 0, 0.02);
        jet.add(wing);
        const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.11), jetBlueMat);
        tailFin.position.set(0, 0.07, -0.18);
        jet.add(tailFin);
        jet.position.set(tSize * 0.26, 0.12, -tSize * 0.28);
        jet.rotation.y = -0.55;
        extraGroup.add(jet);
      } else if (tile.type === 'chance') {
        const isTakdir = tile.deck === 'takdir';
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.15, 0),
          new THREE.MeshStandardMaterial({
            color: isTakdir ? 0xff5a4a : 0xffcb47,
            emissive: isTakdir ? 0xc92b1e : 0xd98a12,
            emissiveIntensity: 0.55,
            roughness: 0.2,
            metalness: 0.45,
          })
        );
        orb.position.set(tSize * 0.28, 0.35, -tSize * 0.28);
        extraGroup.add(orb);
        this.floatingTileProps.push({ mesh: orb, baseY: 0.35, phase: tile.index });
      } else if (tile.type === 'tax') {
        const taxStack = new THREE.Mesh(
          new THREE.CylinderGeometry(0.13, 0.15, 0.22, 12),
          new THREE.MeshStandardMaterial({ color: 0xd9a74a, roughness: 0.28, metalness: 0.7 })
        );
        taxStack.position.set(tSize * 0.28, 0.11, -tSize * 0.28);
        extraGroup.add(taxStack);
      }

      this.tileExtras.set(tile.index, {
        group: extraGroup,
        ownerBar: null,
        buildings: new THREE.Group(),
        currentLevel: -1,
        currentOwner: null,
      });
      extraGroup.add(this.tileExtras.get(tile.index).buildings);
    });

    // 6. Active Tile Glowing Border strictly above tiles
    const hlMat = new THREE.MeshBasicMaterial({
      color: 0xffc847,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const hlGroup = new THREE.Group();
    const s = tSize - 0.02;
    const thick = 0.09;
    [
      [0, s / 2, s, thick],
      [0, -s / 2, s, thick],
      [s / 2, 0, thick, s],
      [-s / 2, 0, thick, s],
    ].forEach(([hx, hz, hw, hd]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.05, hd), hlMat);
      bar.position.set(hx, 0.03, hz);
      hlGroup.add(bar);
    });
    hlGroup.position.set(0, -10, 0);
    hlGroup.userData = { mat: hlMat };
    this.boardRootGroup.add(hlGroup);
    this.activeTileGlow = hlGroup;
  }

  _buildCenterpieceAndCorners() {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf4c44e,
      emissive: 0x7a500c,
      emissiveIntensity: 0.2,
      roughness: 0.2,
      metalness: 0.8,
    });

    // 1. Circular Gold-Rimmed Dice Arena strictly above Atlas (y = [0.055 .. 0.145])
    const arenaGroup = new THREE.Group();
    const arenaPad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.28, 0.09, 44),
      new THREE.MeshStandardMaterial({ color: 0x10223b, roughness: 0.65 })
    );
    arenaPad.position.y = 0.10; // Bottom at 0.055 (> 0.045), Top at 0.145!
    arenaPad.receiveShadow = true;
    arenaGroup.add(arenaPad);

    const arenaRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.22, 0.105, 16, 48),
      new THREE.MeshStandardMaterial({
        color: 0xffd260,
        emissive: 0xd9921c,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.78,
      })
    );
    arenaRing.rotation.x = Math.PI / 2;
    arenaRing.position.y = 0.145;
    arenaGroup.add(arenaRing);
    this.diceArenaRing = arenaRing;
    this.boardRootGroup.add(arenaGroup);

    // 2. Realistic Living Planet Earth Globe
    const globeStand = new THREE.Group();
    globeStand.position.set(0, 0.05, this.boardSize === 36 ? -5.35 : -4.65);

    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 0.18, 24), goldMat);
    pedBase.position.y = 0.09;
    globeStand.add(pedBase);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.55, 12), goldMat);
    stem.position.y = 0.42;
    globeStand.add(stem);

    const meridian = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 10, 36), goldMat);
    meridian.position.y = 1.56;
    meridian.rotation.z = 0.41; // 23.5 deg Earth axial tilt!
    globeStand.add(meridian);

    // Tilted Earth Assembly
    const earthTiltGroup = new THREE.Group();
    earthTiltGroup.position.y = 1.56;
    earthTiltGroup.rotation.z = 0.41;

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.94, 40, 28),
      new THREE.MeshStandardMaterial({
        map: createGlobeTexture(),
        roughness: 0.42,
        metalness: 0.06,
      })
    );
    globe.castShadow = true;
    earthTiltGroup.add(globe);
    this.globeMesh = globe;

    // Translucent Swirling 3D Cloud Shell slightly above Earth's surface!
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(0.975, 32, 22),
      new THREE.MeshStandardMaterial({
        map: createEarthCloudTexture(),
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        roughness: 0.9,
      })
    );
    earthTiltGroup.add(clouds);
    this.earthCloudsMesh = clouds;

    // Subtle Luminous Sky-Blue Atmospheric Glow Shell
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(1.03, 28, 20),
      new THREE.MeshBasicMaterial({
        color: 0x66c2ff,
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    earthTiltGroup.add(atmo);
    globeStand.add(earthTiltGroup);

    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.56;
    const plane = new THREE.Group();
    const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.26, 4, 8), goldMat);
    fuselage.rotation.x = Math.PI / 2;
    plane.add(fuselage);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.024, 0.09), goldMat);
    plane.add(wing);
    plane.position.set(1.36, 0.2, 0);
    plane.rotation.y = Math.PI;
    orbitGroup.add(plane);
    globeStand.add(orbitGroup);
    this.globeOrbitGroup = orbitGroup;
    this.boardRootGroup.add(globeStand);

    // 3. Illustrated 3D Card Stacks sitting cleanly above Atlas (y = 0.055+)
    const makeIllustratedDeck = (cx, cz, kind, rotY) => {
      const topTex = createCardDeckTexture(kind);
      const edgeMat = new THREE.MeshStandardMaterial({ color: 0xfbf5e6, roughness: 0.5 });
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.28, metalness: 0.06 });

      const stackGroup = new THREE.Group();
      stackGroup.position.set(cx, 0.06, cz);
      stackGroup.rotation.y = rotY;

      for (let layer = 0; layer < 3; layer++) {
        const isTop = layer === 2;
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(2.55, 0.09, 1.58),
          [edgeMat, edgeMat, isTop ? topMat : edgeMat, edgeMat, edgeMat, edgeMat]
        );
        card.position.set((layer - 1) * 0.03, 0.045 + layer * 0.095, (layer - 1) * 0.02);
        card.rotation.y = (layer - 1) * 0.025;
        card.castShadow = true;
        card.receiveShadow = true;
        stackGroup.add(card);
      }

      this.boardRootGroup.add(stackGroup);
      this.deckMeshes[kind] = stackGroup;
    };

    const deckZ = this.boardSize === 36 ? 3.85 : 3.28;
    const deckX = this.boardSize === 36 ? 3.25 : 2.78;
    makeIllustratedDeck(-deckX, deckZ, 'kesempatan', 0.11);
    makeIllustratedDeck(deckX, deckZ, 'takdir', -0.11);

    // 4. Corner 3D Miniatures dynamically placed on 28 or 36 tile corners!
    const jailIdx = getJailIndex(this.boardSize);
    const freeIdx = getFreeParkingIndex(this.boardSize);
    const goJailIdx = this.boardSize === 36 ? 27 : 21;
    const cScale = this.boardSize === 36 ? 0.9 : 1.0;

    const startW = this._tileToWorld(0);
    const startArch = new THREE.Group();
    const emMat = new THREE.MeshStandardMaterial({
      color: 0x35b374, emissive: 0x1b7a4a, emissiveIntensity: 0.4, roughness: 0.3,
    });
    [-0.65, 0.65].forEach((ox) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.05, 8), goldMat);
      p.position.set(ox, 0.52, 0.78);
      startArch.add(p);
    });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.16), emMat);
    topBar.position.set(0, 1.04, 0.78);
    startArch.add(topBar);
    startArch.scale.setScalar(cScale);
    startArch.position.set(startW.x, TILE_TOP_Y, startW.z);
    this.boardRootGroup.add(startArch);

    const jailW = this._tileToWorld(jailIdx);
    const jailMini = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x384354, roughness: 0.35, metalness: 0.75 });
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.82, 8), ironMat);
      bar.position.set(-0.74 + i * 0.18, 0.42, 0.76);
      jailMini.add(bar);
    }
    const barCap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 0.12), ironMat);
    barCap.position.set(-0.47, 0.84, 0.76);
    jailMini.add(barCap);
    jailMini.scale.setScalar(cScale);
    jailMini.position.set(jailW.x, TILE_TOP_Y, jailW.z);
    this.boardRootGroup.add(jailMini);

    const freeW = this._tileToWorld(freeIdx);
    this.freeParkingCoinsGroup = new THREE.Group();
    this.freeParkingCoinsGroup.position.set(freeW.x - 0.5, TILE_TOP_Y, freeW.z - 0.5);
    this.boardRootGroup.add(this.freeParkingCoinsGroup);
    this.syncFreeParkingPot(0);

    const goJailW = this._tileToWorld(goJailIdx);
    const stopPost = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 8), ironMat);
    pole.position.set(0.65, 0.42, -0.65);
    stopPost.add(pole);
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({
        color: 0xff4b3a, emissive: 0xe02818, emissiveIntensity: 0.65, roughness: 0.25,
      })
    );
    beacon.position.set(0.65, 0.94, -0.65);
    stopPost.add(beacon);
    stopPost.position.set(goJailW.x, TILE_TOP_Y, goJailW.z);
    this.boardRootGroup.add(stopPost);
  }

  _buildDice() {
    const mats = createDiceMaterials();
    for (let i = 0; i < 2; i++) {
      const die = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), mats);
      die.position.set(i === 0 ? -0.76 : 0.76, 0.605, 0.08);
      die.castShadow = true;
      die.receiveShadow = true;
      this.scene.add(die);
      this.diceMeshes.push(die);
    }
  }

  // ==================== PUBLIC VISUAL FX & SYNC API ====================

  syncFreeParkingPot(amount = 0) {
    if (!this.freeParkingCoinsGroup) return;
    while (this.freeParkingCoinsGroup.children.length > 0) {
      this.freeParkingCoinsGroup.remove(this.freeParkingCoinsGroup.children[0]);
    }
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffc83d, emissive: 0x8f5d0a, emissiveIntensity: 0.22, roughness: 0.2, metalness: 0.82,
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

  pulseCardDeck(deckKind = 'kesempatan') {
    this.deckPulse[deckKind === 'takdir' ? 'takdir' : 'kesempatan'] = 1.0;
  }

  spawnCelebrationBurst(tileIndex, colorHex = '#FFC83D') {
    const { x, z } = this._tileToWorld(tileIndex);
    this._spawnParticlesAt(x, z, colorHex, 18);
  }

  _spawnParticlesAt(x, z, colorHex = '#FFC83D', count = 14) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd24c, emissive: 0xd98e12, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.78,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex), emissive: new THREE.Color(colorHex), emissiveIntensity: 0.4, roughness: 0.25,
    });

    for (let i = 0; i < count; i++) {
      const isCoin = i % 2 === 0;
      const geo = isCoin
        ? new THREE.CylinderGeometry(0.13, 0.13, 0.04, 12)
        : new THREE.OctahedronGeometry(0.12, 0);
      const mesh = new THREE.Mesh(geo, isCoin ? goldMat : accentMat);
      mesh.position.set(x, 0.55, z);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.5 + Math.random() * 2.0;
      this.scene.add(mesh);
      this.burstParticles.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: 4.2 + Math.random() * 2.4,
        vz: Math.sin(angle) * speed,
        age: 0,
        maxAge: 0.85 + Math.random() * 0.3,
      });
    }
  }

  /**
   * Triggers a pawn's bespoke living animal reaction + joyful sparkle burst!
   */
  triggerPawnReaction(playerId, colorHex = '#FF9EB8') {
    const pawn = this.pawns.get(playerId);
    if (!pawn) return;
    startAnimalReaction(pawn);
    this._spawnParticlesAt(pawn.position.x, pawn.position.z, colorHex, 10);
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
        pawn = createAnimalPawn(p.animal, p.color, p.id);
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
    const crowdedScale = players.length >= 5 ? 0.8 : players.length === 4 ? 0.92 : 1.0;

    players.forEach((p) => {
      const pawn = this.pawns.get(p.id);
      if (pawn) pawn.scale.setScalar(crowdedScale);
      if (p.bankrupt) return;
      const pos = this.pawnPositions.has(p.id) ? this.pawnPositions.get(p.id) : p.position;
      if (!buckets.has(pos)) buckets.set(pos, []);
      buckets.get(pos).push(p.id);
    });

    const multiSlots = [
      [-0.5, 0.34], [0, 0.34], [0.5, 0.34],
      [-0.5, -0.04], [0, -0.04], [0.5, -0.04],
      [-0.28, -0.42], [0.28, -0.42],
    ];

    for (const [tileIdx, ids] of buckets.entries()) {
      const { x, z, rotY } = this._tileToWorld(tileIdx);
      const count = ids.length;
      ids.forEach((id, slot) => {
        const pawn = this.pawns.get(id);
        if (!pawn || pawn.userData.isMoving) return;

        const offsets =
          count === 1
            ? [[0, 0.14]]
            : count === 2
              ? [[-0.42, 0.14], [0.42, 0.14]]
              : count === 3
                ? [[-0.44, 0.24], [0.44, 0.24], [0, -0.32]]
                : count === 4
                  ? [[-0.4, 0.28], [0.4, 0.28], [-0.4, -0.28], [0.4, -0.28]]
                  : multiSlots;

        const [ox, oz] = offsets[slot] || [0, 0];
        const cos = Math.cos(rotY);
        const sin = Math.sin(rotY);
        const wx = x + ox * cos + oz * sin;
        const wz = z - ox * sin + oz * cos;

        pawn.position.set(wx, TILE_TOP_Y, wz);
        pawn.rotation.y = rotY + Math.PI;
      });
    }
  }

  /**
   * Computes a clean cinematic camera position looking right at a pawn from
   * slightly outside its side of the board so no trees or walls block the view!
   */
  _computePawnFocusCamera(pawn) {
    const px = pawn.position.x;
    const pz = pawn.position.z;
    const len = Math.hypot(px, pz);
    // Outward radial direction from board center through the pawn
    const nx = len > 0.2 ? px / len : 0;
    const nz = len > 0.2 ? pz / len : 1;

    const aspect = this.container.clientWidth / Math.max(this.container.clientHeight, 1);
    const dist = aspect < 0.85 ? 10.5 : 8.6;
    const height = aspect < 0.85 ? 8.8 : 7.4;

    return {
      pos: new THREE.Vector3(px + nx * dist, height, pz + nz * dist),
      target: new THREE.Vector3(px * 0.88, 0.45, pz * 0.88),
    };
  }

  /**
   * Immediately focuses the camera onto a specific player's 3D animal pawn!
   */
  focusOnPlayer(playerId, enableFollow = true) {
    if (enableFollow) this.cameraMode = 'follow';
    this.focusedPlayerId = playerId;
    this.userDraggingCamera = false;
    const pawn = this.pawns.get(playerId);
    if (pawn) {
      const { pos, target } = this._computePawnFocusCamera(pawn);
      this.cameraGoalPos = pos;
      this.cameraGoalTarget = target.clone();
    }
    return this.cameraMode;
  }

  setCameraMode(mode) {
    this.cameraMode = mode;
    this.userDraggingCamera = false;
    const aspect = this.container.clientWidth / Math.max(this.container.clientHeight, 1);

    if (mode === 'isometric') {
      this.cameraGoalPos = this._getIsometricCameraPosition(aspect);
      this.cameraGoalTarget = new THREE.Vector3(0, 0, 0);
    } else if (mode === 'topdown') {
      const topY = aspect < 0.85 ? Math.min(44, 27 / Math.max(aspect, 0.55)) : 26.5;
      this.cameraGoalPos = new THREE.Vector3(0, topY, 2.2);
      this.cameraGoalTarget = new THREE.Vector3(0, 0, 0);
    } else if (mode === 'follow') {
      const targetId = this.focusedPlayerId || [...this.pawns.keys()][0];
      if (targetId) this.focusOnPlayer(targetId, true);
    }
    return this.cameraMode;
  }

  setActivePlayer(playerId, playerColor = '#FFC847') {
    this.focusedPlayerId = playerId;
    for (const [id, pawn] of this.pawns.entries()) {
      const active = id === playerId;
      pawn.userData.isActive = active;
      if (pawn.userData.aura) {
        pawn.userData.aura.visible = active;
      }
    }
    if (playerId && this.pawnPositions.has(playerId)) {
      const idx = this.pawnPositions.get(playerId);
      const { x, z } = this._tileToWorld(idx);
      this.activeTileGlowTarget.set(x, TILE_TOP_Y, z);
      if (this.activeTileGlow) {
        this.activeTileGlow.userData.mat.color.set(playerColor);
      }
    }
    if (this.cameraMode === 'follow' && playerId && !this.userDraggingCamera) {
      this.focusOnPlayer(playerId, true);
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
        new THREE.BoxGeometry(this.tileSize - 0.16, 0.08, 0.16),
        new THREE.MeshStandardMaterial({
          color: ownerColor, emissive: ownerColor, emissiveIntensity: 0.4, roughness: 0.25,
        })
      );
      bar.position.set(0, 0.04, this.tileSize / 2 - 0.14);
      extra.group.add(bar);
      extra.ownerBar = bar;

      if (level >= 1 && level <= 3) {
        const spacing = 0.44;
        const startX = -((level - 1) * spacing) / 2;
        for (let i = 0; i < level; i++) {
          const house = this._createMiniHouse(ownerColor);
          house.position.set(startX + i * spacing, 0, -this.tileSize / 2 + 0.24);
          house.scale.set(0.01, 0.01, 0.01);
          extra.buildings.add(house);
          this.popAnimations.push({ mesh: house, elapsed: 0, duration: 0.42 });
        }
      } else if (level === 4) {
        const hotel = this._createMiniHotel(ownerColor);
        hotel.position.set(0, 0, -this.tileSize / 2 + 0.25);
        hotel.scale.set(0.01, 0.01, 0.01);
        extra.buildings.add(hotel);
        this.popAnimations.push({ mesh: hotel, elapsed: 0, duration: 0.5 });
      }
    }
  }

  _createMiniHouse(roofColor) {
    const g = new THREE.Group();
    // Little lawn base
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.03, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x4d9956, roughness: 0.8 })
    );
    base.position.y = 0.015;
    g.add(base);

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.26, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.42 })
    );
    wall.position.y = 0.15;
    wall.castShadow = true;
    g.add(wall);

    // Warm lit window on front
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.1, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xf2a938, emissiveIntensity: 0.6 })
    );
    win.position.set(0, 0.16, 0.145);
    g.add(win);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.29, 0.21, 4),
      new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.34 })
    );
    roof.position.y = 0.36;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
    return g;
  }

  _createMiniHotel(accentColor) {
    const g = new THREE.Group();
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.68, 0.38),
      new THREE.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.28, metalness: 0.18 })
    );
    tower.position.y = 0.34;
    tower.castShadow = true;
    g.add(tower);

    // Glowing warm luxury hotel window strips
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xffe599, emissive: 0xf4aa38, emissiveIntensity: 0.7, roughness: 0.2,
    });
    [0.24, 0.42, 0.56].forEach((wy) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.4), winMat);
      strip.position.y = wy;
      g.add(strip);
    });

    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.12, 0.46),
      new THREE.MeshStandardMaterial({
        color: 0xffc642, emissive: 0xb8740e, emissiveIntensity: 0.32, roughness: 0.2, metalness: 0.7,
      })
    );
    crown.position.y = 0.72;
    crown.castShadow = true;
    g.add(crown);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.04, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd260, metalness: 0.8, roughness: 0.2 })
    );
    spire.position.y = 0.88;
    g.add(spire);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.59, 0.1, 0.41),
      new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.32 })
    );
    stripe.position.y = 0.08;
    g.add(stripe);
    return g;
  }

  animateDiceRoll(d1, d2) {
    return new Promise((resolve) => {
      const duration = 0.92;
      const startTime = performance.now();
      const targets = [getDiceTargetEuler(d1), getDiceTargetEuler(d2)];
      const startPositions = [
        new THREE.Vector3(-0.85, 0.605, 0.15),
        new THREE.Vector3(0.85, 0.605, 0.15),
      ];
      const endPositions = [
        new THREE.Vector3(-0.78 + (Math.random() - 0.5) * 0.28, 0.605, (Math.random() - 0.5) * 0.35),
        new THREE.Vector3(0.78 + (Math.random() - 0.5) * 0.28, 0.605, (Math.random() - 0.5) * 0.35),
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
          die.position.y = 0.605 + bounceY;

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
    pawn.userData.reaction = null;
    const gait = pawn.userData.parts?.gait || 'quadruped';
    const isLeaper = gait === 'hopper' || gait === 'frog';
    const arcHeight = isLeaper ? 1.25 : 0.42;

    for (let s = 0; s < pathIndices.length; s++) {
      const nextTile = pathIndices[s];
      const dest = this._tileToWorld(nextTile);
      const startPos = pawn.position.clone();
      const endPos = new THREE.Vector3(dest.x, TILE_TOP_Y, dest.z);

      const dx = endPos.x - startPos.x;
      const dz = endPos.z - startPos.z;
      if (Math.hypot(dx, dz) > 0.05) {
        pawn.rotation.y = Math.atan2(dx, dz);
      }

      this.activeTileGlowTarget.set(dest.x, TILE_TOP_Y, dest.z);
      if (this.cameraMode === 'follow') {
        this.userDraggingCamera = false;
        const len = Math.hypot(endPos.x, endPos.z);
        const nx = len > 0.2 ? endPos.x / len : 0;
        const nz = len > 0.2 ? endPos.z / len : 1;
        const aspect = this.container.clientWidth / Math.max(this.container.clientHeight, 1);
        const dist = aspect < 0.85 ? 10.5 : 8.6;
        const height = aspect < 0.85 ? 8.8 : 7.4;
        this.cameraGoalPos = new THREE.Vector3(endPos.x + nx * dist, height, endPos.z + nz * dist);
        this.cameraGoalTarget = new THREE.Vector3(endPos.x * 0.88, 0.45, endPos.z * 0.88);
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
          pawn.position.y = TILE_TOP_Y + Math.sin(t * Math.PI) * arcHeight;
          fig.rotation.x = -Math.cos(t * Math.PI) * 0.28;
        } else {
          pawn.position.y = TILE_TOP_Y + Math.abs(Math.sin(t * Math.PI * 2)) * arcHeight;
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
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, TILE_TOP_Y + 0.035, z);
    this.scene.add(ring);
    this.ripples.push({ mesh: ring, age: 0, maxAge: 0.45 });
  }

  cycleCameraMode() {
    const order = ['isometric', 'follow', 'topdown'];
    const nextIdx = (order.indexOf(this.cameraMode) + 1) % order.length;
    return this.setCameraMode(order[nextIdx]);
  }

  /**
   * Toggle between Lite (Android 60fps battery-friendly) and HD Graphics mode live!
   */
  toggleGraphicsQuality() {
    this.lowPowerMode = !this.lowPowerMode;
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, this.lowPowerMode ? 1.15 : 2)
    );
    this.renderer.shadowMap.enabled = !this.lowPowerMode;
    this.renderer.shadowMap.needsUpdate = true;
    if (this.sunLight) this.sunLight.castShadow = !this.lowPowerMode;
    if (this.lowPowerMode) {
      this.scene.environment = null;
    } else {
      if (!this.envTexture) {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
      }
      this.scene.environment = this.envTexture;
      this.scene.environmentIntensity = 0.45;
    }
    return this.lowPowerMode ? 'lite' : 'hd';
  }

  // ==================== RAYCASTING (PAWNS FIRST, THEN TILES!) & LOOP ====================

  _getVisiblePawnMeshes() {
    const list = [];
    for (const pawn of this.pawns.values()) {
      if (pawn.visible && pawn.userData.figure) {
        list.push(pawn.userData.figure);
      }
    }
    return list;
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth;
      const h = Math.max(this.container.clientHeight, 1);
      const aspect = w / h;
      this.camera.fov = aspect < 0.9 ? 48 : 42;
      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.controls.maxDistance = aspect < 0.9 ? 46 : 38;
      this.controls.rotateSpeed = aspect < 0.9 ? 1.85 : 0.95;
      this.controls.panSpeed = aspect < 0.9 ? 1.45 : 1.0;
      this.controls.zoomSpeed = aspect < 0.9 ? 1.35 : 1.0;
      if (this.cameraMode === 'isometric' && !this.userDraggingCamera) {
        this._applyResponsiveDefaultCamera(aspect, false);
      }
    });

    // Immediately yield full manual control whenever user drags, pinches, or pans!
    this.controls.addEventListener('start', () => {
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
      this.userDraggingCamera = true;
    });

    // Pause WebGL render loop when phone switches app/tab -> zero battery drain!
    document.addEventListener('visibilitychange', () => {
      this.isTabHidden = document.hidden;
      if (!document.hidden) this.clock.getDelta();
    });

    const el = this.renderer.domElement;
    this.activePointers = new Set();
    this.hadMultiTouch = false;

    el.addEventListener('pointerdown', (e) => {
      this.activePointers.add(e.pointerId);
      if (this.activePointers.size > 1) {
        this.hadMultiTouch = true;
      } else {
        this.hadMultiTouch = false;
        this.pointerDownPos = { x: e.clientX, y: e.clientY };
      }
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
      this.userDraggingCamera = true;
    });

    const releasePointer = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size === 0) {
        this.hadMultiTouch = false;
      }
    };
    el.addEventListener('pointercancel', releasePointer);

    // Only run hover raycasting on mouse (skip on touch screens for smooth mobile FPS!)
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || this.lowPowerMode) return;
      const rect = el.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const pawnHits = this.raycaster.intersectObjects(this._getVisiblePawnMeshes(), true);
      if (pawnHits.length > 0) {
        el.style.cursor = 'pointer';
        return;
      }
      const tileHits = this.raycaster.intersectObjects(this.tileMeshes, false);
      el.style.cursor = tileHits.length > 0 ? 'pointer' : 'grab';
    });

    el.addEventListener('pointerup', (e) => {
      const wasMulti = this.hadMultiTouch || this.activePointers.size > 1;
      releasePointer(e);
      if (wasMulti) return;

      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 10) return;

      const rect = el.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      // 1. Check Animal Pawns FIRST — clicking any animal triggers its bespoke reaction + voice!
      const pawnHits = this.raycaster.intersectObjects(this._getVisiblePawnMeshes(), true);
      if (pawnHits.length > 0) {
        const hitId = pawnHits[0].object.userData.pawnPlayerId;
        if (hitId) {
          this.triggerPawnReaction(hitId);
          if (this.onPawnClick) this.onPawnClick(hitId);
          return;
        }
      }

      // 2. Otherwise inspect clicked board tile
      if (!this.onTileClick) return;
      const tileHits = this.raycaster.intersectObjects(this.tileMeshes, false);
      if (tileHits.length > 0) {
        const idx = tileHits[0].object.userData.tileIndex;
        if (typeof idx === 'number') this.onTileClick(idx);
      }
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    if (this.isTabHidden) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // 1. Gentle shimmering pond water scroll
    if (this.pondWaterTex) {
      this.pondWaterTex.offset.x = (t * 0.012) % 1;
      this.pondWaterTex.offset.y = Math.sin(t * 0.25) * 0.015;
    }

    // 2. Spinning Realistic Earth + Drifting Clouds + Fuji Cloud Belt + Skyline Beacons!
    if (this.globeMesh) this.globeMesh.rotation.y += dt * 0.38;
    if (this.earthCloudsMesh) this.earthCloudsMesh.rotation.y += dt * 0.48;
    if (this.globeOrbitGroup) this.globeOrbitGroup.rotation.y -= dt * 1.1;
    if (this.fujiCloudsGroup) this.fujiCloudsGroup.rotation.y += dt * 0.05;
    if (this.diceArenaRing) {
      this.diceArenaRing.material.emissiveIntensity = 0.42 + Math.sin(t * 3.0) * 0.18;
    }
    for (const fp of this.floatingTileProps) {
      fp.mesh.position.y = fp.baseY + Math.sin(t * 2.6 + fp.phase) * 0.07;
      fp.mesh.rotation.y += dt * 1.4;
    }
    for (const b of this.skylineBeacons) {
      const blink = Math.sin(t * 3.2 + b.phase) > 0.25;
      b.mat.color.setHex(blink ? 0xff4238 : 0x5c1814);
    }

    // 3. Deck Lift Pulse
    ['kesempatan', 'takdir'].forEach((k) => {
      if (this.deckPulse[k] > 0 && this.deckMeshes[k]) {
        this.deckPulse[k] = Math.max(0, this.deckPulse[k] - dt * 1.4);
        this.deckMeshes[k].position.y = 0.06 + Math.sin(this.deckPulse[k] * Math.PI) * 0.55;
      }
    });

    // 4. Active Tile Highlight
    if (this.activeTileGlow) {
      this.activeTileGlow.position.lerp(this.activeTileGlowTarget, 0.2);
      this.activeTileGlow.userData.mat.opacity = 0.65 + Math.sin(t * 5.0) * 0.28;
    }

    // 5. GPU-Instanced Drifting Sakura Petals (1 Draw Call!)
    if (this.sakuraInstanced) {
      const dummy = this._petalDummy;
      for (let i = 0; i < this.sakuraData.length; i++) {
        const d = this.sakuraData[i];
        d.x += d.vx * dt + Math.sin(t * 1.1 + d.swayOffset) * 0.25 * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        d.rx += d.rotSpeed * dt;
        d.ry += d.rotSpeed * 0.7 * dt;
        if (d.y < -1.5 || d.x > 20) {
          d.x = -18 + Math.random() * 26;
          d.y = 12 + Math.random() * 4;
          d.z = (Math.random() - 0.5) * 32;
        }
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(d.rx, d.ry, d.rz);
        dummy.updateMatrix();
        this.sakuraInstanced.setMatrixAt(i, dummy.matrix);
      }
      this.sakuraInstanced.instanceMatrix.needsUpdate = true;
    }

    // 6. Swimming Koi Fish inside Pond Channel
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

    // 7. Gentle Bamboo Sway
    for (const stalk of this.bambooStalks) {
      stalk.rotation.z = Math.sin(t * 1.4 + stalk.userData.phase) * 0.032;
    }

    // 8. Warm Stone Lantern Flicker
    this.lanternLights.forEach((l, i) => {
      l.intensity = 2.2 + Math.sin(t * 2.5 + i * 2.1) * 0.22;
    });

    // 9. Living Articulated Animals (Idle + Locomotion + Click Reactions!)
    for (const pawn of this.pawns.values()) {
      if (!pawn.visible) continue;
      animateLivingAnimal(pawn, dt, t);
    }

    // 10. 3D Celebration & Reaction Particles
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
        b.mesh.position.y = Math.max(TILE_TOP_Y + 0.08, b.mesh.position.y + b.vy * dt);
        b.mesh.position.z += b.vz * dt;
        b.mesh.rotation.x += 7 * dt;
        b.mesh.rotation.y += 9 * dt;
        b.mesh.scale.setScalar(1 - p * 0.65);
      }
    }

    // 11. Landing Ripples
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

    // 12. Pop-in Houses/Hotels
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

    // 13. Smooth Camera (ONLY glides when an auto-goal is active; NEVER fights manual touch/pan!)
    if (this.cameraMode === 'follow' && !this.userDraggingCamera && this.focusedPlayerId) {
      const activePawn = this.pawns.get(this.focusedPlayerId);
      if (activePawn && activePawn.visible) {
        const { pos, target } = this._computePawnFocusCamera(activePawn);
        this.camera.position.lerp(pos, 0.08);
        this.controls.target.lerp(target, 0.14);
      }
    } else {
      if (this.cameraGoalPos) {
        this.camera.position.lerp(this.cameraGoalPos, 0.09);
        if (this.camera.position.distanceTo(this.cameraGoalPos) < 0.08) {
          this.cameraGoalPos = null;
        }
      }
      if (this.cameraGoalTarget) {
        this.controls.target.lerp(this.cameraGoalTarget, 0.12);
        if (this.controls.target.distanceTo(this.cameraGoalTarget) < 0.06) {
          this.cameraGoalTarget = null;
        }
      }
    }
    // Keep manual pan cleanly within the scenic courtyard without snapping back to center!
    this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x, -13, 13);
    this.controls.target.z = THREE.MathUtils.clamp(this.controls.target.z, -13, 13);
    this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y, 0, 2.2);
    this.controls.update();

    this.renderer.render(this.scene, this.camera);
  }
}
