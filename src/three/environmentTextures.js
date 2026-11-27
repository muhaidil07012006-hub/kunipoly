// ==========================================================================
// Procedural Realistic PBR Textures for Kyoto Courtyard Sanctuary
// Hinoki Wood Veranda, Kyoto Stone Paving, Raked Zen Gravel (Karesansui),
// Hand-Painted Alpha Sakura Blossom Clusters, Cherry Bark, Pond Water & Roof Tiles
// ==========================================================================

import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

/**
 * Natural Kyoto Hinoki / Cedar Veranda Wooden Deck Planks
 */
export function createHinokiDeckTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#9C734B';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const toneShift = (row % 3 - 1) * 8;
    ctx.fillStyle = `rgb(${156 + toneShift}, ${115 + toneShift}, ${75 + toneShift})`;
    ctx.fillRect(0, y, 512, plankH);

    // Subtle organic wood fibers
    for (let g = 0; g < 22; g++) {
      ctx.fillStyle = g % 2 === 0 ? 'rgba(65, 38, 18, 0.08)' : 'rgba(225, 190, 145, 0.09)';
      ctx.fillRect(0, y + Math.random() * plankH, 512, 1.5 + Math.random() * 2.5);
    }

    // Plank seam line
    ctx.fillStyle = 'rgba(42, 24, 12, 0.45)';
    ctx.fillRect(0, y, 512, 2.5);

    // Staggered vertical plank joint
    const jointX = ((row * 173 + 90) % 440) + 36;
    ctx.fillRect(jointX, y, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Weathered Kyoto Flagstone & Courtyard Paving with subtle moss seams
 */
export function createKyotoStoneTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  // Mossy mortar base
  ctx.fillStyle = '#5B6854';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 6;
  const cols = 4;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset + 4;
      const y = r * rh + 4;
      const w = cw - 8;
      const h = rh - 8;
      const shade = 136 + Math.floor(Math.sin(r * 7 + col * 13) * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 8})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();

      // Subtle mineral speckles
      for (let s = 0; s < 16; s++) {
        ctx.fillStyle = s % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,36,44,0.09)';
        ctx.fillRect(x + Math.random() * w, y + Math.random() * h, 3, 3);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Authentic Raked White Zen Gravel Garden (Karesansui) with wave grooves
 */
export function createZenGravelTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#DFDBD0';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle fine stone grit
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 125, 115, 0.16)' : 'rgba(255, 255, 252, 0.25)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Parallel raked wave grooves
  for (let y = 8; y < 512; y += 16) {
    ctx.strokeStyle = 'rgba(120, 116, 108, 0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const wy = y + Math.sin((x / 512) * Math.PI * 4) * 5;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 253, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const wy = y + 3 + Math.sin((x / 512) * Math.PI * 4) * 5;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Shimmering Translucent Kyoto Koi Pond Water Texture (with soft caustics)
 */
export function createPondWaterTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  const g = ctx.createRadialGradient(256, 256, 30, 256, 256, 340);
  g.addColorStop(0, '#2B7296');
  g.addColorStop(0.6, '#1E5A7A');
  g.addColorStop(1, '#15425C');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunlit caustic water ripples
  ctx.strokeStyle = 'rgba(175, 232, 255, 0.14)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 45; i++) {
    const cx = Math.random() * 512;
    const cy = Math.random() * 512;
    const r = 14 + Math.random() * 48;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.65, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Hand-Painted Alpha-Blended Sakura Blossom Cluster Texture!
 * Used on overlapping foliage cards around real branching limbs so Sakura trees
 * look delicate, airy, and botanical — NEVER like fuzzy cotton balls!
 */
export function createSakuraClusterTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  const drawFlower = (cx, cy, radius, petalCol, centerCol) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.random() * Math.PI * 2);
    for (let p = 0; p < 5; p++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.fillStyle = petalCol;
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.62, radius * 0.36, radius * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = centerCol;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Delicate dark twig peeking inside cluster
  ctx.strokeStyle = 'rgba(72, 46, 38, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(45, 210);
  ctx.quadraticCurveTo(125, 130, 195, 60);
  ctx.moveTo(118, 138);
  ctx.lineTo(75, 78);
  ctx.stroke();

  // Layered bouquet of 22 crisp 5-petal sakura blossoms!
  const palettes = [
    ['#FFD9E5', '#E86E96'],
    ['#FFC2D6', '#D95B84'],
    ['#FFEBF2', '#F28FB0'],
    ['#F7A8C2', '#C94D76'],
  ];

  for (let i = 0; i < 26; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * 78;
    const fx = 128 + Math.cos(angle) * dist;
    const fy = 128 + Math.sin(angle) * dist;
    const r = 16 + Math.random() * 14;
    const [pCol, cCol] = palettes[i % palettes.length];
    drawFlower(fx, fy, r, pCol, cCol);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Delicate Pointed Bamboo Leaf Spray Texture (Alpha-Blended)
 * Replaces cone hats on bamboo with real feathery bamboo leaves!
 */
export function createBambooLeafTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  ctx.strokeStyle = '#3D6E3B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, 180);
  ctx.quadraticCurveTo(120, 135, 224, 90);
  ctx.stroke();

  const drawLeaf = (x, y, len, angle, col) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -13, len, 0);
    ctx.quadraticCurveTo(len * 0.45, 13, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const greens = ['#4D9149', '#62AA56', '#3B7A3B', '#72BD63'];
  const spots = [
    [60, 162, 82, -0.65], [64, 160, 74, 0.32],
    [104, 142, 92, -0.82], [108, 140, 84, 0.25], [102, 144, 70, -0.22],
    [152, 122, 90, -0.75], [156, 120, 82, 0.18], [150, 124, 76, -0.3],
    [192, 102, 74, -0.58], [194, 102, 68, 0.12],
  ];
  spots.forEach(([x, y, l, a], idx) => {
    drawLeaf(x, y, l, a, greens[idx % greens.length]);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dark Kyoto Cherry Bark Texture
 */
export function createCherryBarkTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#4A342E';
  ctx.fillRect(0, 0, 256, 256);

  // Characteristic horizontal lenticel bands of Japanese Sakura bark!
  for (let i = 0; i < 95; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 18, 15, 0.42)' : 'rgba(116, 86, 76, 0.34)';
    ctx.fillRect(Math.random() * 220, Math.random() * 256, 16 + Math.random() * 42, 2 + Math.random() * 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Authentic Curved Kyoto Kawara Roof Tile Texture
 */
export function createRoofTileTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#2B3442';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 24) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = 'rgba(10, 14, 20, 0.45)';
    ctx.fillRect(x + 18, 0, 5, 256);
  }
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.38)';
    ctx.fillRect(0, y, 256, 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}
