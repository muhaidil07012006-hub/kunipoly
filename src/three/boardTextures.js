// ==========================================================================
// Crisp High-DPI Canvas Textures for 28 World Monopoly Tiles, Board Center & Dice
// ==========================================================================

import * as THREE from 'three';
import { COLOR_GROUPS } from '../data/boardData.js';

function drawFlag(ctx, flag, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.clip();

  if (flag.dir === 'h') {
    const sh = h / flag.colors.length;
    flag.colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y + i * sh, w, sh + 1);
    });
  } else if (flag.dir === 'v') {
    const sw = w / flag.colors.length;
    flag.colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(x + i * sw, y, sw + 1, h);
    });
  } else if (flag.dir === 'taegeuk') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, w, h);
    const cx = x + w / 2;
    const cy = y + h / 2;
    const r = Math.min(w, h) * 0.27;
    ctx.fillStyle = '#CD2E3A';
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#0047A0';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#182030';
    ctx.lineWidth = 4;
    [
      [x + 14, y + 12, x + 28, y + 20],
      [x + w - 28, y + 20, x + w - 14, y + 12],
      [x + 14, y + h - 12, x + 28, y + h - 20],
      [x + w - 28, y + h - 20, x + w - 14, y + h - 12],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
  } else if (flag.dir === 'circle') {
    ctx.fillStyle = flag.bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = flag.dot;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.29, 0, Math.PI * 2);
    ctx.fill();
  } else if (flag.dir === 'cross') {
    ctx.fillStyle = flag.bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = flag.fg;
    ctx.fillRect(x + w * 0.39, y + h * 0.14, w * 0.22, h * 0.72);
    ctx.fillRect(x + w * 0.16, y + h * 0.38, w * 0.68, h * 0.24);
  } else if (flag.dir === 'solid') {
    ctx.fillStyle = flag.bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = flag.star;
    ctx.beginPath();
    ctx.arc(x + w * 0.28, y + h * 0.38, h * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.strokeStyle = 'rgba(20, 26, 38, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.stroke();
}

export function createTileTexture(tile) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Warm clean World Monopoly ivory card background
  ctx.fillStyle = '#F7F3E8';
  ctx.fillRect(0, 0, size, size);

  // Subtle inner frame
  ctx.strokeStyle = 'rgba(25, 32, 46, 0.16)';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  if (tile.type === 'country') {
    const groupColor = COLOR_GROUPS[tile.group]?.color || '#3B82C4';

    // Top color band
    ctx.fillStyle = groupColor;
    ctx.fillRect(8, 8, size - 16, 48);

    // Subtle sheen line
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(8, 8, size - 16, 10);

    // Drawn Country Flag
    if (tile.flag) {
      drawFlag(ctx, tile.flag, 74, 72, 108, 68);
    }

    // Country Name (wraps neatly if long)
    ctx.fillStyle = '#182030';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = tile.name.length > 12 ? 23 : 27;
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(tile.name, size / 2, 174, size - 28);

    // Price pill
    ctx.fillStyle = '#1D2638';
    ctx.beginPath();
    ctx.roundRect(66, 200, 124, 36, 18);
    ctx.fill();

    ctx.fillStyle = '#F7F3E8';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`$${tile.price}`, size / 2, 219);
  } else if (tile.type === 'airport') {
    ctx.fillStyle = '#2B5E99';
    ctx.fillRect(8, 8, size - 16, 44);

    // Crisp vector airplane silhouette
    ctx.save();
    ctx.translate(size / 2, 106);
    ctx.fillStyle = '#2B5E99';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(9, -8);
    ctx.lineTo(36, 6);
    ctx.lineTo(36, 15);
    ctx.lineTo(9, 8);
    ctx.lineTo(7, 26);
    ctx.lineTo(18, 33);
    ctx.lineTo(18, 38);
    ctx.lineTo(0, 33);
    ctx.lineTo(-18, 38);
    ctx.lineTo(-18, 33);
    ctx.lineTo(-7, 26);
    ctx.lineTo(-9, 8);
    ctx.lineTo(-36, 15);
    ctx.lineTo(-36, 6);
    ctx.lineTo(-9, -8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#182030';
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(tile.name, size / 2, 174, size - 24);

    ctx.fillStyle = '#2B5E99';
    ctx.beginPath();
    ctx.roundRect(68, 200, 120, 36, 18);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`$${tile.price}`, size / 2, 224);
  } else {
    // Corners, Chance, Tax
    const accent = tile.accent || '#E04F3E';

    // Subtle colored border frame inside
    ctx.fillStyle = accent;
    ctx.fillRect(8, 8, size - 16, 22);

    // Center Emblem Circle
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(size / 2, 104, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFDF8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const badgeFont = tile.code.length > 2 ? 26 : 44;
    ctx.font = `800 ${badgeFont}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(tile.code, size / 2, 106);

    ctx.fillStyle = '#182030';
    ctx.font = '800 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(tile.name, size / 2, 180, size - 24);

    if (tile.sub) {
      ctx.fillStyle = '#536076';
      ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tile.sub, size / 2, 214, size - 24);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createCenterBoardTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Clean classic-modern world board felt/slate center
  const grad = ctx.createRadialGradient(size / 2, size / 2, 60, size / 2, size / 2, size * 0.7);
  grad.addColorStop(0, '#223149');
  grad.addColorStop(1, '#162133');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle world globe latitude/longitude compass lines
  ctx.strokeStyle = 'rgba(245, 240, 230, 0.08)';
  ctx.lineWidth = 3;
  [180, 280, 380].forEach((r) => {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(size / 2 + Math.cos(a) * 140, size / 2 + Math.sin(a) * 140);
    ctx.lineTo(size / 2 + Math.cos(a) * 420, size / 2 + Math.sin(a) * 420);
    ctx.stroke();
  }

  // Outer brass inlay border
  ctx.strokeStyle = 'rgba(233, 168, 59, 0.45)';
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, size - 56, size - 56);

  // Stylized brand banner
  ctx.save();
  ctx.translate(size / 2, size / 2 - 220);
  ctx.fillStyle = '#E04F3E';
  ctx.beginPath();
  ctx.roundRect(-210, -48, 420, 96, 18);
  ctx.fill();
  ctx.strokeStyle = '#F5F0E6';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 52px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KUNIPOLY', 0, 2);
  ctx.restore();

  // Subtitle
  ctx.fillStyle = 'rgba(245, 240, 230, 0.62)';
  ctx.textAlign = 'center';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('WORLD COUNTRIES EDITION', size / 2, size / 2 - 142);

  // Decorative Card Deck Silhouettes (Kesempatan & Takdir)
  const drawDeckSlot = (cx, cy, label, color) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(10, 14, 22, 0.35)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-105, -62, 210, 124, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0);
    ctx.restore();
  };

  drawDeckSlot(size / 2 - 220, size / 2 + 230, 'KESEMPATAN', '#E9A83B');
  drawDeckSlot(size / 2 + 220, size / 2 + 230, 'KARTU TAKDIR', '#E04F3E');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createDiceMaterials() {
  // BoxGeometry face order: [+x, -x, +y, -y, +z, -z]
  // Assign opposite faces summing to 7: +x=3, -x=4, +y=1, -y=6, +z=2, -z=5
  const faceNumbers = [3, 4, 1, 6, 2, 5];

  const pipCoords = {
    1: [[0.5, 0.5]],
    2: [[0.28, 0.28], [0.72, 0.72]],
    3: [[0.26, 0.26], [0.5, 0.5], [0.74, 0.74]],
    4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
    5: [[0.26, 0.26], [0.74, 0.26], [0.5, 0.5], [0.26, 0.74], [0.74, 0.74]],
    6: [[0.28, 0.24], [0.72, 0.24], [0.28, 0.5], [0.72, 0.5], [0.28, 0.76], [0.72, 0.76]],
  };

  return faceNumbers.map((num) => {
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#FBF7EE';
    ctx.fillRect(0, 0, 160, 160);
    ctx.strokeStyle = 'rgba(20, 26, 38, 0.14)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 152, 152);

    // Traditional Japanese-style bold red pip for 1!
    ctx.fillStyle = num === 1 ? '#D93B30' : '#1B2230';
    const radius = num === 1 ? 22 : 14;
    pipCoords[num].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px * 160, py * 160, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.28, metalness: 0.04 });
  });
}
