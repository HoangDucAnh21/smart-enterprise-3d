import * as THREE from 'three';
import {
  createAiPedestalTexture,
  createDaiNamCrownBannerTexture,
  createDaiNamGateTexture,
  createDepartmentBoardTexture,
  createDynamicAiScreen,
  createDynamicChartBoard,
  createDynamicFacadeLedScreen,
  createDynamicWorldMapScreen,
  createHeaderSignTexture,
  createMarbleFloorTexture,
  createSmartEnterpriseLogoTexture,
  createTechFloorTexture,
  createWarehouseFloorTexture,
  createWoodFloorTexture,
} from './textures.js';
import {
  createAgvRobot,
  createAutonomousDrone,
  createBookshelf,
  createCircularPlazaFountain,
  createCitySkyline,
  createConveyorBelt,
  createDeliveryTruck,
  createDroneHelipad,
  createElectricCar,
  createEvCharger,
  createExecutiveDesk,
  createExecutiveHelicopter,
  createFaceIdGate,
  createGlassWall,
  createMeetingTableSet,
  createOfficeChair,
  createOutdoorTree,
  createPlant,
  createReceptionArea,
  createSatelliteDish,
  createServerRack,
  createSolarEvCanopy,
  createStarfield,
  createStreetLamp,
  createTrophyCabinet,
  createWalkingPerson,
  createWarehouseRack,
  createWarehouseRobotArm,
  createWorkstation,
} from './props.js';
import {
  createPhoneCallBooths,
  createRoundDiscussionSet,
  createVideoConfScreen,
  createVipLeatherLounge,
} from './roomInteriors.js';
import { createOutputs3DShowcase } from './outputModels3D.js';

function createRadarRingTexture(color = '#00f5ff') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.translate(256, 256);
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.setLineDash([28, 18]);
  ctx.beginPath();
  ctx.arc(0, 0, 224, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 186, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignPlane(text, width, height, opts = {}) {
  const tex = createHeaderSignTexture(text, opts);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true })
  );
}

function createFloatingLabel(text, color = '#00F5FF') {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 124;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 560, 124);
  grad.addColorStop(0, 'rgba(6, 20, 44, 0.8)');
  grad.addColorStop(1, 'rgba(12, 36, 68, 0.7)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(14, 16, 532, 92, 18);
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(54, 62, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 30px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 78, 63);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(4.8, 1.06, 1);
  sprite.renderOrder = 10;
  return sprite;
}

function createHologramBrain() {
  const group = new THREE.Group();
  const points = [];
  const colors = [];
  const c1 = new THREE.Color(0x00f5ff);
  const c2 = new THREE.Color(0xffb000);
  const c3 = new THREE.Color(0x60a5fa);

  for (const side of [-1, 1]) {
    for (let i = 0; i < 450; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const fold = 1 + 0.09 * Math.sin(u * 5) * Math.sin(v * 6);
      let x = Math.sin(v) * Math.cos(u) * 0.85 * fold;
      let y = Math.cos(v) * 0.96 * fold;
      let z = Math.sin(v) * Math.sin(u) * 1.24 * fold;
      x = Math.abs(x) * side + side * 0.16;
      if (y < -0.45) y = -0.45 + (y + 0.45) * 0.4;
      points.push(x, y, z);
      const r = Math.random();
      const c = r > 0.82 ? c2 : c1.clone().lerp(c3, r);
      colors.push(c.r, c.g, c.b);
    }
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  pGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const brainCloud = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(brainCloud);

  const wireMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, wireframe: true, transparent: true, opacity: 0.34 });
  for (const sx of [-0.48, 0.48]) {
    const lobe = new THREE.Mesh(new THREE.IcosahedronGeometry(0.76, 2), wireMat);
    lobe.scale.set(0.85, 1.0, 1.35);
    lobe.position.x = sx;
    group.add(lobe);
  }

  const orbWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.72, 2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending })
  );
  group.add(orbWire);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.92, 0.032, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.85 })
  );
  ring1.rotation.x = Math.PI / 2.3;
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.15, 0.026, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0xffb000, transparent: true, opacity: 0.72 })
  );
  ring2.rotation.x = -Math.PI / 2.7;
  ring2.rotation.y = 0.5;
  group.add(ring2);

  group.userData = { brainCloud, orbWire, ring1, ring2 };
  return group;
}

/**
 * Restored Exact Octagonal 3-Story Cutaway Glass Smart Enterprise Building + Outdoor Campus.
 */
export function buildEnterpriseComplex() {
  const root = new THREE.Group();
  const interactables = [];
  const characterInteractables = [];
  const animatedStaff = [];
  const dataPulses = [];
  const floatingLabels = [];
  const dynamicScreens = [];
  const zoneHighlights = {};
  const serverLeds = [];
  const agvList = [];
  const robotArms = [];
  const lampPools = [];
  const campusCars = [];
  let conveyor = null;
  let meetingHoloGlobe = null;
  let rooftopDrone = null;
  let elevatorCabin = null;
  let directorDeskPerson = null;
  let deputyDeskPerson = null;
  let receptionistPerson = null;
  let itInspector = null;
  let warehouseInspector = null;
  const meetingDefaultSeats = [];

  function registerHighlight(zoneId, x, y, z, w, d) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00f5ff,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, y, z);
    root.add(plane);

    const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.08, d));
    const borderMat = new THREE.LineBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0 });
    const border = new THREE.LineSegments(borderGeo, borderMat);
    border.position.set(x, y + 0.03, z);
    root.add(border);

    zoneHighlights[zoneId] = { plane, mat, border, borderMat, color: 0x00f5ff, intensity: 0 };
  }

  const woodFloorMat = new THREE.MeshStandardMaterial({ map: createWoodFloorTexture(), roughness: 0.42, metalness: 0.08 });
  const marbleFloorMat = new THREE.MeshStandardMaterial({ map: createMarbleFloorTexture(), roughness: 0.22, metalness: 0.14 });
  const warehouseFloorMat = new THREE.MeshStandardMaterial({ map: createWarehouseFloorTexture(), roughness: 0.72, metalness: 0.06 });
  const techFloorMat = new THREE.MeshStandardMaterial({ map: createTechFloorTexture(), roughness: 0.45, metalness: 0.22 });
  const plazaFloorMat = new THREE.MeshStandardMaterial({ color: 0xb9cce0, roughness: 0.28, metalness: 0.2 });
  const wallDarkMat = new THREE.MeshStandardMaterial({ color: 0x162238, roughness: 0.42, metalness: 0.45 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 });
  const glassTowerMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.16,
    roughness: 0.12,
    metalness: 0.35,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const neonMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
  const brightNeonMat = new THREE.MeshBasicMaterial({ color: 0x7ef9ff });

  function addStructuralDeck(x, y, z, w, d) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.28, d + 0.4), wallDarkMat);
    slab.position.set(x, y - 0.14, z);
    slab.castShadow = true;
    slab.receiveShadow = true;
    root.add(slab);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.46, 0.06, d + 0.46), neonMat);
    trim.position.set(x, y - 0.02, z);
    root.add(trim);

    for (const sx of [-w / 2 + 0.25, w / 2 - 0.25]) {
      for (const sz of [-d / 2 + 0.25, d / 2 - 0.25]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, y, 0.28), steelMat);
        col.position.set(x + sx, y / 2, z + sz);
        col.castShadow = true;
        root.add(col);
      }
    }
  }

  // 1. GROUND FLOOR OCTAGONAL BASE PLATFORM (y = 0)
  const baseRadius = 24.5;
  const octagonShape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * baseRadius;
    const py = Math.sin(a) * baseRadius;
    if (i === 0) octagonShape.moveTo(px, py);
    else octagonShape.lineTo(px, py);
  }
  octagonShape.closePath();

  const podiumGeo = new THREE.ExtrudeGeometry(octagonShape, { depth: 1.4, bevelEnabled: false });
  podiumGeo.rotateX(Math.PI / 2);
  const podium = new THREE.Mesh(podiumGeo, wallDarkMat);
  podium.receiveShadow = true;
  root.add(podium);

  const floorGeo = new THREE.CylinderGeometry(baseRadius - 0.15, baseRadius - 0.15, 0.12, 8);
  floorGeo.rotateY(Math.PI / 8);
  const floor = new THREE.Mesh(floorGeo, plazaFloorMat);
  floor.position.y = 0.02;
  floor.receiveShadow = true;
  root.add(floor);

  for (const ny of [-1.34, 0.08]) {
    const ringPoints = [];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      ringPoints.push(new THREE.Vector3(Math.cos(a) * (baseRadius + 0.08), ny, Math.sin(a) * (baseRadius + 0.08)));
    }
    const tubeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ringPoints, false, 'catmullrom', 0.01), 72, 0.09, 8, false);
    root.add(new THREE.Mesh(tubeGeo, brightNeonMat));
  }

  // Dynamic Architectural Facade LED Marquee (Front Podium + Floor 3 Crown)
  const facadeLed = createDynamicFacadeLedScreen();
  const facadeLedMat = new THREE.MeshBasicMaterial({ map: facadeLed.texture });

  const frontLedHousing = new THREE.Mesh(new THREE.BoxGeometry(15.6, 2.35, 0.24), steelMat);
  frontLedHousing.position.set(0, -0.58, 22.62);
  root.add(frontLedHousing);
  const frontTitleBanner = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 2.15), facadeLedMat);
  frontTitleBanner.position.set(0, -0.58, 22.76);
  root.add(frontTitleBanner);

  const crownLedHousing = new THREE.Mesh(new THREE.BoxGeometry(16.8, 1.9, 0.28), steelMat);
  crownLedHousing.position.set(0, 12.78, -8.35);
  root.add(crownLedHousing);
  const crownLedScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(16.4, 1.68),
    new THREE.MeshBasicMaterial({ map: createDaiNamCrownBannerTexture() })
  );
  crownLedScreen.position.set(0, 12.78, -8.19);
  root.add(crownLedScreen);
  dynamicScreens.push(facadeLed);

  // Illuminated Circular Plaza Water Fountain (front-center between AI Tower & Reception)
  const plazaFountain = createCircularPlazaFountain();
  plazaFountain.position.set(0, 0.08, 4.6);
  root.add(plazaFountain);

  // Lush Plaza Planter Trees framing the Fountain & Central Courtyard
  for (const [tx, tz, sc] of [[-4.6, 4.6, 0.72], [4.6, 4.6, 0.72], [-6.8, -1.2, 0.68], [4.8, -6.5, 0.68]]) {
    const planter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.78, 0.34, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.2 })
    );
    planter.position.set(tx, 0.2, tz);
    root.add(planter);
    const pTree = createOutdoorTree(sc);
    pTree.position.set(tx, 0.3, tz);
    root.add(pTree);
  }

  // Grand Front Monument Gate: "☀ ĐẠI HỌC ĐẠI NAM — KNOWLEDGE · CREATIVITY · FUTURE"
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0.06, 20.6);
  root.add(gateGroup);

  const gateWall = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 2.5, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 })
  );
  gateWall.position.set(0, 1.25, 0);
  gateWall.castShadow = true;
  gateGroup.add(gateWall);

  const gateSign = new THREE.Mesh(
    new THREE.PlaneGeometry(11.1, 2.2),
    new THREE.MeshBasicMaterial({ map: createDaiNamGateTexture() })
  );
  gateSign.position.set(0, 1.28, 0.29);
  gateGroup.add(gateSign);

  for (const px of [-6.3, 6.3]) {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 3.3, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.45 })
    );
    pillar.position.set(px, 1.65, 0);
    pillar.castShadow = true;
    gateGroup.add(pillar);
    const capLight = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.14, 1.18),
      new THREE.MeshBasicMaterial({ color: 0xfb923c })
    );
    capLight.position.set(px, 3.34, 0);
    gateGroup.add(capLight);
  }

  // Illuminated Flowerbeds along the Front Monument Gate
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
  const bloomMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.55, roughness: 0.5 });
  for (let fx = -5.2; fx <= 5.2; fx += 1.3) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), hedgeMat);
    bush.scale.set(1.2, 0.65, 0.9);
    bush.position.set(fx, 0.26, 0.72);
    gateGroup.add(bush);
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bloomMat);
    bloom.position.set(fx, 0.5, 0.82);
    gateGroup.add(bloom);
  }

  // Sleek Security Guard Booth on the Right of the Front Gate
  const guardBooth = new THREE.Group();
  guardBooth.position.set(8.6, 0, 0.2);
  const boothBase = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 1.8), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 }));
  boothBase.position.y = 0.55;
  guardBooth.add(boothBase);
  const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.25, 1.7), glassTowerMat);
  boothGlass.position.y = 1.72;
  guardBooth.add(boothGlass);
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 2.1), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.5 }));
  boothRoof.position.y = 2.42;
  guardBooth.add(boothRoof);
  const boothLed = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.08, 2.14), neonMat);
  boothLed.position.y = 2.54;
  guardBooth.add(boothLed);
  gateGroup.add(guardBooth);

  // 2. CENTRAL 3-STORY GLASS ATRIUM TOWER — TRUNG TÂM AI (x=0, z=-3.2)
  const aiCenter = new THREE.Vector3(0, 0, -3.2);
  const aiHub = new THREE.Group();
  aiHub.position.copy(aiCenter);
  root.add(aiHub);

  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.05, 0.28, 48), wallDarkMat);
  pedBase.position.y = 0.16;
  aiHub.add(pedBase);

  // 2 Counter-Rotating AI Radar Hologram Rings + Expanding Sync Shockwave Ring around AI Tower base!
  const aiRadarRing1 = new THREE.Mesh(
    new THREE.PlaneGeometry(11.6, 11.6),
    new THREE.MeshBasicMaterial({ map: createRadarRingTexture('#00f5ff'), transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  aiRadarRing1.rotation.x = -Math.PI / 2;
  aiRadarRing1.position.y = 0.14;
  aiHub.add(aiRadarRing1);

  const aiRadarRing2 = new THREE.Mesh(
    new THREE.PlaneGeometry(9.8, 9.8),
    new THREE.MeshBasicMaterial({ map: createRadarRingTexture('#ffb000'), transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  aiRadarRing2.rotation.x = -Math.PI / 2;
  aiRadarRing2.position.y = 0.16;
  aiHub.add(aiRadarRing2);

  const aiWaveRing = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 4.75, 48),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  aiWaveRing.rotation.x = -Math.PI / 2;
  aiWaveRing.position.y = 0.18;
  aiHub.add(aiWaveRing);

  // Warm Interior Architectural Mood Lights (Floor 3 Executive Wing & Front Reception)
  const execWarmLight = new THREE.PointLight(0xffcb77, 2.6, 30, 1.4);
  execWarmLight.position.set(-6.5, 10.6, -11.8);
  root.add(execWarmLight);

  const meetWarmLight = new THREE.PointLight(0xffe0a3, 2.1, 24, 1.4);
  meetWarmLight.position.set(9.8, 10.6, -11.8);
  root.add(meetWarmLight);

  const recWarmLight = new THREE.PointLight(0xffe4b5, 2.2, 24, 1.4);
  recWarmLight.position.set(-1.4, 3.2, 11.4);
  root.add(recWarmLight);

  const pedDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(3.35, 3.45, 1.1, 48, 1, true),
    new THREE.MeshBasicMaterial({ map: createAiPedestalTexture() })
  );
  pedDrum.position.y = 0.82;
  pedDrum.rotation.y = Math.PI;
  aiHub.add(pedDrum);

  const pedTop = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.4, 0.12, 48),
    new THREE.MeshStandardMaterial({ color: 0x0b2545, metalness: 0.6, roughness: 0.25 })
  );
  pedTop.position.y = 1.38;
  aiHub.add(pedTop);

  const glassTower = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.55, 10.8, 32, 1, true), glassTowerMat);
  glassTower.position.y = 6.8;
  aiHub.add(glassTower);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 11.0, 0.14), steelMat);
    rib.position.set(Math.cos(a) * 3.58, 6.9, Math.sin(a) * 3.58);
    rib.rotation.y = -a;
    aiHub.add(rib);
  }

  for (const ry of [0.28, 1.42, 4.1, 8.1, 12.15]) {
    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.055, 8, 56), neonMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = ry;
    aiHub.add(glowRing);
  }

  const aiTowerSign = createSignPlane('TRUNG TÂM AI', 4.6, 0.78, { fontSize: 54 });
  aiTowerSign.position.set(0, 8.7, 3.65);
  aiHub.add(aiTowerSign);

  const holoBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.3, 0.6, 36, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  holoBeam.position.y = 1.7;
  aiHub.add(holoBeam);

  const holoBrain = createHologramBrain();
  holoBrain.position.y = 4.8;
  aiHub.add(holoBrain);

  const hitAi = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 12.0, 24), new THREE.MeshBasicMaterial({ visible: false }));
  hitAi.position.set(aiCenter.x, 6.0, aiCenter.z);
  hitAi.userData.zoneId = 'ai';
  root.add(hitAi);
  interactables.push(hitAi);

  const lblAi = createFloatingLabel('TRUNG TÂM AI • NEURAL CORE', '#00F5FF');
  lblAi.position.set(0, 13.4, -3.2);
  root.add(lblAi);
  floatingLabels.push(lblAi);
  registerHighlight('ai', 0, 1.46, -3.2, 6.6, 6.6);

  // 3. TẦNG 3 (y = 8.0) — UNIFIED EXECUTIVE WING + SKYBRIDGE + ELEVATOR + ROOFTOP
  const f3Y = 8.0;
  addStructuralDeck(-0.2, f3Y, -11.8, 28.8, 6.8);

  const skybridgeFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 6.2), marbleFloorMat);
  skybridgeFloor.position.set(3.5, f3Y + 0.01, -11.8);
  root.add(skybridgeFloor);

  const skybridgeBack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 0.16), wallDarkMat);
  skybridgeBack.position.set(3.5, f3Y + 1.8, -14.9);
  root.add(skybridgeBack);

  const skybridgeRail = createGlassWall(4.4, 1.2, true);
  skybridgeRail.position.set(3.5, f3Y, -8.7);
  root.add(skybridgeRail);

  const elevShaft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 11.8, 2.4), glassTowerMat);
  elevShaft.position.set(3.5, 5.9, -13.3);
  root.add(elevShaft);

  elevatorCabin = new THREE.Group();
  const cabinBox = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.6, 2.0), glassTowerMat);
  cabinBox.position.y = 1.3;
  elevatorCabin.add(cabinBox);
  const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 2.05), wallDarkMat);
  elevatorCabin.add(cabinFloor);
  const cabinLight = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 1.8), neonMat);
  cabinLight.position.y = 2.55;
  elevatorCabin.add(cabinLight);
  elevatorCabin.position.set(3.5, 0.25, -13.3);
  root.add(elevatorCabin);

  // 3A. PHÒNG GIÁM ĐỐC (HOÀNG ĐỨC ANH)
  {
    const rx = -10.6;
    const rz = -11.8;
    const rw = 7.4;
    const rd = 6.2;
    const room = new THREE.Group();
    room.position.set(rx, f3Y, rz);
    root.add(room);

    const rFloor = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), woodFloorMat);
    rFloor.receiveShadow = true;
    room.add(rFloor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.6, 0.18), wallDarkMat);
    backWall.position.set(0, 1.8, -rd / 2);
    room.add(backWall);

    const worldMapCtrl = createDynamicWorldMapScreen();
    dynamicScreens.push(worldMapCtrl);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.85), new THREE.MeshBasicMaterial({ map: worldMapCtrl.texture }));
    screen.position.set(1.4, 2.0, -rd / 2 + 0.12);
    room.add(screen);

    const wallLogo = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 1.45),
      new THREE.MeshBasicMaterial({ map: createSmartEnterpriseLogoTexture({ darkBg: false }), transparent: true })
    );
    wallLogo.position.set(-1.8, 2.1, -rd / 2 + 0.12);
    room.add(wallLogo);

    const divGlass = createGlassWall(rd, 3.4, true);
    divGlass.rotation.y = Math.PI / 2;
    divGlass.position.set(rw / 2, 0, 0);
    room.add(divGlass);

    const outerGlass = createGlassWall(rd, 3.4, true);
    outerGlass.rotation.y = Math.PI / 2;
    outerGlass.position.set(-rw / 2, 0, 0);
    room.add(outerGlass);

    const frontRail = createGlassWall(rw, 1.2, true);
    frontRail.position.set(0, 0, rd / 2);
    room.add(frontRail);

    const sign = createSignPlane('PHÒNG GIÁM ĐỐC', 5.2, 0.78, { bg1: 'rgba(12, 24, 52, 0.92)', bg2: 'rgba(180, 120, 12, 0.85)', border: '#ffb000', fontSize: 48 });
    sign.position.set(0, 3.85, rd / 2);
    room.add(sign);

    const directorDesk = createExecutiveDesk({ name: 'HOÀNG ĐỨC ANH', role: 'GIÁM ĐỐC', isFemale: false, accent: '#fbbf24' });
    directorDesk.position.set(-0.7, 0.04, -0.55);
    room.add(directorDesk);
    directorDeskPerson = directorDesk.userData.person;
    animatedStaff.push(directorDeskPerson);

    // Clickable 3D Executive Profile Hitbox for Giám đốc Hoàng Đức Anh
    const gdHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 1.1), new THREE.MeshBasicMaterial({ visible: false }));
    gdHit.position.set(rx - 0.7, f3Y + 1.0, rz - 1.1);
    gdHit.userData.personProfile = {
      name: 'Hoàng Đức Anh',
      role: 'Giám đốc Điều hành & Admin',
      dept: 'Phòng Giám Đốc (Tầng 3)',
      task: 'Phê duyệt chiến lược, điều hành AI & ký duyệt quỹ lương',
      salary: '105.000.000 đ / tháng',
      zoneId: 'director',
      isDirector: true,
    };
    root.add(gdHit);
    characterInteractables.push(gdHit);

    // VIP Brown Leather Sofa Lounge + Warm Executive Rug & Desk Lamp
    const execRug = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 4.0), new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.88 }));
    execRug.rotation.x = -Math.PI / 2;
    execRug.position.set(0.3, 0.05, 0.4);
    room.add(execRug);

    const vipLounge = createVipLeatherLounge();
    vipLounge.position.set(1.85, 0.04, 1.25);
    vipLounge.scale.set(0.7, 0.7, 0.7);
    room.add(vipLounge);

    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 12), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
    lampShade.position.set(-1.95, 1.15, -0.3);
    room.add(lampShade);

    const trophy = createTrophyCabinet();
    trophy.position.set(-2.9, 0.04, 1.2);
    trophy.rotation.y = Math.PI / 2;
    room.add(trophy);

    const p1 = createPlant(0.95);
    p1.position.set(2.9, 0.04, -2.2);
    room.add(p1);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.6, rd), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(rx, f3Y + 1.8, rz);
    hit.userData.zoneId = 'director';
    root.add(hit);
    interactables.push(hit);

    const lbl = createFloatingLabel('PHÒNG GIÁM ĐỐC • HOÀNG ĐỨC ANH', '#FFB000');
    lbl.position.set(rx, f3Y + 4.4, rz);
    root.add(lbl);
    floatingLabels.push(lbl);
    registerHighlight('director', rx, f3Y + 0.08, rz, rw, rd);
  }

  // 3B. PHÒNG PHÓ GIÁM ĐỐC (BÙI XUÂN DIỆU)
  {
    const rx = -2.4;
    const rz = -11.8;
    const rw = 7.4;
    const rd = 6.2;
    const room = new THREE.Group();
    room.position.set(rx, f3Y, rz);
    root.add(room);

    const rFloor = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), woodFloorMat);
    rFloor.receiveShadow = true;
    room.add(rFloor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.6, 0.18), wallDarkMat);
    backWall.position.set(0, 1.8, -rd / 2);
    room.add(backWall);

    const aiScreenCtrl = createDynamicAiScreen();
    dynamicScreens.push(aiScreenCtrl);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.85), new THREE.MeshBasicMaterial({ map: aiScreenCtrl.texture }));
    screen.position.set(0, 2.0, -rd / 2 + 0.12);
    room.add(screen);

    const frontRail = createGlassWall(rw, 1.2, true);
    frontRail.position.set(0, 0, rd / 2);
    room.add(frontRail);

    const sign = createSignPlane('PHÒNG PHÓ GIÁM ĐỐC', 5.6, 0.78, { border: '#38bdf8', fontSize: 42 });
    sign.position.set(0, 3.85, rd / 2);
    room.add(sign);

    const deputyDesk = createExecutiveDesk({ name: 'BÙI XUÂN DIỆU', role: 'PHÓ GIÁM ĐỐC', isFemale: true, accent: '#38bdf8' });
    deputyDesk.position.set(-0.7, 0.04, -0.55);
    room.add(deputyDesk);
    deputyDeskPerson = deputyDesk.userData.person;
    animatedStaff.push(deputyDeskPerson);

    // Clickable 3D Executive Profile Hitbox for Phó Giám đốc Bùi Xuân Diệu
    const pgdHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 1.1), new THREE.MeshBasicMaterial({ visible: false }));
    pgdHit.position.set(rx - 0.7, f3Y + 1.0, rz - 1.1);
    pgdHit.userData.personProfile = {
      name: 'Bùi Xuân Diệu',
      role: 'Phó Giám đốc Điều hành',
      dept: 'Phòng Phó Giám Đốc (Tầng 3)',
      task: 'Giám sát Trung tâm AI & điều phối KPI 8 phòng ban',
      salary: '80.000.000 đ / tháng',
      zoneId: 'deputy',
      isDeputy: true,
    };
    root.add(pgdHit);
    characterInteractables.push(pgdHit);

    // VIP Round Discussion Table + 4 Chairs + Bookshelf
    const roundSet = createRoundDiscussionSet();
    roundSet.position.set(1.9, 0.04, 1.15);
    roundSet.scale.set(0.74, 0.74, 0.74);
    room.add(roundSet);

    const depShelf = createBookshelf();
    depShelf.position.set(2.5, 0.04, -2.6);
    room.add(depShelf);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.6, rd), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(rx, f3Y + 1.8, rz);
    hit.userData.zoneId = 'deputy';
    root.add(hit);
    interactables.push(hit);

    const lbl = createFloatingLabel('PHÒNG PHÓ GĐ • BÙI XUÂN DIỆU', '#38BDF8');
    lbl.position.set(rx, f3Y + 4.4, rz);
    root.add(lbl);
    floatingLabels.push(lbl);
    registerHighlight('deputy', rx, f3Y + 0.08, rz, rw, rd);
  }

  // 3C. PHÒNG HỌP AI (Floor 3 Right)
  {
    const rx = 9.8;
    const rz = -11.8;
    const rw = 8.6;
    const rd = 6.2;
    const room = new THREE.Group();
    room.position.set(rx, f3Y, rz);
    root.add(room);

    const rFloor = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), woodFloorMat);
    room.add(rFloor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.6, 0.18), wallDarkMat);
    backWall.position.set(0, 1.8, -rd / 2);
    room.add(backWall);

    // 6-Participant Online Video Conference Wall Screen behind Hologram Table!
    const vidScreen = createVideoConfScreen(4.6, 1.95);
    vidScreen.position.set(0, 1.95, -rd / 2 + 0.14);
    room.add(vidScreen);

    const frontRail = createGlassWall(rw, 1.2, true);
    frontRail.position.set(0, 0, rd / 2);
    room.add(frontRail);

    const sign = createSignPlane('PHÒNG HỌP AI', 4.6, 0.78, { border: '#a78bfa', fontSize: 46 });
    sign.position.set(0, 3.85, rd / 2);
    room.add(sign);

    const meetingSet = createMeetingTableSet();
    meetingSet.position.set(0, 0.04, 0.1);
    room.add(meetingSet);
    meetingHoloGlobe = meetingSet.userData.holoGlobe;
    if (meetingSet.userData.participants) {
      meetingSet.userData.participants.forEach((p) => {
        animatedStaff.push(p);
        meetingDefaultSeats.push(p);
      });
    }

    const hit = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.6, rd), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(rx, f3Y + 1.8, rz);
    hit.userData.zoneId = 'meeting';
    root.add(hit);
    interactables.push(hit);

    const lbl = createFloatingLabel('PHÒNG HỌP AI • TẦNG 3', '#A78BFA');
    lbl.position.set(rx, f3Y + 4.4, rz);
    root.add(lbl);
    floatingLabels.push(lbl);
    registerHighlight('meeting', rx, f3Y + 0.08, rz, rw, rd);
  }

  // 3D. ROOFTOP (y = 11.8) — GREEN GARDEN, SOLAR PANELS, SATELLITE & DRONE HELIPAD "H"
  const roofY = 11.82;
  addStructuralDeck(-0.2, roofY, -11.8, 28.8, 6.8);

  const roofGarden = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 5.2), new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.9 }));
  roofGarden.position.set(-9.4, roofY + 0.08, -11.8);
  root.add(roofGarden);
  for (const [tx, tz] of [[-12.2, -12.6], [-9.2, -10.4], [-6.8, -12.4]]) {
    const tr = createOutdoorTree(0.45);
    tr.position.set(tx, roofY + 0.14, tz);
    root.add(tr);
  }

  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.2, metalness: 0.72 });
  for (let c = 0; c < 4; c++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 2.8), solarMat);
    panel.position.set(-2.8 + c * 2.1, roofY + 0.65, -12.2);
    panel.rotation.x = 0.3;
    root.add(panel);
  }

  const satDish = createSatelliteDish();
  satDish.position.set(-4.8, roofY + 0.12, -12.6);
  root.add(satDish);

  const helipad = createDroneHelipad();
  helipad.position.set(9.8, roofY + 0.12, -11.8);
  root.add(helipad);

  const rooftopHeli = createExecutiveHelicopter();
  rooftopHeli.position.set(9.8, roofY + 0.14, -11.8);
  rooftopHeli.scale.setScalar(0.95);
  rooftopHeli.rotation.y = -0.65;
  root.add(rooftopHeli);
  rooftopDrone = null;

  // 4. TẦNG 2 (y = 4.0) — PHÒNG NHÂN SỰ, KẾ TOÁN, MARKETING (LEFT) & IT SERVER (RIGHT)
  const f2Y = 4.0;
  function buildF2Room(zoneId, label, signText, rx, rz, rw, rd, accent, buildFn) {
    addStructuralDeck(rx, f2Y, rz, rw, rd);
    const room = new THREE.Group();
    room.position.set(rx, f2Y, rz);
    root.add(room);

    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), zoneId === 'it' ? techFloorMat : marbleFloorMat);
    room.add(floorMesh);

    const frontRail = createGlassWall(rw, 1.15, true);
    frontRail.position.set(0, 0, rd / 2);
    room.add(frontRail);

    const sign = createSignPlane(signText, 4.4, 0.68, { border: accent, fontSize: 42 });
    sign.position.set(0, 3.25, -rd / 2 + 0.15);
    room.add(sign);

    buildFn(room, rw, rd);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.4, rd), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(rx, f2Y + 1.7, rz);
    hit.userData.zoneId = zoneId;
    root.add(hit);
    interactables.push(hit);

    const lbl = createFloatingLabel(label, accent);
    lbl.position.set(rx, f2Y + 3.8, rz);
    root.add(lbl);
    floatingLabels.push(lbl);
    registerHighlight(zoneId, rx, f2Y + 0.08, rz, rw, rd);
  }

  buildF2Room('hr', 'PHÒNG NHÂN SỰ • TẦNG 2', 'PHÒNG NHÂN SỰ', -13.0, -3.6, 8.2, 6.2, '#38bdf8', (room, rw, rd) => {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.6), new THREE.MeshBasicMaterial({ map: createDepartmentBoardTexture(['Quản lý nhân sự', 'Chấm công FaceID', 'Đào tạo AI'], 'hr') }));
    board.position.set(-1.2, 1.7, -rd / 2 + 0.12);
    room.add(board);
    const bs = createBookshelf();
    bs.position.set(2.4, 0.04, -rd / 2 + 0.45);
    room.add(bs);
    [[-1.8, 0.6], [1.4, 0.6]].forEach(([dx, dz], i) => {
      const ws = createWorkstation({ isFemale: i === 0, shirtColor: i === 0 ? 0x38bdf8 : 0x1e40af });
      ws.position.set(dx, 0.04, dz);
      room.add(ws);
      animatedStaff.push(ws.userData.person);
    });
  });

  buildF2Room('accounting', 'PHÒNG KẾ TOÁN • TẦNG 2', 'PHÒNG KẾ TOÁN', -13.0, 3.2, 8.2, 6.2, '#34d399', (room, rw, rd) => {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.6), new THREE.MeshBasicMaterial({ map: createDepartmentBoardTexture(['Quản lý tài chính', 'Quỹ lương 45 NS', 'Báo cáo thu chi'], 'accounting') }));
    board.position.set(-1.2, 1.7, -rd / 2 + 0.12);
    room.add(board);
    const bs = createBookshelf();
    bs.position.set(2.4, 0.04, -rd / 2 + 0.45);
    room.add(bs);
    [[-1.8, 0.6], [1.4, 0.6]].forEach(([dx, dz], i) => {
      const ws = createWorkstation({ isFemale: i === 1, shirtColor: i === 0 ? 0x0284c7 : 0x10b981 });
      ws.position.set(dx, 0.04, dz);
      room.add(ws);
      animatedStaff.push(ws.userData.person);
    });
  });

  buildF2Room('marketing', 'PHÒNG MARKETING • TẦNG 2', 'PHÒNG MARKETING', -11.4, 9.8, 8.2, 6.2, '#f472b6', (room, rw, rd) => {
    const chartCtrl = createDynamicChartBoard();
    dynamicScreens.push(chartCtrl);
    const chartMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.6), new THREE.MeshBasicMaterial({ map: chartCtrl.texture }));
    chartMesh.position.set(-1.2, 1.7, -rd / 2 + 0.12);
    room.add(chartMesh);
    const bs = createBookshelf();
    bs.position.set(2.4, 0.04, -rd / 2 + 0.45);
    room.add(bs);
    [[-1.8, 0.6], [1.4, 0.6], [-1.8, 2.2], [1.4, 2.2]].forEach(([dx, dz], i) => {
      const ws = createWorkstation({ isFemale: i % 2 === 0, shirtColor: i % 2 === 0 ? 0xec4899 : 0x8b5cf6 });
      ws.position.set(dx, 0.04, dz);
      ws.rotation.y = i >= 2 ? Math.PI : 0;
      room.add(ws);
      animatedStaff.push(ws.userData.person);
    });
  });

  buildF2Room('it', 'PHÒNG IT & SERVER • TẦNG 2', 'PHÒNG IT & SERVER', 12.6, -3.2, 8.4, 7.0, '#60a5fa', (room, rw, rd) => {
    for (const sx of [0.2, 1.7, 3.2]) {
      for (const sz of [-1.8, 0.2]) {
        const rack = createServerRack();
        rack.position.set(sx, 0.04, sz);
        room.add(rack);
        if (rack.userData.leds) serverLeds.push(...rack.userData.leds);
      }
    }
    [[-2.2, -0.6], [-2.2, 1.6]].forEach(([dx, dz], i) => {
      const ws = createWorkstation({ isFemale: i === 1, shirtColor: 0x06b6d4 });
      ws.position.set(dx, 0.04, dz);
      ws.rotation.y = Math.PI / 2;
      room.add(ws);
      animatedStaff.push(ws.userData.person);
    });
    // Standing IT Server Engineer patrolling between the server racks with diagnostic tablet!
    itInspector = createWalkingPerson({ shirtColor: 0x0284c7, pantsColor: 0x0f172a, isFemale: false });
    const itTab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.3), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    itTab.position.set(0.22, 0.94, 0.24);
    itTab.rotation.x = -0.35;
    itInspector.add(itTab);
    itInspector.position.set(1.0, 0.06, 1.6);
    room.add(itInspector);
  });

  // 5A. PHÒNG KINH DOANH (CLEAN ZERO-OVERLAP FOOTPRINT: x in [5.1, 13.3], z in [1.1, 6.5])
  {
    const rx = 9.2;
    const rz = 3.8;
    const rw = 8.2;
    const rd = 5.4;
    const room = new THREE.Group();
    room.position.set(rx, 0.08, rz);
    root.add(room);

    const rFloor = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), marbleFloorMat);
    rFloor.receiveShadow = true;
    room.add(rFloor);

    // Back dark-tech wall + cyan top LED strip + glass side partitions
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(rw, 2.9, 0.16), wallDarkMat);
    backWall.position.set(0, 1.45, -rd / 2);
    room.add(backWall);

    const salesLed = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    salesLed.position.set(0, 2.9, -rd / 2 + 0.1);
    room.add(salesLed);

    for (const sx of [-rw / 2, rw / 2]) {
      const sideGlass = createGlassWall(rd, 2.5, true);
      sideGlass.rotation.y = Math.PI / 2;
      sideGlass.position.set(sx, 0, 0);
      room.add(sideGlass);
    }

    const frontRail = createGlassWall(rw - 2.4, 1.05, true);
    frontRail.position.set(-1.2, 0, rd / 2);
    room.add(frontRail);

    // Glowing Header Sign
    const sign = createSignPlane('PHÒNG KINH DOANH', 4.8, 0.68, { border: '#38bdf8', fontSize: 44 });
    sign.position.set(0, 3.35, -rd / 2 + 0.14);
    room.add(sign);

    // Clean Side-by-Side CRM Board + Live Sales Chart Screen (zero overlap!)
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 1.48),
      new THREE.MeshBasicMaterial({ map: createDepartmentBoardTexture(['Quản lý khách hàng CRM', '412 đơn hàng đang xử lý', 'Doanh thu 18.4 tỷ (+19.2%)'], 'sales') })
    );
    board.position.set(-1.95, 1.55, -rd / 2 + 0.12);
    room.add(board);

    const salesChartCtrl = createDynamicChartBoard();
    dynamicScreens.push(salesChartCtrl);
    const salesChartMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.48), new THREE.MeshBasicMaterial({ map: salesChartCtrl.texture }));
    salesChartMesh.position.set(1.95, 1.55, -rd / 2 + 0.12);
    room.add(salesChartMesh);

    // 4 Spacious Sales Workstations (2 clean facing rows)
    const salesDesks = [
      [-1.8, -0.55, 0, false, 0x0284c7],
      [1.7, -0.55, 0, true, 0x38bdf8],
      [-1.8, 1.45, Math.PI, true, 0x1e40af],
      [1.7, 1.45, Math.PI, false, 0x0ea5e9],
    ];
    salesDesks.forEach(([dx, dz, rot, fem, col]) => {
      const ws = createWorkstation({ isFemale: fem, shirtColor: col });
      ws.position.set(dx, 0.04, dz);
      ws.rotation.y = rot;
      room.add(ws);
      animatedStaff.push(ws.userData.person);
    });

    const pSales = createPlant(0.8);
    pSales.position.set(3.5, 0.04, 2.0);
    room.add(pSales);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.0, rd), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(rx, 1.5, rz);
    hit.userData.zoneId = 'sales';
    root.add(hit);
    interactables.push(hit);

    const lbl = createFloatingLabel('PHÒNG KINH DOANH • CRM', '#38BDF8');
    lbl.position.set(rx, 3.9, rz);
    root.add(lbl);
    floatingLabels.push(lbl);
    registerHighlight('sales', rx, 0.14, rz, rw, rd);
  }

  {
    const rx = -1.4;
    const rz = 11.4;
    const rw = 9.2;
    const rd = 6.2;
    const room = new THREE.Group();
    room.position.set(rx, 0.08, rz);
    root.add(room);
    room.add(new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), marbleFloorMat));
    const rec = createReceptionArea();
    rec.position.set(0, 0.04, 0);
    room.add(rec);
    if (rec.userData.receptionist) {
      receptionistPerson = rec.userData.receptionist;
      animatedStaff.push(receptionistPerson);
    }
    const hit = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.2, rd), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(rx, 1.6, rz);
    hit.userData.zoneId = 'reception';
    root.add(hit);
    interactables.push(hit);
    registerHighlight('reception', rx, 0.14, rz, rw, rd);
  }

  const faceGate = createFaceIdGate();
  faceGate.position.set(0, 0.08, 17.2);
  root.add(faceGate);
  const visitor = createWalkingPerson({ shirtColor: 0x38bdf8, pantsColor: 0x1e293b, isFemale: true });
  visitor.position.set(0, 0.08, 18.2);
  root.add(visitor);

  // 5C. PHÒNG KHO & AGV (CLEAN ZERO-OVERLAP FOOTPRINT: x in [7.5, 16.5], z in [8.5, 16.3] — 2.0u corridor from Sales!)
  {
    const rx = 12.0;
    const rz = 12.4;
    const rw = 9.0;
    const rd = 7.8;
    const room = new THREE.Group();
    room.position.set(rx, 0.08, rz);
    root.add(room);

    const rFloor = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), warehouseFloorMat);
    rFloor.receiveShadow = true;
    room.add(rFloor);

    // Back industrial wall + amber LED trim + glass left/front partition
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.0, 0.16), wallDarkMat);
    backWall.position.set(0, 1.5, -rd / 2);
    room.add(backWall);

    const whLed = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0xfb923c }));
    whLed.position.set(0, 3.0, -rd / 2 + 0.1);
    room.add(whLed);

    const leftGlass = createGlassWall(rd, 2.5, true);
    leftGlass.rotation.y = Math.PI / 2;
    leftGlass.position.set(-rw / 2, 0, 0);
    room.add(leftGlass);

    const frontRail = createGlassWall(rw - 2.4, 1.05, true);
    frontRail.position.set(1.2, 0, rd / 2);
    room.add(frontRail);

    // 2 Roll-Up Loading Bay Doors on outer right wall facing the Delivery Trucks!
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.55 });
    const greenLampMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    for (const dz of [-1.5, 1.8]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.55, 2.3), steelMat);
      frame.position.set(rw / 2, 1.28, dz);
      room.add(frame);
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 1.95), doorMat);
      shutter.position.set(rw / 2 + 0.04, 1.18, dz);
      room.add(shutter);
      const statusDot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.36), greenLampMat);
      statusDot.position.set(rw / 2, 2.66, dz);
      room.add(statusDot);
    }

    // Glowing Header Sign + Warehouse Feature Board
    const sign = createSignPlane('PHÒNG KHO & AGV', 4.8, 0.68, { border: '#fb923c', fontSize: 44 });
    sign.position.set(0, 3.45, -rd / 2 + 0.14);
    room.add(sign);

    const whBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 1.45),
      new THREE.MeshBasicMaterial({ map: createDepartmentBoardTexture(['12,680 SP tồn kho', '2 Robot AGV tự hành', 'Xuất nhập tự động 24/7'], 'warehouse') })
    );
    whBoard.position.set(-2.0, 1.6, -rd / 2 + 0.12);
    room.add(whBoard);

    // 3 Tall Smart Pallet Racks neatly along right wall (zero overlap with conveyor!)
    for (const wz of [-2.2, 0.3, 2.6]) {
      const rack = createWarehouseRack();
      rack.position.set(2.75, 0.04, wz);
      rack.rotation.y = Math.PI / 2;
      room.add(rack);
    }

    // Motorized Conveyor Belt + 2 Articulated Robotic Arms
    conveyor = createConveyorBelt(4.8);
    conveyor.position.set(-1.2, 0.04, -1.6);
    room.add(conveyor);

    for (const ax of [-2.2, 0.0]) {
      const arm = createWarehouseRobotArm();
      arm.position.set(ax, 0.04, -2.55);
      room.add(arm);
      robotArms.push(arm);
    }

    // Warehouse Dispatch Workstation (seated inventory coordinator!)
    const whDesk = createWorkstation({ dualMonitor: false, isFemale: true, shirtColor: 0xf97316 });
    whDesk.position.set(-3.1, 0.04, 2.2);
    whDesk.rotation.y = Math.PI / 2;
    room.add(whDesk);
    animatedStaff.push(whDesk.userData.person);

    // Standing Warehouse Inspector checking cartons on conveyor & AGV robots!
    warehouseInspector = createWalkingPerson({ shirtColor: 0xf97316, pantsColor: 0x1e293b, isFemale: false });
    const whClip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.3), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    whClip.position.set(0.22, 0.94, 0.24);
    whClip.rotation.x = -0.3;
    warehouseInspector.add(whClip);
    warehouseInspector.position.set(-1.1, 0.06, -0.35);
    warehouseInspector.rotation.y = Math.PI;
    room.add(warehouseInspector);

    // Glowing Cyan AGV Guide Lane painted directly on Warehouse Floor!
    const agvLane = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.0, 0.02, 3.0)),
      new THREE.LineBasicMaterial({ color: 0x00f5ff })
    );
    agvLane.position.set(-0.2, 0.06, 1.8);
    room.add(agvLane);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.2, rd), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(rx, 1.6, rz);
    hit.userData.zoneId = 'warehouse';
    root.add(hit);
    interactables.push(hit);

    const lbl = createFloatingLabel('PHÒNG KHO & ROBOT AGV', '#FB923C');
    lbl.position.set(rx, 4.0, rz);
    root.add(lbl);
    floatingLabels.push(lbl);
    registerHighlight('warehouse', rx, 0.14, rz, rw, rd);
  }

  // 2 Autonomous AGV Robots gliding smoothly along the glowing cyan AGV lane inside Warehouse!
  const agvCurve1 = new THREE.CatmullRomCurve3(
    [new THREE.Vector3(10.3, 0.16, 12.7), new THREE.Vector3(13.3, 0.16, 12.7), new THREE.Vector3(13.3, 0.16, 15.7), new THREE.Vector3(10.3, 0.16, 15.7)],
    true
  );
  const agv1 = createAgvRobot();
  root.add(agv1);
  agvList.push({ mesh: agv1, curve: agvCurve1, speed: 0.065, offset: 0 });
  const agv2 = createAgvRobot();
  root.add(agv2);
  agvList.push({ mesh: agv2, curve: agvCurve1, speed: 0.065, offset: 0.5 });

  // Unified 3-Story Exoskeleton Corner Pillars
  [[-16.4, -15.2, 12.2], [16.0, -15.2, 12.2], [-16.4, 8.8, 8.2], [16.0, 8.8, 8.2], [-16.4, -8.3, 12.2], [16.0, -8.3, 12.2]].forEach(([px, pz, ph]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.46, ph, 0.46), steelMat);
    col.position.set(px, ph / 2, pz);
    root.add(col);
  });

  // 6. OPTICAL DATA PATHWAYS
  const pulseGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const routes = [
    { zoneId: 'director', end: new THREE.Vector3(-10.6, 8.2, -11.8), y: 8.2, color: 0xffb000 },
    { zoneId: 'deputy', end: new THREE.Vector3(-2.4, 8.2, -11.8), y: 8.2, color: 0x38bdf8 },
    { zoneId: 'meeting', end: new THREE.Vector3(9.8, 8.2, -11.8), y: 8.2, color: 0xa78bfa },
    { zoneId: 'hr', end: new THREE.Vector3(-13.0, 4.2, -3.6), y: 4.2, color: 0x00f5ff },
    { zoneId: 'accounting', end: new THREE.Vector3(-13.0, 4.2, 3.2), y: 4.2, color: 0x34d399 },
    { zoneId: 'marketing', end: new THREE.Vector3(-11.4, 4.2, 9.8), y: 4.2, color: 0xf472b6 },
    { zoneId: 'it', end: new THREE.Vector3(12.6, 4.2, -3.2), y: 4.2, color: 0x60a5fa },
    { zoneId: 'sales', end: new THREE.Vector3(7.2, 0.25, 3.4), y: 0.25, color: 0x38bdf8 },
    { zoneId: 'reception', end: new THREE.Vector3(-1.4, 0.25, 11.4), y: 0.25, color: 0x22d3ee },
    { zoneId: 'warehouse', end: new THREE.Vector3(12.4, 0.25, 10.2), y: 0.25, color: 0xfb923c },
  ];
  routes.forEach((rt) => {
    const start = new THREE.Vector3(aiCenter.x, rt.y, aiCenter.z);
    const curve = new THREE.CatmullRomCurve3([start, start.clone().lerp(rt.end, 0.5), rt.end]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.055, 6, false), new THREE.MeshBasicMaterial({ color: rt.color, transparent: true, opacity: 0.55 })));
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: rt.color }));
      root.add(m);
      dataPulses.push({ mesh: m, curve, zoneId: rt.zoneId, offset: k * 0.5, speed: 0.28 + Math.random() * 0.08 });
    }
  });

  // 7. ROAMING STAFF, FLOOR 3 REPORT ACTOR & EMERGENCY MEETING ACTORS
  const roamingStaff = [];
  const staffCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-5.8, 0.12, -3.2),
      new THREE.Vector3(-4.8, 0.12, 7.9),
      new THREE.Vector3(0.0, 0.12, 8.2),
      new THREE.Vector3(4.6, 0.12, 7.8),
      new THREE.Vector3(5.6, 0.12, -3.2),
    ],
    true
  );
  const staffProfiles = [
    { name: 'Nguyễn Minh Quân', role: 'Trưởng nhóm Điều phối AI', dept: 'Trung Tâm AI', task: 'Đồng bộ dữ liệu 8 phòng ban & báo cáo GĐ', salary: '38.000.000 đ / tháng', zoneId: 'ai' },
    { name: 'Trần Thu Hà', role: 'Chuyên viên Nhân sự Cao cấp', dept: 'Phòng Nhân Sự (Tầng 2)', task: 'Quản lý chấm công FaceID & KPI nhân sự', salary: '27.000.000 đ / tháng', zoneId: 'hr' },
    { name: 'Lê Hoàng Nam', role: 'Kỹ sư Vận hành Kho & AGV', dept: 'Phòng Kho & AGV (Tầng 1)', task: 'Giám sát 2 Robot AGV & xuất hàng tự động', salary: '29.000.000 đ / tháng', zoneId: 'warehouse' },
    { name: 'Phạm Lan Anh', role: 'Chuyên viên Kinh doanh CRM', dept: 'Phòng Kinh Doanh (Tầng 1)', task: 'Theo dõi 412 đơn hàng & chăm sóc VIP', salary: '32.000.000 đ / tháng', zoneId: 'sales' },
  ];
  for (let i = 0; i < 4; i++) {
    const p = createWalkingPerson({ shirtColor: i % 2 === 0 ? 0x0ea5e9 : 0x38bdf8, pantsColor: 0x0f172a, isFemale: i % 2 === 1 });
    // Paper folder carried in hand for realistic office movement!
    const folderHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.035, 0.3),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0xfef08a, roughness: 0.6 })
    );
    folderHand.position.set(0.23, 0.92, 0.2);
    folderHand.rotation.x = -0.25;
    p.add(folderHand);

    const hitBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    hitBox.position.y = 0.95;
    hitBox.userData.personProfile = staffProfiles[i];
    p.add(hitBox);
    characterInteractables.push(hitBox);
    root.add(p);
    roamingStaff.push({
      person: p,
      curve: staffCurve,
      speed: 0.042,
      offset: i * 0.25,
      rallyTarget: null,
      rallyLookAt: null,
      chatPauseTimer: 0,
      profile: staffProfiles[i],
    });
  }

  const reportActor = createWalkingPerson({ shirtColor: 0x0ea5e9, pantsColor: 0x0f172a, hairColor: 0x111827, isFemale: false });
  const reportTablet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.36), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  reportTablet.position.set(0.24, 0.92, 0.24);
  reportActor.add(reportTablet);
  reportActor.position.set(3.5, 0.06, -9.8);
  reportActor.visible = false;
  root.add(reportActor);

  const meetingCenter = new THREE.Vector3(9.8, f3Y + 0.06, -11.7);
  const meetingActors = [
    { role: 'Giám đốc Hoàng Đức Anh', person: createWalkingPerson({ shirtColor: 0x0b0f19, pantsColor: 0x0b0f19, isFemale: false }), homePos: new THREE.Vector3(-10.6, f3Y + 0.06, -10.5), pathIn: [new THREE.Vector3(-2.0, f3Y + 0.06, -9.6), new THREE.Vector3(7.6, f3Y + 0.06, -11.7)], seatPos: new THREE.Vector3(7.6, f3Y + 0.06, -11.7), seatLookAt: meetingCenter, arrived: false },
    { role: 'Phó GĐ Bùi Xuân Diệu', person: createWalkingPerson({ shirtColor: 0x4c1d95, pantsColor: 0x0f172a, isFemale: true }), homePos: new THREE.Vector3(-2.4, f3Y + 0.06, -10.5), pathIn: [new THREE.Vector3(3.5, f3Y + 0.06, -9.6), new THREE.Vector3(9.8, f3Y + 0.06, -13.6)], seatPos: new THREE.Vector3(9.8, f3Y + 0.06, -13.6), seatLookAt: meetingCenter, arrived: false },
    { role: 'Trưởng phòng Kinh Doanh', person: createWalkingPerson({ shirtColor: 0x0284c7, pantsColor: 0x1e293b, isFemale: false }), homePos: new THREE.Vector3(3.5, f3Y + 0.06, -12.6), pathIn: [new THREE.Vector3(12.0, f3Y + 0.06, -11.7)], seatPos: new THREE.Vector3(12.0, f3Y + 0.06, -11.7), seatLookAt: meetingCenter, arrived: false },
    { role: 'Trưởng phòng Nhân Sự', person: createWalkingPerson({ shirtColor: 0x0d9488, pantsColor: 0x1e293b, isFemale: true }), homePos: new THREE.Vector3(4.5, f3Y + 0.06, -12.6), pathIn: [new THREE.Vector3(9.8, f3Y + 0.06, -9.8)], seatPos: new THREE.Vector3(9.8, f3Y + 0.06, -9.8), seatLookAt: meetingCenter, arrived: false },
  ];
  meetingActors.forEach((a) => {
    a.person.position.copy(a.homePos);
    a.person.visible = false;
    root.add(a.person);
  });

  const playerAvatar = createWalkingPerson({ shirtColor: 0x0b0f19, pantsColor: 0x0b0f19, isFemale: false, isExecutive: true, badgeText: 'GĐ: HOÀNG ĐỨC ANH' });
  playerAvatar.position.set(-3.2, 0.08, 7.6);
  root.add(playerAvatar);

  const walkFloor = new THREE.Mesh(new THREE.CircleGeometry(22.5, 32), new THREE.MeshBasicMaterial({ visible: false }));
  walkFloor.rotation.x = -Math.PI / 2;
  walkFloor.position.y = 0.06;
  root.add(walkFloor);

  const walkMarker = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.52, 24), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  walkMarker.rotation.x = -Math.PI / 2;
  walkMarker.position.y = 0.09;
  root.add(walkMarker);

  // 8. OUTDOOR CAMPUS — RING ROAD, EV SOLAR CANOPIES, DELIVERY TRUCKS & SKYLINE
  const campusGroup = new THREE.Group();
  campusGroup.position.y = -1.4;
  root.add(campusGroup);

  const outerLawn = new THREE.Mesh(new THREE.CircleGeometry(58, 48), new THREE.MeshStandardMaterial({ color: 0x2a4d34, roughness: 0.92 }));
  outerLawn.rotation.x = -Math.PI / 2;
  outerLawn.position.y = -0.02;
  campusGroup.add(outerLawn);

  const ringRoad = new THREE.Mesh(new THREE.RingGeometry(27.0, 35.5, 64), new THREE.MeshStandardMaterial({ color: 0x222e3d, roughness: 0.8 }));
  ringRoad.rotation.x = -Math.PI / 2;
  ringRoad.position.y = 0.01;
  campusGroup.add(ringRoad);

  // Dashed white lane markings on the outer ring road
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.6 });
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.9), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.rotation.z = -a;
    dash.position.set(Math.cos(a) * 31.25, 0.03, Math.sin(a) * 31.25);
    campusGroup.add(dash);
  }

  for (const cx of [-4.2, 4.2]) {
    const canopy = createSolarEvCanopy();
    canopy.position.set(cx, 0.02, 24.5);
    campusGroup.add(canopy);
  }
  for (const [ex, col] of [[-5.6, 0xf8fafc], [-2.8, 0x38bdf8], [2.8, 0xe2e8f0], [5.6, 0x94a3b8]]) {
    const car = createElectricCar(col);
    car.position.set(ex, 0.03, 25.0);
    campusGroup.add(car);
    const ch = createEvCharger();
    ch.position.set(ex, 0.02, 23.0);
    campusGroup.add(ch);
  }

  const dockedTruck = createDeliveryTruck();
  dockedTruck.position.set(32.5, 0.03, 7.5);
  dockedTruck.rotation.y = -Math.PI / 2;
  campusGroup.add(dockedTruck);

  const movingTruck = createDeliveryTruck();
  campusGroup.add(movingTruck);
  const truckCurve = new THREE.CatmullRomCurve3(
    [new THREE.Vector3(33.5, 0.03, -18), new THREE.Vector3(33.5, 0.03, 20), new THREE.Vector3(18, 0.03, 33), new THREE.Vector3(33.5, 0.03, 25), new THREE.Vector3(35.5, 0.03, -18)],
    true
  );

  const roadCarCurve = new THREE.CatmullRomCurve3(
    Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * 31.0, 0.03, Math.sin(a) * 31.0);
    }),
    true
  );
  for (const [col, offset] of [[0x38bdf8, 0.12], [0xf8fafc, 0.62]]) {
    const rCar = createElectricCar(col);
    campusGroup.add(rCar);
    campusCars.push({ mesh: rCar, curve: roadCarCurve, speed: 0.026, offset });
  }

  [0.22, 0.48, 0.72, 1.05, 1.85, 2.25, 2.55, 2.85, 3.2, 3.55, 3.9, 4.25, 4.65, 5.05, 5.45, 5.9].forEach((a, idx) => {
    const r = idx % 2 === 0 ? 39.5 : 43.5;
    const tree = createOutdoorTree(1.0 + (idx % 3) * 0.22);
    tree.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    campusGroup.add(tree);
  });

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.15;
    const lamp = createStreetLamp();
    lamp.position.set(Math.cos(a) * 37.2, 0, Math.sin(a) * 37.2);
    lamp.rotation.y = -a + Math.PI;
    campusGroup.add(lamp);
    if (lamp.userData.poolMat) lampPools.push(lamp.userData.poolMat);
  }

  const hitCampus = new THREE.Mesh(new THREE.BoxGeometry(16, 4, 10), new THREE.MeshBasicMaterial({ visible: false }));
  hitCampus.position.set(0.5, 0.5, 25.4);
  hitCampus.userData.zoneId = 'campus';
  root.add(hitCampus);
  interactables.push(hitCampus);

  const citySkyline = createCitySkyline();
  root.add(citySkyline);
  const starfield = createStarfield();
  root.add(starfield);

  const pCount = 150;
  const pPos = new Float32Array(pCount * 3);
  const pMeta = [];
  for (let i = 0; i < pCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.8 + Math.random() * 2.2;
    const y = 1.4 + Math.random() * 9.5;
    pPos[i * 3] = Math.cos(angle) * radius;
    pPos[i * 3 + 1] = y;
    pPos[i * 3 + 2] = -3.2 + Math.sin(angle) * radius;
    pMeta.push({ angle, radius, speed: 0.55 + Math.random() * 0.75 });
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const aiParticles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.16, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false }));
  aiParticles.userData = { pMeta };
  root.add(aiParticles);

  const skyBeams = [];
  const beamGeo = new THREE.ConeGeometry(4.2, 42, 20, 1, true);
  beamGeo.translate(0, 21, 0);
  for (const [bx, bz, col] of [[-16, -24, 0x38bdf8], [16, -24, 0x60a5fa]]) {
    const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.085, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    beam.position.set(bx, -1.2, bz);
    root.add(beam);
    skyBeams.push(beam);
  }

  const bubbleCanvas = document.createElement('canvas');
  bubbleCanvas.width = 768;
  bubbleCanvas.height = 176;
  const bubbleCtx = bubbleCanvas.getContext('2d');
  const bubbleTex = new THREE.CanvasTexture(bubbleCanvas);
  bubbleTex.colorSpace = THREE.SRGBColorSpace;
  const bubbleSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false }));
  bubbleSprite.scale.set(7.6, 1.75, 1);
  bubbleSprite.renderOrder = 20;
  bubbleSprite.visible = false;
  root.add(bubbleSprite);

  function showCommandBubble(speaker, message, posVec3) {
    bubbleCtx.clearRect(0, 0, 768, 176);
    const grad = bubbleCtx.createLinearGradient(0, 0, 768, 176);
    grad.addColorStop(0, 'rgba(6, 22, 48, 0.94)');
    grad.addColorStop(1, 'rgba(12, 46, 82, 0.9)');
    bubbleCtx.fillStyle = grad;
    bubbleCtx.beginPath();
    bubbleCtx.roundRect(14, 14, 740, 128, 24);
    bubbleCtx.fill();
    bubbleCtx.strokeStyle = '#00f5ff';
    bubbleCtx.lineWidth = 4;
    bubbleCtx.stroke();
    bubbleCtx.fillStyle = '#ffb000';
    bubbleCtx.font = '800 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
    bubbleCtx.textAlign = 'left';
    bubbleCtx.textBaseline = 'middle';
    bubbleCtx.fillText(`🎙️ ${speaker.toUpperCase()}`, 40, 50);
    bubbleCtx.fillStyle = '#ffffff';
    bubbleCtx.font = '700 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
    bubbleCtx.fillText(message, 40, 100, 690);
    bubbleTex.needsUpdate = true;
    bubbleSprite.position.copy(posVec3);
    bubbleSprite.visible = true;
  }

  // Subtle Mini Office Social Chat Bubble (for organic employee-to-employee work exchanges!)
  const chatCanvas = document.createElement('canvas');
  chatCanvas.width = 640;
  chatCanvas.height = 120;
  const chatCtx = chatCanvas.getContext('2d');
  const chatTex = new THREE.CanvasTexture(chatCanvas);
  chatTex.colorSpace = THREE.SRGBColorSpace;
  const officeChatSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: chatTex, transparent: true, depthTest: false }));
  officeChatSprite.scale.set(5.4, 1.02, 1);
  officeChatSprite.renderOrder = 18;
  officeChatSprite.visible = false;
  root.add(officeChatSprite);

  function showOfficeChat(speaker, text, posVec3) {
    chatCtx.clearRect(0, 0, 640, 120);
    chatCtx.fillStyle = 'rgba(10, 24, 48, 0.86)';
    chatCtx.beginPath();
    chatCtx.roundRect(10, 10, 620, 96, 20);
    chatCtx.fill();
    chatCtx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    chatCtx.lineWidth = 3;
    chatCtx.stroke();
    chatCtx.fillStyle = '#38bdf8';
    chatCtx.font = '800 20px "Be Vietnam Pro", "Segoe UI", sans-serif';
    chatCtx.textAlign = 'left';
    chatCtx.textBaseline = 'middle';
    chatCtx.fillText(`💬 ${speaker}`, 30, 38);
    chatCtx.fillStyle = '#f8fafc';
    chatCtx.font = '600 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
    chatCtx.fillText(text, 30, 76, 580);
    chatTex.needsUpdate = true;
    officeChatSprite.position.copy(posVec3);
    officeChatSprite.visible = true;
  }

  const outputs3D = createOutputs3DShowcase();
  root.add(outputs3D.group);

  return {
    root, interactables, characterInteractables, floatingLabels, holoBrain, holoBeam, aiRadarRing1, aiRadarRing2, aiWaveRing, plazaFountain, rooftopHeli, outputs3D, citySkyline, agvList, robotArms, lampPools, campusCars, conveyor, faceGate, visitor, roamingStaff, playerAvatar, walkFloor, walkMarker, movingTruck, truckCurve, meetingHoloGlobe, rooftopDrone, elevatorCabin, directorDeskPerson, deputyDeskPerson, receptionistPerson, itInspector, warehouseInspector, meetingDefaultSeats, meetingActors, reportActor, serverLeds, starfield, aiParticles, skyBeams, bubbleSprite, showCommandBubble, officeChatSprite, showOfficeChat, dynamicScreens, facadeLed, zoneHighlights, animatedStaff, dataPulses,
  };
}
