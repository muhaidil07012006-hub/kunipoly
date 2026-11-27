// ==========================================================================
// 18 Iconic CAPITAL CITY Illustrations + Crisp Board & Dice Textures
// Jakarta, Bangkok, Singapura, Seoul, Beijing, Tokyo, Roma, Paris, Berlin,
// Amsterdam, Bern, London, Brasilia, Ottawa, Washington DC, Kairo, Canberra, Abu Dhabi
// ==========================================================================

import * as THREE from 'three';
import { COLOR_GROUPS } from '../data/boardData.js';

const artUrlCache = new Map();

/**
 * Draws a vibrant illustrated scene of each country's CAPITAL CITY!
 */
export function drawCapitalIllustration(ctx, code, capitalName, x, y, w, h) {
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
      // JAKARTA — Monas (Monumen Nasional) + golden flame + Sudirman skyline
      sky('#5CA9E8', '#FFE1B0');
      ctx.fillStyle = '#4B8B5A';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      // Jakarta skyscrapers in background
      ctx.fillStyle = '#6C84A3';
      ctx.fillRect(w * 0.1, h * 0.44, w * 0.13, h * 0.36);
      ctx.fillRect(w * 0.25, h * 0.52, w * 0.11, h * 0.28);
      ctx.fillRect(w * 0.72, h * 0.4, w * 0.14, h * 0.4);
      ctx.fillRect(w * 0.87, h * 0.55, w * 0.1, h * 0.25);
      // Monas Monument (white marble obelisk + goblet base + gold flame!)
      ctx.fillStyle = '#F7F5EE';
      ctx.fillRect(w * 0.38, h * 0.68, w * 0.24, h * 0.12); // museum base
      ctx.beginPath();
      ctx.moveTo(w * 0.43, h * 0.68);
      ctx.lineTo(w * 0.47, h * 0.2);
      ctx.lineTo(w * 0.53, h * 0.2);
      ctx.lineTo(w * 0.57, h * 0.68);
      ctx.closePath();
      ctx.fill();
      // Golden Flame at Monas tip
      ctx.fillStyle = '#F5B82E';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.06);
      ctx.quadraticCurveTo(w * 0.55, h * 0.15, w * 0.5, h * 0.21);
      ctx.quadraticCurveTo(w * 0.45, h * 0.15, w * 0.5, h * 0.06);
      ctx.fill();
      break;
    }

    case 'TH': {
      // BANGKOK — Grand Palace Golden Spires & Chao Phraya River
      sky('#55A5DF', '#FCE0B2');
      ctx.fillStyle = '#2A7DA8';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#E8AF38';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.1);
      ctx.lineTo(w * 0.61, h * 0.76);
      ctx.lineTo(w * 0.39, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#C93E30';
      ctx.beginPath();
      ctx.moveTo(w * 0.2, h * 0.76);
      ctx.lineTo(w * 0.35, h * 0.54);
      ctx.lineTo(w * 0.65, h * 0.54);
      ctx.lineTo(w * 0.8, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFF8E7';
      ctx.fillRect(w * 0.34, h * 0.62, w * 0.32, h * 0.14);
      break;
    }

    case 'SG': {
      // SINGAPURA — Marina Bay Sands + Esplanade Bay
      sky('#4D98E0', '#BCE2FA');
      ctx.fillStyle = '#1E6D9F';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#EEF4F9';
      [0.24, 0.45, 0.66].forEach((px) => {
        ctx.fillRect(w * px, h * 0.35, w * 0.11, h * 0.43);
      });
      ctx.fillStyle = '#2A4362';
      ctx.beginPath();
      ctx.roundRect(w * 0.14, h * 0.26, w * 0.74, h * 0.11, 8);
      ctx.fill();
      ctx.fillStyle = '#6BD48E';
      ctx.fillRect(w * 0.2, h * 0.24, w * 0.6, 4);
      break;
    }

    case 'KR': {
      // SEOUL — N Seoul Tower + Han River + Bukhansan hills
      sky('#73ACE6', '#FBD6DF');
      ctx.fillStyle = '#4B7D59';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.92, w * 0.62, h * 0.34, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#F7F8FB';
      ctx.fillRect(w * 0.47, h * 0.28, w * 0.06, h * 0.44);
      ctx.fillStyle = '#D94B4B';
      ctx.fillRect(w * 0.41, h * 0.26, w * 0.18, h * 0.1);
      ctx.fillStyle = '#243044';
      ctx.fillRect(w * 0.49, h * 0.1, 3, h * 0.17);
      ctx.fillStyle = '#F8A2BA';
      [[0.22, 0.68], [0.3, 0.63], [0.74, 0.65], [0.82, 0.72]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(w * px, h * py, 7, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }

    case 'CN': {
      // BEIJING — Forbidden City (Tiananmen Crimson Gate & Golden Roof)
      sky('#6EA7DE', '#FCE0B2');
      ctx.fillStyle = '#D6C9B2';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      // Crimson Palace Wall
      ctx.fillStyle = '#B82924';
      ctx.fillRect(w * 0.12, h * 0.54, w * 0.76, h * 0.26);
      // 3 Arched Gates
      ctx.fillStyle = '#4A1816';
      [0.32, 0.5, 0.68].forEach((px) => {
        ctx.beginPath();
        ctx.arc(w * px, h * 0.69, 7, Math.PI, 0);
        ctx.fillRect(w * px - 7, h * 0.69, 14, h * 0.12);
        ctx.fill();
      });
      // Imperial Double Golden Roof
      ctx.fillStyle = '#E5A932';
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.54);
      ctx.lineTo(w * 0.28, h * 0.36);
      ctx.lineTo(w * 0.72, h * 0.36);
      ctx.lineTo(w * 0.86, h * 0.54);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h * 0.37);
      ctx.lineTo(w * 0.38, h * 0.22);
      ctx.lineTo(w * 0.62, h * 0.22);
      ctx.lineTo(w * 0.76, h * 0.37);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'JP': {
      // TOKYO — Tokyo Tower (Vermilion-White) + Shinjuku Skyline + Fuji Backdrop
      sky('#69ADEA', '#FFD7CC');
      // Distant Fuji silhouette behind Tokyo
      ctx.fillStyle = '#738FB5';
      ctx.beginPath();
      ctx.moveTo(w * 0.52, h * 0.8);
      ctx.lineTo(w * 0.78, h * 0.36);
      ctx.lineTo(w * 1.02, h * 0.8);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(w * 0.7, h * 0.49);
      ctx.lineTo(w * 0.78, h * 0.36);
      ctx.lineTo(w * 0.86, h * 0.49);
      ctx.fill();
      // Tokyo city buildings
      ctx.fillStyle = '#334562';
      ctx.fillRect(w * 0.08, h * 0.54, w * 0.14, h * 0.32);
      ctx.fillRect(w * 0.64, h * 0.58, w * 0.14, h * 0.28);
      ctx.fillRect(w * 0.8, h * 0.5, w * 0.12, h * 0.36);
      // Iconic Red & White Tokyo Tower
      ctx.fillStyle = '#E04233';
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h * 0.1);
      ctx.lineTo(w * 0.56, h * 0.86);
      ctx.lineTo(w * 0.28, h * 0.86);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.36, h * 0.32, w * 0.12, h * 0.1);
      ctx.fillRect(w * 0.32, h * 0.56, w * 0.2, h * 0.1);
      break;
    }

    case 'IT': {
      // ROMA — Colosseum under bright Roman sky
      sky('#6DB3E8', '#FCE4B0');
      ctx.fillStyle = '#6A9454';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#E0C49B';
      ctx.beginPath();
      ctx.roundRect(w * 0.14, h * 0.3, w * 0.72, h * 0.5, 8);
      ctx.fill();
      ctx.fillStyle = '#6DB3E8';
      ctx.fillRect(w * 0.56, h * 0.26, w * 0.34, h * 0.14);
      ctx.fillStyle = '#755B40';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          if (r === 0 && c >= 2) continue;
          ctx.beginPath();
          ctx.arc(w * (0.24 + c * 0.17), h * (0.47 + r * 0.2), 6, Math.PI, 0);
          ctx.fillRect(w * (0.24 + c * 0.17) - 6, h * (0.47 + r * 0.2), 12, 9);
          ctx.fill();
        }
      }
      break;
    }

    case 'FR': {
      // PARIS — Eiffel Tower + Champ de Mars
      sky('#6C8EE0', '#FBC2B5');
      ctx.fillStyle = '#4B7D56';
      ctx.fillRect(0, h * 0.82, w, h * 0.18);
      ctx.fillStyle = '#3B4254';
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
      // BERLIN — Brandenburg Gate (Brandenburger Tor + Quadriga)
      sky('#69A6E3', '#FBE0B8');
      ctx.fillStyle = '#C9B99B';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#E6D6B8';
      // 6 Neoclassical Columns
      [0.18, 0.3, 0.42, 0.54, 0.66, 0.78].forEach((px) => {
        ctx.fillRect(w * px, h * 0.4, w * 0.06, h * 0.38);
      });
      // Top Entablature & Attic
      ctx.fillRect(w * 0.14, h * 0.32, w * 0.72, h * 0.1);
      ctx.fillRect(w * 0.34, h * 0.24, w * 0.32, h * 0.09);
      // Green Copper Quadriga statue on top
      ctx.fillStyle = '#3D7E68';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.2, 10, Math.PI, 0);
      ctx.fill();
      break;
    }

    case 'NL': {
      // AMSTERDAM — Iconic Gabled Canal Houses + Bridge over Canal
      sky('#68B2EA', '#D9EEFF');
      ctx.fillStyle = '#2B7DA8';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      // Colorful stepped-gable Amsterdam canal houses
      const houses = [
        [0.12, 0.32, '#C84B31'],
        [0.29, 0.26, '#2E4057'],
        [0.46, 0.3, '#D98C2B'],
        [0.63, 0.24, '#3B6E52'],
        [0.78, 0.34, '#8B3A3A'],
      ];
      houses.forEach(([px, py, col]) => {
        ctx.fillStyle = col;
        ctx.fillRect(w * px, h * py, w * 0.16, h * (0.76 - py));
        // Stepped white gable trim
        ctx.fillStyle = '#FAF5E8';
        ctx.fillRect(w * px + 3, h * py - 5, w * 0.16 - 6, 5);
        // Bright windows
        ctx.fillStyle = '#FFF5D6';
        ctx.fillRect(w * px + 5, h * (py + 0.1), 5, 8);
        ctx.fillRect(w * px + 14, h * (py + 0.1), 5, 8);
        ctx.fillRect(w * px + 5, h * (py + 0.28), 5, 8);
        ctx.fillRect(w * px + 14, h * (py + 0.28), 5, 8);
      });
      break;
    }

    case 'CH': {
      // BERN — Zytglogge Medieval Clock Tower & Red-Roof Old Town + Alps
      sky('#62A4E4', '#D7ECFC');
      // Distant Alps
      ctx.fillStyle = '#8AA4C2';
      ctx.beginPath(); ctx.moveTo(0, h * 0.76); ctx.lineTo(w * 0.25, h * 0.38); ctx.lineTo(w * 0.55, h * 0.76); ctx.fill();
      ctx.fillStyle = '#D9B68C';
      ctx.fillRect(w * 0.34, h * 0.34, w * 0.32, h * 0.5);
      // Steep red Bernese roof + spire
      ctx.fillStyle = '#C93E30';
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h * 0.36);
      ctx.lineTo(w * 0.5, h * 0.1);
      ctx.lineTo(w * 0.7, h * 0.36);
      ctx.closePath();
      ctx.fill();
      // Astronomical Gold Clock Face
      ctx.fillStyle = '#1E2A3F';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.54, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#F2C14E';
      ctx.lineWidth = 3;
      ctx.stroke();
      break;
    }

    case 'GB': {
      // LONDON — Big Ben Clock Tower + Red Bus + Thames
      sky('#71A3D8', '#EAD7C5');
      ctx.fillStyle = '#31648A';
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
      ctx.fillStyle = '#D4AF7A';
      ctx.fillRect(w * 0.38, h * 0.26, w * 0.24, h * 0.56);
      ctx.fillStyle = '#324256';
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.26);
      ctx.lineTo(w * 0.5, h * 0.08);
      ctx.lineTo(w * 0.64, h * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D62828';
      ctx.beginPath(); ctx.roundRect(w * 0.1, h * 0.66, w * 0.26, h * 0.14, 3); ctx.fill();
      break;
    }

    case 'BR': {
      // BRASILIA — Iconic Modernist Cathedral of Brasilia (Oscar Niemeyer Crown!)
      sky('#4DA9E8', '#FCE1A6');
      ctx.fillStyle = '#3C8854';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      // Blue glass hyperboloid dome
      ctx.fillStyle = '#5BBCE8';
      ctx.beginPath();
      ctx.moveTo(w * 0.22, h * 0.78);
      ctx.quadraticCurveTo(w * 0.45, h * 0.44, w * 0.36, h * 0.22);
      ctx.lineTo(w * 0.64, h * 0.22);
      ctx.quadraticCurveTo(w * 0.55, h * 0.44, w * 0.78, h * 0.78);
      ctx.closePath();
      ctx.fill();
      // White curved concrete ribs
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      [-0.24, -0.12, 0, 0.12, 0.24].forEach((off) => {
        ctx.beginPath();
        ctx.moveTo(w * (0.5 + off * 1.15), h * 0.78);
        ctx.quadraticCurveTo(w * (0.5 + off * 0.35), h * 0.44, w * (0.5 + off * 0.7), h * 0.18);
        ctx.stroke();
      });
      break;
    }

    case 'CA': {
      // OTTAWA — Parliament Hill Peace Tower + Rideau Canal
      sky('#64A8E6', '#D9EEFF');
      ctx.fillStyle = '#3A8258';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      // Gothic Parliament wing
      ctx.fillStyle = '#D9CCB2';
      ctx.fillRect(w * 0.14, h * 0.5, w * 0.72, h * 0.28);
      // Copper green roofs
      ctx.fillStyle = '#3E9A7A';
      ctx.fillRect(w * 0.12, h * 0.45, w * 0.76, h * 0.08);
      // Tall Central Peace Tower
      ctx.fillStyle = '#E5DAC2';
      ctx.fillRect(w * 0.43, h * 0.22, w * 0.14, h * 0.56);
      ctx.fillStyle = '#3E9A7A';
      ctx.beginPath();
      ctx.moveTo(w * 0.41, h * 0.23);
      ctx.lineTo(w * 0.5, h * 0.08);
      ctx.lineTo(w * 0.59, h * 0.23);
      ctx.closePath();
      ctx.fill();
      // Clock dot
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.36, 5.5, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'US': {
      // WASHINGTON DC — US Capitol White Dome + Reflecting Pool
      sky('#5C9CE0', '#FFD7AE');
      ctx.fillStyle = '#4B8859';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      // Capitol White Wings
      ctx.fillStyle = '#F7F6F2';
      ctx.fillRect(w * 0.12, h * 0.54, w * 0.76, h * 0.24);
      // Center Drum + Iconic White Dome
      ctx.fillRect(w * 0.38, h * 0.38, w * 0.24, h * 0.2);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.12, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(w * 0.485, h * 0.14, w * 0.03, h * 0.12);
      // Column lines
      ctx.fillStyle = '#C4CDD9';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(w * (0.18 + i * 0.12), h * 0.58, 3, h * 0.16);
      }
      break;
    }

    case 'EG': {
      // KAIRO — Pyramids of Giza & Cairo Golden Sun
      sky('#F59D47', '#FFE5A8');
      ctx.fillStyle = '#FFF7D6';
      ctx.beginPath(); ctx.arc(w * 0.78, h * 0.26, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0AE60';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      ctx.fillStyle = '#C98F3B';
      ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.78); ctx.lineTo(w * 0.36, h * 0.3); ctx.lineTo(w * 0.64, h * 0.78); ctx.fill();
      ctx.fillStyle = '#E2AA52';
      ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.3); ctx.lineTo(w * 0.48, h * 0.78); ctx.lineTo(w * 0.64, h * 0.78); ctx.fill();
      ctx.fillStyle = '#B57B2E';
      ctx.beginPath(); ctx.moveTo(w * 0.48, h * 0.8); ctx.lineTo(w * 0.72, h * 0.44); ctx.lineTo(w * 0.94, h * 0.8); ctx.fill();
      break;
    }

    case 'AU': {
      // CANBERRA — Parliament House Iconic Flagmast + Lake Burley Griffin
      sky('#56A8E8', '#CFEFFF');
      ctx.fillStyle = '#1E78BA';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      // Green Capital Hill slope
      ctx.fillStyle = '#4E9A5A';
      ctx.beginPath();
      ctx.moveTo(w * 0.06, h * 0.78);
      ctx.lineTo(w * 0.5, h * 0.48);
      ctx.lineTo(w * 0.94, h * 0.78);
      ctx.closePath();
      ctx.fill();
      // White Parliament facade
      ctx.fillStyle = '#F7F8FA';
      ctx.fillRect(w * 0.24, h * 0.62, w * 0.52, h * 0.16);
      // Iconic 4-legged stainless steel Flagmast!
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.58); ctx.lineTo(w * 0.5, h * 0.16); ctx.lineTo(w * 0.64, h * 0.58);
      ctx.stroke();
      ctx.fillStyle = '#1B3F8A';
      ctx.fillRect(w * 0.5, h * 0.14, 18, 10);
      break;
    }

    case 'AE':
    default: {
      // ABU DHABI — Sheikh Zayed Grand Mosque (White Marble Domes & Minarets!)
      sky('#5A8CD8', '#FCD29F');
      ctx.fillStyle = '#3A82B5';
      ctx.fillRect(0, h * 0.78, w, h * 0.22); // Reflecting pool
      // White Marble Mosque base
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.18, h * 0.56, w * 0.64, h * 0.24);
      // Grand Domes
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.56, 22, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.3, h * 0.56, 13, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.7, h * 0.56, 13, Math.PI, 0); ctx.fill();
      // Tall slender Minarets
      ctx.fillRect(w * 0.14, h * 0.2, w * 0.055, h * 0.6);
      ctx.fillRect(w * 0.805, h * 0.2, w * 0.055, h * 0.6);
      // Gold finials
      ctx.fillStyle = '#E8AE34';
      ctx.fillRect(w * 0.49, h * 0.25, 3, 10);
      ctx.fillRect(w * 0.16, h * 0.12, 3, 9);
      ctx.fillRect(w * 0.825, h * 0.12, 3, 9);
      break;
    }
  }

  // Clean pill label showing the CAPITAL CITY NAME (e.g. JAKARTA, TOKYO, PARIS)
  const label = (capitalName || code).toUpperCase();
  ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
  const tw = Math.min(w - 16, ctx.measureText(label).width + 16);
  ctx.fillStyle = 'rgba(20, 28, 44, 0.76)';
  ctx.beginPath();
  ctx.roundRect(7, 7, tw, 19, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 14, 17, tw - 12);

  ctx.restore();

  ctx.strokeStyle = 'rgba(24, 32, 48, 0.2)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.stroke();
}

export function getCountryArtDataUrl(code, capitalName = '') {
  const key = `${code}-${capitalName}`;
  if (!code) return '';
  if (artUrlCache.has(key)) return artUrlCache.get(key);
  const c = document.createElement('canvas');
  c.width = 340;
  c.height = 176;
  const ctx = c.getContext('2d');
  drawCapitalIllustration(ctx, code, capitalName, 2, 2, 336, 172);
  const url = c.toDataURL('image/png');
  artUrlCache.set(key, url);
  return url;
}

export function createTileTexture(tile) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(25, 34, 52, 0.16)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  if (tile.type === 'country') {
    const groupColor = COLOR_GROUPS[tile.group]?.color || '#3B82C4';

    ctx.fillStyle = groupColor;
    ctx.fillRect(8, 8, size - 16, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(8, 8, size - 16, 8);

    // Illustrated Capital City Landmark!
    drawCapitalIllustration(ctx, tile.code, tile.capital, 22, 54, 212, 102);

    ctx.fillStyle = '#182234';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = tile.name.length > 12 ? 22 : 25;
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(tile.name, size / 2, 179, size - 22);

    ctx.fillStyle = '#1E2A3F';
    ctx.beginPath();
    ctx.roundRect(66, 202, 124, 36, 18);
    ctx.fill();

    ctx.fillStyle = '#FFFDF7';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`$${tile.price}`, size / 2, 221);
  } else if (tile.type === 'airport') {
    ctx.fillStyle = '#2A6BB3';
    ctx.fillRect(8, 8, size - 16, 38);

    const g = ctx.createLinearGradient(0, 54, 0, 152);
    g.addColorStop(0, '#62B0F0');
    g.addColorStop(1, '#DFF1FF');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(22, 54, 212, 98, 10); ctx.fill();

    ctx.save();
    ctx.translate(size / 2, 103);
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
    ctx.fillText(tile.name, size / 2, 179, size - 22);

    ctx.fillStyle = '#2A6BB3';
    ctx.beginPath(); ctx.roundRect(68, 202, 120, 36, 18); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`$${tile.price}`, size / 2, 226);
  } else {
    const accent = tile.accent || '#D94436';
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

  const grad = ctx.createRadialGradient(size / 2, size / 2, 60, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, '#F8F2E5');
  grad.addColorStop(1, '#E8DEC8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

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

  ctx.strokeStyle = '#C9963D';
  ctx.lineWidth = 10;
  ctx.strokeRect(26, 26, size - 52, size - 52);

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
  ctx.fillText('WORLD CAPITALS EDITION', size / 2, size / 2 - 144);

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
