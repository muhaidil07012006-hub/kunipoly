// ==========================================================================
// Vibrant 18 Capital City Illustrations + Gold-Ocean World Atlas Center
// + Illustrated 3D Card Deck Textures + Rich Wood Grain Frame + Dice
// ==========================================================================

import * as THREE from 'three';
import { COLOR_GROUPS } from '../data/boardData.js';

const artUrlCache = new Map();

/**
 * Draws a vivid, high-contrast illustrated scene of each country's CAPITAL CITY!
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
      // JAKARTA — Monas + Golden Flame + Vibrant Sunset Skyline
      sky('#2E8BE0', '#FFD285');
      ctx.fillStyle = '#318A4F';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#4B698F';
      ctx.fillRect(w * 0.08, h * 0.42, w * 0.14, h * 0.38);
      ctx.fillRect(w * 0.24, h * 0.52, w * 0.11, h * 0.28);
      ctx.fillRect(w * 0.72, h * 0.38, w * 0.15, h * 0.42);
      ctx.fillRect(w * 0.88, h * 0.54, w * 0.1, h * 0.26);
      // Warm lit skyscraper windows
      ctx.fillStyle = '#FFF0B8';
      ctx.fillRect(w * 0.11, h * 0.48, 4, 4); ctx.fillRect(w * 0.16, h * 0.56, 4, 4);
      ctx.fillRect(w * 0.76, h * 0.45, 4, 4); ctx.fillRect(w * 0.81, h * 0.53, 4, 4);
      // Monas Monument
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.37, h * 0.67, w * 0.26, h * 0.13);
      ctx.beginPath();
      ctx.moveTo(w * 0.43, h * 0.67);
      ctx.lineTo(w * 0.47, h * 0.19);
      ctx.lineTo(w * 0.53, h * 0.19);
      ctx.lineTo(w * 0.57, h * 0.67);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFB703';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.04);
      ctx.quadraticCurveTo(w * 0.56, h * 0.14, w * 0.5, h * 0.21);
      ctx.quadraticCurveTo(w * 0.44, h * 0.14, w * 0.5, h * 0.04);
      ctx.fill();
      break;
    }

    case 'TH': {
      // BANGKOK — Grand Palace Golden Spires & River
      sky('#2E8FD6', '#FFD58E');
      ctx.fillStyle = '#1B74A8';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#F2B124';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.08);
      ctx.lineTo(w * 0.62, h * 0.76);
      ctx.lineTo(w * 0.38, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#D63829';
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h * 0.76);
      ctx.lineTo(w * 0.35, h * 0.52);
      ctx.lineTo(w * 0.65, h * 0.52);
      ctx.lineTo(w * 0.82, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(w * 0.34, h * 0.61, w * 0.32, h * 0.15);
      break;
    }

    case 'SG': {
      // SINGAPURA — Marina Bay Sands + Vibrant Bay
      sky('#2C84D6', '#A8DCFF');
      ctx.fillStyle = '#146299';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#F7FBFF';
      [0.23, 0.445, 0.66].forEach((px) => {
        ctx.fillRect(w * px, h * 0.34, w * 0.115, h * 0.44);
      });
      ctx.fillStyle = '#1D3554';
      ctx.beginPath();
      ctx.roundRect(w * 0.13, h * 0.25, w * 0.75, h * 0.11, 8);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(w * 0.2, h * 0.23, w * 0.6, 4.5);
      break;
    }

    case 'KR': {
      // SEOUL — N Seoul Tower + Cherry Blossoms
      sky('#4894E2', '#FFC4D4');
      ctx.fillStyle = '#367A4B';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.92, w * 0.62, h * 0.35, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.47, h * 0.27, w * 0.06, h * 0.45);
      ctx.fillStyle = '#E63946';
      ctx.fillRect(w * 0.4, h * 0.25, w * 0.2, h * 0.11);
      ctx.fillStyle = '#1D283A';
      ctx.fillRect(w * 0.49, h * 0.08, 3.5, h * 0.18);
      ctx.fillStyle = '#FF94B2';
      [[0.21, 0.67], [0.29, 0.62], [0.75, 0.64], [0.83, 0.71]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(w * px, h * py, 8, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }

    case 'CN': {
      // BEIJING — Forbidden City Crimson Gate & Gold Roof
      sky('#3E8EDB', '#FFD594');
      ctx.fillStyle = '#DCCBB0';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#C4231F';
      ctx.fillRect(w * 0.11, h * 0.53, w * 0.78, h * 0.27);
      ctx.fillStyle = '#451210';
      [0.32, 0.5, 0.68].forEach((px) => {
        ctx.beginPath();
        ctx.arc(w * px, h * 0.68, 7.5, Math.PI, 0);
        ctx.fillRect(w * px - 7.5, h * 0.68, 15, h * 0.13);
        ctx.fill();
      });
      ctx.fillStyle = '#F5B324';
      ctx.beginPath();
      ctx.moveTo(w * 0.13, h * 0.54);
      ctx.lineTo(w * 0.28, h * 0.35);
      ctx.lineTo(w * 0.72, h * 0.35);
      ctx.lineTo(w * 0.87, h * 0.54);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h * 0.36);
      ctx.lineTo(w * 0.38, h * 0.2);
      ctx.lineTo(w * 0.62, h * 0.2);
      ctx.lineTo(w * 0.76, h * 0.36);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'JP': {
      // TOKYO — Bright Red-White Tokyo Tower + Fuji
      sky('#3C94E8', '#FFC6B8');
      ctx.fillStyle = '#4A6FA3';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.82);
      ctx.lineTo(w * 0.78, h * 0.32);
      ctx.lineTo(w * 1.04, h * 0.82);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(w * 0.69, h * 0.48);
      ctx.lineTo(w * 0.78, h * 0.32);
      ctx.lineTo(w * 0.87, h * 0.48);
      ctx.fill();
      ctx.fillStyle = '#243552';
      ctx.fillRect(w * 0.08, h * 0.52, w * 0.14, h * 0.34);
      ctx.fillRect(w * 0.64, h * 0.56, w * 0.14, h * 0.3);
      ctx.fillRect(w * 0.8, h * 0.48, w * 0.12, h * 0.38);
      ctx.fillStyle = '#EC382B';
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h * 0.08);
      ctx.lineTo(w * 0.57, h * 0.86);
      ctx.lineTo(w * 0.27, h * 0.86);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.35, h * 0.32, w * 0.14, h * 0.1);
      ctx.fillRect(w * 0.31, h * 0.56, w * 0.22, h * 0.1);
      break;
    }

    case 'IT': {
      // ROMA — Golden Colosseum
      sky('#3B97E0', '#FFD994');
      ctx.fillStyle = '#4D8E47';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#E8C389';
      ctx.beginPath();
      ctx.roundRect(w * 0.14, h * 0.28, w * 0.72, h * 0.52, 8);
      ctx.fill();
      ctx.fillStyle = '#3B97E0';
      ctx.fillRect(w * 0.56, h * 0.24, w * 0.34, h * 0.15);
      ctx.fillStyle = '#6B4C2E';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          if (r === 0 && c >= 2) continue;
          ctx.beginPath();
          ctx.arc(w * (0.24 + c * 0.17), h * (0.46 + r * 0.2), 6.5, Math.PI, 0);
          ctx.fillRect(w * (0.24 + c * 0.17) - 6.5, h * (0.46 + r * 0.2), 13, 10);
          ctx.fill();
        }
      }
      break;
    }

    case 'FR': {
      // PARIS — Eiffel Tower Sunset
      sky('#4D74DB', '#FFB3A2');
      ctx.fillStyle = '#347A4B';
      ctx.fillRect(0, h * 0.82, w, h * 0.18);
      ctx.fillStyle = '#2B3345';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.08);
      ctx.quadraticCurveTo(w * 0.46, h * 0.55, w * 0.23, h * 0.84);
      ctx.lineTo(w * 0.35, h * 0.84);
      ctx.quadraticCurveTo(w * 0.5, h * 0.62, w * 0.65, h * 0.84);
      ctx.lineTo(w * 0.77, h * 0.84);
      ctx.quadraticCurveTo(w * 0.54, h * 0.55, w * 0.5, h * 0.08);
      ctx.fill();
      ctx.fillRect(w * 0.33, h * 0.58, w * 0.34, 5.5);
      ctx.fillRect(w * 0.39, h * 0.4, w * 0.22, 4.5);
      break;
    }

    case 'DE': {
      // BERLIN — Brandenburg Gate
      sky('#3E91DE', '#FFD69E');
      ctx.fillStyle = '#C9B490';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#EFE0C2';
      [0.18, 0.3, 0.42, 0.54, 0.66, 0.78].forEach((px) => {
        ctx.fillRect(w * px, h * 0.39, w * 0.06, h * 0.39);
      });
      ctx.fillRect(w * 0.14, h * 0.31, w * 0.72, h * 0.1);
      ctx.fillRect(w * 0.34, h * 0.22, w * 0.32, h * 0.1);
      ctx.fillStyle = '#2A8F6B';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.19, 10.5, Math.PI, 0); ctx.fill();
      break;
    }

    case 'NL': {
      // AMSTERDAM — Vivid Canal Houses
      sky('#3C9CE6', '#C8E8FF');
      ctx.fillStyle = '#1B75A8';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      const houses = [
        [0.11, 0.3, '#D9432B'],
        [0.28, 0.24, '#243A57'],
        [0.45, 0.28, '#E8951E'],
        [0.62, 0.22, '#2B7A4B'],
        [0.78, 0.32, '#992E38'],
      ];
      houses.forEach(([px, py, col]) => {
        ctx.fillStyle = col;
        ctx.fillRect(w * px, h * py, w * 0.165, h * (0.76 - py));
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(w * px + 3, h * py - 5, w * 0.165 - 6, 5);
        ctx.fillStyle = '#FFEFA8';
        ctx.fillRect(w * px + 5, h * (py + 0.1), 5, 8);
        ctx.fillRect(w * px + 14, h * (py + 0.1), 5, 8);
        ctx.fillRect(w * px + 5, h * (py + 0.28), 5, 8);
        ctx.fillRect(w * px + 14, h * (py + 0.28), 5, 8);
      });
      break;
    }

    case 'CH': {
      // BERN — Zytglogge Clock Tower
      sky('#3A90E0', '#C6E6FC');
      ctx.fillStyle = '#6D8FB5';
      ctx.beginPath(); ctx.moveTo(0, h * 0.76); ctx.lineTo(w * 0.25, h * 0.36); ctx.lineTo(w * 0.55, h * 0.76); ctx.fill();
      ctx.fillStyle = '#DFB682';
      ctx.fillRect(w * 0.34, h * 0.34, w * 0.32, h * 0.5);
      ctx.fillStyle = '#D93B2B';
      ctx.beginPath();
      ctx.moveTo(w * 0.29, h * 0.36);
      ctx.lineTo(w * 0.5, h * 0.08);
      ctx.lineTo(w * 0.71, h * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#182438';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.54, 13.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFC233';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      break;
    }

    case 'GB': {
      // LONDON — Big Ben + Red Bus
      sky('#448AD4', '#F0CFAF');
      ctx.fillStyle = '#205B87';
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
      ctx.fillStyle = '#DFB473';
      ctx.fillRect(w * 0.38, h * 0.25, w * 0.24, h * 0.57);
      ctx.fillStyle = '#27384D';
      ctx.beginPath();
      ctx.moveTo(w * 0.35, h * 0.25);
      ctx.lineTo(w * 0.5, h * 0.07);
      ctx.lineTo(w * 0.65, h * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E02424';
      ctx.beginPath(); ctx.roundRect(w * 0.09, h * 0.65, w * 0.27, h * 0.15, 3); ctx.fill();
      break;
    }

    case 'BR': {
      // BRASILIA — Cathedral of Brasilia
      sky('#2B96E3', '#FFD685');
      ctx.fillStyle = '#2D8A4E';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#3CB8EB';
      ctx.beginPath();
      ctx.moveTo(w * 0.21, h * 0.78);
      ctx.quadraticCurveTo(w * 0.45, h * 0.44, w * 0.36, h * 0.21);
      ctx.lineTo(w * 0.64, h * 0.21);
      ctx.quadraticCurveTo(w * 0.55, h * 0.44, w * 0.79, h * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4.2;
      [-0.24, -0.12, 0, 0.12, 0.24].forEach((off) => {
        ctx.beginPath();
        ctx.moveTo(w * (0.5 + off * 1.15), h * 0.78);
        ctx.quadraticCurveTo(w * (0.5 + off * 0.35), h * 0.44, w * (0.5 + off * 0.7), h * 0.17);
        ctx.stroke();
      });
      break;
    }

    case 'CA': {
      // OTTAWA — Parliament Hill Peace Tower
      sky('#3A92E2', '#CBEAFF');
      ctx.fillStyle = '#2A824F';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      ctx.fillStyle = '#E3D3B3';
      ctx.fillRect(w * 0.13, h * 0.5, w * 0.74, h * 0.28);
      ctx.fillStyle = '#2BA67D';
      ctx.fillRect(w * 0.11, h * 0.45, w * 0.78, h * 0.08);
      ctx.fillStyle = '#EFE3CA';
      ctx.fillRect(w * 0.43, h * 0.21, w * 0.14, h * 0.57);
      ctx.fillStyle = '#2BA67D';
      ctx.beginPath();
      ctx.moveTo(w * 0.4, h * 0.22);
      ctx.lineTo(w * 0.5, h * 0.07);
      ctx.lineTo(w * 0.6, h * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.35, 5.5, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'US': {
      // WASHINGTON DC — US Capitol White Dome
      sky('#3784DB', '#FFCC96');
      ctx.fillStyle = '#38854B';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.11, h * 0.54, w * 0.78, h * 0.24);
      ctx.fillRect(w * 0.38, h * 0.37, w * 0.24, h * 0.2);
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.37, w * 0.12, Math.PI, 0); ctx.fill();
      ctx.fillRect(w * 0.485, h * 0.13, w * 0.03, h * 0.12);
      ctx.fillStyle = '#BAC6D6';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(w * (0.18 + i * 0.12), h * 0.58, 3.5, h * 0.16);
      }
      break;
    }

    case 'EG': {
      // KAIRO — Pyramids of Giza
      sky('#F58927', '#FFE091');
      ctx.fillStyle = '#FFF7D6';
      ctx.beginPath(); ctx.arc(w * 0.78, h * 0.25, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E6AA4E';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      ctx.fillStyle = '#C9872A';
      ctx.beginPath(); ctx.moveTo(w * 0.07, h * 0.78); ctx.lineTo(w * 0.36, h * 0.28); ctx.lineTo(w * 0.65, h * 0.78); ctx.fill();
      ctx.fillStyle = '#EBB04B';
      ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.28); ctx.lineTo(w * 0.48, h * 0.78); ctx.lineTo(w * 0.65, h * 0.78); ctx.fill();
      ctx.fillStyle = '#B3721E';
      ctx.beginPath(); ctx.moveTo(w * 0.48, h * 0.8); ctx.lineTo(w * 0.72, h * 0.42); ctx.lineTo(w * 0.95, h * 0.8); ctx.fill();
      break;
    }

    case 'AU': {
      // CANBERRA — Parliament House Flagmast
      sky('#2E94E6', '#C2EBFF');
      ctx.fillStyle = '#156CB2';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      ctx.fillStyle = '#3C9A4F';
      ctx.beginPath();
      ctx.moveTo(w * 0.05, h * 0.78);
      ctx.lineTo(w * 0.5, h * 0.47);
      ctx.lineTo(w * 0.95, h * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.24, h * 0.62, w * 0.52, h * 0.16);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.58); ctx.lineTo(w * 0.5, h * 0.14); ctx.lineTo(w * 0.64, h * 0.58);
      ctx.stroke();
      ctx.fillStyle = '#183C8A';
      ctx.fillRect(w * 0.5, h * 0.12, 19, 10.5);
      break;
    }

    case 'MY': {
      // KUALA LUMPUR — Iconic Petronas Twin Towers + Skybridge!
      sky('#348CE0', '#FFD89E');
      ctx.fillStyle = '#33854F';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#D9E8F5';
      // Left & Right Twin Towers
      [0.31, 0.59].forEach((tx) => {
        ctx.fillRect(w * tx, h * 0.28, w * 0.1, h * 0.52);
        ctx.fillRect(w * (tx + 0.02), h * 0.18, w * 0.06, h * 0.12);
        ctx.fillRect(w * (tx + 0.043), h * 0.07, 3, h * 0.12);
      });
      // Famous Skybridge connecting both towers
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.4, h * 0.48, w * 0.2, 6);
      break;
    }

    case 'VN': {
      // HANOI — Hoan Kiem Lake & Iconic Red Bridge + Turtle Tower
      sky('#489CE3', '#FFE0B0');
      ctx.fillStyle = '#1E7E9C';
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
      // Green islet
      ctx.fillStyle = '#3F8E4D';
      ctx.beginPath(); ctx.ellipse(w * 0.52, h * 0.72, w * 0.22, h * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      // Turtle Tower (Thap Rua)
      ctx.fillStyle = '#E5D3A8';
      ctx.fillRect(w * 0.42, h * 0.42, w * 0.2, h * 0.3);
      ctx.fillStyle = '#B84A32';
      ctx.fillRect(w * 0.39, h * 0.4, w * 0.26, 6);
      ctx.fillRect(w * 0.43, h * 0.28, w * 0.18, 6);
      // Curved red Huc bridge
      ctx.strokeStyle = '#D93B2B';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.78); ctx.quadraticCurveTo(w * 0.26, h * 0.56, w * 0.42, h * 0.74); ctx.stroke();
      break;
    }

    case 'GR': {
      // ATHENA — Parthenon Acropolis on sunlit rocky hill
      sky('#2E84DB', '#BCE6FF');
      ctx.fillStyle = '#A89476';
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.18, h * 0.64); ctx.lineTo(w * 0.84, h * 0.64); ctx.lineTo(w, h); ctx.fill();
      // White Marble Parthenon
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(w * 0.22, h * 0.58, w * 0.56, 8);
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(w * (0.25 + i * 0.095), h * 0.32, 7, h * 0.27);
      }
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h * 0.33);
      ctx.lineTo(w * 0.5, h * 0.16);
      ctx.lineTo(w * 0.82, h * 0.33);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'ES': {
      // MADRID — Royal Palace (Palacio Real) + Plaza Dome
      sky('#3B8EE0', '#FFD796');
      ctx.fillStyle = '#D9C4A0';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#FAF5E8';
      ctx.fillRect(w * 0.12, h * 0.42, w * 0.76, h * 0.38);
      ctx.fillStyle = '#31445C';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 18, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#D94B3A';
      ctx.fillRect(w * 0.1, h * 0.39, w * 0.8, 6);
      ctx.fillStyle = '#526A85';
      for (let i = 0; i < 7; i++) {
        ctx.fillRect(w * (0.17 + i * 0.1), h * 0.52, 7, 14);
      }
      break;
    }

    case 'MX': {
      // MEXICO CITY — Angel of Independence Golden Column
      sky('#3A88DB', '#FFCE96');
      ctx.fillStyle = '#3E8C54';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      // City buildings
      ctx.fillStyle = '#536A85';
      ctx.fillRect(w * 0.1, h * 0.5, w * 0.14, h * 0.3);
      ctx.fillRect(w * 0.76, h * 0.46, w * 0.14, h * 0.34);
      // Tall white monument column + Golden Winged Angel
      ctx.fillStyle = '#F7F5EE';
      ctx.fillRect(w * 0.41, h * 0.68, w * 0.18, h * 0.12);
      ctx.fillRect(w * 0.465, h * 0.24, w * 0.07, h * 0.45);
      ctx.fillStyle = '#F5B826';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.18, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w * 0.38, h * 0.14); ctx.lineTo(w * 0.5, h * 0.2); ctx.lineTo(w * 0.62, h * 0.14); ctx.strokeStyle = '#F5B826'; ctx.lineWidth = 4; ctx.stroke();
      break;
    }

    case 'AR': {
      // BUENOS AIRES — Iconic Obelisco & Colorful La Boca Accent
      sky('#4EA6EC', '#DCEEFF');
      ctx.fillStyle = '#4B596E';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      // Colorful buildings flanking Obelisk
      ctx.fillStyle = '#E04B3A'; ctx.fillRect(w * 0.1, h * 0.52, w * 0.18, h * 0.28);
      ctx.fillStyle = '#F2C14E'; ctx.fillRect(w * 0.72, h * 0.5, w * 0.18, h * 0.3);
      // Tall White Obelisco
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(w * 0.45, h * 0.8);
      ctx.lineTo(w * 0.475, h * 0.14);
      ctx.lineTo(w * 0.5, h * 0.07);
      ctx.lineTo(w * 0.525, h * 0.14);
      ctx.lineTo(w * 0.55, h * 0.8);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'SA': {
      // RIYADH — Iconic Kingdom Centre Skybridge Tower!
      sky('#487CD4', '#FFC88A');
      ctx.fillStyle = '#D9A760';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#DCEBF7';
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.8);
      ctx.lineTo(w * 0.41, h * 0.12);
      ctx.lineTo(w * 0.59, h * 0.12);
      ctx.lineTo(w * 0.64, h * 0.8);
      ctx.closePath();
      ctx.fill();
      // Iconic Inverted Arch Cutout at the top!
      ctx.fillStyle = '#487CD4';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.2, 16, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.41, h * 0.15, w * 0.18, 5);
      break;
    }

    case 'AE':
    default: {
      // ABU DHABI — Sheikh Zayed Grand Mosque
      sky('#3A78D4', '#FFC585');
      ctx.fillStyle = '#2574AD';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.18, h * 0.56, w * 0.64, h * 0.24);
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.56, 22, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.3, h * 0.56, 13, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.7, h * 0.56, 13, Math.PI, 0); ctx.fill();
      ctx.fillRect(w * 0.14, h * 0.19, w * 0.055, h * 0.61);
      ctx.fillRect(w * 0.805, h * 0.19, w * 0.055, h * 0.61);
      ctx.fillStyle = '#F5B526';
      ctx.fillRect(w * 0.49, h * 0.24, 3.5, 11);
      ctx.fillRect(w * 0.16, h * 0.11, 3.5, 9);
      ctx.fillRect(w * 0.825, h * 0.11, 3.5, 9);
      break;
    }
  }

  // Subtle top glass sheen across illustration for crisp glossy polish
  const gloss = ctx.createLinearGradient(0, 0, 0, h * 0.45);
  gloss.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gloss;
  ctx.fillRect(0, 0, w, h * 0.45);

  // Clean capital city name badge
  const label = (capitalName || code).toUpperCase();
  ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
  const tw = Math.min(w - 16, ctx.measureText(label).width + 16);
  ctx.fillStyle = 'rgba(15, 24, 42, 0.82)';
  ctx.beginPath();
  ctx.roundRect(7, 7, tw, 19, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 14, 17, tw - 12);

  ctx.restore();

  ctx.strokeStyle = 'rgba(24, 34, 52, 0.25)';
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

  ctx.fillStyle = '#FFFDF8';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(25, 34, 52, 0.18)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  if (tile.type === 'country') {
    const groupColor = COLOR_GROUPS[tile.group]?.color || '#3B82C4';

    ctx.fillStyle = groupColor;
    ctx.fillRect(8, 8, size - 16, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    ctx.fillRect(8, 8, size - 16, 9);

    drawCapitalIllustration(ctx, tile.code, tile.capital, 20, 53, 216, 104);

    ctx.fillStyle = '#152033';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = tile.name.length > 12 ? 22 : 25;
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(tile.name, size / 2, 180, size - 22);

    // Bold high-contrast gold-trimmed price pill
    ctx.fillStyle = '#18263D';
    ctx.beginPath();
    ctx.roundRect(64, 202, 128, 36, 18);
    ctx.fill();
    ctx.strokeStyle = '#E5B249';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#FFFDF8';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`$${tile.price}`, size / 2, 221);
  } else if (tile.type === 'airport') {
    ctx.fillStyle = '#1F66B5';
    ctx.fillRect(8, 8, size - 16, 38);

    const g = ctx.createLinearGradient(0, 53, 0, 155);
    g.addColorStop(0, '#3C9CE8');
    g.addColorStop(1, '#D8F0FF');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(20, 53, 216, 102, 10); ctx.fill();

    ctx.save();
    ctx.translate(size / 2, 104);
    ctx.fillStyle = '#153F73';
    ctx.beginPath();
    ctx.moveTo(0, -33);
    ctx.lineTo(9, -8);
    ctx.lineTo(38, 6);
    ctx.lineTo(38, 15);
    ctx.lineTo(9, 8);
    ctx.lineTo(7, 25);
    ctx.lineTo(18, 32);
    ctx.lineTo(18, 37);
    ctx.lineTo(0, 32);
    ctx.lineTo(-18, 37);
    ctx.lineTo(-18, 32);
    ctx.lineTo(-7, 25);
    ctx.lineTo(-9, 8);
    ctx.lineTo(-38, 15);
    ctx.lineTo(-38, 6);
    ctx.lineTo(-9, -8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#152033';
    ctx.textAlign = 'center';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(tile.name, size / 2, 180, size - 22);

    ctx.fillStyle = '#1F66B5';
    ctx.beginPath(); ctx.roundRect(66, 202, 124, 36, 18); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`$${tile.price}`, size / 2, 226);
  } else {
    const accent = tile.accent || '#D94436';
    ctx.fillStyle = accent;
    ctx.fillRect(8, 8, size - 16, 24);

    // Rich radial glow behind emblem
    const glow = ctx.createRadialGradient(size / 2, 104, 24, size / 2, 104, 72);
    glow.addColorStop(0, `${accent}36`);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(size / 2, 104, 72, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(size / 2, 104, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F7DF9C';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#FFFDF8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const badgeFont = tile.code.length > 2 ? 26 : 46;
    ctx.font = `800 ${badgeFont}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(tile.code, size / 2, 106);

    ctx.fillStyle = '#152033';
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

/**
 * Rich Deep-Ocean Sapphire & Glowing Gold World Atlas for the 6x6 Center of the Board!
 * Replaces the empty beige center so the whole board pops with luxury tabletop contrast.
 */
export function createCenterBoardTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // 1. Deep Luminous Royal Ocean Sapphire radial gradient
  const grad = ctx.createRadialGradient(size / 2, size / 2, 80, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, '#224C7A');
  grad.addColorStop(0.55, '#17365B');
  grad.addColorStop(1, '#0E223D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // 2. Stylized Glowing Golden World Map Continents across the Atlas!
  ctx.save();
  ctx.fillStyle = 'rgba(235, 190, 96, 0.22)';
  ctx.strokeStyle = 'rgba(246, 213, 128, 0.42)';
  ctx.lineWidth = 3;

  const drawBlob = (pts) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  // North America
  drawBlob([[105, 250], [215, 200], [320, 240], [305, 345], [240, 415], [175, 420], [130, 345]]);
  // South America
  drawBlob([[245, 455], [315, 465], [350, 560], [305, 700], [260, 740], [235, 610]]);
  // Europe + Asia
  drawBlob([[435, 225], [560, 195], [760, 210], [885, 285], [860, 415], [760, 470], [670, 460], [585, 395], [470, 380], [425, 315]]);
  // Africa
  drawBlob([[445, 415], [555, 415], [610, 510], [565, 660], [495, 705], [440, 560]]);
  // Nusantara / SE Asia islands
  drawBlob([[740, 505], [820, 515], [810, 555], [730, 545]]);
  // Australia
  drawBlob([[745, 595], [865, 585], [895, 680], [800, 720], [735, 660]]);
  ctx.restore();

  // 3. Crisp Golden Meridian & Compass Rose Geometry
  ctx.strokeStyle = 'rgba(242, 201, 108, 0.16)';
  ctx.lineWidth = 2.5;
  for (let x = 128; x < size; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 36); ctx.lineTo(x, size - 36); ctx.stroke();
  }
  for (let y = 128; y < size; y += 128) {
    ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(size - 36, y); ctx.stroke();
  }

  // Ornate Central Compass Star
  ctx.save();
  ctx.translate(size / 2, size / 2);
  [185, 265, 365].forEach((r, idx) => {
    ctx.strokeStyle = idx === 0 ? 'rgba(246, 206, 112, 0.52)' : 'rgba(246, 206, 112, 0.22)';
    ctx.lineWidth = idx === 0 ? 5 : 2.5;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  });
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(246, 206, 112, 0.45)' : 'rgba(246, 206, 112, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, i % 2 === 0 ? -255 : -205);
    ctx.lineTo(18, -140);
    ctx.lineTo(0, -160);
    ctx.lineTo(-18, -140);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 4. Double Gold Inlay Border + Japanese Corner Ornaments
  ctx.strokeStyle = '#E8B84B';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, size - 48, size - 48);
  ctx.strokeStyle = 'rgba(255, 232, 168, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, size - 84, size - 84);

  // Corner gold medallions
  [[58, 58], [size - 58, 58], [58, size - 58], [size - 58, size - 58]].forEach(([cx, cy]) => {
    ctx.fillStyle = '#E8B84B';
    ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#D94436';
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
  });

  // 5. Glowing Brand Crest (top-center, below spinning 3D globe pedestal!)
  ctx.save();
  ctx.translate(size / 2, 196);
  ctx.fillStyle = '#D94436';
  ctx.beginPath();
  ctx.roundRect(-195, -42, 390, 84, 18);
  ctx.fill();
  ctx.strokeStyle = '#F7D77E';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 48px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KUNIPOLY', 0, 2);
  ctx.restore();

  ctx.fillStyle = '#F5D88B';
  ctx.textAlign = 'center';
  ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('WORLD CAPITALS EDITION', size / 2, 266);

  // Glowing Card Deck Landing Outlines
  const drawDeckOutline = (cx, cy, glowCol) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = glowCol;
    ctx.lineWidth = 5;
    ctx.fillStyle = 'rgba(8, 16, 30, 0.42)';
    ctx.beginPath();
    ctx.roundRect(-124, -76, 248, 152, 18);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawDeckOutline(size / 2 - 235, size / 2 + 275, '#F5B53B');
  drawDeckOutline(size / 2 + 235, size / 2 + 275, '#F05A4B');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Illustrated Luxury Card Deck Top Textures for the 3D KESEMPATAN & KARTU TAKDIR stacks!
 */
export function createCardDeckTexture(kind = 'kesempatan') {
  const w = 384;
  const h = 240;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const isTakdir = kind === 'takdir';
  const g = ctx.createLinearGradient(0, 0, w, h);
  if (isTakdir) {
    g.addColorStop(0, '#E24B3B');
    g.addColorStop(1, '#A62319');
  } else {
    g.addColorStop(0, '#F6BA3D');
    g.addColorStop(1, '#C97B12');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative rays
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-14, -210);
    ctx.lineTo(14, -210);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Ornate gold double frame
  ctx.strokeStyle = '#FFF0BE';
  ctx.lineWidth = 7;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  // Center Medallion Icon
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.arc(w / 2, 92, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isTakdir ? '#8F1A12' : '#9E5C06';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = isTakdir ? '#C92A1E' : '#C97A0C';
  ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isTakdir ? '!' : '?', w / 2, 95);

  // Card Deck Label
  ctx.fillStyle = '#FFFDF8';
  ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(isTakdir ? 'KARTU TAKDIR' : 'KESEMPATAN', w / 2, 174);

  ctx.fillStyle = 'rgba(255, 244, 206, 0.9)';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(isTakdir ? '運命 · PERINTAH ACAK' : '機会 · KARTU PERINTAH', w / 2, 204);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Rich Hinoki / Rosewood Textured Board Frame (instead of flat solid brown!)
 */
export function createWoodFrameTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#5A3622';
  ctx.fillRect(0, 0, 512, 512);

  // Fine organic wood grain streaks
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 82, 48, 0.22)' : 'rgba(42, 22, 12, 0.2)';
    const y = Math.random() * 512;
    const h = 2 + Math.random() * 8;
    ctx.fillRect(0, y, 512, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Realistic Living Planet Earth Texture (1024x512 Equirectangular!)
 * Deep ocean bathymetry, coastal turquoise shelves, lush emerald green forests,
 * golden deserts, mountain ranges, recognizable continents & snow-white Polar ice caps!
 */
export function createGlobeTexture() {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // 1. Rich Realistic Ocean Gradient (polar deep blue -> vibrant tropical cerulean)
  const ocean = ctx.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0.0, '#1B4B7A');
  ocean.addColorStop(0.22, '#145C9E');
  ocean.addColorStop(0.5, '#1975BD');
  ocean.addColorStop(0.78, '#145C9E');
  ocean.addColorStop(1.0, '#1B4B7A');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, w, h);

  // Helper to paint organic continents with bright coastal turquoise shelf + lush green + biomes
  const drawLand = (pts, fillStyle = '#38964C') => {
    // Turquoise shallow coastal shelf halo
    ctx.save();
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.strokeStyle = 'rgba(78, 205, 224, 0.42)';
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.restore();
  };

  // North America
  drawLand([
    [95, 92], [175, 76], [265, 90], [295, 138], [265, 188],
    [225, 226], [198, 258], [176, 240], [148, 205], [116, 152],
  ], '#3B994D');
  // Greenland (icy white-green)
  drawLand([[310, 48], [372, 44], [385, 90], [344, 118], [312, 92]], '#E6F0F7');

  // South America
  drawLand([
    [214, 266], [268, 272], [314, 316], [302, 372],
    [266, 434], [244, 444], [232, 378], [208, 322],
  ], '#2F8F44');

  // Europe
  drawLand([
    [464, 112], [516, 86], [575, 92], [588, 146],
    [548, 178], [492, 182], [462, 155],
  ], '#47A353');

  // Africa
  drawLand([
    [468, 198], [546, 194], [608, 232], [620, 294],
    [586, 368], [546, 404], [514, 362], [492, 292], [456, 252],
  ], '#4A9C4D');

  // Asia
  drawLand([
    [574, 88], [705, 76], [835, 96], [890, 142], [858, 196],
    [822, 244], [766, 264], [712, 248], [678, 268], [648, 234],
    [605, 212], [575, 168],
  ], '#3D964B');

  // Japan Archipelago (East of Asia!)
  drawLand([[872, 162], [888, 154], [892, 178], [876, 196], [866, 184]], '#46A856');

  // Indonesia / Nusantara Archipelago
  drawLand([[768, 286], [818, 292], [846, 298], [816, 308], [766, 298]], '#389E4A');
  drawLand([[822, 274], [854, 276], [856, 290], [824, 288]], '#389E4A');

  // Australia
  drawLand([
    [792, 336], [862, 328], [912, 362], [902, 412],
    [846, 418], [786, 392],
  ], '#689F4E');

  // 2. Natural Desert & Biome Tints (Sahara, Arabia, Central Asia, Outback, Amazon Deep Green)
  const paintBiome = (cx, cy, rx, ry, color) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  // Sahara & Arabian Desert warm golden sand
  paintBiome(530, 236, 68, 32, 'rgba(219, 185, 114, 0.88)');
  paintBiome(618, 224, 34, 22, 'rgba(219, 185, 114, 0.82)');
  // Gobi / Central Asia steppes
  paintBiome(730, 168, 72, 28, 'rgba(196, 178, 114, 0.65)');
  // Australian Outback warm terracotta-gold
  paintBiome(848, 376, 44, 26, 'rgba(209, 149, 88, 0.78)');
  // Lush deep emerald Amazon & Congo Rainforests
  paintBiome(262, 316, 40, 34, 'rgba(26, 118, 52, 0.75)');
  paintBiome(546, 294, 38, 32, 'rgba(28, 122, 54, 0.72)');
  // North American Rockies / Taiga
  paintBiome(185, 146, 56, 32, 'rgba(42, 130, 62, 0.65)');

  // 3. Polar White Ice Caps (Arctic & Antarctica)
  const arctic = ctx.createLinearGradient(0, 0, 0, 56);
  arctic.addColorStop(0, '#FFFFFF');
  arctic.addColorStop(0.65, 'rgba(240, 248, 255, 0.85)');
  arctic.addColorStop(1, 'rgba(240, 248, 255, 0)');
  ctx.fillStyle = arctic;
  ctx.fillRect(0, 0, w, 56);

  const antarctic = ctx.createLinearGradient(0, h - 62, 0, h);
  antarctic.addColorStop(0, 'rgba(245, 250, 255, 0)');
  antarctic.addColorStop(0.42, 'rgba(245, 250, 255, 0.92)');
  antarctic.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = antarctic;
  ctx.fillRect(0, h - 62, w, 62);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Translucent Swirling Earth Cloud Layer Texture (Alpha-Blended)
 */
export function createEarthCloudTexture() {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Soft wispy atmospheric cloud streaks & swirls
  for (let i = 0; i < 65; i++) {
    const cx = Math.random() * w;
    const cy = 28 + Math.random() * (h - 56);
    const rx = 20 + Math.random() * 52;
    const ry = 5 + Math.random() * 14;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
    g.addColorStop(0.6, 'rgba(255, 255, 255, 0.22)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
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
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0.06 });
  });
}
