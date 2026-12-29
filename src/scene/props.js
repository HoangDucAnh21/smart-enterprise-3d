import * as THREE from 'three';
import {
  createMonitorScreenTexture,
  createNameplateTexture,
  createSkyscraperWindowTexture,
} from './textures.js';

// Shared materials to keep draw calls & memory low
const MAT = {
  woodLight: new THREE.MeshStandardMaterial({ color: 0xd6b087, roughness: 0.55, metalness: 0.05 }),
  woodDark: new THREE.MeshStandardMaterial({ color: 0x6b442a, roughness: 0.48, metalness: 0.08 }),
  metalDark: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 }),
  metalSilver: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 }),
  chairDark: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xf1c2a0, roughness: 0.65 }),
  suitNavy: new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.6 }),
  suitCharcoal: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
  shirtWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }),
  shirtBlue: new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.7 }),
  hairDark: new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.8 }),
  hairBrown: new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.78 }),
  eyeWhite: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  pupilDark: new THREE.MeshBasicMaterial({ color: 0x0f172a }),
  lipMale: new THREE.MeshStandardMaterial({ color: 0xc27868, roughness: 0.6 }),
  lipFemale: new THREE.MeshStandardMaterial({ color: 0xd94662, roughness: 0.5 }),
  cheekBlush: new THREE.MeshBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.35 }),
  potWhite: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 }),
  soil: new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.9 }),
  leafGreen: new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.65 }),
  leafLight: new THREE.MeshStandardMaterial({ color: 0x48bb78, roughness: 0.6 }),
  cardboard: new THREE.MeshStandardMaterial({ color: 0xc69358, roughness: 0.82 }),
  cardboardTape: new THREE.MeshStandardMaterial({ color: 0xa87740, roughness: 0.75 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.22,
    roughness: 0.12,
    metalness: 0.35,
    depthWrite: false,
  }),
  neonCyan: new THREE.MeshBasicMaterial({ color: 0x00e5ff }),
};

const monitorScreenMat = new THREE.MeshBasicMaterial({ map: createMonitorScreenTexture('#38bdf8') });
const monitorScreenAltMat = new THREE.MeshBasicMaterial({ map: createMonitorScreenTexture('#22d3ee') });

/**
 * Builds an expressive 3D head with eyes, pupils, eyebrows, nose, smiling mouth, ears, and hair.
 */
export function createHeadGroup({ isFemale = false, isExecutive = false, hairStyle = 'dark' } = {}) {
  const headGroup = new THREE.Group();
  const hairMat = hairStyle === 'brown' ? MAT.hairBrown : MAT.hairDark;

  // Cranium / Face
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), MAT.skin);
  head.castShadow = true;
  headGroup.add(head);

  // Ears
  for (const sx of [-0.155, 0.155]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), MAT.skin);
    ear.scale.set(0.65, 1, 0.7);
    ear.position.set(sx, -0.01, 0);
    headGroup.add(ear);
  }

  // Eyes (facing +Z) with blinkable scale group
  const eyesGroup = new THREE.Group();
  for (const sx of [-0.056, 0.056]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), MAT.eyeWhite);
    sclera.scale.set(1.0, 1.15, 0.55);
    sclera.position.set(sx, 0.024, 0.138);
    eyesGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 10), MAT.pupilDark);
    pupil.scale.set(1.0, 1.1, 0.6);
    pupil.position.set(sx, 0.024, 0.15);
    eyesGroup.add(pupil);

    // Eyebrow
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, 0.016), hairMat);
    brow.position.set(sx, 0.064, 0.145);
    brow.rotation.z = isFemale ? (sx < 0 ? 0.12 : -0.12) : 0;
    headGroup.add(brow);
  }
  headGroup.add(eyesGroup);

  // Subtle nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.05, 8), MAT.skin);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.005, 0.162);
  headGroup.add(nose);

  // Warm smile mouth
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.0085, 8, 14, Math.PI * 0.85),
    isFemale ? MAT.lipFemale : MAT.lipMale
  );
  smile.position.set(0, -0.048, 0.142);
  smile.rotation.z = Math.PI * 1.075;
  headGroup.add(smile);

  if (isFemale) {
    for (const sx of [-0.088, 0.088]) {
      const blush = new THREE.Mesh(new THREE.CircleGeometry(0.024, 12), MAT.cheekBlush);
      blush.position.set(sx, -0.025, 0.138);
      blush.rotation.y = sx < 0 ? -0.45 : 0.45;
      headGroup.add(blush);
    }
  }

  // Hair cap
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.172, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairTop.position.set(0, 0.02, -0.015);
  hairTop.rotation.x = -0.28;
  headGroup.add(hairTop);

  // Side hair / Executive quiff or Female long hair
  if (isFemale) {
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.14), hairMat);
    hairBack.position.set(0, -0.11, -0.09);
    headGroup.add(hairBack);

    const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.08), hairMat);
    bangs.position.set(0, 0.115, 0.095);
    bangs.rotation.z = 0.08;
    headGroup.add(bangs);
  } else {
    const quiff = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.065, 0.13), hairMat);
    quiff.position.set(0, 0.135, 0.065);
    quiff.rotation.x = isExecutive ? -0.25 : -0.1;
    headGroup.add(quiff);
  }

  headGroup.userData = { eyesGroup, mouth: smile };
  return headGroup;
}

/**
 * Seated 3D person (executive or office staff) with expressive animated face.
 */
export function createPerson({ isFemale = false, isExecutive = false, shirtColor = 'white' } = {}) {
  const group = new THREE.Group();
  const isDirector = isExecutive && !isFemale;
  const isDeputy = isExecutive && isFemale;

  // Distinct outfits: Giám đốc = Jet-Black Luxury Tuxedo + Gold Trim; PGĐ = Royal Navy/Wine Blazer; Staff = Light Blue/White Shirt
  const directorSuitMat = new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.35, metalness: 0.25 });
  const deputySuitMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.42, metalness: 0.15 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xffb000, roughness: 0.22, metalness: 0.78 });
  const torsoMat = isDirector
    ? directorSuitMat
    : isDeputy
    ? deputySuitMat
    : shirtColor === 'blue'
    ? MAT.shirtBlue
    : MAT.shirtWhite;

  // Lower body (seated)
  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.36), MAT.suitCharcoal);
  hips.position.set(0, 0.48, 0.05);
  hips.castShadow = true;
  group.add(hips);

  // Legs going down
  for (const sx of [-0.11, 0.11]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), MAT.suitCharcoal);
    leg.position.set(sx, 0.24, 0.2);
    leg.castShadow = true;
    group.add(leg);
  }

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.24), torsoMat);
  torso.position.set(0, 0.8, 0);
  torso.castShadow = true;
  group.add(torso);

  // Executive luxury outfit details vs regular staff ID badge
  if (isDirector) {
    // Giám đốc Hoàng Đức Anh: Crisp White Shirt V + Bright Gold Silk Tie + Gold Lapel Trim + Gold Pocket Square + Gold Watch!
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.26, 0.255), MAT.shirtWhite);
    shirtV.position.set(0, 0.92, 0.005);
    group.add(shirtV);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.25, 0.27), goldTrimMat);
    tie.position.set(0, 0.87, 0.01);
    group.add(tie);
    for (const lx of [-0.095, 0.095]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.26, 0.26), goldTrimMat);
      lapel.position.set(lx, 0.91, 0.006);
      lapel.rotation.z = lx < 0 ? 0.18 : -0.18;
      group.add(lapel);
    }
    const pocketSq = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.028, 0.02), goldTrimMat);
    pocketSq.position.set(0.13, 0.94, 0.125);
    group.add(pocketSq);
    const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.032, 10), goldTrimMat);
    watch.position.set(-0.22, 0.74, 0.3);
    group.add(watch);
  } else if (isDeputy) {
    // Phó Giám đốc Bùi Xuân Diệu: White Silk Blouse V + Pearl Necklace Accent
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.25), MAT.shirtWhite);
    shirtV.position.set(0, 0.92, 0.005);
    group.add(shirtV);
    const pearlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.35 });
    for (let p = -2; p <= 2; p++) {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), pearlMat);
      pearl.position.set(p * 0.032, 0.99 - Math.abs(p) * 0.006, 0.132);
      group.add(pearl);
    }
  } else {
    // Regular Employee: Cyan ID Badge Lanyard
    const lanyard = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.02), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    lanyard.position.set(0.06, 0.84, 0.13);
    group.add(lanyard);
  }

  // Independently articulated Left & Right Arms for natural typing, coffee-sipping & executive signing!
  const armGroup = new THREE.Group();
  const armLPivot = new THREE.Group();
  armLPivot.position.set(-0.25, 0.96, 0.02);
  const upperL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3, 0.11), torsoMat);
  upperL.position.set(0, -0.1, 0.04);
  upperL.rotation.x = -0.55;
  upperL.castShadow = true;
  armLPivot.add(upperL);
  const forearmL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.28), MAT.skin);
  forearmL.position.set(0.03, -0.22, 0.22);
  armLPivot.add(forearmL);
  armGroup.add(armLPivot);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.25, 0.96, 0.02);
  const upperR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3, 0.11), torsoMat);
  upperR.position.set(0, -0.1, 0.04);
  upperR.rotation.x = -0.55;
  upperR.castShadow = true;
  armRPivot.add(upperR);
  const forearmR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.28), MAT.skin);
  forearmR.position.set(-0.03, -0.22, 0.22);
  armRPivot.add(forearmR);

  // Subtle held coffee mug (toggles visible while employee takes a sip!)
  const handMug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.036, 0.09, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
  );
  handMug.position.set(-0.03, -0.21, 0.37);
  handMug.visible = false;
  armRPivot.add(handMug);
  armGroup.add(armRPivot);

  group.add(armGroup);
  group.userData.armGroup = armGroup;
  group.userData.armL = armLPivot;
  group.userData.armR = armRPivot;
  group.userData.handMug = handMug;
  group.userData.isExecutive = isExecutive;

  // Neck + Expressive Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10), MAT.skin);
  neck.position.set(0, 1.08, 0.01);
  group.add(neck);

  const headGroup = createHeadGroup({ isFemale, isExecutive });
  headGroup.position.set(0, 1.24, 0.02);
  group.add(headGroup);
  group.userData.headGroup = headGroup;

  return group;
}

/**
 * Office swivel chair.
 */
export function createOfficeChair(highBack = false) {
  const chair = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.06, 12), MAT.metalDark);
  base.position.y = 0.04;
  chair.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.36, 8), MAT.metalSilver);
  stem.position.y = 0.22;
  chair.add(stem);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), MAT.chairDark);
  seat.position.y = 0.42;
  seat.castShadow = true;
  chair.add(seat);

  const backH = highBack ? 0.72 : 0.48;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, backH, 0.08), MAT.chairDark);
  back.position.set(0, 0.42 + backH / 2, -0.22);
  back.castShadow = true;
  chair.add(back);

  return chair;
}

/**
 * Executive desk with laptop, golden nameplate, chair, and leader 3D figure.
 */
export function createExecutiveDesk({ name, role, isFemale = false, accent = '#fbbf24' }) {
  const group = new THREE.Group();

  // Walnut desk body
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.45), MAT.woodDark);
  top.position.y = 0.78;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.74, 0.14), MAT.woodDark);
  frontPanel.position.set(0, 0.37, 0.6);
  frontPanel.castShadow = true;
  group.add(frontPanel);

  for (const sx of [-1.45, 1.45]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.74, 1.35), MAT.woodDark);
    side.position.set(sx, 0.37, 0);
    side.castShadow = true;
    group.add(side);
  }

  // Nameplate on front face (+Z)
  const plateTex = createNameplateTexture(name, role, accent);
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.54),
    new THREE.MeshBasicMaterial({ map: plateTex })
  );
  plate.position.set(0, 0.42, 0.68);
  group.add(plate);

  // Subtle gold trim frame around nameplate
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(2.16, 0.58, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 })
  );
  trim.position.set(0, 0.42, 0.665);
  group.add(trim);

  // Laptop on desk facing leader (-Z)
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.32), MAT.metalSilver);
  laptopBase.position.set(0, 0.85, -0.1);
  group.add(laptopBase);

  const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.02), MAT.metalDark);
  laptopLid.position.set(0, 0.99, 0.05);
  laptopLid.rotation.x = 0.22;
  group.add(laptopLid);

  // Realistic Executive Desk Props: Leather Signing Folder, Document Page, Gold Pen & Coffee Cup
  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.32), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
  folder.position.set(0.68, 0.85, -0.08);
  folder.rotation.y = -0.18;
  group.add(folder);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.024, 0.26), MAT.shirtWhite);
  paper.position.set(0.68, 0.855, -0.08);
  paper.rotation.y = -0.18;
  group.add(paper);
  const goldPen = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 }));
  goldPen.rotation.z = Math.PI / 2;
  goldPen.rotation.y = 0.4;
  goldPen.position.set(0.72, 0.875, -0.06);
  group.add(goldPen);
  const execMug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.11, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }));
  execMug.position.set(-0.78, 0.9, -0.14);
  group.add(execMug);

  // Chair + Executive sitting behind desk (at -Z facing +Z)
  const chair = createOfficeChair(true);
  chair.position.set(0, 0, -0.62);
  group.add(chair);

  const person = createPerson({ isFemale, isExecutive: true });
  person.position.set(0, 0, -0.58);
  group.add(person);
  group.userData.person = person;

  return group;
}

/**
 * Standard office workstation with 1 or 2 monitors, keyboard, chair, and staff figure.
 */
export function createWorkstation({ dualMonitor = true, isFemale = false, shirtColor = 'white' } = {}) {
  const group = new THREE.Group();

  // Desk top
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 0.85), MAT.woodLight);
  top.position.y = 0.74;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  for (const sx of [-0.8, 0.8]) {
    for (const sz of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), MAT.metalDark);
      leg.position.set(sx, 0.37, sz);
      group.add(leg);
    }
  }

  // Realistic Office Desk Life Details: Ceramic Coffee Mug, Stacked Paper Folder, Mini Succulent & Warm Desk Lamp!
  const deskMug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.036, 0.095, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 })
  );
  deskMug.position.set(0.68, 0.825, 0.12);
  group.add(deskMug);
  const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), new THREE.MeshBasicMaterial({ color: 0x3b1d0a }));
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.set(0.68, 0.874, 0.12);
  group.add(coffeeTop);

  const docStack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.22), MAT.shirtWhite);
  docStack.position.set(-0.64, 0.795, 0.14);
  docStack.rotation.y = 0.15;
  group.add(docStack);
  const docCover = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.012, 0.23), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 }));
  docCover.position.set(-0.64, 0.816, 0.14);
  docCover.rotation.y = 0.15;
  group.add(docCover);

  // Mini desk plant pot
  const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.09, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
  miniPot.position.set(-0.74, 0.82, -0.24);
  group.add(miniPot);
  const miniLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 }));
  miniLeaf.position.set(-0.74, 0.9, -0.24);
  group.add(miniLeaf);

  // Sleek warm desk lamp
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.045, 0.34, 8), MAT.metalDark);
  lampPost.position.set(0.75, 0.94, -0.24);
  group.add(lampPost);
  const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.1, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  lampHead.position.set(0.71, 1.1, -0.2);
  lampHead.rotation.z = 0.45;
  group.add(lampHead);

  // Monitors
  const monitorOffsets = dualMonitor ? [-0.34, 0.34] : [0];
  monitorOffsets.forEach((ox, idx) => {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.06), MAT.metalDark);
    stand.position.set(ox, 0.86, -0.24);
    group.add(stand);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.03), MAT.metalDark);
    frame.position.set(ox, 1.03, -0.22);
    frame.rotation.y = ox < 0 ? 0.14 : ox > 0 ? -0.14 : 0;
    frame.castShadow = true;
    group.add(frame);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.53, 0.31),
      idx % 2 === 0 ? monitorScreenMat : monitorScreenAltMat
    );
    screen.position.set(ox, 1.03, -0.203);
    screen.rotation.y = frame.rotation.y;
    group.add(screen);
  });

  // Keyboard
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.015, 0.14), MAT.metalDark);
  kb.position.set(0, 0.78, 0.05);
  group.add(kb);

  // Subtle glowing cyan under-desk LED trim for Digital Twin night glow
  const deskGlow = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.024, 0.03), MAT.neonCyan);
  deskGlow.position.set(0, 0.71, -0.41);
  group.add(deskGlow);

  // Chair + Seated Staff facing monitors (-Z)
  const chair = createOfficeChair(false);
  chair.position.set(0, 0, 0.54);
  chair.rotation.y = Math.PI;
  group.add(chair);

  const staff = createPerson({ isFemale, isExecutive: false, shirtColor });
  staff.position.set(0, 0, 0.5);
  staff.rotation.y = Math.PI;
  group.add(staff);
  group.userData.person = staff;

  return group;
}

/**
 * Indoor potted plant.
 */
export function createPlant(scale = 1) {
  const group = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 12), MAT.potWhite);
  pot.position.y = 0.21;
  pot.castShadow = true;
  group.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), MAT.soil);
  soil.position.y = 0.41;
  group.add(soil);

  // Clustered leaves
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const h = 0.48 + (i % 3) * 0.15;
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, h, 6),
      i % 2 === 0 ? MAT.leafGreen : MAT.leafLight
    );
    leaf.position.set(Math.cos(angle) * 0.12, 0.55 + (i % 2) * 0.12, Math.sin(angle) * 0.12);
    leaf.rotation.z = Math.cos(angle) * 0.35;
    leaf.rotation.x = Math.sin(angle) * 0.35;
    leaf.castShadow = true;
    group.add(leaf);
  }

  group.scale.setScalar(scale);
  return group;
}

/**
 * Office bookshelf with colorful folders/books.
 */
export function createBookshelf() {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.1, 0.42), MAT.woodLight);
  frame.position.y = 1.05;
  frame.castShadow = true;
  group.add(frame);

  const colors = [0x38bdf8, 0xf97316, 0x22c55e, 0xeab308, 0x6366f1, 0xf43f5e];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 0.48 + shelf * 0.56;
    const recess = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.42, 0.36), MAT.woodDark);
    recess.position.set(0, y, 0.04);
    group.add(recess);

    for (let b = 0; b < 8; b++) {
      const mat = new THREE.MeshStandardMaterial({ color: colors[(shelf * 3 + b) % colors.length], roughness: 0.6 });
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.28), mat);
      book.position.set(-0.68 + b * 0.18, y - 0.02, 0.08);
      group.add(book);
    }
  }
  return group;
}

/**
 * Warehouse multi-tier steel rack loaded with cardboard boxes.
 */
export function createWarehouseRack(width = 4.2, height = 3.0) {
  const group = new THREE.Group();
  const cols = [-width / 2, 0, width / 2];

  // Vertical steel uprights
  cols.forEach((cx) => {
    for (const cz of [-0.55, 0.55]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, height, 0.09), MAT.metalDark);
      post.position.set(cx, height / 2, cz);
      post.castShadow = true;
      group.add(post);
    }
  });

  // Shelves + cardboard boxes
  const levels = [0.55, 1.45, 2.35];
  levels.forEach((ly, idx) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.07, 1.15), MAT.metalSilver);
    plank.position.set(0, ly, 0);
    plank.receiveShadow = true;
    group.add(plank);

    // Populate boxes across the rack
    for (let bx = -width / 2 + 0.45; bx <= width / 2 - 0.45; bx += 0.66) {
      if ((idx + Math.round(bx * 2)) % 5 === 0) continue; // natural gaps
      const bw = 0.52;
      const bh = 0.48 + ((Math.abs(Math.round(bx * 3)) + idx) % 2) * 0.12;
      const box = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.64), MAT.cardboard);
      box.position.set(bx, ly + 0.035 + bh / 2, 0);
      box.castShadow = true;
      box.receiveShadow = true;
      group.add(box);

      const tape = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.01, 0.04, 0.14), MAT.cardboardTape);
      tape.position.set(bx, ly + 0.035 + bh, 0);
      group.add(tape);
    }
  });

  return group;
}

/**
 * Autonomous AGV Warehouse Robot carrying stacked cargo boxes.
 */
export function createAgvRobot() {
  const agv = new THREE.Group();

  // Chassis
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 1.15), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 }));
  body.position.y = 0.18;
  body.castShadow = true;
  agv.add(body);

  // Blue glowing bumper strip
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 1.18), MAT.neonCyan);
  bumper.position.y = 0.12;
  agv.add(bumper);

  // Wheels
  for (const wx of [-0.46, 0.46]) {
    for (const wz of [-0.36, 0.36]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12), MAT.metalSilver);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.1, wz);
      agv.add(wheel);
    }
  }

  // Sensor mast + glowing beacon
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.72, 10), MAT.metalSilver);
  mast.position.set(0, 0.64, 0.42);
  agv.add(mast);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  beacon.position.set(0, 1.03, 0.42);
  agv.add(beacon);
  agv.userData.beacon = beacon;

  // Cargo boxes on top
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.56), MAT.cardboard);
  box1.position.set(0, 0.49, -0.1);
  box1.castShadow = true;
  agv.add(box1);

  const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.3, 0.44), MAT.cardboard);
  box2.position.set(0.04, 0.83, -0.1);
  box2.castShadow = true;
  agv.add(box2);

  return agv;
}

/**
 * Warehouse motorized conveyor belt with animated cargo boxes.
 */
export function createConveyorBelt(length = 4.2) {
  const group = new THREE.Group();

  // Legs
  for (const lx of [-length / 2 + 0.3, 0, length / 2 - 0.3]) {
    for (const lz of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.07), MAT.metalDark);
      leg.position.set(lx, 0.28, lz);
      group.add(leg);
    }
  }

  // Conveyor frame + belt surface
  const frame = new THREE.Mesh(new THREE.BoxGeometry(length, 0.14, 0.8), MAT.metalSilver);
  frame.position.y = 0.58;
  frame.castShadow = true;
  group.add(frame);

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(length - 0.1, 0.04, 0.68),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
  );
  belt.position.y = 0.66;
  group.add(belt);

  // Scanner arch over the conveyor
  const scannerMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.8 });
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), MAT.metalDark);
  postL.position.set(0.4, 1.05, -0.38);
  group.add(postL);
  const postR = postL.clone();
  postR.position.z = 0.38;
  group.add(postR);
  const scanTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.84), MAT.metalDark);
  scanTop.position.set(0.4, 1.48, 0);
  group.add(scanTop);
  const scanLaser = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.78), scannerMat);
  scanLaser.rotation.y = Math.PI / 2;
  scanLaser.position.set(0.4, 1.08, 0);
  group.add(scanLaser);

  // 3 animated cargo boxes on belt
  const cartons = [];
  for (let i = 0; i < 3; i++) {
    const carton = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.44), MAT.cardboard);
    carton.position.set(-length / 2 + 0.6 + i * 1.35, 0.85, 0);
    carton.castShadow = true;
    group.add(carton);
    cartons.push(carton);
  }

  group.userData = { cartons, length, scanLaser };
  return group;
}

/**
 * Standing / walking 3D character with expressive face and articulated arms & legs.
 */
export function createWalkingPerson({ isFemale = false, isExecutive = false, shirtColor = 'blue', badgeText = '' } = {}) {
  const group = new THREE.Group();
  const isDirectorWalk = shirtColor === 0x0b0f19 || (shirtColor === 0x0f172a && !isFemale);
  const torsoMat = isDirectorWalk
    ? new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.45, metalness: 0.15 })
    : typeof shirtColor === 'number'
    ? new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.55 })
    : isExecutive
    ? MAT.suitNavy
    : shirtColor === 'white'
    ? MAT.shirtWhite
    : MAT.shirtBlue;

  // Articulated legs (pivoted at hip y = 0.56)
  const legLPivot = new THREE.Group();
  legLPivot.position.set(-0.1, 0.56, 0);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.54, 0.14), MAT.suitCharcoal);
  legL.position.y = -0.27;
  legL.castShadow = true;
  legLPivot.add(legL);
  group.add(legLPivot);

  const legRPivot = new THREE.Group();
  legRPivot.position.set(0.1, 0.56, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.54, 0.14), MAT.suitCharcoal);
  legR.position.y = -0.27;
  legR.castShadow = true;
  legRPivot.add(legR);
  group.add(legRPivot);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.54, 0.22), torsoMat);
  torso.position.set(0, 0.83, 0);
  torso.castShadow = true;
  group.add(torso);

  if (isExecutive) {
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.23), MAT.shirtWhite);
    shirtV.position.set(0, 0.94, 0.005);
    group.add(shirtV);
    if (!isFemale) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.24), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
      tie.position.set(0, 0.9, 0.01);
      group.add(tie);
    }
  }

  // Articulated arms (pivoted at shoulder y = 1.04)
  const armLPivot = new THREE.Group();
  armLPivot.position.set(-0.26, 1.04, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.11), torsoMat);
  armL.position.y = -0.2;
  armL.castShadow = true;
  armLPivot.add(armL);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), MAT.skin);
  handL.position.y = -0.44;
  armLPivot.add(handL);
  group.add(armLPivot);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.26, 1.04, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.11), torsoMat);
  armR.position.y = -0.2;
  armR.castShadow = true;
  armRPivot.add(armR);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), MAT.skin);
  handR.position.y = -0.44;
  armRPivot.add(handR);
  group.add(armRPivot);

  // Neck + Expressive Face Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 10), MAT.skin);
  neck.position.set(0, 1.13, 0);
  group.add(neck);

  const headGroup = createHeadGroup({
    isFemale,
    isExecutive,
    hairStyle: isFemale ? 'brown' : 'dark',
  });
  headGroup.position.set(0, 1.29, 0.01);
  group.add(headGroup);

  // Distinctive Gold Executive Outfit for Giám đốc vs Cyan ID Badge for Employees
  if (isDirectorWalk) {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffb000, roughness: 0.22, metalness: 0.78 });
    const whiteV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.025), MAT.shirtWhite);
    whiteV.position.set(0, 1.03, 0.12);
    group.add(whiteV);
    const goldTie = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.23, 0.034), goldMat);
    goldTie.position.set(0, 1.01, 0.128);
    group.add(goldTie);
    const pocketSq = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.028, 0.02), goldMat);
    pocketSq.position.set(0.12, 1.06, 0.125);
    group.add(pocketSq);
  } else {
    const idBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.1, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    idBadge.position.set(0.07, 1.0, 0.13);
    group.add(idBadge);
  }

  // Optional floating role tag (e.g. for controllable Director Hoàng Đức Anh)
  if (badgeText) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(8, 8, 496, 80, 40);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, 256, 48);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sprite.scale.set(2.4, 0.45, 1);
    sprite.position.set(0, 1.85, 0);
    group.add(sprite);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.52, 32),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    group.add(ring);
  }

  group.userData = {
    legL: legLPivot,
    legR: legRPivot,
    armL: armLPivot,
    armR: armRPivot,
    headGroup,
  };
  return group;
}

/**
 * AI FaceID Security Arch at front entrance.
 */
export function createFaceIdGate() {
  const gate = new THREE.Group();
  const frameMat = MAT.metalDark;
  const scanMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide });

  for (const sx of [-1.05, 1.05]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.22), frameMat);
    pillar.position.set(sx, 1.18, 0);
    gate.add(pillar);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.1, 0.24), MAT.neonCyan);
    strip.position.set(sx, 1.18, 0);
    gate.add(strip);
  }

  const arch = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.18, 0.24), frameMat);
  arch.position.set(0, 2.38, 0);
  gate.add(arch);

  const scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 2.15), scanMat);
  scanPlane.position.set(0, 1.18, 0);
  gate.add(scanPlane);

  gate.userData = { scanPlane, scanMat };
  return gate;
}

/**
 * Glass partition wall with dark metallic mullions & neon top accent.
 */
export function createGlassWall(length, height = 2.6, withTopNeon = true) {
  const group = new THREE.Group();

  const glass = new THREE.Mesh(new THREE.BoxGeometry(length, height, 0.06), MAT.glass);
  glass.position.y = height / 2;
  group.add(glass);

  // Bottom & top aluminum rails
  const railBottom = new THREE.Mesh(new THREE.BoxGeometry(length, 0.08, 0.1), MAT.metalDark);
  railBottom.position.y = 0.04;
  group.add(railBottom);

  const railTop = new THREE.Mesh(new THREE.BoxGeometry(length, 0.08, 0.1), MAT.metalDark);
  railTop.position.y = height;
  group.add(railTop);

  if (withTopNeon) {
    const neon = new THREE.Mesh(new THREE.BoxGeometry(length, 0.03, 0.11), MAT.neonCyan);
    neon.position.y = height + 0.045;
    group.add(neon);
  }

  // Vertical posts
  const postCount = Math.max(2, Math.round(length / 2.6) + 1);
  for (let i = 0; i < postCount; i++) {
    const px = -length / 2 + (i / (postCount - 1)) * length;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, 0.1), MAT.metalDark);
    post.position.set(px, height / 2, 0);
    group.add(post);
  }

  return group;
}

/**
 * AI Data Center Server Rack with glowing LED status strips.
 */
export function createServerRack() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.35, 0.85), MAT.metalDark);
  body.position.y = 1.18;
  body.castShadow = true;
  group.add(body);

  const leds = [];
  for (let i = 0; i < 6; i++) {
    const y = 0.35 + i * 0.34;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.16, 0.04), MAT.suitCharcoal);
    slot.position.set(0, y, 0.42);
    group.add(slot);

    const ledMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00e5ff : 0x22c55e });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.035, 0.05), ledMat);
    led.position.set(-0.1, y, 0.43);
    group.add(led);
    leds.push(led);
  }

  group.userData = { leds };
  return group;
}

/**
 * Smart Meeting Room conference table with central hologram & 6 seated participants.
 */
export function createMeetingTableSet() {
  const group = new THREE.Group();
  const participants = [];

  // Oval-ish conference table
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.1, 24), MAT.woodDark);
  tableTop.scale.set(1.5, 1, 0.85);
  tableTop.position.y = 0.76;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 0.74, 16), MAT.metalDark);
  pedestal.position.y = 0.37;
  group.add(pedestal);

  // Tabletop glowing hologram disc + wireframe globe
  const holoDisc = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.56, 24),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide })
  );
  holoDisc.rotation.x = -Math.PI / 2;
  holoDisc.position.y = 0.82;
  group.add(holoDisc);

  const holoGlobe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.38, 1),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.75 })
  );
  holoGlobe.position.y = 1.25;
  group.add(holoGlobe);

  // 6 seated participants around the table
  const seats = [
    [-1.4, -1.25, 0, false, 'white'],
    [0, -1.35, 0, true, 'blue'],
    [1.4, -1.25, 0, false, 'blue'],
    [-1.4, 1.25, Math.PI, true, 'white'],
    [0, 1.35, Math.PI, false, 'white'],
    [1.4, 1.25, Math.PI, true, 'blue'],
  ];
  seats.forEach(([sx, sz, rotY, fem, shirt]) => {
    const chair = createOfficeChair(false);
    chair.position.set(sx, 0, sz);
    chair.rotation.y = rotY;
    group.add(chair);

    const p = createPerson({ isFemale: fem, isExecutive: false, shirtColor: shirt });
    p.position.set(sx, 0, sz);
    p.rotation.y = rotY;
    group.add(p);
    participants.push(p);
  });

  group.userData = { participants, holoGlobe };
  return group;
}

/**
 * Reception counter with 2 staff + VIP guest sofa lounge.
 */
export function createReceptionArea() {
  const group = new THREE.Group();
  const staff = [];

  // Modern reception desk
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 0.85), MAT.potWhite);
  counter.position.set(-0.9, 0.525, -0.9);
  counter.castShadow = true;
  counter.receiveShadow = true;
  group.add(counter);

  const counterAccent = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.08, 0.87), MAT.neonCyan);
  counterAccent.position.set(-0.9, 0.96, -0.9);
  group.add(counterAccent);

  // 2 Receptionists behind counter
  for (const [rx, fem] of [[-1.65, true], [-0.15, false]]) {
    const chair = createOfficeChair(false);
    chair.position.set(rx, 0, -1.65);
    group.add(chair);

    const p = createPerson({ isFemale: fem, isExecutive: true });
    p.position.set(rx, 0, -1.6);
    group.add(p);
    staff.push(p);
  }

  // VIP Lounge Sofa + Coffee Table
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 });
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.42, 0.85), sofaMat);
  sofaBase.position.set(1.2, 0.21, 1.2);
  sofaBase.castShadow = true;
  group.add(sofaBase);

  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.55, 0.18), sofaMat);
  sofaBack.position.set(1.2, 0.62, 1.56);
  group.add(sofaBack);

  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 0.75), MAT.woodLight);
  coffeeTable.position.set(1.2, 0.18, 0.1);
  coffeeTable.castShadow = true;
  group.add(coffeeTable);

  // 2 VIP Guests seated on sofa facing table (-Z)
  for (const [gx, fem] of [[0.65, false], [1.75, true]]) {
    const guest = createPerson({ isFemale: fem, isExecutive: false, shirtColor: fem ? 'white' : 'blue' });
    guest.position.set(gx, 0.02, 1.15);
    guest.rotation.y = Math.PI;
    group.add(guest);
    staff.push(guest);
  }

  group.userData = { staff };
  return group;
}

/**
 * Sleek modern 3D Electric Vehicle (EV Car).
 */
export function createElectricCar(colorHex = 0xe2e8f0) {
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.55 });
  const cabinGlass = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.8 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.55, 4.1), paint);
  chassis.position.y = 0.52;
  chassis.castShadow = true;
  car.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.48, 2.05), cabinGlass);
  cabin.position.set(0, 0.98, -0.15);
  cabin.castShadow = true;
  car.add(cabin);

  // Headlights & Taillights
  const headMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const sx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.05), headMat);
    hl.position.set(sx, 0.56, 2.06);
    car.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.05), tailMat);
    tl.position.set(sx, 0.56, -2.06);
    car.add(tl);

    // Soft glowing headlight cone on road ahead
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 3.2), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(sx, 0.06, 3.65);
    car.add(beam);
  }

  // Wheels
  for (const wx of [-0.92, 0.92]) {
    for (const wz of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), MAT.metalDark);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.32, wz);
      car.add(wheel);
    }
  }

  return car;
}

/**
 * EV Charging Station Pedestal with glowing green indicator.
 */
export function createEvCharger() {
  const group = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.65, 0.28), MAT.metalDark);
  post.position.y = 0.825;
  post.castShadow = true;
  group.add(post);

  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.42, 0.3),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  glow.position.y = 1.25;
  group.add(glow);

  return group;
}

/**
 * Smart Logistics Delivery Truck.
 */
export function createDeliveryTruck() {
  const truck = new THREE.Group();
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.45 });
  const cargoMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });

  // Cargo box
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.35, 5.2), cargoMat);
  cargo.position.set(0, 1.72, -1.0);
  cargo.castShadow = true;
  truck.add(cargo);

  // Blue neon branding stripe on cargo sides
  for (const sx of [-1.19, 1.19]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.32, 4.8), MAT.neonCyan);
    stripe.position.set(sx, 1.85, -1.0);
    truck.add(stripe);
  }

  // Front cab
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.85, 2.1), cabMat);
  cab.position.set(0, 1.45, 2.75);
  cab.castShadow = true;
  truck.add(cab);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.72, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.8 })
  );
  windshield.position.set(0, 1.82, 3.8);
  truck.add(windshield);

  // Headlights
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (const sx of [-0.75, 0.75]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.06), hlMat);
    hl.position.set(sx, 0.88, 3.81);
    truck.add(hl);
  }

  // Wheels
  for (const wx of [-1.12, 1.12]) {
    for (const wz of [-2.4, -0.6, 2.8]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 14), MAT.metalDark);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.45, wz);
      truck.add(w);
    }
  }

  return truck;
}

/**
 * Stylized lush corporate campus outdoor tree.
 */
export function createOutdoorTree(scale = 1) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.26, 1.9, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
  );
  trunk.position.y = 0.95;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliage1 = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.6, 8), MAT.leafGreen);
  foliage1.position.y = 2.7;
  foliage1.castShadow = true;
  tree.add(foliage1);

  const foliage2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.1, 8), MAT.leafLight);
  foliage2.position.y = 3.8;
  foliage2.castShadow = true;
  tree.add(foliage2);

  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Modern LED Streetlamp with warm amber glow & soft ground light pool for night GI.
 */
export function createStreetLamp() {
  const lamp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), MAT.metalDark);
  pole.position.y = 2.6;
  pole.castShadow = true;
  lamp.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.12), MAT.metalDark);
  arm.position.set(0.52, 5.15, 0);
  lamp.add(arm);

  const lightHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.1, 0.28),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  lightHead.position.set(0.88, 5.06, 0);
  lamp.add(lightHead);

  // Soft warm ground light pool (visible at dusk/night)
  const poolCanvas = document.createElement('canvas');
  poolCanvas.width = 128;
  poolCanvas.height = 128;
  const pCtx = poolCanvas.getContext('2d');
  const grad = pCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 200, 110, 0.55)');
  grad.addColorStop(0.45, 'rgba(255, 176, 60, 0.18)');
  grad.addColorStop(1, 'rgba(255, 176, 60, 0)');
  pCtx.fillStyle = grad;
  pCtx.fillRect(0, 0, 128, 128);
  const poolTex = new THREE.CanvasTexture(poolCanvas);
  const poolMat = new THREE.MeshBasicMaterial({
    map: poolTex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0.88, 0.05, 0);
  lamp.add(pool);

  lamp.userData = { poolMat };
  return lamp;
}

/**
 * Solar Panel Canopy Roof over EV Charging Bays (deep PV blue + silver cell grid + cyan underside LED).
 */
export function createSolarEvCanopy(width = 14.2, depth = 5.4) {
  const group = new THREE.Group();

  // Procedural solar panel cell texture
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c2348';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
  ctx.lineWidth = 1.2;
  for (let x = 32; x < 512; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  const solarTex = new THREE.CanvasTexture(c);
  solarTex.colorSpace = THREE.SRGBColorSpace;
  solarTex.wrapS = THREE.RepeatWrapping;
  solarTex.wrapT = THREE.RepeatWrapping;
  solarTex.repeat.set(2, 1);

  // Steel support columns
  for (const sx of [-width / 2 + 1.2, 0, width / 2 - 1.2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.3, 0.32), MAT.metalDark);
    col.position.set(sx, 1.65, -depth / 2 + 0.7);
    col.castShadow = true;
    group.add(col);
  }

  // Tilted photovoltaic canopy roof
  const roofPivot = new THREE.Group();
  roofPivot.position.set(0, 3.45, 0);
  roofPivot.rotation.x = 0.16;

  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.14, depth),
    [
      MAT.metalSilver,
      MAT.metalSilver,
      new THREE.MeshStandardMaterial({ map: solarTex, roughness: 0.22, metalness: 0.55 }),
      MAT.metalDark,
      MAT.metalSilver,
      MAT.metalSilver,
    ]
  );
  panel.castShadow = true;
  roofPivot.add(panel);

  // Glowing cyan LED strip along front underside of canopy
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(width - 0.3, 0.05, 0.08), MAT.neonCyan);
  ledStrip.position.set(0, -0.09, depth / 2 - 0.15);
  roofPivot.add(ledStrip);

  group.add(roofPivot);
  return group;
}

/**
 * Articulated Industrial Robotic Arm for Smart Warehouse sorting.
 */
export function createWarehouseRobotArm() {
  const group = new THREE.Group();
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.55 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.24, 14), MAT.metalDark);
  base.position.y = 0.12;
  base.castShadow = true;
  group.add(base);

  const turret = new THREE.Group();
  turret.position.y = 0.24;
  group.add(turret);

  const lower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.18), amberMat);
  lower.position.set(0, 0.4, 0);
  lower.rotation.z = 0.22;
  lower.castShadow = true;
  turret.add(lower);

  const elbow = new THREE.Group();
  elbow.position.set(-0.16, 0.82, 0);
  turret.add(elbow);

  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), MAT.metalDark);
  elbow.add(joint);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.14), amberMat);
  upper.position.set(0.35, 0.06, 0);
  upper.castShadow = true;
  elbow.add(upper);

  const gripper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.22), MAT.metalSilver);
  gripper.position.set(0.74, -0.04, 0);
  elbow.add(gripper);

  group.userData = { turret, elbow };
  return group;
}

/**
 * Executive Trophy & Awards Display Cabinet for Ban Giám Đốc.
 */
export function createTrophyCabinet() {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.55), MAT.woodDark);
  base.position.y = 0.425;
  base.castShadow = true;
  group.add(base);

  const glassCase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.35, 0.48), MAT.glass);
  glassCase.position.y = 1.52;
  group.add(glassCase);

  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 0.56), MAT.woodDark);
  topCap.position.y = 2.22;
  group.add(topCap);

  // Warm interior top LED
  const led = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  led.position.set(0, 2.16, 0);
  group.add(led);

  // 3 Golden Trophies inside
  for (const [tx, h] of [[-0.42, 0.34], [0, 0.48], [0.42, 0.36]]) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), MAT.metalDark);
    plinth.position.set(tx, 0.89, 0);
    group.add(plinth);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.04, h, 10), goldMat);
    cup.position.set(tx, 0.93 + h / 2, 0);
    group.add(cup);
  }

  return group;
}

/**
 * 360-degree Futuristic City Skyline Silhouette Ring with lit windows & rooftop beacons.
 */
export function createCitySkyline() {
  const group = new THREE.Group();
  const winTex = createSkyscraperWindowTexture();
  const towerMat = new THREE.MeshStandardMaterial({
    map: winTex,
    roughness: 0.38,
    metalness: 0.45,
    emissive: new THREE.Color(0x13325c),
    emissiveMap: winTex,
    emissiveIntensity: 1.15,
  });
  const glassTowerMat = new THREE.MeshStandardMaterial({
    map: winTex,
    color: 0xbae6fd,
    roughness: 0.22,
    metalness: 0.65,
    emissive: new THREE.Color(0x1e40af),
    emissiveMap: winTex,
    emissiveIntensity: 1.05,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const cyanStripMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
  const goldStripMat = new THREE.MeshBasicMaterial({ color: 0xffb000 });

  // 1. Shimmering Waterfront River / Bay Ring with Reflective City Light Ripples (r = 50..64)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = 256;
  rCanvas.height = 256;
  const rCtx = rCanvas.getContext('2d');
  rCtx.fillStyle = '#061a36';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const rx = (i * 53) % 256;
    const ry = (i * 97) % 256;
    rCtx.fillStyle = i % 3 === 0 ? 'rgba(255, 176, 0, 0.36)' : 'rgba(0, 245, 255, 0.34)';
    rCtx.fillRect(rx, ry, 14 + (i % 18), 2.5);
  }
  const riverTex = new THREE.CanvasTexture(rCanvas);
  riverTex.wrapS = THREE.RepeatWrapping;
  riverTex.wrapT = THREE.RepeatWrapping;
  riverTex.repeat.set(8, 8);
  riverTex.colorSpace = THREE.SRGBColorSpace;

  const riverMat = new THREE.MeshStandardMaterial({
    map: riverTex,
    color: 0x0b3466,
    emissive: 0x08254d,
    emissiveMap: riverTex,
    emissiveIntensity: 0.9,
    roughness: 0.14,
    metalness: 0.8,
  });
  const riverRing = new THREE.Mesh(new THREE.RingGeometry(50, 64, 64), riverMat);
  riverRing.rotation.x = -Math.PI / 2;
  riverRing.position.y = -1.42;
  group.add(riverRing);

  // Glowing Waterfront Promenade Edge Lights (inner & outer embankments)
  for (const [rEdge, col] of [[49.8, 0x00f5ff], [64.2, 0xffb000]]) {
    const edgeRing = new THREE.Mesh(
      new THREE.RingGeometry(rEdge - 0.18, rEdge + 0.18, 72),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    edgeRing.rotation.x = -Math.PI / 2;
    edgeRing.position.y = -1.36;
    group.add(edgeRing);
  }

  // 2. Two Iconic Illuminated Cable-Stayed Bridges spanning the Waterfront River (Left & Right)
  const bridgePylonMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.28 });
  const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  for (const bAngle of [Math.PI * 0.12, Math.PI * 0.88, -Math.PI * 0.35]) {
    const bridge = new THREE.Group();
    bridge.rotation.y = bAngle;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.45, 3.6), bridgeDeckMat);
    deck.position.set(57, -0.35, 0);
    bridge.add(deck);
    // Glowing warm golden-amber road rails along bridge (matching twilight city render!)
    for (const rz of [-1.75, 1.75]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.16, 0.14), goldStripMat);
      rail.position.set(57, -0.02, rz);
      bridge.add(rail);
    }
    // Tall A-Frame Pylon with Golden Crown + Glowing Stay Cables
    for (const pz of [-1.6, 1.6]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.55, 12.5, 0.55), bridgePylonMat);
      leg.position.set(57, 5.2, pz * 0.7);
      leg.rotation.x = pz > 0 ? 0.08 : -0.08;
      bridge.add(leg);
    }
    const pylonTop = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 2.2), goldStripMat);
    pylonTop.position.set(57, 11.4, 0);
    bridge.add(pylonTop);
    // Stay cables (fan of golden light lines)
    for (const cx of [-6.8, -4.5, -2.4, 2.4, 4.5, 6.8]) {
      const len = Math.hypot(cx, 10.6);
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, len, 5),
        new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.75 })
      );
      cable.position.set(57 + cx / 2, 5.2, 0);
      cable.rotation.z = Math.atan2(cx, 10.6);
      bridge.add(cable);
    }
    group.add(bridge);
  }

  // 3. Elevated Futuristic Sky-Highway Ring with Luminous Cyan/Gold Light Trails (r = 46.5)
  const skyRoad = new THREE.Mesh(
    new THREE.RingGeometry(45.2, 47.8, 64),
    new THREE.MeshStandardMaterial({ color: 0x162238, roughness: 0.55, metalness: 0.35 })
  );
  skyRoad.rotation.x = -Math.PI / 2;
  skyRoad.position.y = -1.35;
  group.add(skyRoad);

  // 4. Two-Tier Luxury Metropolis Skyline (66 Stepped Skyscrapers + Iconic Landmark Supertall Tower)
  const count = 64;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const isOuter = i % 2 === 1;
    const dist = isOuter ? 84 + ((i * 17) % 22) : 68 + ((i * 13) % 12);
    const w = 4.4 + ((i * 7) % 6.2);
    const d = 4.4 + ((i * 11) % 5.8);
    const h = isOuter ? 24 + ((i * 29) % 40) : 16 + ((i * 23) % 28);
    const mat = i % 3 === 0 ? glassTowerMat : towerMat;

    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    tower.position.set(x, h / 2 - 1.5, z);
    tower.rotation.y = -angle;
    group.add(tower);

    // Stepped luxury crown setback on taller towers
    if (h > 28) {
      const topH = h * 0.24;
      const topBox = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, topH, d * 0.68), mat);
      topBox.position.set(x, h + topH / 2 - 1.5, z);
      topBox.rotation.y = -angle;
      group.add(topBox);

      const crownStrip = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.72, 0.32, d * 0.72),
        i % 4 === 0 ? goldStripMat : cyanStripMat
      );
      crownStrip.position.set(x, h + topH - 1.55, z);
      crownStrip.rotation.y = -angle;
      group.add(crownStrip);
    }

    // Mid-level glowing architectural accent band
    if (i % 2 === 0) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.18, 0.28, d + 0.18),
        i % 4 === 0 ? goldStripMat : cyanStripMat
      );
      strip.position.set(x, h - 1.9, z);
      strip.rotation.y = -angle;
      group.add(strip);
    }

    // Aviation Spire & Beacon on supertalls
    if (h > 36) {
      const topY = h + h * 0.24 - 1.5;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 6.5, 6), MAT.metalSilver);
      spire.position.set(x, topY + 3.25, z);
      group.add(spire);

      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), beaconMat);
      beacon.position.set(x, topY + 6.6, z);
      group.add(beacon);
    }
  }

  // 5. Iconic Landmark Supertall Tower (Right-Back Bayfront behind Cable-Stayed Bridge)
  const lmGroup = new THREE.Group();
  lmGroup.position.set(52, -1.5, -62);
  const tiers = [
    [11, 24, 11, 0],
    [8.2, 42, 8.2, 0],
    [5.6, 58, 5.6, 0],
    [3.2, 70, 3.2, 0],
  ];
  tiers.forEach(([tw, th, td], idx) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), glassTowerMat);
    seg.position.y = th / 2;
    lmGroup.add(seg);
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(tw + 0.22, 0.35, td + 0.22),
      idx % 2 === 0 ? cyanStripMat : goldStripMat
    );
    rim.position.y = th;
    lmGroup.add(rim);
  });
  const lmSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, 12, 8), cyanStripMat);
  lmSpire.position.y = 76;
  lmGroup.add(lmSpire);
  group.add(lmGroup);

  // 6. Iconic Marina Twin Towers with Illuminated Cantilevered Sky-Bridge (Left-Back Skyline)
  const twinGroup = new THREE.Group();
  twinGroup.position.set(-54, -1.5, -66);
  twinGroup.rotation.y = 0.55;
  for (const tx of [-7.5, 7.5]) {
    const tBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 52, 7.5), glassTowerMat);
    tBody.position.set(tx, 26, 0);
    twinGroup.add(tBody);
    const tRim = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.45, 7.8), goldStripMat);
    tRim.position.set(tx, 52.2, 0);
    twinGroup.add(tRim);
  }
  const skyPoolBridge = new THREE.Mesh(
    new THREE.BoxGeometry(28, 3.2, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x0f274a, emissive: 0x0284c7, emissiveIntensity: 0.45, metalness: 0.65, roughness: 0.25 })
  );
  skyPoolBridge.position.set(0, 53.8, 0);
  twinGroup.add(skyPoolBridge);
  const skyBridgeGlow = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.35, 6.5), cyanStripMat);
  skyBridgeGlow.position.set(0, 55.5, 0);
  twinGroup.add(skyBridgeGlow);
  group.add(twinGroup);

  // 7. Giant Illuminated 3D Waterfront Ferris Wheel ("Sun Wheel" — Center-Right Bayfront Hero View)
  const ferrisBase = new THREE.Group();
  ferrisBase.position.set(22, -1.5, -69);
  ferrisBase.rotation.y = -0.22;
  const legMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.3 });
  for (const lx of [-5.2, 5.2]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 22, 8), legMat);
    leg.position.set(lx * 0.55, 10.5, 0);
    leg.rotation.z = lx > 0 ? 0.24 : -0.24;
    ferrisBase.add(leg);
  }
  const ferrisWheel = new THREE.Group();
  ferrisWheel.position.set(0, 19.5, 0);
  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(14.5, 0.36, 10, 48), goldStripMat);
  ferrisWheel.add(outerRim);
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(10.4, 0.22, 8, 36), cyanStripMat);
  ferrisWheel.add(innerRim);
  const hubMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.4, 16), goldStripMat);
  hubMesh.rotation.x = Math.PI / 2;
  ferrisWheel.add(hubMesh);
  const podMatCyan = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
  const podMatGold = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 29, 5), legMat);
    spoke.rotation.z = a;
    if (i < 8) ferrisWheel.add(spoke);
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), i % 2 === 0 ? podMatGold : podMatCyan);
    pod.position.set(Math.cos(a) * 14.5, Math.sin(a) * 14.5, 0);
    ferrisWheel.add(pod);
  }
  ferrisBase.add(ferrisWheel);
  group.add(ferrisBase);

  // 7B. Lush Waterfront Parkland Trees lining the Riverside Promenade (r = 41..44.5 & r = 48.6)
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.08;
    const r = i % 2 === 0 ? 41.8 : 48.6;
    const parkTree = createOutdoorTree(1.05 + (i % 3) * 0.25);
    parkTree.position.set(Math.cos(a) * r, -1.42, Math.sin(a) * r);
    group.add(parkTree);
  }

  // 8. 4 Illuminated Luxury Yachts gliding gracefully on the Waterfront River (r = 57)
  const yachts = [];
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.3 });
  for (let i = 0; i < 4; i++) {
    const yGrp = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 4.6), hullMat);
    hull.position.y = 0.28;
    yGrp.add(hull);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.52, 2.2), cyanStripMat);
    cabin.position.set(0, 0.72, -0.3);
    yGrp.add(cabin);
    const wake = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 3.6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, 0.05, -3.6);
    yGrp.add(wake);
    group.add(yGrp);
    yachts.push({ mesh: yGrp, angle: (i / 4) * Math.PI * 2 + 0.3, radius: 55.5 + (i % 2) * 3.2, speed: (i % 2 === 0 ? 1 : -1) * 0.048 });
  }

  // 9. 16 Glowing City Highway Light-Trail Vehicles gliding along the Sky-Highway (r = 46.5)
  const highwayCars = [];
  for (let i = 0; i < 16; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const car = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.32, 2.2),
      dir > 0 ? goldStripMat : cyanStripMat
    );
    group.add(car);
    highwayCars.push({ mesh: car, angle: (i / 16) * Math.PI * 2, radius: dir > 0 ? 45.9 : 47.1, speed: dir * (0.14 + (i % 3) * 0.025) });
  }

  group.userData = { ferrisWheel, yachts, highwayCars, riverTex };
  return group;
}

/**
 * Starry night sky dome arching above the Smart Enterprise campus.
 */
export function createStarfield() {
  const starCount = 900;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44; // Upper hemisphere above horizon
    const r = 115 + Math.random() * 25;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) + 8;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xe0f2fe,
    size: 0.75,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

/**
 * Rooftop Drone Helipad with glowing "H" circle.
 */
export function createDroneHelipad() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 6;
  ctx.setLineDash([24, 16]);
  ctx.beginPath();
  ctx.arc(256, 256, 178, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#fde68a';
  ctx.font = '800 220px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H', 256, 266);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.45, 0.14, 32),
    [MAT.metalDark, new THREE.MeshBasicMaterial({ map: tex }), MAT.metalDark]
  );
  pad.position.y = 0.07;
  return pad;
}

/**
 * 3D Autonomous Quadcopter Delivery / Patrol Drone for Rooftop Helipad.
 */
export function createAutonomousDrone() {
  const drone = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 0.95), MAT.potWhite);
  body.position.y = 0.42;
  body.castShadow = true;
  drone.add(body);

  const coreGlow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), MAT.neonCyan);
  coreGlow.position.y = 0.57;
  drone.add(coreGlow);

  const rotors = [];
  for (const [ax, az] of [[-0.82, -0.82], [0.82, -0.82], [-0.82, 0.82], [0.82, 0.82]]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.1), MAT.metalDark);
    arm.position.set(ax * 0.5, 0.42, az * 0.5);
    arm.rotation.y = Math.atan2(ax, az);
    drone.add(arm);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 18), MAT.metalSilver);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(ax, 0.46, az);
    drone.add(ring);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.07), MAT.neonCyan);
    blade.position.set(ax, 0.48, az);
    drone.add(blade);
    rotors.push(blade);
  }

  // Landing skids
  for (const sx of [-0.42, 0.42]) {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.05), MAT.metalDark);
    skid.position.set(sx, 0.05, 0);
    drone.add(skid);
  }

  drone.userData = { rotors };
  return drone;
}

/**
 * Rooftop Satellite Communication Dish.
 */
export function createSatelliteDish() {
  const group = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.1, 10), MAT.metalDark);
  mast.position.y = 0.55;
  group.add(mast);

  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.4, side: THREE.DoubleSide })
  );
  dish.position.set(0, 1.35, 0);
  dish.rotation.x = Math.PI * 0.72;
  dish.rotation.z = -0.3;
  group.add(dish);

  const feed = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), MAT.neonCyan);
  feed.position.set(0.18, 1.65, 0.42);
  group.add(feed);

  return group;
}

/**
 * Sleek 3D Executive Helicopter for the Rooftop Helipad "H" (white-navy fuselage + spinning main & tail rotors!).
 */
export function createExecutiveHelicopter() {
  const heli = new THREE.Group();
  const bodyWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.35 });
  const bodyNavy = new THREE.MeshStandardMaterial({ color: 0x0f2544, roughness: 0.28, metalness: 0.45 });
  const canopyGlass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.08, metalness: 0.8, transparent: true, opacity: 0.72 });

  // Main streamlined cabin
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 3.1), bodyWhite);
  fuselage.position.set(0, 1.05, 0.1);
  fuselage.castShadow = true;
  heli.add(fuselage);

  const bellyStripe = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.34, 3.12), bodyNavy);
  bellyStripe.position.set(0, 0.68, 0.1);
  heli.add(bellyStripe);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 12), canopyGlass);
  nose.scale.set(0.96, 0.72, 1.25);
  nose.position.set(0, 1.08, 1.65);
  heli.add(nose);

  // Tail boom & vertical fin
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 3.4, 10), bodyWhite);
  boom.rotation.x = Math.PI / 2;
  boom.position.set(0, 1.22, -2.85);
  heli.add(boom);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 0.68), bodyNavy);
  tailFin.position.set(0, 1.55, -4.45);
  tailFin.rotation.x = -0.22;
  heli.add(tailFin);

  // Landing skids
  for (const sx of [-0.72, 0.72]) {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.4, 8), MAT.metalSilver);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.08, 0.2);
    heli.add(skid);
    for (const sz of [-0.75, 0.95]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 6), MAT.metalDark);
      strut.position.set(sx * 0.82, 0.36, sz);
      strut.rotation.z = sx < 0 ? -0.22 : 0.22;
      heli.add(strut);
    }
  }

  // Main Rotor Hub & 4 Blades
  const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.55, 10), MAT.metalDark);
  mainMast.position.set(0, 1.82, 0.1);
  heli.add(mainMast);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.08, 0.1);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.04, 0.18), bladeMat);
    blade.rotation.y = (i / 4) * Math.PI * 2;
    mainRotor.add(blade);
  }
  heli.add(mainRotor);

  // Tail Rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.14, 1.65, -4.48);
  const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, 0.1), bladeMat);
  tailRotor.add(tBlade);
  heli.add(tailRotor);

  // Subtle navigation beacons
  const beaconRed = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  beaconRed.position.set(0, 2.22, -4.45);
  heli.add(beaconRed);

  // Toggleable Patrol Searchlight Cone (active during 3D helicopter patrol flight!)
  const searchConeGeo = new THREE.ConeGeometry(3.2, 16, 18, 1, true);
  searchConeGeo.translate(0, -8, 0);
  const searchLight = new THREE.Mesh(
    searchConeGeo,
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  searchLight.position.set(0, 0.55, 1.35);
  searchLight.rotation.x = 0.28;
  searchLight.visible = false;
  heli.add(searchLight);

  heli.userData = { rotors: [mainRotor], tailRotor, searchLight };
  return heli;
}

/**
 * Illuminated Circular Water Fountain for the Front-Center Plaza (between AI Tower & Reception!).
 */
export function createCircularPlazaFountain() {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.15 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.3,
  });

  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.24, 12, 36), stoneMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.26;
  rim.castShadow = true;
  g.add(rim);

  const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.48, 2.55, 0.36, 36), waterMat);
  pool.position.y = 0.2;
  g.add(pool);

  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.05, 8, 36), MAT.neonCyan);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 0.4;
  g.add(glowRing);

  const jets = [];
  const jetMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.88 });
  const centerJet = new THREE.Mesh(new THREE.ConeGeometry(0.38, 2.3, 12), jetMat);
  centerJet.position.y = 1.45;
  g.add(centerJet);
  jets.push(centerJet);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const j = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.35, 10), jetMat);
    j.position.set(Math.cos(a) * 1.15, 0.98, Math.sin(a) * 1.15);
    g.add(j);
    jets.push(j);
  }
  g.userData = { jets };
  return g;
}
