// ==========================================================================
// 3D Stylized Animal Figurines (Three.js) + Matching Vector SVG Icons
// Animals: Neko (Cat), Shiba (Dog), Tori (Chicken), Usagi (Rabbit), Panda, Kaeru (Frog)
// ==========================================================================

import * as THREE from 'three';

const MAT_EYE = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.15, metalness: 0.1 });
const MAT_EYE_SHINE = new THREE.MeshBasicMaterial({ color: 0xffffff });
const MAT_PINK = new THREE.MeshStandardMaterial({ color: 0xf49cab, roughness: 0.55 });
const MAT_CHEEK = new THREE.MeshStandardMaterial({ color: 0xf08585, roughness: 0.6 });

function mat(hex, roughness = 0.48, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });
}

function addEyes(parent, y, z, xSpacing = 0.14, size = 0.052) {
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 10), MAT_EYE);
    eye.position.set(side * xSpacing, y, z);
    parent.add(eye);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(size * 0.36, 8, 8), MAT_EYE_SHINE);
    shine.position.set(side * xSpacing + 0.015, y + 0.018, z + size * 0.72);
    parent.add(shine);
  });
}

function buildNeko(playerHex) {
  const g = new THREE.Group();
  const coat = mat(0xf2b56b);
  const cream = mat(0xfff6e8);
  const collarMat = mat(playerHex, 0.35, 0.15);

  // Body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.22, 8, 16), coat);
  body.position.y = 0.34;
  body.castShadow = true;
  g.add(body);

  // Belly patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), cream);
  belly.position.set(0, 0.31, 0.12);
  belly.scale.set(0.9, 1.0, 0.65);
  g.add(belly);

  // Collar + golden bell
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.042, 10, 20), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.52;
  g.add(collar);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mat(0xf2c14e, 0.25, 0.6));
  bell.position.set(0, 0.48, 0.22);
  g.add(bell);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), coat);
  head.position.y = 0.76;
  head.scale.set(1.06, 0.96, 0.98);
  head.castShadow = true;
  g.add(head);

  // Pointed Cat Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), coat);
    ear.position.set(side * 0.18, 1.02, 0.02);
    ear.rotation.z = -side * 0.28;
    ear.rotation.y = Math.PI / 4;
    ear.castShadow = true;
    g.add(ear);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 4), MAT_PINK);
    inner.position.set(side * 0.18, 1.0, 0.065);
    inner.rotation.z = -side * 0.28;
    inner.rotation.y = Math.PI / 4;
    g.add(inner);
  });

  // Face
  addEyes(g, 0.79, 0.23, 0.11, 0.046);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), MAT_PINK);
  nose.position.set(0, 0.72, 0.265);
  g.add(nose);

  // Curved Tail
  const tail1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.26, 6, 10), coat);
  tail1.position.set(0, 0.42, -0.27);
  tail1.rotation.x = -0.5;
  tail1.castShadow = true;
  g.add(tail1);

  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), cream);
  tailTip.position.set(0, 0.58, -0.35);
  g.add(tailTip);

  // Paws
  [-0.12, 0.12].forEach((x) => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), cream);
    paw.position.set(x, 0.12, 0.13);
    paw.scale.set(1, 0.65, 1.25);
    g.add(paw);
  });

  return g;
}

function buildShiba(playerHex) {
  const g = new THREE.Group();
  const coat = mat(0xd87b35);
  const cream = mat(0xfff5e4);
  const scarfMat = mat(playerHex, 0.4, 0.1);

  // Body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.25, 8, 16), coat);
  body.position.y = 0.35;
  body.castShadow = true;
  g.add(body);

  // White chest
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), cream);
  chest.position.set(0, 0.34, 0.13);
  chest.scale.set(0.88, 1.05, 0.65);
  g.add(chest);

  // Bandana scarf
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 10, 20), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.54;
  g.add(scarf);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), coat);
  head.position.y = 0.78;
  head.scale.set(1.08, 0.96, 1.0);
  head.castShadow = true;
  g.add(head);

  // Shiba white cheeks + snout
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), cream);
  snout.position.set(0, 0.72, 0.22);
  snout.scale.set(1.15, 0.85, 0.95);
  g.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), MAT_EYE);
  nose.position.set(0, 0.76, 0.34);
  g.add(nose);

  // Perky Shiba Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.22, 4), coat);
    ear.position.set(side * 0.19, 1.02, 0.03);
    ear.rotation.z = -side * 0.24;
    ear.rotation.x = 0.18;
    ear.castShadow = true;
    g.add(ear);
  });

  // Shiba eyebrows (cream dots)
  [-0.09, 0.09].forEach((x) => {
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), cream);
    brow.position.set(x, 0.89, 0.22);
    g.add(brow);
  });

  addEyes(g, 0.82, 0.24, 0.11, 0.044);

  // Curled Shiba Tail
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.055, 10, 16, Math.PI * 1.45), coat);
  tail.position.set(0, 0.45, -0.27);
  tail.rotation.y = Math.PI / 2;
  tail.castShadow = true;
  g.add(tail);

  // Paws
  [-0.12, 0.12].forEach((x) => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), cream);
    paw.position.set(x, 0.12, 0.13);
    paw.scale.set(1, 0.65, 1.25);
    g.add(paw);
  });

  return g;
}

function buildTori(playerHex) {
  const g = new THREE.Group();
  const white = mat(0xfaf6ee, 0.5);
  const red = mat(0xe04538, 0.4);
  const beakMat = mat(0xf2a93b, 0.35);
  const scarfMat = mat(playerHex, 0.4);

  // Plump Chicken Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.31, 16, 14), white);
  body.position.y = 0.42;
  body.scale.set(0.95, 1.02, 1.12);
  body.castShadow = true;
  g.add(body);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), white);
  head.position.set(0, 0.78, 0.07);
  head.castShadow = true;
  g.add(head);

  // Red Comb (Jengger) - 3 lobes
  [-0.08, 0, 0.08].forEach((zOff, idx) => {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 0.072 : 0.058, 10, 10), red);
    lobe.position.set(0, 1.02 - Math.abs(zOff) * 0.35, 0.07 + zOff);
    lobe.scale.set(0.6, 1.2, 1.0);
    lobe.castShadow = true;
    g.add(lobe);
  });

  // Beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.76, 0.33);
  g.add(beak);

  // Wattle under beak
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), red);
  wattle.position.set(0, 0.68, 0.27);
  g.add(wattle);

  addEyes(g, 0.82, 0.25, 0.11, 0.042);

  // Folded Wings
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), white);
    wing.position.set(side * 0.28, 0.44, -0.02);
    wing.scale.set(0.45, 0.85, 1.2);
    wing.castShadow = true;
    g.add(wing);
  });

  // Player-colored Ribbon Necktie
  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.036, 8, 18), scarfMat);
  ribbon.rotation.x = Math.PI / 2;
  ribbon.position.set(0, 0.61, 0.05);
  g.add(ribbon);

  // Tail Feathers
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 6), white);
  tail.position.set(0, 0.56, -0.34);
  tail.rotation.x = -0.8;
  tail.castShadow = true;
  g.add(tail);

  // Orange Feet
  [-0.1, 0.1].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.16), beakMat);
    foot.position.set(x, 0.11, 0.05);
    g.add(foot);
  });

  return g;
}

function buildUsagi(playerHex) {
  const g = new THREE.Group();
  const fur = mat(0xf4eef2, 0.52);
  const collarMat = mat(playerHex, 0.38);

  // Plump Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), fur);
  body.position.y = 0.36;
  body.scale.set(0.95, 1.08, 0.95);
  body.castShadow = true;
  g.add(body);

  // Collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.038, 8, 18), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.55;
  g.add(collar);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), fur);
  head.position.y = 0.75;
  head.castShadow = true;
  g.add(head);

  // Tall Bunny Ears
  [-1, 1].forEach((side) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.11, 0.96, 0);
    earGroup.rotation.z = -side * 0.14;
    earGroup.rotation.x = side === 1 ? -0.06 : 0.08;

    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 6, 12), fur);
    ear.position.y = 0.17;
    ear.scale.set(0.9, 1, 0.55);
    ear.castShadow = true;
    earGroup.add(ear);

    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.21, 6, 10), MAT_PINK);
    inner.position.set(0, 0.16, 0.025);
    inner.scale.set(0.85, 1, 0.4);
    earGroup.add(inner);

    g.add(earGroup);
  });

  addEyes(g, 0.78, 0.21, 0.1, 0.044);

  // Cute pink nose & cheeks
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), MAT_PINK);
  nose.position.set(0, 0.72, 0.24);
  g.add(nose);

  [-0.14, 0.14].forEach((x) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), MAT_CHEEK);
    cheek.position.set(x, 0.72, 0.19);
    cheek.scale.set(1, 0.65, 0.5);
    g.add(cheek);
  });

  // Cotton Ball Tail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), fur);
  tail.position.set(0, 0.26, -0.27);
  tail.castShadow = true;
  g.add(tail);

  return g;
}

function buildPanda(playerHex) {
  const g = new THREE.Group();
  const white = mat(0xf6f6f6, 0.52);
  const black = mat(0x21242c, 0.55);
  const scarfMat = mat(playerHex, 0.4);

  // White Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), white);
  body.position.y = 0.36;
  body.scale.set(1.02, 1.05, 0.98);
  body.castShadow = true;
  g.add(body);

  // Black Shoulder Band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.068, 10, 20), black);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.5;
  g.add(band);

  // Player Accent Scarf
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 18), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.56;
  g.add(scarf);

  // Round Panda Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), white);
  head.position.y = 0.78;
  head.scale.set(1.08, 0.98, 1.0);
  head.castShadow = true;
  g.add(head);

  // Black Round Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), black);
    ear.position.set(side * 0.22, 0.99, 0);
    ear.castShadow = true;
    g.add(ear);

    // Eye patches
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), black);
    patch.position.set(side * 0.11, 0.8, 0.21);
    patch.scale.set(0.9, 1.15, 0.45);
    patch.rotation.z = side * 0.22;
    g.add(patch);
  });

  // White eye highlights inside black patches
  [-1, 1].forEach((side) => {
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), MAT_EYE_SHINE);
    shine.position.set(side * 0.105, 0.82, 0.258);
    g.add(shine);
  });

  // Black nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), black);
  nose.position.set(0, 0.72, 0.265);
  nose.scale.set(1.2, 0.8, 0.8);
  g.add(nose);

  // Black Paws
  [-0.14, 0.14].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), black);
    foot.position.set(x, 0.13, 0.14);
    foot.scale.set(1, 0.75, 1.2);
    g.add(foot);
  });

  return g;
}

function buildKaeru(playerHex) {
  const g = new THREE.Group();
  const green = mat(0x5ab168, 0.42);
  const bellyMat = mat(0xdbf2ba, 0.5);
  const white = mat(0xffffff, 0.25);
  const ribbonMat = mat(playerHex, 0.35);

  // Plump Frog Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), green);
  body.position.y = 0.42;
  body.scale.set(1.08, 0.92, 1.0);
  body.castShadow = true;
  g.add(body);

  // Cream Belly
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bellyMat);
  belly.position.set(0, 0.35, 0.14);
  belly.scale.set(0.95, 0.85, 0.65);
  g.add(belly);

  // Big Periscoping Frog Eyes on Top of Head
  [-1, 1].forEach((side) => {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), green);
    dome.position.set(side * 0.17, 0.74, 0.06);
    dome.castShadow = true;
    g.add(dome);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), white);
    sclera.position.set(side * 0.17, 0.75, 0.14);
    g.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), MAT_EYE);
    pupil.position.set(side * 0.17, 0.75, 0.21);
    g.add(pupil);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), MAT_EYE_SHINE);
    shine.position.set(side * 0.185, 0.77, 0.25);
    g.add(shine);

    // Rosy cheek
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), MAT_CHEEK);
    cheek.position.set(side * 0.22, 0.52, 0.22);
    cheek.scale.set(1, 0.65, 0.5);
    g.add(cheek);
  });

  // Cute Bowtie in Player Color
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), ribbonMat);
  bow.position.set(0, 0.45, 0.3);
  g.add(bow);

  // Webbed Feet
  [-0.18, 0.18].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), green);
    foot.position.set(x, 0.11, 0.14);
    foot.scale.set(1.1, 0.45, 1.35);
    g.add(foot);
  });

  return g;
}

/**
 * Create a complete 3D Animal Pawn mounted on a lacquer player-colored pedestal
 * with an active-turn aura ring underneath.
 */
export function createAnimalPawn(animalId, playerHex = '#E04F3E') {
  const root = new THREE.Group();
  const colorInt = new THREE.Color(playerHex);

  // Pedestal Base (lacquer medallion with colored enamel top)
  const baseOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.39, 0.43, 0.11, 24),
    new THREE.MeshStandardMaterial({ color: 0x1d2330, roughness: 0.32, metalness: 0.35 })
  );
  baseOuter.position.y = 0.055;
  baseOuter.castShadow = true;
  baseOuter.receiveShadow = true;
  root.add(baseOuter);

  const baseTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.33, 0.34, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: colorInt, roughness: 0.35, metalness: 0.15 })
  );
  baseTop.position.y = 0.115;
  baseTop.receiveShadow = true;
  root.add(baseTop);

  // Active Turn Glowing Ring (toggled visible when active player)
  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.58, 32),
    new THREE.MeshBasicMaterial({
      color: colorInt,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.025;
  aura.visible = false;
  root.add(aura);

  // Sculpted Animal Figure
  let figure;
  switch (animalId) {
    case 'shiba':
      figure = buildShiba(playerHex);
      break;
    case 'tori':
      figure = buildTori(playerHex);
      break;
    case 'usagi':
      figure = buildUsagi(playerHex);
      break;
    case 'panda':
      figure = buildPanda(playerHex);
      break;
    case 'kaeru':
      figure = buildKaeru(playerHex);
      break;
    case 'neko':
    default:
      figure = buildNeko(playerHex);
      break;
  }

  figure.position.y = 0.06;
  root.add(figure);

  root.userData = {
    animalId,
    figure,
    aura,
    baseY: 0,
    phase: Math.random() * Math.PI * 2,
    isActive: false,
    isMoving: false,
  };

  return root;
}

/**
 * Clean vector SVG emblems for Lobby & HUD (Zero emoji icons!)
 */
export function getAnimalSvg(animalId) {
  switch (animalId) {
    case 'neko':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M8 14L10 5L16 11H20L26 5L28 14C30 16.5 30.5 20.5 29 24C27.2 28 23 30 18 30C13 30 8.8 28 7 24C5.5 20.5 6 16.5 8 14Z" fill="#F2B56B"/>
        <path d="M10.5 12L11.3 8L14.5 11.2" fill="#F49CAB"/>
        <path d="M25.5 12L24.7 8L21.5 11.2" fill="#F49CAB"/>
        <circle cx="13.5" cy="19" r="2" fill="#1B2230"/>
        <circle cx="22.5" cy="19" r="2" fill="#1B2230"/>
        <path d="M16.5 22.5L18 24L19.5 22.5" stroke="#D96B78" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    case 'shiba':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M7 15L10 5L16 11H20L26 5L29 15C30.5 18.5 29.5 24 26.5 27C24 29.5 21 30 18 30C15 30 12 29.5 9.5 27C6.5 24 5.5 18.5 7 15Z" fill="#D87B35"/>
        <path d="M10 23C10 19.5 13.5 18 18 18C22.5 18 26 19.5 26 23C26 27 22.5 29.5 18 29.5C13.5 29.5 10 27 10 23Z" fill="#FFF5E4"/>
        <circle cx="13.5" cy="17.5" r="1.9" fill="#1B2230"/>
        <circle cx="22.5" cy="17.5" r="1.9" fill="#1B2230"/>
        <ellipse cx="18" cy="22" rx="2.6" ry="2" fill="#1B2230"/>
      </svg>`;
    case 'tori':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M14 9C14 6.5 16 5 18 6C20 5 22 6.5 22 9" fill="#E04538"/>
        <circle cx="18" cy="20" r="10.5" fill="#FAF6EE"/>
        <circle cx="14" cy="18" r="1.9" fill="#1B2230"/>
        <circle cx="22" cy="18" r="1.9" fill="#1B2230"/>
        <path d="M15.2 21.5L18 25.5L20.8 21.5H15.2Z" fill="#F2A93B"/>
      </svg>`;
    case 'usagi':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="10.5" y="3.5" width="5" height="14" rx="2.5" fill="#F4EEF2"/>
        <rect x="20.5" y="3.5" width="5" height="14" rx="2.5" fill="#F4EEF2"/>
        <rect x="12" y="6" width="2" height="9" rx="1" fill="#F49CAB"/>
        <rect x="22" y="6" width="2" height="9" rx="1" fill="#F49CAB"/>
        <circle cx="18" cy="22" r="9.5" fill="#F4EEF2"/>
        <circle cx="14.2" cy="20.5" r="1.9" fill="#1B2230"/>
        <circle cx="21.8" cy="20.5" r="1.9" fill="#1B2230"/>
        <circle cx="18" cy="23.5" r="1.6" fill="#F49CAB"/>
      </svg>`;
    case 'panda':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="10" cy="11" r="4.2" fill="#21242C"/>
        <circle cx="26" cy="11" r="4.2" fill="#21242C"/>
        <circle cx="18" cy="20" r="10.5" fill="#F6F6F6"/>
        <ellipse cx="13.5" cy="19.5" rx="3.2" ry="4" transform="rotate(-14 13.5 19.5)" fill="#21242C"/>
        <ellipse cx="22.5" cy="19.5" rx="3.2" ry="4" transform="rotate(14 22.5 19.5)" fill="#21242C"/>
        <circle cx="14" cy="18.8" r="1.1" fill="#FFFFFF"/>
        <circle cx="22" cy="18.8" r="1.1" fill="#FFFFFF"/>
        <ellipse cx="18" cy="23.8" rx="2.4" ry="1.6" fill="#21242C"/>
      </svg>`;
    case 'kaeru':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="#5AB168"/>
        <circle cx="24" cy="12" r="5" fill="#5AB168"/>
        <circle cx="12" cy="12" r="2.8" fill="#FFFFFF"/>
        <circle cx="24" cy="12" r="2.8" fill="#FFFFFF"/>
        <circle cx="12" cy="12" r="1.5" fill="#1B2230"/>
        <circle cx="24" cy="12" r="1.5" fill="#1B2230"/>
        <ellipse cx="18" cy="22" rx="11.5" ry="9" fill="#5AB168"/>
        <ellipse cx="18" cy="25" rx="7.5" ry="4.5" fill="#DBF2BA"/>
        <path d="M13 21.5C15 23.5 21 23.5 23 21.5" stroke="#1B2230" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    default:
      return '';
  }
}
