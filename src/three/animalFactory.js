// ==========================================================================
// Articulated Living 3D Animals (Three.js) with Interactive Click Reactions!
// Click any pawn on the board to see its bespoke real-animal reaction + voice:
// - Neko (Cat): Playful pounce & happy 360° spin + tail straight up
// - Shiba (Dog): Excited double hop + rapid tail wag frenzy + head tilt
// - Tori (Chicken): Wing-flapping flutter jump + proud crowing beak-up pose
// - Usagi (Rabbit): Joyful high bunny "binky" mid-air twist jump + floppy ears
// - Panda: Adorable sideways roly-poly belly-bounce wave
// - Kaeru (Frog): High springy frog leap with extended legs + puffed throat
// ==========================================================================

import * as THREE from 'three';

const MAT_EYE = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.12, metalness: 0.12 });
const MAT_SHINE = new THREE.MeshBasicMaterial({ color: 0xffffff });
const MAT_PINK = new THREE.MeshStandardMaterial({ color: 0xf599aa, roughness: 0.48 });
const MAT_CHEEK = new THREE.MeshStandardMaterial({ color: 0xf48282, roughness: 0.55 });

function mat(hex, roughness = 0.46, metalness = 0.04) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });
}

function addCuteEyes(headGroup, y, z, xSpacing = 0.12, size = 0.045) {
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 10), MAT_EYE);
    eye.position.set(side * xSpacing, y, z);
    headGroup.add(eye);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(size * 0.36, 8, 8), MAT_SHINE);
    shine.position.set(side * xSpacing + 0.014, y + 0.016, z + size * 0.72);
    headGroup.add(shine);
  });
}

function makeLegPivot(x, y, z, mesh) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  pivot.add(mesh);
  return pivot;
}

// -------------------- 1. NEKO (Quadruped Cat) --------------------
function buildNeko(playerHex) {
  const bodyRoot = new THREE.Group();
  const coat = mat(0xf4b668);
  const cream = mat(0xfff7ea);
  const collarMat = mat(playerHex, 0.3, 0.15);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.34, 8, 16), coat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.34, -0.02);
  torso.castShadow = true;
  bodyRoot.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), cream);
  chest.position.set(0, 0.33, 0.18);
  bodyRoot.add(chest);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.036, 10, 18), collarMat);
  collar.position.set(0, 0.42, 0.22);
  collar.rotation.x = 0.45;
  bodyRoot.add(collar);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), mat(0xf6c544, 0.2, 0.7));
  bell.position.set(0, 0.31, 0.31);
  bodyRoot.add(bell);

  const makeCatLeg = () => {
    const g = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 6, 10), coat);
    leg.position.y = -0.11;
    leg.castShadow = true;
    g.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), cream);
    paw.position.set(0, -0.22, 0.03);
    paw.scale.set(1, 0.65, 1.25);
    g.add(paw);
    return g;
  };
  const legFL = makeLegPivot(-0.12, 0.25, 0.16, makeCatLeg());
  const legFR = makeLegPivot(0.12, 0.25, 0.16, makeCatLeg());
  const legBL = makeLegPivot(-0.12, 0.25, -0.18, makeCatLeg());
  const legBR = makeLegPivot(0.12, 0.25, -0.18, makeCatLeg());
  bodyRoot.add(legFL, legFR, legBL, legBR);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0.26);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), coat);
  head.scale.set(1.08, 0.96, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  const ears = [];
  [-1, 1].forEach((side) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.15, 0.17, 0);
    earPivot.rotation.z = -side * 0.25;
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.2, 4), coat);
    ear.position.y = 0.08;
    ear.rotation.y = Math.PI / 4;
    ear.castShadow = true;
    earPivot.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.13, 4), MAT_PINK);
    inner.position.set(0, 0.07, 0.042);
    inner.rotation.y = Math.PI / 4;
    earPivot.add(inner);
    headGroup.add(earPivot);
    ears.push(earPivot);
  });

  addCuteEyes(headGroup, 0.02, 0.19, 0.095, 0.042);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), MAT_PINK);
  nose.position.set(0, -0.03, 0.22);
  headGroup.add(nose);
  bodyRoot.add(headGroup);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.39, -0.28);
  const tailStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.3, 6, 10), coat);
  tailStem.position.set(0, 0.18, -0.07);
  tailStem.rotation.x = -0.35;
  tailStem.castShadow = true;
  tailPivot.add(tailStem);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), cream);
  tailTip.position.set(0, 0.34, -0.13);
  tailPivot.add(tailTip);
  bodyRoot.add(tailPivot);

  return {
    bodyRoot,
    parts: { gait: 'quadruped', legs: [legFL, legFR, legBL, legBR], head: headGroup, tail: tailPivot, ears },
  };
}

// -------------------- 2. SHIBA (Quadruped Dog) --------------------
function buildShiba(playerHex) {
  const bodyRoot = new THREE.Group();
  const coat = mat(0xde7d36);
  const cream = mat(0xfff6e6);
  const scarfMat = mat(playerHex, 0.34, 0.1);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.36, 8, 16), coat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.36, -0.02);
  torso.castShadow = true;
  bodyRoot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), cream);
  belly.position.set(0, 0.31, 0.06);
  belly.scale.set(0.88, 0.85, 1.35);
  bodyRoot.add(belly);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.042, 10, 20), scarfMat);
  scarf.position.set(0, 0.45, 0.22);
  scarf.rotation.x = 0.48;
  bodyRoot.add(scarf);

  const makeDogLeg = () => {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.19, 6, 10), coat);
    upper.position.y = -0.11;
    upper.castShadow = true;
    g.add(upper);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), cream);
    paw.position.set(0, -0.23, 0.03);
    paw.scale.set(1, 0.65, 1.25);
    g.add(paw);
    return g;
  };
  const legFL = makeLegPivot(-0.13, 0.27, 0.17, makeDogLeg());
  const legFR = makeLegPivot(0.13, 0.27, 0.17, makeDogLeg());
  const legBL = makeLegPivot(-0.13, 0.27, -0.19, makeDogLeg());
  const legBR = makeLegPivot(0.13, 0.27, -0.19, makeDogLeg());
  bodyRoot.add(legFL, legFR, legBL, legBR);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.6, 0.27);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 14), coat);
  head.scale.set(1.06, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), cream);
  snout.position.set(0, -0.05, 0.19);
  snout.scale.set(1.12, 0.84, 1.0);
  headGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), MAT_EYE);
  nose.position.set(0, -0.01, 0.3);
  headGroup.add(nose);

  const ears = [];
  [-1, 1].forEach((side) => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.16, 0.18, 0.02);
    ep.rotation.z = -side * 0.22;
    ep.rotation.x = 0.15;
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), coat);
    ear.position.y = 0.08;
    ear.castShadow = true;
    ep.add(ear);
    headGroup.add(ep);
    ears.push(ep);
  });

  [-0.08, 0.08].forEach((x) => {
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), cream);
    brow.position.set(x, 0.1, 0.2);
    headGroup.add(brow);
  });
  addCuteEyes(headGroup, 0.03, 0.2, 0.1, 0.04);
  bodyRoot.add(headGroup);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.44, -0.28);
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.05, 10, 16, Math.PI * 1.45), coat);
  tail.position.set(0, 0.08, -0.05);
  tail.rotation.y = Math.PI / 2;
  tail.castShadow = true;
  tailPivot.add(tail);
  bodyRoot.add(tailPivot);

  return {
    bodyRoot,
    parts: { gait: 'quadruped', legs: [legFL, legFR, legBL, legBR], head: headGroup, tail: tailPivot, ears },
  };
}

// -------------------- 3. TORI (Strutting & Flapping Chicken) --------------------
function buildTori(playerHex) {
  const bodyRoot = new THREE.Group();
  const white = mat(0xfcf8f0, 0.48);
  const red = mat(0xe34538, 0.36);
  const orange = mat(0xf4a938, 0.35);
  const ribbonMat = mat(playerHex, 0.35);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), white);
  body.position.set(0, 0.42, 0);
  body.scale.set(0.92, 0.96, 1.18);
  body.castShadow = true;
  bodyRoot.add(body);

  const makeChickenLeg = () => {
    const g = new THREE.Group();
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.2, 8), orange);
    shin.position.y = -0.1;
    g.add(shin);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.16), orange);
    foot.position.set(0, -0.2, 0.04);
    g.add(foot);
    return g;
  };
  const legL = makeLegPivot(-0.11, 0.22, 0.02, makeChickenLeg());
  const legR = makeLegPivot(0.11, 0.22, 0.02, makeChickenLeg());
  bodyRoot.add(legL, legR);

  const wings = [];
  [-1, 1].forEach((side) => {
    const wp = new THREE.Group();
    wp.position.set(side * 0.24, 0.46, 0);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), white);
    wing.position.set(side * 0.06, -0.04, -0.02);
    wing.scale.set(0.42, 0.85, 1.25);
    wing.castShadow = true;
    wp.add(wing);
    bodyRoot.add(wp);
    wings.push(wp);
  });

  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 8, 18), ribbonMat);
  ribbon.position.set(0, 0.59, 0.14);
  ribbon.rotation.x = Math.PI / 2.2;
  bodyRoot.add(ribbon);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0.16);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), white);
  head.castShadow = true;
  headGroup.add(head);

  [-0.07, 0, 0.07].forEach((zOff, idx) => {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 0.065 : 0.052, 10, 10), red);
    lobe.position.set(0, 0.21 - Math.abs(zOff) * 0.35, zOff);
    lobe.scale.set(0.55, 1.2, 1.0);
    headGroup.add(lobe);
  });

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 6), orange);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.01, 0.23);
  headGroup.add(beak);

  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), red);
  wattle.position.set(0, -0.09, 0.18);
  headGroup.add(wattle);
  addCuteEyes(headGroup, 0.04, 0.15, 0.095, 0.038);
  bodyRoot.add(headGroup);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.48, -0.3);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 6), white);
  tail.position.set(0, 0.08, -0.06);
  tail.rotation.x = -0.85;
  tail.castShadow = true;
  tailPivot.add(tail);
  bodyRoot.add(tailPivot);

  return {
    bodyRoot,
    parts: { gait: 'bird', legs: [legL, legR], head: headGroup, tail: tailPivot, wings },
  };
}

// -------------------- 4. USAGI (Hopping Rabbit) --------------------
function buildUsagi(playerHex) {
  const bodyRoot = new THREE.Group();
  const fur = mat(0xf7f1f5, 0.5);
  const collarMat = mat(playerHex, 0.35);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), fur);
  torso.position.set(0, 0.32, -0.02);
  torso.scale.set(0.95, 0.94, 1.18);
  torso.castShadow = true;
  bodyRoot.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 18), collarMat);
  collar.position.set(0, 0.45, 0.16);
  collar.rotation.x = 0.65;
  bodyRoot.add(collar);

  const makeFrontPaw = () => {
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.14, 6, 10), fur);
    p.position.y = -0.1;
    p.castShadow = true;
    return p;
  };
  const makeHindFoot = () => {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), fur);
    thigh.position.set(0, -0.04, 0);
    g.add(thigh);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 6, 10), fur);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, -0.16, 0.08);
    foot.castShadow = true;
    g.add(foot);
    return g;
  };
  const legFL = makeLegPivot(-0.11, 0.24, 0.17, makeFrontPaw());
  const legFR = makeLegPivot(0.11, 0.24, 0.17, makeFrontPaw());
  const legBL = makeLegPivot(-0.15, 0.21, -0.14, makeHindFoot());
  const legBR = makeLegPivot(0.15, 0.21, -0.14, makeHindFoot());
  bodyRoot.add(legFL, legFR, legBL, legBR);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.58, 0.2);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), fur);
  head.castShadow = true;
  headGroup.add(head);

  const ears = [];
  [-1, 1].forEach((side) => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.095, 0.18, -0.02);
    ep.rotation.z = -side * 0.16;
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.26, 6, 12), fur);
    ear.position.y = 0.16;
    ear.scale.set(0.88, 1, 0.52);
    ear.castShadow = true;
    ep.add(ear);
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.19, 6, 10), MAT_PINK);
    inner.position.set(0, 0.15, 0.022);
    inner.scale.set(0.85, 1, 0.38);
    ep.add(inner);
    headGroup.add(ep);
    ears.push(ep);
  });

  addCuteEyes(headGroup, 0.03, 0.18, 0.095, 0.04);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), MAT_PINK);
  nose.position.set(0, -0.02, 0.21);
  headGroup.add(nose);
  [-0.13, 0.13].forEach((x) => {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), MAT_CHEEK);
    c.position.set(x, -0.02, 0.16);
    headGroup.add(c);
  });
  bodyRoot.add(headGroup);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.28, -0.29);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), fur);
  tail.castShadow = true;
  tailPivot.add(tail);
  bodyRoot.add(tailPivot);

  return {
    bodyRoot,
    parts: { gait: 'hopper', legs: [legFL, legFR, legBL, legBR], head: headGroup, tail: tailPivot, ears },
  };
}

// -------------------- 5. PANDA (Waddling Bear) --------------------
function buildPanda(playerHex) {
  const bodyRoot = new THREE.Group();
  const white = mat(0xf8f8f8, 0.5);
  const black = mat(0x1f222a, 0.52);
  const scarfMat = mat(playerHex, 0.36);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.26, 8, 16), white);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.36, -0.02);
  torso.castShadow = true;
  bodyRoot.add(torso);

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.068, 10, 18), black);
  band.position.set(0, 0.39, 0.12);
  band.rotation.x = 0.2;
  bodyRoot.add(band);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.036, 8, 18), scarfMat);
  scarf.position.set(0, 0.48, 0.2);
  scarf.rotation.x = 0.5;
  bodyRoot.add(scarf);

  const makeBearLeg = () => {
    const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.16, 6, 10), black);
    l.position.y = -0.11;
    l.castShadow = true;
    return l;
  };
  const legFL = makeLegPivot(-0.15, 0.25, 0.15, makeBearLeg());
  const legFR = makeLegPivot(0.15, 0.25, 0.15, makeBearLeg());
  const legBL = makeLegPivot(-0.15, 0.25, -0.17, makeBearLeg());
  const legBR = makeLegPivot(0.15, 0.25, -0.17, makeBearLeg());
  bodyRoot.add(legFL, legFR, legBL, legBR);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0.24);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), white);
  head.scale.set(1.08, 0.96, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  const ears = [];
  [-1, 1].forEach((side) => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.19, 0.19, 0);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), black);
    ear.castShadow = true;
    ep.add(ear);
    headGroup.add(ep);
    ears.push(ep);

    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), black);
    patch.position.set(side * 0.1, 0.02, 0.19);
    patch.scale.set(0.9, 1.12, 0.45);
    patch.rotation.z = side * 0.22;
    headGroup.add(patch);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), MAT_SHINE);
    shine.position.set(side * 0.095, 0.04, 0.232);
    headGroup.add(shine);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), black);
  nose.position.set(0, -0.05, 0.24);
  headGroup.add(nose);
  bodyRoot.add(headGroup);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.34, -0.28);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), black);
  tailPivot.add(tail);
  bodyRoot.add(tailPivot);

  return {
    bodyRoot,
    parts: { gait: 'waddle', legs: [legFL, legFR, legBL, legBR], head: headGroup, tail: tailPivot, ears },
  };
}

// -------------------- 6. KAERU (Leaping Frog) --------------------
function buildKaeru(playerHex) {
  const bodyRoot = new THREE.Group();
  const green = mat(0x52b666, 0.38);
  const bellyMat = mat(0xe0f5be, 0.48);
  const white = mat(0xffffff, 0.2);
  const ribbonMat = mat(playerHex, 0.35);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), green);
  torso.position.set(0, 0.3, 0);
  torso.scale.set(1.08, 0.82, 1.15);
  torso.castShadow = true;
  bodyRoot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), bellyMat);
  belly.position.set(0, 0.23, 0.1);
  belly.scale.set(0.96, 0.72, 0.85);
  bodyRoot.add(belly);

  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.06), ribbonMat);
  bow.position.set(0, 0.28, 0.31);
  bodyRoot.add(bow);

  const makeFrogArm = () => {
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.14, 6, 8), green);
    a.position.y = -0.09;
    a.castShadow = true;
    return a;
  };
  const makeFrogHind = () => {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.14, 6, 8), green);
    thigh.rotation.x = 0.75;
    thigh.position.set(0, -0.04, -0.04);
    thigh.castShadow = true;
    g.add(thigh);
    const web = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), green);
    web.scale.set(1.1, 0.32, 1.4);
    web.position.set(0, -0.14, 0.04);
    g.add(web);
    return g;
  };
  const legFL = makeLegPivot(-0.18, 0.2, 0.18, makeFrogArm());
  const legFR = makeLegPivot(0.18, 0.2, 0.18, makeFrogArm());
  const legBL = makeLegPivot(-0.22, 0.18, -0.16, makeFrogHind());
  const legBR = makeLegPivot(0.22, 0.18, -0.16, makeFrogHind());
  bodyRoot.add(legFL, legFR, legBL, legBR);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.44, 0.1);
  [-1, 1].forEach((side) => {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), green);
    dome.position.set(side * 0.15, 0.12, 0.05);
    dome.castShadow = true;
    headGroup.add(dome);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.084, 12, 10), white);
    sclera.position.set(side * 0.15, 0.13, 0.12);
    headGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), MAT_EYE);
    pupil.position.set(side * 0.15, 0.13, 0.18);
    headGroup.add(pupil);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), MAT_SHINE);
    shine.position.set(side * 0.162, 0.15, 0.215);
    headGroup.add(shine);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), MAT_CHEEK);
    cheek.position.set(side * 0.21, -0.06, 0.17);
    headGroup.add(cheek);
  });
  bodyRoot.add(headGroup);

  return {
    bodyRoot,
    parts: { gait: 'frog', legs: [legFL, legFR, legBL, legBR], head: headGroup, belly },
  };
}

// -------------------- 7. KITSUNE (Japanese Fox) --------------------
function buildKitsune(playerHex) {
  const bodyRoot = new THREE.Group();
  const coat = mat(0xe86e2c);
  const cream = mat(0xfff7eb);
  const darkTip = mat(0x222026);
  const scarfMat = mat(playerHex, 0.34, 0.1);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.36, 8, 14), coat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.35, -0.02);
  torso.castShadow = true;
  bodyRoot.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), cream);
  chest.position.set(0, 0.35, 0.18);
  bodyRoot.add(chest);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.038, 8, 18), scarfMat);
  scarf.position.set(0, 0.44, 0.22);
  scarf.rotation.x = 0.48;
  bodyRoot.add(scarf);

  const makeFoxLeg = () => {
    const g = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.18, 6, 8), coat);
    leg.position.y = -0.1;
    leg.castShadow = true;
    g.add(leg);
    const sock = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), darkTip);
    sock.position.set(0, -0.22, 0.02);
    g.add(sock);
    return g;
  };
  const legFL = makeLegPivot(-0.11, 0.26, 0.17, makeFoxLeg());
  const legFR = makeLegPivot(0.11, 0.26, 0.17, makeFoxLeg());
  const legBL = makeLegPivot(-0.11, 0.26, -0.18, makeFoxLeg());
  const legBR = makeLegPivot(0.11, 0.26, -0.18, makeFoxLeg());
  bodyRoot.add(legFL, legFR, legBL, legBR);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.58, 0.27);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), coat);
  head.scale.set(1.06, 0.94, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Pointed white fox snout
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), cream);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.04, 0.24);
  headGroup.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), darkTip);
  nose.position.set(0, -0.02, 0.35);
  headGroup.add(nose);

  const ears = [];
  [-1, 1].forEach((side) => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.14, 0.18, 0.0);
    ep.rotation.z = -side * 0.22;
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.25, 4), coat);
    ear.position.y = 0.1;
    ear.castShadow = true;
    ep.add(ear);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.1, 4), darkTip);
    tip.position.y = 0.2;
    ep.add(tip);
    headGroup.add(ep);
    ears.push(ep);
  });
  addCuteEyes(headGroup, 0.03, 0.18, 0.095, 0.038);
  bodyRoot.add(headGroup);

  // Big Fluffy White-Tipped Fox Tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.39, -0.28);
  const tailBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 10), coat);
  tailBase.position.set(0, 0.16, -0.14);
  tailBase.rotation.x = -0.75;
  tailBase.castShadow = true;
  tailPivot.add(tailBase);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), cream);
  tailTip.position.set(0, 0.3, -0.3);
  tailPivot.add(tailTip);
  bodyRoot.add(tailPivot);

  return {
    bodyRoot,
    parts: { gait: 'quadruped', legs: [legFL, legFR, legBL, legBR], head: headGroup, tail: tailPivot, ears },
  };
}

// -------------------- 8. AHIRU (Cheerful Yellow Duck) --------------------
function buildAhiru(playerHex) {
  const bodyRoot = new THREE.Group();
  const yellow = mat(0xfad548, 0.44);
  const orange = mat(0xf28729, 0.35);
  const ribbonMat = mat(playerHex, 0.35);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), yellow);
  body.position.set(0, 0.39, -0.02);
  body.scale.set(0.95, 0.9, 1.24);
  body.castShadow = true;
  bodyRoot.add(body);

  const makeWebFoot = () => {
    const g = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.16, 8), orange);
    leg.position.y = -0.08;
    g.add(leg);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.18), orange);
    pad.position.set(0, -0.17, 0.04);
    g.add(pad);
    return g;
  };
  const legL = makeLegPivot(-0.12, 0.19, 0.02, makeWebFoot());
  const legR = makeLegPivot(0.12, 0.19, 0.02, makeWebFoot());
  bodyRoot.add(legL, legR);

  const wings = [];
  [-1, 1].forEach((side) => {
    const wp = new THREE.Group();
    wp.position.set(side * 0.24, 0.43, -0.02);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), yellow);
    wing.position.set(side * 0.05, -0.03, -0.02);
    wing.scale.set(0.42, 0.82, 1.28);
    wing.castShadow = true;
    wp.add(wing);
    bodyRoot.add(wp);
    wings.push(wp);
  });

  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.034, 8, 16), ribbonMat);
  ribbon.position.set(0, 0.56, 0.14);
  ribbon.rotation.x = Math.PI / 2.2;
  bodyRoot.add(ribbon);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.7, 0.16);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), yellow);
  head.castShadow = true;
  headGroup.add(head);

  // Broad Flat Duck Bill
  const bill = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.07, 0.2), orange);
  bill.position.set(0, -0.03, 0.23);
  headGroup.add(bill);
  addCuteEyes(headGroup, 0.05, 0.16, 0.1, 0.038);
  bodyRoot.add(headGroup);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.44, -0.32);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 6), yellow);
  tail.position.set(0, 0.06, -0.05);
  tail.rotation.x = -0.9;
  tailPivot.add(tail);
  bodyRoot.add(tailPivot);

  return {
    bodyRoot,
    parts: { gait: 'bird', legs: [legL, legR], head: headGroup, tail: tailPivot, wings },
  };
}

/**
 * Creates a ground-standing 3D Animal with zero Z-fighting ground ring & clickable hit tagging.
 */
export function createAnimalPawn(animalId, playerHex = '#D94436', playerId = '') {
  const root = new THREE.Group();
  const colorInt = new THREE.Color(playerHex);

  const groundRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.4, 28),
    new THREE.MeshBasicMaterial({
      color: colorInt,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  groundRing.rotation.x = -Math.PI / 2;
  groundRing.position.y = 0.025;
  root.add(groundRing);

  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.44, 0.56, 32),
    new THREE.MeshBasicMaterial({
      color: colorInt,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.03;
  aura.visible = false;
  root.add(aura);

  let built;
  switch (animalId) {
    case 'shiba':
      built = buildShiba(playerHex);
      break;
    case 'tori':
      built = buildTori(playerHex);
      break;
    case 'usagi':
      built = buildUsagi(playerHex);
      break;
    case 'panda':
      built = buildPanda(playerHex);
      break;
    case 'kaeru':
      built = buildKaeru(playerHex);
      break;
    case 'kitsune':
      built = buildKitsune(playerHex);
      break;
    case 'ahiru':
      built = buildAhiru(playerHex);
      break;
    case 'neko':
    default:
      built = buildNeko(playerHex);
      break;
  }

  built.bodyRoot.scale.setScalar(1.06);
  root.add(built.bodyRoot);

  // Tag every child mesh so raycaster immediately knows which player pawn was clicked!
  built.bodyRoot.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.pawnPlayerId = playerId;
    }
  });

  root.userData = {
    playerId,
    animalId,
    figure: built.bodyRoot,
    parts: built.parts,
    aura,
    groundRing,
    phase: Math.random() * Math.PI * 2,
    isActive: false,
    isMoving: false,
    moveCycle: 0,
    reaction: null, // { elapsed, duration }
  };

  return root;
}

/**
 * Triggers a lively species-specific reaction when the player clicks/pets the pawn!
 */
export function startAnimalReaction(pawn) {
  if (!pawn || pawn.userData.isMoving) return;
  pawn.userData.reaction = { elapsed: 0, duration: 0.92 };
}

/**
 * Animates each living animal: click reaction, locomotion gait, or idle living behavior.
 */
export function animateLivingAnimal(pawn, dt, t) {
  const ud = pawn.userData;
  const fig = ud.figure;
  const parts = ud.parts;
  if (!fig || !parts) return;

  const p = ud.phase;

  // 1. CLICK-TO-REACT BESPOKE SPECIES ANIMATION!
  if (ud.reaction && !ud.isMoving) {
    ud.reaction.elapsed += dt;
    const u = Math.min(ud.reaction.elapsed / ud.reaction.duration, 1);
    const id = ud.animalId;

    if (id === 'neko') {
      // Cat: playful crouch -> joyful pounce + 360° spin + wiggly upright tail!
      const hop = Math.sin(u * Math.PI);
      fig.position.y = hop * 0.65;
      fig.rotation.y = u * Math.PI * 2;
      fig.rotation.x = Math.sin(u * Math.PI * 2) * 0.25;
      if (parts.tail) parts.tail.rotation.z = Math.sin(u * Math.PI * 10) * 0.6;
      if (parts.legs) parts.legs.forEach((l, i) => { l.rotation.x = (i < 2 ? -0.7 : 0.7) * hop; });
    } else if (id === 'shiba') {
      // Shiba Dog: excited double happy hops + rapid wagging tail + playful head tilt!
      const hops = Math.abs(Math.sin(u * Math.PI * 2));
      fig.position.y = hops * 0.55;
      fig.rotation.z = Math.sin(u * Math.PI * 4) * 0.14;
      if (parts.head) parts.head.rotation.z = Math.sin(u * Math.PI * 2) * 0.35;
      if (parts.tail) parts.tail.rotation.z = Math.sin(u * Math.PI * 16) * 0.75;
      if (parts.legs) {
        parts.legs[0].rotation.x = -0.9 * hops;
        parts.legs[1].rotation.x = -0.9 * hops;
        parts.legs[2].rotation.x = 0.5 * hops;
        parts.legs[3].rotation.x = 0.5 * hops;
      }
    } else if (id === 'tori') {
      // Chicken: wing-flapping flutter jump + proud crowing beak pointed skyward!
      const flutter = Math.sin(u * Math.PI);
      fig.position.y = flutter * 0.75;
      if (parts.wings) {
        const flap = Math.abs(Math.sin(u * Math.PI * 10)) * 1.15;
        parts.wings[0].rotation.z = flap;
        parts.wings[1].rotation.z = -flap;
      }
      if (parts.head) {
        parts.head.rotation.x = -0.52 * flutter; // crowing upward!
        parts.head.position.z = 0.16 + 0.08 * flutter;
      }
      if (parts.legs) {
        parts.legs[0].rotation.x = Math.sin(u * Math.PI * 8) * 0.45;
        parts.legs[1].rotation.x = -Math.sin(u * Math.PI * 8) * 0.45;
      }
    } else if (id === 'usagi') {
      // Rabbit: joyful bunny "binky" high mid-air twist jump + wildly bouncing ears!
      const leap = Math.sin(u * Math.PI);
      fig.position.y = leap * 0.95;
      fig.rotation.y = Math.sin(u * Math.PI) * 0.85;
      fig.rotation.z = Math.sin(u * Math.PI * 2) * 0.25;
      if (parts.ears) {
        parts.ears[0].rotation.x = -0.55 * leap;
        parts.ears[1].rotation.x = 0.45 * leap;
      }
      if (parts.legs) {
        parts.legs[2].rotation.x = 0.95 * leap;
        parts.legs[3].rotation.x = 0.95 * leap;
      }
    } else if (id === 'panda') {
      // Panda: adorable chubby roly-poly sideways tumble + waving front paws!
      const bounce = Math.sin(u * Math.PI);
      fig.position.y = bounce * 0.42;
      fig.rotation.z = Math.sin(u * Math.PI * 2) * 0.55;
      if (parts.legs) {
        parts.legs[0].rotation.x = -1.2 * bounce;
        parts.legs[1].rotation.x = -1.2 * bounce;
      }
      if (parts.head) parts.head.rotation.y = Math.sin(u * Math.PI * 4) * 0.4;
    } else if (id === 'kitsune') {
      // Fox: playful spin-pounce + fluffy tail swoop!
      const hop = Math.sin(u * Math.PI);
      fig.position.y = hop * 0.72;
      fig.rotation.y = -u * Math.PI * 2;
      if (parts.tail) parts.tail.rotation.z = Math.sin(u * Math.PI * 12) * 0.65;
    } else if (id === 'ahiru') {
      // Duck: joyful wing-flapping waddle hop!
      const hops = Math.abs(Math.sin(u * Math.PI * 2));
      fig.position.y = hops * 0.52;
      fig.rotation.z = Math.sin(u * Math.PI * 4) * 0.24;
      if (parts.wings) {
        const flap = Math.abs(Math.sin(u * Math.PI * 10)) * 1.1;
        parts.wings[0].rotation.z = flap;
        parts.wings[1].rotation.z = -flap;
      }
    } else if (id === 'kaeru') {
      // Frog: huge springy frog jump + extended hind legs + puffed throat!
      const jump = Math.sin(u * Math.PI);
      fig.position.y = jump * 1.05;
      fig.rotation.x = -Math.cos(u * Math.PI) * 0.35;
      if (parts.legs) {
        parts.legs[2].rotation.x = 1.25 * jump;
        parts.legs[3].rotation.x = 1.25 * jump;
      }
      if (parts.belly) {
        const puff = 1 + Math.sin(u * Math.PI * 4) * 0.28;
        parts.belly.scale.set(0.96 * puff, 0.72 * puff, 0.85 * puff);
      }
    }

    if (u >= 1) {
      ud.reaction = null;
      fig.position.y = 0;
      fig.rotation.set(0, 0, 0);
      if (parts.belly) parts.belly.scale.set(0.96, 0.72, 0.85);
    }
    return;
  }

  // 2. MOVING LOCOMOTION GAIT
  if (ud.isMoving) {
    ud.moveCycle += dt * 16;
    const c = ud.moveCycle;

    if (parts.gait === 'quadruped' || parts.gait === 'waddle') {
      const [fl, fr, bl, br] = parts.legs;
      const amp = parts.gait === 'waddle' ? 0.55 : 0.72;
      fl.rotation.x = Math.sin(c) * amp;
      br.rotation.x = Math.sin(c) * amp;
      fr.rotation.x = -Math.sin(c) * amp;
      bl.rotation.x = -Math.sin(c) * amp;
      fig.rotation.z = parts.gait === 'waddle' ? Math.sin(c) * 0.16 : Math.sin(c) * 0.06;
      if (parts.tail) parts.tail.rotation.z = Math.sin(c * 1.4) * 0.45;
      if (parts.head) parts.head.rotation.x = Math.sin(c) * 0.1;
    } else if (parts.gait === 'bird') {
      const [l, r] = parts.legs;
      l.rotation.x = Math.sin(c * 1.1) * 0.7;
      r.rotation.x = -Math.sin(c * 1.1) * 0.7;
      if (parts.wings) {
        const flap = Math.abs(Math.sin(c * 1.3)) * 0.85;
        parts.wings[0].rotation.z = flap;
        parts.wings[1].rotation.z = -flap;
      }
      if (parts.head) parts.head.position.z = 0.16 + Math.sin(c * 1.1) * 0.06;
    } else if (parts.gait === 'hopper') {
      const [fl, fr, bl, br] = parts.legs;
      const leap = Math.sin(c * 0.85);
      fl.rotation.x = -0.45 + leap * 0.4;
      fr.rotation.x = -0.45 + leap * 0.4;
      bl.rotation.x = 0.55 - leap * 0.55;
      br.rotation.x = 0.55 - leap * 0.55;
      if (parts.ears) {
        parts.ears[0].rotation.x = -0.35 + leap * 0.25;
        parts.ears[1].rotation.x = -0.35 + leap * 0.25;
      }
    } else if (parts.gait === 'frog') {
      const [fl, fr, bl, br] = parts.legs;
      const ext = Math.sin(c * 0.85);
      fl.rotation.x = -0.4;
      fr.rotation.x = -0.4;
      bl.rotation.x = 0.75 + ext * 0.45;
      br.rotation.x = 0.75 + ext * 0.45;
    }
    return;
  }

  // 3. IDLE LIVING BEHAVIOR
  const breathe = Math.sin(t * 2.5 + p);
  fig.position.y = ud.isActive ? Math.abs(Math.sin(t * 3.6)) * 0.08 : 0;
  fig.scale.set(
    1.06 + breathe * 0.015,
    1.06 - breathe * 0.018,
    1.06 + breathe * 0.015
  );
  fig.rotation.z = ud.isActive ? Math.sin(t * 3.6) * 0.045 : 0;

  if (parts.legs) {
    parts.legs.forEach((leg) => { leg.rotation.x *= 0.82; });
  }
  if (parts.head) {
    parts.head.rotation.y = Math.sin(t * 1.1 + p * 2) * 0.22;
    parts.head.rotation.z = Math.sin(t * 0.85 + p) * 0.08;
    parts.head.rotation.x = Math.sin(t * 1.7 + p) * 0.06;
    if (parts.gait === 'bird') {
      parts.head.position.z = 0.16 + Math.max(0, Math.sin(t * 3.0 + p)) * 0.03;
    }
  }
  if (parts.tail) {
    const wagSpeed = ud.isActive ? 8.5 : 2.8;
    const wagAmp = ud.isActive ? 0.42 : 0.2;
    parts.tail.rotation.z = Math.sin(t * wagSpeed + p) * wagAmp;
  }
  if (parts.ears) {
    const twitch = Math.pow(Math.max(0, Math.sin(t * 1.9 + p)), 12) * 0.25;
    parts.ears[0].rotation.x = twitch;
    parts.ears[1].rotation.x = -twitch * 0.5;
  }
  if (parts.wings) {
    const ruffle = ud.isActive ? Math.abs(Math.sin(t * 4.5)) * 0.22 : 0.04;
    parts.wings[0].rotation.z = ruffle;
    parts.wings[1].rotation.z = -ruffle;
  }
  if (ud.isActive && ud.aura) {
    const s = 1 + Math.sin(t * 4.2) * 0.12;
    ud.aura.scale.set(s, s, 1);
    ud.aura.material.opacity = 0.6 + Math.sin(t * 4.2) * 0.3;
  }
}

export function getAnimalSvg(animalId) {
  switch (animalId) {
    case 'neko':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M8 14L10 5L16 11H20L26 5L28 14C30 16.5 30.5 20.5 29 24C27.2 28 23 30 18 30C13 30 8.8 28 7 24C5.5 20.5 6 16.5 8 14Z" fill="#F4B668"/>
        <path d="M10.5 12L11.3 8L14.5 11.2" fill="#F599AA"/>
        <path d="M25.5 12L24.7 8L21.5 11.2" fill="#F599AA"/>
        <circle cx="13.5" cy="19" r="2" fill="#1B2230"/>
        <circle cx="22.5" cy="19" r="2" fill="#1B2230"/>
        <path d="M16.5 22.5L18 24L19.5 22.5" stroke="#D96B78" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    case 'shiba':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M7 15L10 5L16 11H20L26 5L29 15C30.5 18.5 29.5 24 26.5 27C24 29.5 21 30 18 30C15 30 12 29.5 9.5 27C6.5 24 5.5 18.5 7 15Z" fill="#DE7D36"/>
        <path d="M10 23C10 19.5 13.5 18 18 18C22.5 18 26 19.5 26 23C26 27 22.5 29.5 18 29.5C13.5 29.5 10 27 10 23Z" fill="#FFF6E6"/>
        <circle cx="13.5" cy="17.5" r="1.9" fill="#1B2230"/>
        <circle cx="22.5" cy="17.5" r="1.9" fill="#1B2230"/>
        <ellipse cx="18" cy="22" rx="2.6" ry="2" fill="#1B2230"/>
      </svg>`;
    case 'tori':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M14 9C14 6.5 16 5 18 6C20 5 22 6.5 22 9" fill="#E34538"/>
        <circle cx="18" cy="20" r="10.5" fill="#FCF8F0"/>
        <circle cx="14" cy="18" r="1.9" fill="#1B2230"/>
        <circle cx="22" cy="18" r="1.9" fill="#1B2230"/>
        <path d="M15.2 21.5L18 25.5L20.8 21.5H15.2Z" fill="#F4A938"/>
      </svg>`;
    case 'usagi':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="10.5" y="3.5" width="5" height="14" rx="2.5" fill="#F7F1F5"/>
        <rect x="20.5" y="3.5" width="5" height="14" rx="2.5" fill="#F7F1F5"/>
        <rect x="12" y="6" width="2" height="9" rx="1" fill="#F599AA"/>
        <rect x="22" y="6" width="2" height="9" rx="1" fill="#F599AA"/>
        <circle cx="18" cy="22" r="9.5" fill="#F7F1F5"/>
        <circle cx="14.2" cy="20.5" r="1.9" fill="#1B2230"/>
        <circle cx="21.8" cy="20.5" r="1.9" fill="#1B2230"/>
        <circle cx="18" cy="23.5" r="1.6" fill="#F599AA"/>
      </svg>`;
    case 'panda':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="10" cy="11" r="4.2" fill="#1F222A"/>
        <circle cx="26" cy="11" r="4.2" fill="#1F222A"/>
        <circle cx="18" cy="20" r="10.5" fill="#F8F8F8"/>
        <ellipse cx="13.5" cy="19.5" rx="3.2" ry="4" transform="rotate(-14 13.5 19.5)" fill="#1F222A"/>
        <ellipse cx="22.5" cy="19.5" rx="3.2" ry="4" transform="rotate(14 22.5 19.5)" fill="#1F222A"/>
        <circle cx="14" cy="18.8" r="1.1" fill="#FFFFFF"/>
        <circle cx="22" cy="18.8" r="1.1" fill="#FFFFFF"/>
        <ellipse cx="18" cy="23.8" rx="2.4" ry="1.6" fill="#1F222A"/>
      </svg>`;
    case 'kaeru':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="#52B666"/>
        <circle cx="24" cy="12" r="5" fill="#52B666"/>
        <circle cx="12" cy="12" r="2.8" fill="#FFFFFF"/>
        <circle cx="24" cy="12" r="2.8" fill="#FFFFFF"/>
        <circle cx="12" cy="12" r="1.5" fill="#1B2230"/>
        <circle cx="24" cy="12" r="1.5" fill="#1B2230"/>
        <ellipse cx="18" cy="22" rx="11.5" ry="9" fill="#52B666"/>
        <ellipse cx="18" cy="25" rx="7.5" ry="4.5" fill="#E0F5BE"/>
        <path d="M13 21.5C15 23.5 21 23.5 23 21.5" stroke="#1B2230" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    case 'kitsune':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M7 14L10 4L16 11H20L26 4L29 14L18 30L7 14Z" fill="#E86E2C"/>
        <path d="M10 20L18 30L26 20L18 22L10 20Z" fill="#FFF7EB"/>
        <circle cx="13.5" cy="17.5" r="1.9" fill="#1B2230"/>
        <circle cx="22.5" cy="17.5" r="1.9" fill="#1B2230"/>
        <circle cx="18" cy="24" r="2" fill="#1B2230"/>
      </svg>`;
    case 'ahiru':
      return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="19" r="10.5" fill="#FAD548"/>
        <circle cx="14" cy="17" r="1.9" fill="#1B2230"/>
        <circle cx="22" cy="17" r="1.9" fill="#1B2230"/>
        <rect x="13" y="21" width="10" height="4.5" rx="2.2" fill="#F28729"/>
      </svg>`;
    default:
      return '';
  }
}
