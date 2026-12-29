import * as THREE from 'three';

const woodWarmMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.42, metalness: 0.08 });
const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x4a2f18, roughness: 0.38, metalness: 0.12 });
const leatherBrownMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.55, metalness: 0.06 });
const creamFabricMat = new THREE.MeshStandardMaterial({ color: 0xe7dfd5, roughness: 0.8 });
const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.78 });
const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
const glassClearMat = new THREE.MeshStandardMaterial({
  color: 0xbae6fd,
  transparent: true,
  opacity: 0.22,
  roughness: 0.1,
  metalness: 0.3,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });

/**
 * 1. Phòng Giám Đốc: Luxury Brown Leather Sofa Lounge Set + Coffee Table
 */
export function createVipLeatherLounge() {
  const g = new THREE.Group();
  for (const sz of [-1.15, 1.15]) {
    const sofa = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.38, 0.85), leatherBrownMat);
    base.position.y = 0.24;
    base.castShadow = true;
    sofa.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.52, 0.22), leatherBrownMat);
    back.position.set(0, 0.58, sz < 0 ? -0.32 : 0.32);
    sofa.add(back);
    for (const ax of [-1.05, 1.05]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.48, 0.85), leatherBrownMat);
      arm.position.set(ax, 0.36, 0);
      sofa.add(arm);
    }
    sofa.position.z = sz;
    g.add(sofa);
  }
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.75), woodDarkMat);
  tableTop.position.y = 0.42;
  g.add(tableTop);
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.45), darkMetalMat);
  tableBase.position.y = 0.19;
  g.add(tableBase);
  return g;
}

/**
 * 2. Phòng Phó Giám Đốc: Round Wood Discussion Table + 4 Modern Chairs
 */
export function createRoundDiscussionSet() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.07, 24), woodWarmMat);
  top.position.y = 0.74;
  top.castShadow = true;
  g.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.38, 0.72, 16), darkMetalMat);
  leg.position.y = 0.36;
  g.add(leg);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ch = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12), creamFabricMat);
    seat.position.y = 0.45;
    ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.07), creamFabricMat);
    back.position.set(0, 0.68, -0.2);
    ch.add(back);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 0.44, 8), metalMat);
    stem.position.y = 0.22;
    ch.add(stem);
    ch.position.set(Math.cos(a) * 1.32, 0, Math.sin(a) * 1.32);
    ch.rotation.y = -a + Math.PI / 2;
    g.add(ch);
  }
  return g;
}

/**
 * 3. Trung Tâm AI: Curved Panoramic Command Screens + Operator Consoles around the AI Hub
 */
export function createAiPanoramicConsoles() {
  const g = new THREE.Group();
  const consoleMat = new THREE.MeshStandardMaterial({ color: 0x0f2544, roughness: 0.3, metalness: 0.55 });
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, side: THREE.DoubleSide });

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.55), consoleMat);
    desk.position.set(Math.cos(a) * 4.45, 0.36, Math.sin(a) * 4.45);
    desk.rotation.y = -a + Math.PI / 2;
    g.add(desk);

    const holoScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.68), screenMat);
    holoScreen.position.set(Math.cos(a) * 4.35, 1.08, Math.sin(a) * 4.35);
    holoScreen.rotation.y = -a + Math.PI / 2;
    g.add(holoScreen);
  }
  return g;
}

/**
 * 4. Living Green Moss Wall (Phòng Nhân Sự & Sảnh Lễ Tân VIP)
 */
export function createLivingGreenWall(width = 3.2, height = 2.6) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, height + 0.16, 0.12), woodDarkMat);
  g.add(frame);
  const moss = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x2f6b2f, roughness: 0.92 })
  );
  g.add(moss);

  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
  for (let i = 0; i < 18; i++) {
    const lx = (Math.sin(i * 12.7) * 0.44) * width;
    const ly = (Math.cos(i * 7.3) * 0.42) * height;
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 3) * 0.06, 0), i % 2 === 0 ? leafMat1 : leafMat2);
    tuft.position.set(lx, ly, 0.12);
    tuft.scale.set(1.2, 0.9, 0.5);
    g.add(tuft);
  }
  return g;
}

/**
 * 4B. Phòng Nhân Sự: Glass Interview Booth (Phòng phỏng vấn kính)
 */
export function createGlassInterviewBooth() {
  const g = new THREE.Group();
  const w = 2.6;
  const d = 2.2;
  const h = 2.5;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), creamFabricMat);
  topCap.position.y = h;
  g.add(topCap);

  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassClearMat);
  frontGlass.position.set(0, h / 2, d / 2);
  g.add(frontGlass);
  const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(d, h), glassClearMat);
  sideGlass.rotation.y = Math.PI / 2;
  sideGlass.position.set(w / 2, h / 2, 0);
  g.add(sideGlass);

  for (const [cx, cz] of [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), darkMetalMat);
    post.position.set(cx, h / 2, cz);
    g.add(post);
  }

  const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.72), woodWarmMat);
  tbl.position.set(0, 0.74, 0);
  g.add(tbl);
  const tblLeg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.5), darkMetalMat);
  tblLeg.position.set(0, 0.36, 0);
  g.add(tblLeg);
  return g;
}

/**
 * 5. Phòng Kế Toán: Glass-Door Secure Filing Cabinets (Tủ lưu trữ bảo mật)
 */
export function createSecureFilingCabinets(count = 3) {
  const g = new THREE.Group();
  const binderColors = [0x3b82f6, 0xf59e0b, 0x10b981, 0xef4444];
  for (let i = 0; i < count; i++) {
    const cab = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.48), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.3 }));
    body.position.y = 1.1;
    cab.add(body);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.95), glassClearMat);
    door.position.set(0, 1.1, 0.25);
    cab.add(door);
    for (let shelf = 0; shelf < 3; shelf++) {
      for (let b = 0; b < 4; b++) {
        const binder = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.34, 0.24),
          new THREE.MeshStandardMaterial({ color: binderColors[(shelf + b) % binderColors.length], roughness: 0.6 })
        );
        binder.position.set(-0.32 + b * 0.21, 0.55 + shelf * 0.55, 0.08);
        cab.add(binder);
      }
    }
    cab.position.x = (i - (count - 1) / 2) * 1.24;
    g.add(cab);
  }
  return g;
}

/**
 * 6. Phòng IT & Server: 3-Monitor Curved NOC Monitoring Station (Trạm giám sát)
 */
export function createNocMonitoringStation() {
  const g = new THREE.Group();
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.9), darkMetalMat);
  desk.position.y = 0.75;
  g.add(desk);
  for (const lx of [-1.15, 1.15]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.74, 0.72), metalMat);
    leg.position.set(lx, 0.37, 0);
    g.add(leg);
  }
  const scrMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
  for (const [mx, mz, ry] of [[-0.82, -0.18, 0.28], [0, -0.26, 0], [0.82, -0.18, -0.28]]) {
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.05), darkMetalMat);
    mon.position.set(mx, 1.06, mz);
    mon.rotation.y = ry;
    g.add(mon);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), scrMat);
    face.position.set(mx, 1.06, mz + 0.03);
    face.rotation.y = ry;
    g.add(face);
  }
  return g;
}

/**
 * 7. Phòng Kinh Doanh: 2 Glass Acoustic Phone-Call Booths
 */
export function createPhoneCallBooths() {
  const g = new THREE.Group();
  for (const bx of [-0.72, 0.72]) {
    const booth = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.3, 0.1), darkMetalMat);
    back.position.set(0, 1.15, -0.52);
    booth.add(back);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 1.1), darkMetalMat);
    top.position.set(0, 2.3, 0);
    booth.add(top);
    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 2.2), glassClearMat);
    frontGlass.position.set(0, 1.12, 0.54);
    booth.add(frontGlass);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.38), woodWarmMat);
    shelf.position.set(0, 0.92, -0.25);
    booth.add(shelf);
    booth.position.x = bx;
    g.add(booth);
  }
  return g;
}

/**
 * 8. Phòng Marketing: Creative Curved Lounge + Photo/Video Production Studio (Backdrop, Camera Tripod & Softbox Lights!)
 */
export function createMarketingStudioSet() {
  const g = new THREE.Group();

  // Left: Curved Cream Creative Sofa + Colorful Poufs
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * 0.65 + (i / 4) * Math.PI * 0.9;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.68), creamFabricMat);
    seg.position.set(-2.3 + Math.cos(a) * 1.15, 0.24, Math.sin(a) * 1.15);
    seg.rotation.y = -a;
    g.add(seg);
  }
  for (const [px, pz, col] of [[-2.0, 0.2, 0xf59e0b], [-1.3, -0.35, 0x38bdf8], [-1.5, 0.65, 0xec4899]]) {
    const pouf = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.32, 14), new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 }));
    pouf.position.set(px, 0.16, pz);
    g.add(pouf);
  }

  // Right: White Cyclorama Photo Studio Backdrop + Softbox Lights + Tripod Camera
  const backdrop = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.3, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 })
  );
  backdrop.position.set(2.3, 1.15, -1.6);
  g.add(backdrop);
  const backdropFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 })
  );
  backdropFloor.rotation.x = -Math.PI / 2;
  backdropFloor.position.set(2.3, 0.03, -0.7);
  g.add(backdropFloor);

  // 2 Studio Softbox Lights
  for (const lx of [1.0, 3.6]) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.85, 8), darkMetalMat);
    stand.position.set(lx, 0.92, 0.35);
    g.add(stand);
    const softbox = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 0.26), darkMetalMat);
    softbox.position.set(lx, 1.88, 0.35);
    softbox.lookAt(2.3, 1.1, -1.4);
    g.add(softbox);
    const diffuser = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    diffuser.position.set(lx, 1.88, 0.2);
    diffuser.lookAt(2.3, 1.1, -1.4);
    g.add(diffuser);
  }

  // Camera on Tripod
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.28, 1.25, 6), darkMetalMat);
  tripod.position.set(2.3, 0.62, 0.9);
  g.add(tripod);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.34), darkMetalMat);
  camBody.position.set(2.3, 1.32, 0.9);
  g.add(camBody);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.22, 12), metalMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(2.3, 1.32, 0.68);
  g.add(lens);

  return g;
}

/**
 * 10. Phòng Họp AI: 6-Participant Online Video Conference Wall Screen
 */
export function createVideoConfScreen(width = 4.2, height = 2.0) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#091930';
  ctx.fillRect(0, 0, 768, 384);
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 760, 376);

  // Header
  ctx.fillStyle = '#00f5ff';
  ctx.font = '800 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('● HỌP TRỰC TUYẾN AI — SMART ENTERPRISE', 24, 38);

  const names = ['GĐ Hoàng Đức Anh', 'PGĐ Bùi Xuân Diệu', 'TP Kinh Doanh', 'TP Nhân Sự', 'TP IT & Server', 'Trợ lý AI Core'];
  const colors = ['#1d4ed8', '#0284c7', '#0f766e', '#7c3aed', '#b45309', '#0891b2'];
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 22 + col * 246;
    const y = 58 + row * 156;
    ctx.fillStyle = '#0f2744';
    ctx.fillRect(x, y, 232, 142);
    ctx.strokeStyle = i === 0 ? '#ffb000' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 232, 142);

    // Silhouette avatar
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.arc(x + 116, y + 54, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 116, y + 116, 38, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = 'rgba(4, 14, 30, 0.8)';
    ctx.fillRect(x + 4, y + 112, 224, 26);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 14px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(names[i], x + 12, y + 130);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex })
  );
}

/**
 * 11. Sảnh Lễ Tân VIP: 4 Glass Speed-Gate Turnstiles
 */
export function createSpeedGateTurnstiles() {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.85;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 1.15), metalMat);
    body.position.set(x, 0.46, 0);
    g.add(body);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 1.16), cyanGlowMat);
    strip.position.set(x, 0.93, 0);
    g.add(strip);
    if (i < 3) {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.65, 0.04), glassClearMat);
      flap.position.set(x + 0.42, 0.56, 0);
      g.add(flap);
    }
  }
  return g;
}

/**
 * 12. Khuôn Viên & EV: Curved Solar-Panel EV Charging Canopy
 */
export function createCurvedSolarEvCanopy() {
  const g = new THREE.Group();
  for (const px of [-2.4, 2.4]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.1, 10), metalMat);
    pillar.position.set(px, 1.55, -1.1);
    pillar.castShadow = true;
    g.add(pillar);
  }
  const roofFrame = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 3.4), darkMetalMat);
  roofFrame.position.set(0, 3.25, 0.1);
  roofFrame.rotation.x = 0.22;
  roofFrame.castShadow = true;
  g.add(roofFrame);

  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.18, metalness: 0.72 });
  for (let c = 0; c < 4; c++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 3.1), solarMat);
    panel.position.set(-2.22 + c * 1.48, 3.35, 0.1);
    panel.rotation.x = 0.22;
    g.add(panel);
  }
  return g;
}
