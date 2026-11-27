// ==========================================================================
// Illustrated Country Landmark Artwork (18 Iconic Scenes) + Crisp Board & Dice Textures
// ==========================================================================

import * as THREE from 'three';
import { COLOR_GROUPS } from '../data/boardData.js';

const artUrlCache = new Map();

/**
 * Draws a rich, colorful miniature landmark scene for each of the 18 countries
 * (instead of plain country flags!).
 */
export function drawCountryLandmark(ctx, code, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.clip();
  ctx.translate(x, y);

  const sky = (c1, c2) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };

  switch (code) {
    case 'ID': {
      // Borobudur temple stupa + palm silhouette at golden sunset
      sky('#FF9B54', '#FFE194');
      ctx.fillStyle = '#FFF2C6';
      ctx.beginPath(); ctx.arc(w * 0.76, h * 0.3, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3B6E52';
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      // Stepped Borobudur tiers
      ctx.fillStyle = '#4A4340';
      ctx.fillRect(w * 0.2, h * 0.64, w * 0.6, h * 0.14);
      ctx.fillRect(w * 0.3, h * 0.5, w * 0.4, h * 0.15);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.48, 13, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(w * 0.48, h * 0.24, 4, 15);
      // Side mini stupas
      [0.34, 0.66].forEach((px) => {
        ctx.beginPath(); ctx.arc(w * px, h * 0.5, 6, Math.PI, 0); ctx.fill();
      });
      break;
    }

    case 'TH': {
      // Golden Wat Arun / Thai spire temple on river
      sky('#56A3D9', '#FAD4A6');
      ctx.fillStyle = '#2B7DA8';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#E5A93C';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.12);
      ctx.lineTo(w * 0.64, h * 0.76);
      ctx.lineTo(w * 0.36, h * 0.76);
      ctx.closePath();
      ctx.fill();
      // Tiered eaves
      ctx.fillStyle = '#C64132';
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h * 0.76);
      ctx.lineTo(w * 0.36, h * 0.56);
      ctx.lineTo(w * 0.64, h * 0.56);
      ctx.lineTo(w * 0.76, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F7D26A';
      ctx.fillRect(w * 0.43, h * 0.58, w * 0.14, h * 0.18);
      break;
    }

    case 'SG': {
      // Marina Bay Sands 3 towers + skyboat + blue bay
      sky('#4A90D9', '#B8E0F6');
      ctx.fillStyle = '#1E6B9E';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#EBF2F7';
      [0.24, 0.45, 0.66].forEach((px) => {
        ctx.fillRect(w * px, h * 0.36, w * 0.11, h * 0.42);
      });
      // SkyPark boat roof
      ctx.fillStyle = '#2E4765';
      ctx.beginPath();
      ctx.roundRect(w * 0.14, h * 0.27, w * 0.74, h * 0.11, 8);
      ctx.fill();
      ctx.fillStyle = '#6BD48E';
      ctx.fillRect(w * 0.2, h * 0.25, w * 0.6, 4);
      break;
    }

    case 'KR': {
      // N Seoul Tower + Hanok roof + pink cherry blooms
      sky('#7CB2E8', '#FBD6DF');
      ctx.fillStyle = '#4B7D59';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.92, w * 0.6, h * 0.32, 0, Math.PI, 0);
      ctx.fill();
      // Tower
      ctx.fillStyle = '#F6F7FA';
      ctx.fillRect(w * 0.47, h * 0.28, w * 0.06, h * 0.44);
      ctx.fillStyle = '#D94B4B';
      ctx.fillRect(w * 0.41, h * 0.26, w * 0.18, h * 0.1);
      ctx.fillStyle = '#2A3548';
      ctx.fillRect(w * 0.49, h * 0.1, 3, h * 0.17);
      // Blossom dots
      ctx.fillStyle = '#F7A1B8';
      [[0.2, 0.68], [0.28, 0.63], [0.76, 0.66], [0.82, 0.72]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(w * px, h * py, 7, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }

    case 'CN': {
      // Great Wall winding over hills + Red Pavilion
      sky('#7FB6E6', '#FBE2B4');
      ctx.fillStyle = '#538D5B';
      ctx.beginPath(); ctx.ellipse(w * 0.25, h * 0.9, w * 0.48, h * 0.36, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#3F7649';
      ctx.beginPath(); ctx.ellipse(w * 0.75, h * 0.92, w * 0.5, h * 0.42, 0, Math.PI, 0); ctx.fill();
      // Winding wall
      ctx.strokeStyle = '#E5DAC3';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.8);
      ctx.quadraticCurveTo(w * 0.48, h * 0.46, w * 0.88, h * 0.62);
      ctx.stroke();
      // Watchtower
      ctx.fillStyle = '#D4C2A1';
      ctx.fillRect(w * 0.42, h * 0.36, w * 0.18, h * 0.22);
      ctx.fillStyle = '#C93A2B';
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.37);
      ctx.lineTo(w * 0.51, h * 0.23);
      ctx.lineTo(w * 0.66, h * 0.37);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'JP': {
      // Mount Fuji + Red Torii Gate + Sakura
      sky('#75B4EE', '#FFD8D0');
      ctx.fillStyle = '#3A5885';
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.85);
      ctx.lineTo(w * 0.5, h * 0.2);
      ctx.lineTo(w * 0.9, h * 0.85);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.43);
      ctx.lineTo(w * 0.5, h * 0.2);
      ctx.lineTo(w * 0.64, h * 0.43);
      ctx.lineTo(w * 0.55, h * 0.39);
      ctx.lineTo(w * 0.5, h * 0.45);
      ctx.lineTo(w * 0.45, h * 0.39);
      ctx.closePath();
      ctx.fill();
      // Mini Torii Gate
      ctx.fillStyle = '#D93E30';
      ctx.fillRect(w * 0.34, h * 0.58, 5, h * 0.3);
      ctx.fillRect(w * 0.62, h * 0.58, 5, h * 0.3);
      ctx.fillRect(w * 0.28, h * 0.55, w * 0.44, 6);
      ctx.fillRect(w * 0.32, h * 0.66, w * 0.36, 4);
      break;
    }

    case 'IT': {
      // Colosseum arches under sunny Tuscan sky
      sky('#6DB3E8', '#FCE4B0');
      ctx.fillStyle = '#6A9454';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#DFC39B';
      ctx.beginPath();
      ctx.roundRect(w * 0.14, h * 0.32, w * 0.72, h * 0.48, 8);
      ctx.fill();
      // Stepped broken top
      ctx.fillStyle = '#6DB3E8';
      ctx.fillRect(w * 0.55, h * 0.28, w * 0.35, h * 0.14);
      // Arches
      ctx.fillStyle = '#755B40';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          if (r === 0 && c >= 2) continue;
          ctx.beginPath();
          ctx.arc(w * (0.24 + c * 0.17), h * (0.48 + r * 0.2), 6, Math.PI, 0);
          ctx.fillRect(w * (0.24 + c * 0.17) - 6, h * (0.48 + r * 0.2), 12, 9);
          ctx.fill();
        }
      }
      break;
    }

    case 'FR': {
      // Eiffel Tower against golden-lavender Paris sky
      sky('#6E8CE0', '#FBC2B5');
      ctx.fillStyle = '#4B7D56';
      ctx.fillRect(0, h * 0.82, w, h * 0.18);
      ctx.strokeStyle = '#3B4254';
      ctx.fillStyle = '#3B4254';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.1);
      ctx.quadraticCurveTo(w * 0.46, h * 0.55, w * 0.24, h * 0.84);
      ctx.lineTo(w * 0.35, h * 0.84);
      ctx.quadraticCurveTo(w * 0.5, h * 0.62, w * 0.65, h * 0.84);
      ctx.lineTo(w * 0.76, h * 0.84);
      ctx.quadraticCurveTo(w * 0.54, h * 0.55, w * 0.5, h * 0.1);
      ctx.fill();
      ctx.fillRect(w * 0.34, h * 0.58, w * 0.32, 5);
      ctx.fillRect(w * 0.4, h * 0.4, w * 0.2, 4);
      break;
    }

    case 'DE': {
      // Fairytale Neuschwanstein Castle spires in Bavarian Alps
      sky('#69A6E3', '#DCEEFF');
      ctx.fillStyle = '#4F8054';
      ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.94, w * 0.62, h * 0.34, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#F5F2EB';
      ctx.fillRect(w * 0.24, h * 0.44, w * 0.52, h * 0.38);
      ctx.fillRect(w * 0.2, h * 0.34, w * 0.14, h * 0.48);
      ctx.fillRect(w * 0.64, h * 0.28, w * 0.14, h * 0.54);
      // Blue castle roofs
      ctx.fillStyle = '#2B5B9A';
      [[0.27, 0.34, 14, 18], [0.5, 0.44, 24, 16], [0.71, 0.28, 14, 20]].forEach(([px, py, rw, rh]) => {
        ctx.beginPath();
        ctx.moveTo(w * px - rw / 2, h * py);
        ctx.lineTo(w * px, h * py - rh);
        ctx.lineTo(w * px + rw / 2, h * py);
        ctx.closePath();
        ctx.fill();
      });
      break;
    }

    case 'NL': {
      // Dutch Windmill + vibrant Tulip fields
      sky('#6BB5EC', '#D6EEFF');
      ctx.fillStyle = '#56A45C';
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
      // Tulip rows
      ['#E84A5F', '#F7C948', '#E84A5F'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, h * (0.76 + i * 0.08), w, 5);
      });
      // Mill tower
      ctx.fillStyle = '#A85C3A';
      ctx.beginPath();
      ctx.moveTo(w * 0.38, h * 0.72);
      ctx.lineTo(w * 0.44, h * 0.3);
      ctx.lineTo(w * 0.56, h * 0.3);
      ctx.lineTo(w * 0.62, h * 0.72);
      ctx.closePath();
      ctx.fill();
      // Blades
      ctx.strokeStyle = '#FAF5E8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h * 0.14); ctx.lineTo(w * 0.76, h * 0.52);
      ctx.moveTo(w * 0.76, h * 0.14); ctx.lineTo(w * 0.24, h * 0.52);
      ctx.stroke();
      break;
    }

    case 'CH': {
      // Matterhorn snowy alpine peak + cozy wooden chalet
      sky('#5FA2E3', '#CFE8FC');
      ctx.fillStyle = '#6E829E';
      ctx.beginPath();
      ctx.moveTo(w * 0.06, h * 0.8);
      ctx.lineTo(w * 0.48, h * 0.14);
      ctx.lineTo(w * 0.92, h * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.42);
      ctx.lineTo(w * 0.48, h * 0.14);
      ctx.lineTo(w * 0.62, h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4E9A5A';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      // Chalet
      ctx.fillStyle = '#8C4E32';
      ctx.fillRect(w * 0.58, h * 0.62, w * 0.24, h * 0.18);
      ctx.fillStyle = '#D93B30';
      ctx.beginPath();
      ctx.moveTo(w * 0.54, h * 0.62);
      ctx.lineTo(w * 0.7, h * 0.49);
      ctx.lineTo(w * 0.86, h * 0.62);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'GB': {
      // Big Ben Clock Tower + Thames + Red Bus
      sky('#74A4D8', '#E9D6C5');
      ctx.fillStyle = '#33658A';
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
      // Big Ben
      ctx.fillStyle = '#D4AF7A';
      ctx.fillRect(w * 0.38, h * 0.26, w * 0.24, h * 0.56);
      ctx.fillStyle = '#324256';
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.26);
      ctx.lineTo(w * 0.5, h * 0.08);
      ctx.lineTo(w * 0.64, h * 0.26);
      ctx.closePath();
      ctx.fill();
      // Clock face
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 10, 0, Math.PI * 2); ctx.fill();
      // Red London bus
      ctx.fillStyle = '#D62828';
      ctx.beginPath(); ctx.roundRect(w * 0.1, h * 0.66, w * 0.26, h * 0.14, 3); ctx.fill();
      break;
    }

    case 'BR': {
      // Christ the Redeemer on green Corcovado peak + golden Rio bay
      sky('#57B4E8', '#FCE09B');
      ctx.fillStyle = '#1D84B5';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#2E8B57';
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.84);
      ctx.quadraticCurveTo(w * 0.5, h * 0.32, w * 0.88, h * 0.84);
      ctx.closePath();
      ctx.fill();
      // Statue silhouette
      ctx.fillStyle = '#F7F4EC';
      ctx.fillRect(w * 0.47, h * 0.22, w * 0.06, h * 0.32);
      ctx.fillRect(w * 0.32, h * 0.29, w * 0.36, h * 0.06);
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.19, 4.5, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'CA': {
      // Banff Turquoise Lake + Pines + Crimson Maple Leaf
      sky('#69ACE8', '#D7EEFF');
      ctx.fillStyle = '#537391';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.7); ctx.lineTo(w * 0.32, h * 0.22); ctx.lineTo(w * 0.62, h * 0.7);
      ctx.moveTo(w * 0.42, h * 0.7); ctx.lineTo(w * 0.76, h * 0.28); ctx.lineTo(w, h * 0.7);
      ctx.fill();
      ctx.fillStyle = '#28A9B8';
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
      // Red Maple Leaf emblem
      ctx.fillStyle = '#D92B2B';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.48, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.36);
      ctx.lineTo(w * 0.55, h * 0.46);
      ctx.lineTo(w * 0.61, h * 0.46);
      ctx.lineTo(w * 0.56, h * 0.53);
      ctx.lineTo(w * 0.5, h * 0.6);
      ctx.lineTo(w * 0.44, h * 0.53);
      ctx.lineTo(w * 0.39, h * 0.46);
      ctx.lineTo(w * 0.45, h * 0.46);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'US': {
      // Statue of Liberty torch + Manhattan skyline
      sky('#5F9CE0', '#FFD3A5');
      ctx.fillStyle = '#2E628E';
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
      // Skyline buildings
      ctx.fillStyle = '#3B4F6B';
      ctx.fillRect(w * 0.1, h * 0.48, w * 0.12, h * 0.34);
      ctx.fillRect(w * 0.24, h * 0.36, w * 0.11, h * 0.46);
      ctx.fillRect(w * 0.74, h * 0.44, w * 0.14, h * 0.38);
      // Statue of Liberty (mint copper)
      ctx.fillStyle = '#6BC4A6';
      ctx.fillRect(w * 0.45, h * 0.42, w * 0.14, h * 0.4);
      ctx.beginPath(); ctx.arc(w * 0.52, h * 0.36, 9, 0, Math.PI * 2); ctx.fill();
      // Raised torch arm
      ctx.fillRect(w * 0.58, h * 0.18, 5, h * 0.24);
      ctx.fillStyle = '#F7B733';
      ctx.beginPath(); ctx.arc(w * 0.605, h * 0.15, 6, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'EG': {
      // Pyramids of Giza under warm desert sun
      sky('#F59D47', '#FFE5A8');
      ctx.fillStyle = '#FFF7D6';
      ctx.beginPath(); ctx.arc(w * 0.78, h * 0.26, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0AE60';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      // Pyramids
      ctx.fillStyle = '#C98F3B';
      ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.78); ctx.lineTo(w * 0.36, h * 0.32); ctx.lineTo(w * 0.64, h * 0.78); ctx.fill();
      ctx.fillStyle = '#E2AA52';
      ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.32); ctx.lineTo(w * 0.48, h * 0.78); ctx.lineTo(w * 0.64, h * 0.78); ctx.fill();
      ctx.fillStyle = '#B57B2E';
      ctx.beginPath(); ctx.moveTo(w * 0.48, h * 0.8); ctx.lineTo(w * 0.72, h * 0.44); ctx.lineTo(w * 0.94, h * 0.8); ctx.fill();
      break;
    }

    case 'AU': {
      // Sydney Opera House gleaming white sails + harbor
      sky('#56A8E8', '#C9ECFF');
      ctx.fillStyle = '#1E73B8';
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      ctx.fillStyle = '#FFFFFF';
      [[0.18, 0.74, 0.34, 0.24, 0.46, 0.74], [0.38, 0.74, 0.56, 0.2, 0.7, 0.74], [0.6, 0.74, 0.76, 0.38, 0.88, 0.74]].forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.beginPath();
        ctx.moveTo(w * x1, h * y1);
        ctx.quadraticCurveTo(w * x1, h * y2, w * x2, h * y2);
        ctx.lineTo(w * x3, h * y3);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = '#D9C5A0';
      ctx.fillRect(w * 0.14, h * 0.71, w * 0.76, 5);
      break;
    }

    case 'AE':
    default: {
      // Burj Khalifa needle skyscraper + golden Dubai sunset
      sky('#5674B8', '#FBB677');
      ctx.fillStyle = '#D9A760';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      // Burj Khalifa stepped spire
      ctx.fillStyle = '#DCEBF7';
      ctx.fillRect(w * 0.485, h * 0.08, w * 0.03, h * 0.72);
      ctx.fillRect(w * 0.45, h * 0.26, w * 0.1, h * 0.54);
      ctx.fillRect(w * 0.41, h * 0.44, w * 0.18, h * 0.36);
      ctx.fillRect(w * 0.36, h * 0.62, w * 0.28, h * 0.18);
      // Side towers
      ctx.fillStyle = '#6C84A6';
      ctx.fillRect(w * 0.14, h * 0.52, w * 0.14, h * 0.28);
      ctx.fillRect(w * 0.72, h * 0.56, w * 0.14, h * 0.24);
      break;
    }
  }

  // Tiny subtle country code badge at top-left of illustration
  ctx.fillStyle = 'rgba(20, 26, 38, 0.68)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 30, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, 21, 15.5);

  ctx.restore();

  // Crisp outer frame
  ctx.strokeStyle = 'rgba(24, 32, 48, 0.2)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.stroke();
}

/**
 * Returns a cached PNG Data URL of the country landmark illustration for use in Buy Modal & Inspector.
 */
export function getCountryArtDataUrl(code) {
  if (!code) return '';
  if (artUrlCache.has(code)) return artUrlCache.get(code);
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 170;
  const ctx = c.getContext('2d');
  drawCountryLandmark(ctx, code, 2, 2, 316, 166);
  const url = c.toDataURL('image/png');
  artUrlCache.set(code, url);
  return url;
}

export function createTileTexture(tile) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Bright, crisp ivory card background for effortless legibility
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(25, 34, 52, 0.16)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  if (tile.type === 'country') {
    const groupColor = COLOR_GROUPS[tile.group]?.color || '#3B82C4';

    // Top group color header
    ctx.fillStyle = groupColor;
    ctx.fillRect(8, 8, size - 16, 40);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(8, 8, size - 16, 9);

    // Rich Landmark Illustration instead of plain flag!
    drawCountryLandmark(ctx, tile.code, 26, 56, 204, 100);

    // Country Name
    ctx.fillStyle = '#182234';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = tile.name.length > 12 ? 22 : 26;
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(tile.name, size / 2, 180, size - 24);

    // Price pill
    ctx.fillStyle = '#1E2A3F';
    ctx.beginPath();
    ctx.roundRect(66, 202, 124, 36, 18);
    ctx.fill();

    ctx.fillStyle = '#FFFDF7';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`$${tile.price}`, size / 2, 221);
  } else if (tile.type === 'airport') {
    ctx.fillStyle = '#2A6BB3';
    ctx.fillRect(8, 8, size - 16, 40);

    // Illustrated sunny airport sky badge
    const g = ctx.createLinearGradient(0, 56, 0, 152);
    g.addColorStop(0, '#62B0F0');
    g.addColorStop(1, '#DFF1FF');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(26, 56, 204, 96, 10); ctx.fill();

    ctx.save();
    ctx.translate(size / 2, 104);
    ctx.fillStyle = '#1C4B82';
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(9, -8);
    ctx.lineTo(36, 6);
    ctx.lineTo(36, 15);
    ctx.lineTo(9, 8);
    ctx.lineTo(7, 25);
    ctx.lineTo(18, 32);
    ctx.lineTo(18, 37);
    ctx.lineTo(0, 32);
    ctx.lineTo(-18, 37);
    ctx.lineTo(-18, 32);
    ctx.lineTo(-7, 25);
    ctx.lineTo(-9, 8);
    ctx.lineTo(-36, 15);
    ctx.lineTo(-36, 6);
    ctx.lineTo(-9, -8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#182234';
    ctx.textAlign = 'center';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(tile.name, size / 2, 180, size - 22);

    ctx.fillStyle = '#2A6BB3';
    ctx.beginPath(); ctx.roundRect(68, 202, 120, 36, 18); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`$${tile.price}`, size / 2, 226);
  } else {
    const accent = tile.accent || '#E04F3E';
    ctx.fillStyle = accent;
    ctx.fillRect(8, 8, size - 16, 22);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(size / 2, 104, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFDF8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const badgeFont = tile.code.length > 2 ? 26 : 46;
    ctx.font = `800 ${badgeFont}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(tile.code, size / 2, 106);

    ctx.fillStyle = '#182234';
    ctx.font = '800 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(tile.name, size / 2, 182, size - 22);

    if (tile.sub) {
      ctx.fillStyle = '#4A576E';
      ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tile.sub, size / 2, 215, size - 22);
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

  // Brighter, clear warm slate-cream world board center
  const grad = ctx.createRadialGradient(size / 2, size / 2, 60, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, '#F7F1E3');
  grad.addColorStop(1, '#E6DBC4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle compass rings
  ctx.strokeStyle = 'rgba(38, 52, 76, 0.1)';
  ctx.lineWidth = 3;
  [180, 290, 390].forEach((r) => {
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

  // Brass double border
  ctx.strokeStyle = '#C9963D';
  ctx.lineWidth = 10;
  ctx.strokeRect(26, 26, size - 52, size - 52);

  // Brand emblem
  ctx.save();
  ctx.translate(size / 2, size / 2 - 225);
  ctx.fillStyle = '#D94436';
  ctx.beginPath();
  ctx.roundRect(-210, -48, 420, 96, 18);
  ctx.fill();
  ctx.strokeStyle = '#FFFDF7';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 52px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KUNIPOLY', 0, 2);
  ctx.restore();

  ctx.fillStyle = '#4B5A73';
  ctx.textAlign = 'center';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('WORLD LANDMARK EDITION', size / 2, size / 2 - 144);

  // Visible Deck Slots on the Board Center
  const drawDeckSlot = (cx, cy, label, bg, border) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-115, -66, 230, 132, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = border;
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0);
    ctx.restore();
  };

  drawDeckSlot(size / 2 - 225, size / 2 + 235, 'KESEMPATAN', '#FFF6DF', '#D98E1F');
  drawDeckSlot(size / 2 + 225, size / 2 + 235, 'KARTU TAKDIR', '#FDECE9', '#D94436');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createDiceMaterials() {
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

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 160, 160);
    ctx.strokeStyle = 'rgba(20, 26, 38, 0.16)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 152, 152);

    ctx.fillStyle = num === 1 ? '#D93B30' : '#1B2230';
    const radius = num === 1 ? 22 : 14;
    pipCoords[num].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px * 160, py * 160, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.04 });
  });
}
