import * as THREE from 'three';

function createOutputTagSprite(title, subtitle, accent = '#00f5ff') {
  const c = document.createElement('canvas');
  c.width = 580;
  c.height = 132;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 580, 132);
  grad.addColorStop(0, 'rgba(6, 18, 42, 0.92)');
  grad.addColorStop(1, 'rgba(12, 34, 68, 0.88)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(10, 10, 560, 112, 18);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(title, 290, 48, 530);

  ctx.fillStyle = accent;
  ctx.font = '700 21px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(subtitle, 290, 90, 530);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(6.2, 1.42, 1);
  sp.renderOrder = 15;
  return sp;
}

function createPedestalRing(colorHex) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.06, 10, 36),
    new THREE.MeshBasicMaterial({ color: colorHex })
  );
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(1.38, 32),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  disc.rotation.x = -Math.PI / 2;
  g.add(disc);
  return g;
}

/**
 * Builds the 5 Animated 3D Output Product Models floating above the Smart Enterprise Building,
 * each connected by a vertical neon data beam to its source department.
 */
export function createOutputs3DShowcase() {
  const group = new THREE.Group();
  group.visible = false; // Toggled on via "🧊 Đầu ra 3D"

  const items = [];

  // Helper: vertical laser beam connecting building floor/room -> floating 3D output pedestal
  function addDataBeam(fromX, fromY, fromZ, toX, toY, toZ, colorHex) {
    const start = new THREE.Vector3(fromX, fromY, fromZ);
    const end = new THREE.Vector3(toX, toY, toZ);
    const curve = new THREE.LineCurve3(start, end);
    const beam = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 6, 0.11, 8, false),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 })
    );
    group.add(beam);
  }

  // ---------------------------------------------------------------------------
  // 1. BÁO CÁO ĐIỀU HÀNH & DỰ BÁO AI (3D Holographic KPI Dashboard + Rising Bars)
  // ---------------------------------------------------------------------------
  {
    const holder = new THREE.Group();
    const basePos = new THREE.Vector3(-10.2, 16.4, -7.5);
    holder.position.copy(basePos);
    holder.add(createPedestalRing(0xffb000));

    const spinGroup = new THREE.Group();
    spinGroup.position.y = 0.25;
    // Translucent glass tablet backplate
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.55, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x0b2545, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.5 })
    );
    board.position.set(0, 0.95, -0.25);
    spinGroup.add(board);

    // 5 Rising 3D Neon KPI Bars
    const barHeights = [0.55, 0.78, 0.96, 1.18, 1.45];
    barHeights.forEach((bh, i) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, bh, 0.28),
        new THREE.MeshStandardMaterial({
          color: i === 4 ? 0xffb000 : 0x00f5ff,
          emissive: i === 4 ? 0xd97706 : 0x0284c7,
          emissiveIntensity: 0.65,
          roughness: 0.25,
        })
      );
      bar.position.set(-0.8 + i * 0.4, bh / 2 + 0.15, 0.12);
      spinGroup.add(bar);
    });
    holder.add(spinGroup);

    const tag = createOutputTagSprite('📊 BÁO CÁO ĐIỀU HÀNH & DỰ BÁO AI', 'Doanh thu 18,4 Tỷ (+19,2%) • Ký duyệt số', '#ffb000');
    tag.position.set(0, 2.75, 0);
    holder.add(tag);

    group.add(holder);
    addDataBeam(-10.6, 10.5, -11.8, basePos.x, basePos.y - 0.1, basePos.z, 0xffb000);
    items.push({ holder, spinGroup, baseY: basePos.y, phase: 0.0 });
  }

  // ---------------------------------------------------------------------------
  // 2. BẢNG LƯƠNG 45 NHÂN SỰ & TÀI CHÍNH ERP (3D Gold Coins Stack + Ledger Card)
  // ---------------------------------------------------------------------------
  {
    const holder = new THREE.Group();
    const basePos = new THREE.Vector3(-12.2, 13.8, 3.2);
    holder.position.copy(basePos);
    holder.add(createPedestalRing(0x34d399));

    const spinGroup = new THREE.Group();
    spinGroup.position.y = 0.25;
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.2 });
    const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.45, roughness: 0.3 });

    // 3 Stacks of 3D Gold Coins
    [[-0.55, 0.2, 4], [0.0, -0.2, 6], [0.55, 0.25, 5]].forEach(([cx, cz, count]) => {
      for (let k = 0; k < count; k++) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 18), goldMat);
        coin.position.set(cx, 0.12 + k * 0.14, cz);
        spinGroup.add(coin);
      }
    });
    // Floating Emerald Payroll Card
    const card = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.08), emeraldMat);
    card.position.set(0, 1.35, 0);
    card.rotation.z = 0.12;
    spinGroup.add(card);
    holder.add(spinGroup);

    const tag = createOutputTagSprite('💰 BẢNG LƯƠNG & TÀI CHÍNH ERP', '45 Nhân sự • 1,485 Tỷ VNĐ • Chấm công FaceID', '#34d399');
    tag.position.set(0, 2.75, 0);
    holder.add(tag);

    group.add(holder);
    addDataBeam(-13.0, 6.2, 3.2, basePos.x, basePos.y - 0.1, basePos.z, 0x34d399);
    items.push({ holder, spinGroup, baseY: basePos.y, phase: 1.3 });
  }

  // ---------------------------------------------------------------------------
  // 3. BÁO CÁO ZALO BOT 17:00 & CẢNH BÁO LABOPS (3D Smartphone + Message Core)
  // ---------------------------------------------------------------------------
  {
    const holder = new THREE.Group();
    const basePos = new THREE.Vector3(0, 17.6, -3.2);
    holder.position.copy(basePos);
    holder.add(createPedestalRing(0x00f5ff));

    const spinGroup = new THREE.Group();
    spinGroup.position.y = 0.25;
    // Sleek 3D Smartphone Body
    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 2.05, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.25 })
    );
    phoneBody.position.y = 1.15;
    spinGroup.add(phoneBody);

    // Glowing Zalo Blue Screen
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 1.82),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
    );
    screen.position.set(0, 1.15, 0.08);
    spinGroup.add(screen);

    // 3 Chat Message Bars on Screen
    [0.45, 0.0, -0.45].forEach((my, i) => {
      const msg = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.22, 0.04),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0xfef08a : 0xffffff })
      );
      msg.position.set(i === 1 ? 0.06 : -0.06, 1.15 + my, 0.1);
      spinGroup.add(msg);
    });

    // Orbiting Cyan Security Ring
    const shieldRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.045, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    shieldRing.position.y = 1.15;
    shieldRing.rotation.x = Math.PI / 3;
    spinGroup.add(shieldRing);
    holder.add(spinGroup);

    const tag = createOutputTagSprite('💬 BÁO CÁO ZALO BOT & LABOPS 17:00', 'Tự động gửi Zalo GĐ • Cảnh báo P0/P1 • 18 ms', '#00f5ff');
    tag.position.set(0, 3.05, 0);
    holder.add(tag);

    group.add(holder);
    addDataBeam(0, 12.2, -3.2, basePos.x, basePos.y - 0.1, basePos.z, 0x00f5ff);
    items.push({ holder, spinGroup, baseY: basePos.y, phase: 2.5 });
  }

  // ---------------------------------------------------------------------------
  // 4. ĐƠN HÀNG KHÉP KÍN & CRM MARKETING (3D Glowing Diamond + Growth Arrow)
  // ---------------------------------------------------------------------------
  {
    const holder = new THREE.Group();
    const basePos = new THREE.Vector3(10.8, 15.8, -4.5);
    holder.position.copy(basePos);
    holder.add(createPedestalRing(0xf472b6));

    const spinGroup = new THREE.Group();
    spinGroup.position.y = 0.25;
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.72, 0),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.4 })
    );
    gem.position.y = 1.05;
    spinGroup.add(gem);

    // Ascending Growth Arrow
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.25, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    shaft.position.set(0.65, 1.15, 0);
    shaft.rotation.z = -0.45;
    spinGroup.add(shaft);
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.42, 10),
      new THREE.MeshBasicMaterial({ color: 0xffb000 })
    );
    tip.position.set(0.92, 1.72, 0);
    tip.rotation.z = -0.45;
    spinGroup.add(tip);
    holder.add(spinGroup);

    const tag = createOutputTagSprite('📈 ĐƠN HÀNG & AI MARKETING CRM', '412 Đơn hàng khép kín • 14 Chiến dịch ROAS 4.8x', '#f472b6');
    tag.position.set(0, 2.75, 0);
    holder.add(tag);

    group.add(holder);
    addDataBeam(9.2, 3.2, 3.8, basePos.x, basePos.y - 0.1, basePos.z, 0xf472b6);
    items.push({ holder, spinGroup, baseY: basePos.y, phase: 3.8 });
  }

  // ---------------------------------------------------------------------------
  // 5. LỆNH XUẤT KHO & CHUỖI CUNG ỨNG AGV (3D Smart Cargo Crate + Laser Scanner)
  // ---------------------------------------------------------------------------
  {
    const holder = new THREE.Group();
    const basePos = new THREE.Vector3(12.2, 12.6, 11.2);
    holder.position.copy(basePos);
    holder.add(createPedestalRing(0xfb923c));

    const spinGroup = new THREE.Group();
    spinGroup.position.y = 0.25;
    // Smart Logistics Crate
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 1.15, 1.25),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55, metalness: 0.15 })
    );
    crate.position.y = 0.85;
    spinGroup.add(crate);

    // Wireframe Smart-Scan Cage around Crate
    const cage = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 1.45, 1.55),
      new THREE.MeshBasicMaterial({ color: 0x00f5ff, wireframe: true, transparent: true, opacity: 0.7 })
    );
    cage.position.y = 0.85;
    spinGroup.add(cage);

    // Scanning Laser Ring
    const scanRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.08, 0.04, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    scanRing.rotation.x = Math.PI / 2;
    scanRing.position.y = 0.85;
    spinGroup.add(scanRing);
    holder.add(spinGroup);

    const tag = createOutputTagSprite('📦 LỆNH XUẤT KHO & ROBOT AGV', 'Tự động hóa 95% • Băng chuyền Laser • 2 Xe tải', '#fb923c');
    tag.position.set(0, 2.75, 0);
    holder.add(tag);

    group.add(holder);
    addDataBeam(12.0, 3.2, 12.4, basePos.x, basePos.y - 0.1, basePos.z, 0xfb923c);
    items.push({ holder, spinGroup, scanRing, baseY: basePos.y, phase: 5.1 });
  }

  // Scale up all 5 floating 3D output models so they pop dramatically in panoramic view!
  items.forEach((it) => {
    it.holder.scale.setScalar(1.35);
  });

  function update(elapsed, dt) {
    if (!group.visible) return;
    items.forEach((it) => {
      it.holder.position.y = it.baseY + Math.sin(elapsed * 1.9 + it.phase) * 0.32;
      it.spinGroup.rotation.y += dt * 0.85;
      if (it.scanRing) {
        it.scanRing.position.y = 0.85 + Math.sin(elapsed * 3.6) * 0.55;
      }
    });
  }

  return { group, items, update };
}
