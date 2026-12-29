import * as THREE from 'three';

/**
 * Helper to create crisp CanvasTexture signage with full Vietnamese diacritics support.
 */
function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function toTexture(canvas, anisotropy = 8) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Glowing top room header banner (e.g. "BAN GIÁM ĐỐC", "PHÒNG NHÂN SỰ").
 */
export function createHeaderSignTexture(text, { bg1 = 'rgba(7, 28, 62, 0.88)', bg2 = 'rgba(14, 78, 148, 0.82)', border = '#00f5ff', textColor = '#ffffff', fontSize = 54 } = {}) {
  const { canvas, ctx } = makeCanvas(1024, 180);

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, bg1);
  grad.addColorStop(0.5, bg2);
  grad.addColorStop(1, bg1);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 22);
  ctx.fill();

  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.shadowColor = 'rgba(0, 245, 255, 0.9)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = textColor;
  ctx.font = `800 ${fontSize}px "Be Vietnam Pro", "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

  return toTexture(canvas);
}

/**
 * Executive nameplate placed on the front of desks ("HOÀNG ĐỨC ANH - GIÁM ĐỐC", etc.).
 */
export function createNameplateTexture(name, role, accent = '#fbbf24') {
  const { canvas, ctx } = makeCanvas(768, 220);

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 50px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, canvas.width / 2, 78);

  ctx.shadowBlur = 6;
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 36px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(role, canvas.width / 2, 152);

  return toTexture(canvas);
}

/**
 * Department checklist feature board mounted inside each room.
 */
export function createDepartmentBoardTexture(items, iconType = 'hr') {
  const { canvas, ctx } = makeCanvas(1024, 420);

  // Frosted blue tech panel
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#0b1e3b');
  grad.addColorStop(1, '#123666');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Left icon box
  ctx.fillStyle = 'rgba(0, 180, 255, 0.18)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(42, 65, 250, 290, 24);
  ctx.fill();
  ctx.stroke();

  // Draw crisp vector icon
  ctx.save();
  ctx.translate(167, 210);
  ctx.strokeStyle = '#7dd3fc';
  ctx.fillStyle = '#e0f2fe';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (iconType === 'hr') {
    // 3 people silhouettes
    for (const [ox, oy, sc] of [[-48, 18, 0.78], [48, 18, 0.78], [0, -8, 1]]) {
      ctx.beginPath();
      ctx.arc(ox, oy - 38 * sc, 24 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ox, oy + 42 * sc, 40 * sc, Math.PI, 0);
      ctx.fill();
    }
  } else if (iconType === 'accounting') {
    // Calculator
    ctx.strokeRect(-55, -75, 110, 150);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-38, -56, 76, 34);
    ctx.fillStyle = '#e0f2fe';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillRect(-38 + c * 28, -4 + r * 24, 18, 16);
      }
    }
  } else if (iconType === 'sales') {
    // Growth bar + trend arrow
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-62, 20, 26, 50);
    ctx.fillRect(-16, -6, 26, 76);
    ctx.fillRect(30, -38, 26, 108);
    ctx.strokeStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-64, 4);
    ctx.lineTo(-8, -32);
    ctx.lineTo(18, -14);
    ctx.lineTo(62, -64);
    ctx.stroke();
  } else if (iconType === 'it') {
    // AI Server / CPU Chip
    ctx.strokeRect(-52, -52, 104, 104);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-26, -26, 52, 52);
    for (const o of [-30, 0, 30]) {
      ctx.beginPath();
      ctx.moveTo(o, -52); ctx.lineTo(o, -76);
      ctx.moveTo(o, 52); ctx.lineTo(o, 76);
      ctx.moveTo(-52, o); ctx.lineTo(-76, o);
      ctx.moveTo(52, o); ctx.lineTo(76, o);
      ctx.stroke();
    }
  } else if (iconType === 'marketing') {
    // Signal / Broadcast waves
    ctx.beginPath();
    ctx.arc(0, 12, 18, 0, Math.PI * 2);
    ctx.fill();
    for (const r of [42, 68]) {
      ctx.beginPath();
      ctx.arc(0, 12, r, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(0, 74);
    ctx.stroke();
  } else {
    // Warehouse 3D box cube
    ctx.beginPath();
    ctx.moveTo(0, -72);
    ctx.lineTo(68, -34);
    ctx.lineTo(68, 42);
    ctx.lineTo(0, 78);
    ctx.lineTo(-68, 42);
    ctx.lineTo(-68, -34);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-68, -34);
    ctx.lineTo(0, 4);
    ctx.lineTo(68, -34);
    ctx.moveTo(0, 4);
    ctx.lineTo(0, 78);
    ctx.stroke();
  }
  ctx.restore();

  // Checklist items
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  items.forEach((label, idx) => {
    const y = 115 + idx * 96;
    // Check badge
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.roundRect(334, y - 24, 48, 48, 12);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(346, y);
    ctx.lineTo(356, y + 12);
    ctx.lineTo(372, y - 10);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 44px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(label, 404, y + 2);
  });

  return toTexture(canvas);
}

/**
 * Curved front facade main Vietnamese title banner.
 */
export function createFrontFacadeTexture() {
  const { canvas, ctx } = makeCanvas(2048, 360);

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#091a38');
  grad.addColorStop(0.5, '#0c3572');
  grad.addColorStop(1, '#091a38');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top & bottom neon lines
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(0, 6, canvas.width, 8);
  ctx.fillRect(0, canvas.height - 14, canvas.width, 8);

  ctx.shadowColor = 'rgba(0, 229, 255, 0.8)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 66px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HỆ THỐNG QUẢN TRỊ DOANH NGHIỆP THÔNG MINH', canvas.width / 2, 132);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '800 58px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('TÍCH HỢP TRÍ TUỆ NHÂN TẠO', canvas.width / 2, 238);

  return toTexture(canvas);
}

/**
 * Central AI Hub pedestal sign ("TRUNG TÂM AI / Phân tích - Dự báo - Tối ưu").
 */
export function createAiPedestalTexture() {
  const { canvas, ctx } = makeCanvas(2048, 340);

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#072247');
  grad.addColorStop(1, '#041229');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(0, 0, canvas.width, 10);
  ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

  // Repeat pattern twice around cylinder, centered on front (+Z)
  for (const cx of [canvas.width * 0.5]) {
    ctx.shadowColor = 'rgba(0, 229, 255, 0.9)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 76px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TRUNG TÂM AI', cx, 128);

    ctx.shadowBlur = 10;
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 44px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText('Phân tích - Dự báo - Tối ưu', cx, 228);
  }

  return toTexture(canvas);
}

/**
 * SMART ENTERPRISE corner & executive wall logo.
 */
export function createSmartEnterpriseLogoTexture({ darkBg = true } = {}) {
  const { canvas, ctx } = makeCanvas(640, 420);

  if (darkBg) {
    ctx.fillStyle = '#0b1830';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Growth bars + orange arrow
  const bars = [
    { x: 210, h: 60, color: '#f97316' },
    { x: 262, h: 92, color: '#fb923c' },
    { x: 314, h: 126, color: '#38bdf8' },
    { x: 366, h: 158, color: '#0ea5e9' },
  ];
  bars.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, 220 - b.h, 36, b.h);
  });

  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(195, 132);
  ctx.lineTo(295, 72);
  ctx.lineTo(335, 96);
  ctx.lineTo(426, 32);
  ctx.stroke();

  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(438, 24);
  ctx.lineTo(392, 26);
  ctx.lineTo(426, 68);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = darkBg ? '#fb923c' : '#0f2b52';
  ctx.font = '800 54px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SMART', canvas.width / 2, 294);
  ctx.fillStyle = darkBg ? '#fbbf24' : '#1d4ed8';
  ctx.fillText('ENTERPRISE', canvas.width / 2, 358);

  return toTexture(canvas);
}

/**
 * Dynamic animated World Map screen controller.
 */
export function createDynamicWorldMapScreen() {
  const { canvas, ctx } = makeCanvas(1024, 576);
  const texture = toTexture(canvas);
  const blobs = [
    [220, 175, 115, 58],
    [290, 325, 65, 90],
    [530, 165, 95, 52],
    [560, 295, 75, 92],
    [740, 200, 145, 78],
    [810, 385, 72, 48],
  ];
  const nodes = [[220, 175], [530, 165], [750, 210], [810, 385], [290, 320]];

  function update(t = 0) {
    ctx.fillStyle = '#051226';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 2;
    for (let x = 0; x < canvas.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    blobs.forEach(([x, y, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < nodes.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(nodes[i][0], nodes[i][1]);
      ctx.quadraticCurveTo(512, 60, nodes[i + 1][0], nodes[i + 1][1]);
      ctx.stroke();
    }
    nodes.forEach(([nx, ny], idx) => {
      const pulse = 7 + Math.sin(t * 4 + idx) * 3.5;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(nx, ny, pulse + 6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(nx, ny, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    for (let i = 0; i < 12; i++) {
      const h = 38 + Math.abs(Math.sin(t * 1.8 + i * 0.7)) * 82;
      ctx.fillStyle = i % 3 === 0 ? '#00e5ff' : '#3b82f6';
      ctx.fillRect(60 + i * 24, 520 - h, 16, h);
    }

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 28px "Be Vietnam Pro", sans-serif';
    ctx.fillText('GLOBAL TELEMETRY • LIVE SYNC', 58, 52);
    texture.needsUpdate = true;
  }

  update(0);
  return { texture, update };
}


export function createWorldMapScreenTexture() {
  return createDynamicWorldMapScreen().texture;
}

/**
 * Dynamic animated AI Neural Screen controller.
 */
export function createDynamicAiScreen() {
  const { canvas, ctx } = makeCanvas(1024, 576);
  const texture = toTexture(canvas);

  function update(t = 0) {
    ctx.fillStyle = '#051226';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const [idx, r] of [210, 160, 110].entries()) {
      ctx.strokeStyle = `rgba(0, 229, 255, ${0.22 + 0.14 * Math.sin(t * 3 + idx)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(512, 288, r, t * (idx % 2 === 0 ? 0.6 : -0.6), t * (idx % 2 === 0 ? 0.6 : -0.6) + Math.PI * 1.55);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(14, 165, 233, 0.26)';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(456, 275, 92, 118, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(568, 275, 92, 118, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 108px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AI', 512, 286);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`NEURAL ANALYTICS • LOAD ${Math.round(68 + Math.sin(t * 2) * 8)}%`, 512, 524);
    texture.needsUpdate = true;
  }

  update(0);
  return { texture, update };
}


export function createAiScreenTexture() {
  return createDynamicAiScreen().texture;
}

/**
 * Dynamic animated Sales Growth Chart controller.
 */
export function createDynamicChartBoard() {
  const { canvas, ctx } = makeCanvas(512, 360);
  const texture = toTexture(canvas);
  const baseHeights = [65, 95, 130, 175, 225];

  function update(t = 0) {
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    const pts = [];
    baseHeights.forEach((bh, i) => {
      const h = bh + Math.sin(t * 2.2 + i * 0.8) * 12;
      const x = 68 + i * 76;
      ctx.fillStyle = i >= 3 ? '#0284c7' : '#38bdf8';
      ctx.fillRect(x, 300 - h, 46, h);
      pts.push([x + 23, 290 - h]);
    });

    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 8;
    ctx.beginPath();
    pts.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    texture.needsUpdate = true;
  }

  update(0);
  return { texture, update };
}


export function createChartBoardTexture() {
  return createDynamicChartBoard().texture;
}

/**
 * Computer monitor UI texture.
 */
export function createMonitorScreenTexture(accent = '#38bdf8') {
  const { canvas, ctx } = makeCanvas(256, 160);
  ctx.fillStyle = '#07172e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = accent;
  ctx.fillRect(14, 14, 228, 22);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(14, 46, 100, 96);
  ctx.fillRect(126, 46, 116, 44);
  ctx.fillRect(126, 98, 116, 44);
  ctx.fillStyle = '#38bdf8';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(26 + i * 20, 126 - (i + 1) * 14, 12, (i + 1) * 14);
  }
  return toTexture(canvas);
}

/**
 * Luxury warm walnut wood parquet floor for Ban Giám Đốc & Meeting Room.
 */
export function createWoodFloorTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      const shade = (row * 7 + col * 13) % 3;
      ctx.fillStyle = shade === 0 ? '#966642' : shade === 1 ? '#825636' : '#8d5f3c';
      ctx.fillRect(x + 2, y + 2, 252, plankH - 4);

      // Subtle wood grain streaks
      ctx.fillStyle = 'rgba(45, 24, 10, 0.14)';
      for (let g = 0; g < 4; g++) {
        ctx.fillRect(x + 8, y + 10 + g * 13, 240, 2);
      }
    }
  }
  const tex = toTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

/**
 * Bright luxury marble tile floor for Reception & VIP Lounge.
 */
export function createMarbleFloorTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble veins
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (i * 43) % 512);
    ctx.bezierCurveTo(160, (i * 67) % 512, 340, (i * 29) % 512, 512, (i * 53) % 512);
    ctx.stroke();
  }

  // Tile grout lines
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
  ctx.lineWidth = 3;
  for (let g = 0; g <= 512; g += 128) {
    ctx.beginPath();
    ctx.moveTo(g, 0); ctx.lineTo(g, 512);
    ctx.moveTo(0, g); ctx.lineTo(512, g);
    ctx.stroke();
  }

  const tex = toTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Industrial warehouse floor with yellow-black safety hazard perimeter stripes.
 */
export function createWarehouseFloorTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle concrete tile joints
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i, 512);
    ctx.moveTo(0, i); ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Yellow-black hazard border around edges
  const border = 26;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 512, border);
  ctx.rect(0, 512 - border, 512, border);
  ctx.rect(0, 0, border, 512);
  ctx.rect(512 - border, 0, border, 512);
  ctx.clip();

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#0f172a';
  for (let s = -512; s < 1024; s += 36) {
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.lineTo(s + 18, 0);
    ctx.lineTo(s - 512 + 18, 512);
    ctx.lineTo(s - 512, 512);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // AGV lane guide line
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.setLineDash([18, 12]);
  ctx.strokeRect(56, 360, 400, 100);

  return toTexture(canvas);
}

/**
 * Dark-tech raised server room floor tiles with subtle cyan grid for Phòng IT.
 */
export function createTechFloorTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i, 512);
    ctx.moveTo(0, i); ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle corner glowing dots
  ctx.fillStyle = 'rgba(0, 229, 255, 0.5)';
  for (let x = 64; x < 512; x += 128) {
    for (let y = 64; y < 512; y += 128) {
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
  }

  const tex = toTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Futuristic skyscraper facade with illuminated office windows for City Skyline.
 */
export function createSkyscraperWindowTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#0a1326';
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 16; y < 496; y += 22) {
    for (let x = 14; x < 242; x += 26) {
      const rnd = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const frac = rnd - Math.floor(rnd);
      if (frac > 0.42) {
        ctx.fillStyle = frac > 0.85 ? '#fde68a' : frac > 0.65 ? '#38bdf8' : '#1e3a5f';
        ctx.fillRect(x, y, 16, 11);
      }
    }
  }
  const tex = toTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Dynamic Architectural Facade LED Marquee Screen displaying brand, leadership & live AI KPIs.
 */
export function createDynamicFacadeLedScreen() {
  const { canvas, ctx } = makeCanvas(1024, 148);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const tickerText =
    '★ SMART ENTERPRISE 3D  •  GĐ: HOÀNG ĐỨC ANH  •  PGĐ: BÙI XUÂN DIỆU  •  AI CORE: 98.8%  •  DOANH THU: 18.4 TỶ (+19.2%)  •  45+ NHÂN SỰ  •  4 TRẠM SẠC EV  •  HỆ THỐNG QUẢN TRỊ DOANH NGHIỆP THÔNG MINH TÍCH HỢP AI   ';

  function update(t, statusText = '') {
    // Deep LED panel background
    const bg = ctx.createLinearGradient(0, 0, canvas.width, 0);
    bg.addColorStop(0, '#041226');
    bg.addColorStop(0.5, '#092447');
    bg.addColorStop(1, '#041226');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle LED pixel scanlines
    ctx.fillStyle = 'rgba(0, 245, 255, 0.05)';
    for (let y = 0; y < canvas.height; y += 6) {
      ctx.fillRect(0, y, canvas.width, 2);
    }

    // Glowing cyan + gold top/bottom neon rails
    ctx.fillStyle = '#00f5ff';
    ctx.fillRect(0, 0, canvas.width, 5);
    ctx.fillStyle = '#ffb000';
    ctx.fillRect(0, canvas.height - 5, canvas.width, 5);

    // Top live status bar
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const liveDot = Math.sin(t * 5) > 0 ? '● LIVE' : '○ LIVE';
    ctx.fillStyle = '#22c55e';
    ctx.fillText(liveDot, 22, 30);

    ctx.fillStyle = '#bae6fd';
    ctx.fillText(
      statusText || 'TRỤ SỞ TẬP ĐOÀN THÔNG MINH • AI DIGITAL TWIN',
      128,
      30
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('AI SYNC 18ms • 99.4%', canvas.width - 22, 30);

    // Scrolling LED marquee main text
    ctx.save();
    ctx.beginPath();
    ctx.rect(14, 52, canvas.width - 28, 84);
    ctx.clip();

    ctx.font = '800 44px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(tickerText).width;
    const offset = (t * 95) % textWidth;

    ctx.shadowColor = 'rgba(0, 245, 255, 0.85)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(tickerText, 18 - offset, 96);
    ctx.fillText(tickerText, 18 - offset + textWidth, 96);
    ctx.restore();

    // Subtle side vignette
    const vigL = ctx.createLinearGradient(0, 0, 48, 0);
    vigL.addColorStop(0, 'rgba(4, 18, 38, 0.95)');
    vigL.addColorStop(1, 'rgba(4, 18, 38, 0)');
    ctx.fillStyle = vigL;
    ctx.fillRect(0, 52, 48, 84);

    const vigR = ctx.createLinearGradient(canvas.width - 48, 0, canvas.width, 0);
    vigR.addColorStop(0, 'rgba(4, 18, 38, 0)');
    vigR.addColorStop(1, 'rgba(4, 18, 38, 0.95)');
    ctx.fillStyle = vigR;
    ctx.fillRect(canvas.width - 48, 52, 48, 84);

    texture.needsUpdate = true;
  }

  update(0);
  return { texture, update };
}

function drawDaiNamSunLogo(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#f97316';
  ctx.shadowColor = 'rgba(249, 115, 22, 0.9)';
  ctx.shadowBlur = 16;
  // Core sun circle
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
  ctx.fill();
  // 16 radiating sun rays
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.09) * r * 0.65, Math.sin(a - 0.09) * r * 0.65);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a + 0.09) * r * 0.65, Math.sin(a + 0.09) * r * 0.65);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Glowing Rooftop Crown Banner: "SMART ENTERPRISE 3D | AI DIGITAL TWIN"
 */
export function createDaiNamCrownBannerTexture() {
  const { canvas, ctx } = makeCanvas(1280, 176);
  const grad = ctx.createLinearGradient(0, 0, 1280, 0);
  grad.addColorStop(0, '#0a1c3d');
  grad.addColorStop(0.5, '#123061');
  grad.addColorStop(1, '#0a1c3d');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(6, 6, 1268, 164, 18);
  ctx.fill();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Glowing tech AI emblem ring
  ctx.save();
  ctx.translate(110, 88);
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(0, 245, 255, 0.9)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffb000';
  ctx.font = '800 32px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AI', 0, 2);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 245, 255, 0.8)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 56px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('SMART ENTERPRISE 3D', 185, 72);

  ctx.shadowBlur = 6;
  ctx.fillStyle = '#ffb000';
  ctx.font = '700 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('HỆ THỐNG QUẢN TRỊ DOANH NGHIỆP THÔNG MINH TÍCH HỢP AI', 188, 126);

  return toTexture(canvas);
}

/**
 * Front Entrance Monument Gate Sign: "SMART ENTERPRISE 3D — AI DIGITAL TWIN"
 */
export function createDaiNamGateTexture() {
  const { canvas, ctx } = makeCanvas(1024, 220);
  const grad = ctx.createLinearGradient(0, 0, 1024, 220);
  grad.addColorStop(0, '#09172e');
  grad.addColorStop(0.5, '#112648');
  grad.addColorStop(1, '#09172e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 220);

  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 1008, 204);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 245, 255, 0.75)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 58px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('SMART ENTERPRISE 3D', 512, 84);

  ctx.shadowBlur = 6;
  ctx.fillStyle = '#fde68a';
  ctx.font = '700 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('QUẢN TRỊ DOANH NGHIỆP THÔNG MINH TÍCH HỢP AI', 512, 152);

  return toTexture(canvas);
}
