import './styles/main.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { buildEnterpriseComplex } from './scene/buildComplex.js';
import { createOutputs3DShowcase } from './scene/outputModels3D.js';
import {
  AI_QUERY_RESPONSES,
  answerFreeformAiQuery,
  BUSINESS_SCENARIOS,
  ENTERPRISE_ZONES,
  EXECUTIVE_PROPOSALS,
  TOUR_SEQUENCE,
  ZONE_CHARTS,
} from './data/enterpriseData.js';
import {
  LABOPS_BRIEF_INITIAL,
  LABOPS_QUICK_COMMANDS,
  runLabOpsCommand,
} from './data/labopsData.js';

// ============================================================================
// 1. RENDERER, SCENE, CAMERA & POST-PROCESSING
// ============================================================================
const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.15));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1528);
scene.fog = new THREE.FogExp2(0x162544, 0.0024);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.2, 260);
camera.position.set(-21, 27, 36);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2.08;
controls.minDistance = 6;
controls.maxDistance = 105;
controls.target.set(0, 4.2, -1.5);

// Direct WebGL rendering (no multi-pass EffectComposer/UnrealBloomPass) for high 60 FPS performance

// ============================================================================
// 2. ARCHITECTURAL & HOLOGRAPHIC LIGHTING
// ============================================================================
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.15);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.65);
dirLight.position.set(24, 38, 26);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 512;
dirLight.shadow.mapSize.height = 512;
dirLight.shadow.camera.near = 4;
dirLight.shadow.camera.far = 115;
const d = 46;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
dirLight.shadow.bias = -0.0005;
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0x60a5fa, 0.55);
fillLight.position.set(-24, 18, -20);
scene.add(fillLight);

const aiPointLight = new THREE.PointLight(0x00e5ff, 3.8, 28, 1.4);
aiPointLight.position.set(0, 4.8, -0.6);
scene.add(aiPointLight);

const studioPlane = new THREE.Mesh(
  new THREE.CircleGeometry(72, 64),
  new THREE.MeshStandardMaterial({ color: 0x070e1c, roughness: 0.9, metalness: 0.1 })
);
studioPlane.rotation.x = -Math.PI / 2;
studioPlane.position.y = -1.46;
studioPlane.receiveShadow = true;
scene.add(studioPlane);

// ============================================================================
// 3. BUILD 3D SMART ENTERPRISE COMPLEX
// ============================================================================
const complex = buildEnterpriseComplex();
if (!complex.outputs3D) {
  complex.outputs3D = createOutputs3DShowcase();
  complex.root.add(complex.outputs3D.group);
}
complex.floatingLabels.forEach((lbl) => {
  lbl.visible = false;
});
scene.add(complex.root);

// ============================================================================
// 4. STATE & DOM REFERENCES
// ============================================================================
let camTween = null;
let currentZoneId = 'overview';
let syncBoostTimer = 0;
let agvSpeedMult = 1;
let staffWorkSpeed = 1;
let bubbleTimer = 0;
let isDayMode = false;
let labelsVisible = false;
let voiceEnabled = false;
let walkMode = false;
let walkTarget = null;
const keysPressed = new Set();
let tourActive = false;
let tourIndex = 0;
let tourTimer = null;

let activeScenario = null;
let scenarioStepIdx = 0;
let scenarioTimer = null;
let activeRouteBoosts = [];
let customHighlights = null;

const proposals = EXECUTIVE_PROPOSALS.map((p) => ({ ...p }));
const labopsState = {
  ...LABOPS_BRIEF_INITIAL,
  incidents: LABOPS_BRIEF_INITIAL.incidents.map((i) => ({ ...i })),
};

const navButtons = document.querySelectorAll('.nav-btn');
const scenarioButtons = document.querySelectorAll('.scenario-btn');
const leaderPills = document.querySelectorAll('.leader-pill');
const infoDrawer = document.getElementById('info-drawer');
const drawerReopen = document.getElementById('drawer-reopen');
const drawerToggle = document.getElementById('drawer-toggle');
const drawerBadge = document.getElementById('drawer-badge');
const drawerTitle = document.getElementById('drawer-title');
const drawerDesc = document.getElementById('drawer-desc');
const kpiGrid = document.getElementById('kpi-grid');
const chartTitleEl = document.getElementById('chart-title');
const miniChartEl = document.getElementById('mini-chart');
const featureList = document.getElementById('feature-list');
const proposalsList = document.getElementById('proposals-list');
const aiResponseText = document.getElementById('ai-response-text');
const aiForm = document.getElementById('ai-form');
const aiInput = document.getElementById('ai-input');

const tourBanner = document.getElementById('tour-banner');
const tourStepEl = document.getElementById('tour-step');
const tourTextEl = document.getElementById('tour-text');

let floorSliceMode = 'all'; // 'all' | '1' | '2' | '3'
let explodedView = false;
let xrayWalls = false;
let floorControlsReady = false;
let hoveredZoneId = null;

// 3D Gradient Sky Dome + Glowing Sun & Moon Orbs (Mục 5: Realistic Horizon Gradient & Celestial Arc)
const skyDomeMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    topColor: { value: new THREE.Color(0x0b1528) },
    horizonColor: { value: new THREE.Color(0x1e3a5f) },
    bottomColor: { value: new THREE.Color(0x091324) },
  },
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 horizonColor;
    uniform vec3 bottomColor;
    varying vec3 vWorldPos;
    void main() {
      float h = normalize(vWorldPos).y;
      vec3 col = h >= 0.0
        ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55))
        : mix(horizonColor, bottomColor, pow(clamp(-h, 0.0, 1.0), 0.7));
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(185, 24, 16), skyDomeMat);
scene.add(skyDome);

function createCelestialOrb(innerHex, glowRgba, size = 24) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, innerHex);
  g.addColorStop(0.28, glowRgba);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  sp.scale.set(size, size, 1);
  return sp;
}

const sunOrb = createCelestialOrb('#fff7ed', 'rgba(251, 146, 60, 0.85)', 30);
const moonOrb = createCelestialOrb('#f8fafc', 'rgba(147, 197, 253, 0.65)', 18);
scene.add(sunOrb, moonOrb);

// ============================================================================
// 5. VOICE NARRATION (VIETNAMESE TTS — SINGLE-VOICE LOCK, NO OVERLAP!)
// ============================================================================
let speakDebounceTimer = null;
function speakVi(text, { force = false } = {}) {
  if (typeof videoRecorderState !== 'undefined' && videoRecorderState.active) return;
  if ((!voiceEnabled && !force) || !('speechSynthesis' in window)) return;
  if (speakDebounceTimer) {
    clearTimeout(speakDebounceTimer);
    speakDebounceTimer = null;
  }
  window.speechSynthesis.cancel();
  const clean = text.replace(/<[^>]+>/g, '').trim();
  if (!clean) return;
  speakDebounceTimer = setTimeout(() => {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'vi-VN';
    utter.rate = 1.04;
    const voices = window.speechSynthesis.getVoices();
    const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith('vi'));
    if (viVoice) utter.voice = viVoice;
    window.speechSynthesis.speak(utter);
  }, 65);
}

window.addEventListener('beforeunload', () => {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
});

// ============================================================================
// 6. CHARTS, PROPOSALS & ZONE SELECTION
// ============================================================================
function renderZoneChart(zoneId) {
  const cfg = ZONE_CHARTS[zoneId] || ZONE_CHARTS.overview;
  chartTitleEl.textContent = cfg.title.toUpperCase();
  const maxVal = Math.max(...cfg.values) || 100;
  const isPct = cfg.title.includes('%');
  const barsHtml = cfg.values
    .map((val, idx) => {
      const pct = Math.max(20, Math.round((val / maxVal) * 100));
      return `
        <div class="chart-col">
          <div class="chart-val">${val}${isPct ? '%' : ''}</div>
          <div class="chart-bar" style="height: ${pct * 0.46}px"></div>
          <div class="chart-lbl">${cfg.labels[idx]}</div>
        </div>`;
    })
    .join('');

  // Build glowing SVG trend line connecting bar peaks
  const n = cfg.values.length;
  const svgPts = cfg.values
    .map((val, idx) => {
      const x = ((idx + 0.5) / n) * 100;
      const pct = Math.max(20, (val / maxVal) * 100);
      const y = 78 - pct * 0.56;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  miniChartEl.innerHTML = `
    <svg class="chart-trend-svg" viewBox="0 0 100 86" preserveAspectRatio="none">
      <polyline points="${svgPts}" fill="none" stroke="#ffb000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />
    </svg>
    ${barsHtml}`;
}

function renderProposals() {
  const pendingEl = document.getElementById('pending-count');
  const pendingCount = proposals.filter((p) => !p.approved).length;
  if (pendingEl) {
    pendingEl.textContent = String(pendingCount);
    pendingEl.style.display = pendingCount > 0 ? 'inline-block' : 'none';
  }

  proposalsList.innerHTML = proposals
    .map(
      (p) => `
      <div class="proposal-card ${p.approved ? 'approved' : ''}">
        <div class="proposal-title">${p.title}</div>
        <div class="proposal-meta">${p.author}</div>
        <div class="proposal-footer">
          <span class="proposal-impact">${p.impact}</span>
          ${
            p.approved
              ? `<span class="approved-badge">✓ Đã ký duyệt (${p.signer})</span>`
              : `<button class="approve-btn" data-approve="${p.id}">✓ Ký duyệt (${p.signer})</button>`
          }
        </div>
      </div>`
    )
    .join('');
}

// 3-Tab Drawer Switching
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');
function switchTab(tabName) {
  tabButtons.forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
  tabPanes.forEach((p) => p.classList.toggle('active', p.id === `tab-${tabName}`));
}
tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

proposalsList.addEventListener('click', (e) => {
  const btn = e.target.closest('.approve-btn');
  if (!btn) return;
  const id = btn.dataset.approve;
  const prop = proposals.find((p) => p.id === id);
  if (!prop || prop.approved) return;
  prop.approved = true;
  renderProposals();
  syncBoostTimer = 3.0;
  const msg = `✓ <strong>${prop.signer}</strong> đã ký duyệt số: "<em>${prop.title}</em>". Trung Tâm AI đang triển khai lệnh tự động xuống các phòng ban!`;
  aiResponseText.innerHTML = msg;
  speakVi(`${prop.signer} đã phê duyệt ${prop.title}`);
});

function selectZone(zoneId, { moveCamera = true } = {}) {
  const zone = ENTERPRISE_ZONES[zoneId];
  if (!zone) return;
  currentZoneId = zoneId;

  navButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.zone === zoneId);
  });

  drawerBadge.textContent = zone.badge;
  drawerTitle.textContent = zone.title;
  drawerDesc.textContent = zone.desc;

  const sparkPatterns = [
    { pts: '2,13 10,11 18,12 26,7 34,8 42,3', color: '#00f5ff' },
    { pts: '2,10 10,12 18,6 26,9 34,5 42,4', color: '#4ade80' },
    { pts: '2,14 10,10 18,11 26,6 34,4 42,2', color: '#ffb000' },
    { pts: '2,12 10,9 18,10 26,8 34,5 42,3', color: '#38bdf8' },
  ];

  kpiGrid.innerHTML = zone.kpis
    .map((k, idx) => {
      const sp = sparkPatterns[idx % sparkPatterns.length];
      return `
      <div class="kpi-card">
        <div class="kpi-top-row">
          <div class="kpi-label">${k.label}</div>
          <svg class="kpi-sparkline" viewBox="0 0 44 16">
            <polyline points="${sp.pts}" fill="none" stroke="${sp.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="42" cy="${sp.pts.split(' ').pop().split(',')[1]}" r="2.2" fill="${sp.color}" />
          </svg>
        </div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-sub">${k.sub}</div>
      </div>`;
    })
    .join('');

  featureList.innerHTML = zone.features.map((f) => `<li>${f}</li>`).join('');
  renderZoneChart(zoneId);

  // Smart Auto-Slice: automatically open upper floors when inspecting any interior room!
  if (floorControlsReady && !explodedView) {
    autoSliceForZone(zoneId);
  }

  if (moveCamera) {
    camTween = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...zone.cameraPos),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...zone.target),
      progress: 0,
      duration: 0.9,
    };
  }
}

// ============================================================================
// 7. TOUR & BUSINESS SCENARIO ENGINES
// ============================================================================
function stopTour() {
  if (!tourActive) return;
  tourActive = false;
  clearInterval(tourTimer);
  document.getElementById('btn-tour').classList.remove('active');
  if (!activeScenario) tourBanner.classList.add('hidden');
}

function stopScenario() {
  if (!activeScenario) return;
  activeScenario = null;
  clearInterval(scenarioTimer);
  activeRouteBoosts = [];
  customHighlights = null;
  agvSpeedMult = 1;
  scenarioButtons.forEach((b) => b.classList.remove('active'));
  if (!tourActive) tourBanner.classList.add('hidden');
}

function runScenarioStep() {
  if (!activeScenario) return;
  const steps = activeScenario.steps;
  if (scenarioStepIdx >= steps.length) {
    stopScenario();
    return;
  }
  const step = steps[scenarioStepIdx];
  selectZone(step.zoneId);
  customHighlights = step.highlights;
  activeRouteBoosts = step.routes;
  agvSpeedMult = step.agvBoost || 1;
  syncBoostTimer = 2.0;

  tourStepEl.textContent = `Kịch bản ${scenarioStepIdx + 1}/${steps.length}`;
  tourTextEl.textContent = step.text;
  aiResponseText.innerHTML = `<strong>📡 ${activeScenario.name}:</strong> ${step.text}`;
  speakVi(step.text);

  scenarioStepIdx++;
}

function startScenario(scenarioId) {
  const sc = BUSINESS_SCENARIOS[scenarioId];
  if (!sc) return;
  const wasSame = activeScenario && activeScenario.id === scenarioId;
  stopTour();
  stopScenario();
  if (wasSame) return;

  activeScenario = sc;
  scenarioStepIdx = 0;
  scenarioButtons.forEach((b) => b.classList.toggle('active', b.dataset.scenario === scenarioId));
  tourBanner.classList.remove('hidden');
  runScenarioStep();
  scenarioTimer = setInterval(runScenarioStep, 4800);
}

scenarioButtons.forEach((btn) => {
  btn.addEventListener('click', () => startScenario(btn.dataset.scenario));
});

// Nav rail buttons
navButtons.forEach((btn) => {
  if (!btn.dataset.zone) return;
  btn.addEventListener('click', () => {
    stopTour();
    stopScenario();
    selectZone(btn.dataset.zone);
    speakVi(ENTERPRISE_ZONES[btn.dataset.zone].tourText);
  });
});

leaderPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    stopTour();
    stopScenario();
    selectZone(pill.dataset.focus);
    speakVi(ENTERPRISE_ZONES[pill.dataset.focus].tourText);
  });
});

// Drawer collapse / reopen
drawerToggle.addEventListener('click', () => {
  infoDrawer.classList.add('collapsed');
  drawerReopen.classList.remove('hidden');
});
drawerReopen.addEventListener('click', () => {
  infoDrawer.classList.remove('collapsed');
  drawerReopen.classList.add('hidden');
});

// AI quick chips & Freeform Chat
document.getElementById('ai-prompts').addEventListener('click', (e) => {
  const chip = e.target.closest('.ai-chip');
  if (!chip) return;
  stopScenario();
  const key = chip.dataset.query;
  const reply = AI_QUERY_RESPONSES[key];
  if (reply) {
    aiResponseText.innerHTML = reply;
    speakVi(reply);
    if (key === 'warehouse') selectZone('warehouse');
    else if (key === 'hr') selectZone('hr');
    else if (key === 'forecast') selectZone('sales');
    else if (key === 'summary') selectZone('board');
  }
});

aiForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = aiInput.value.trim();
  if (!q) return;
  stopScenario();
  if (q) {
    const labRes = runLabOpsCommand(q, labopsState);
    if (labRes) {
      executeLabOpsQuery(q);
      switchTab('labops');
      aiInput.value = '';
      return;
    }
  }
  const res = answerFreeformAiQuery(q);
  aiResponseText.innerHTML = res.text;
  speakVi(res.text);
  if (res.zone) selectZone(res.zone);
  syncBoostTimer = 2.0;
  aiInput.value = '';
});

// Bottom controls
const btnSync = document.getElementById('btn-sync');
btnSync.addEventListener('click', () => {
  syncBoostTimer = 3.5;
  btnSync.classList.add('active');
  const msg =
    '<strong>⚡ Đã kích hoạt đồng bộ toàn hệ thống AI!</strong> Dữ liệu từ <em>Nhân sự, Kế toán, Kinh doanh, Kho & AGV</em> đang được tổng hợp gửi tới <strong>Giám đốc Hoàng Đức Anh</strong> và <strong>Phó Giám đốc Bùi Xuân Diệu</strong>.';
  aiResponseText.innerHTML = msg;
  speakVi('Đã kích hoạt đồng bộ toàn hệ thống trí tuệ nhân tạo.');
  setTimeout(() => btnSync.classList.remove('active'), 3500);
});

const btnVoice = document.getElementById('btn-voice');
btnVoice.addEventListener('click', () => {
  voiceEnabled = !voiceEnabled;
  btnVoice.classList.toggle('active', voiceEnabled);
  if (voiceEnabled) {
    speakVi('Đã bật thuyết minh tiếng Việt cho hệ thống quản trị doanh nghiệp thông minh.');
  } else if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
});

// Time-of-Day + Real-World Auto Weather Engine (24h Real-Time Clock + Live Weather API + 3D Clouds/Rain/Storm)
const timeSlider = document.getElementById('time-slider');
const timeIcon = document.getElementById('time-icon');
const timeLabel = document.getElementById('time-label');
const btnAutoTime = document.getElementById('btn-auto-time');
const btnWeather = document.getElementById('btn-weather');
const weatherIconEl = document.getElementById('weather-icon');
const weatherLabelEl = document.getElementById('weather-label');

let timeCycleSpeed = 1; // 1 = 1 full 24h day in ~3 min (Play Together style), 3 = fast 1 min/day, 0 = paused
let weatherMode = 'auto'; // 'auto' | 'clear' | 'cloudy' | 'rain' | 'storm'
let activeWeather = 'clear'; // resolved weather: 'clear' | 'cloudy' | 'rain' | 'storm'
let liveTemperatureC = 28;
let liveWeatherSource = 'Tự động';
let currentHour = 18.15; // Starts in breathtaking Golden-Blue Twilight ("Blue Hour") matching the waterfront metropolis render!
let autoWeatherTimer = 32; // switches weather smoothly every ~30-40s like Play Together
let autoWeatherIdx = 0;
const AUTO_WEATHER_SCHEDULE = [
  { w: 'clear', temp: 28, dur: 32 },
  { w: 'cloudy', temp: 25, dur: 26 },
  { w: 'rain', temp: 22, dur: 28 },
  { w: 'storm', temp: 20, dur: 20 },
  { w: 'cloudy', temp: 24, dur: 22 },
];

// 3D Atmospheric Weather Objects (Clouds + Rain Streaks + Storm Lightning)
const weatherClouds = [];
const cloudGroup = new THREE.Group();
const cloudMat = new THREE.MeshLambertMaterial({
  color: 0xe2e8f0,
  transparent: true,
  opacity: 0.42,
  depthWrite: false,
});
const cloudGeo = new THREE.DodecahedronGeometry(2.8, 1);
for (let i = 0; i < 12; i++) {
  const c = new THREE.Group();
  const puffs = 3 + (i % 3);
  for (let p = 0; p < puffs; p++) {
    const m = new THREE.Mesh(cloudGeo, cloudMat);
    m.position.set((p - (puffs - 1) / 2) * 3.1, (p % 2) * 0.85, (p % 2 === 0 ? 1 : -1) * 0.9);
    m.scale.set(1.3 + (p % 2) * 0.45, 0.52, 0.95);
    c.add(m);
  }
  const angle = (i / 12) * Math.PI * 2;
  const dist = 16 + (i % 3) * 14;
  c.position.set(Math.cos(angle) * dist, 27 + (i % 4) * 2.6, Math.sin(angle) * dist - 6);
  cloudGroup.add(c);
  weatherClouds.push({ mesh: c, speed: 0.85 + (i % 4) * 0.35 });
}
scene.add(cloudGroup);

// 900 lightweight GPU rain streaks
const RAIN_COUNT = 900;
const rainPositions = new Float32Array(RAIN_COUNT * 6);
const rainSpeeds = new Float32Array(RAIN_COUNT);
for (let i = 0; i < RAIN_COUNT; i++) {
  const rx = (Math.random() - 0.5) * 76;
  const ry = Math.random() * 34;
  const rz = (Math.random() - 0.5) * 76;
  rainPositions[i * 6] = rx;
  rainPositions[i * 6 + 1] = ry;
  rainPositions[i * 6 + 2] = rz;
  rainPositions[i * 6 + 3] = rx - 0.14;
  rainPositions[i * 6 + 4] = ry - 1.15;
  rainPositions[i * 6 + 5] = rz;
  rainSpeeds[i] = 24 + Math.random() * 14;
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
const rainMat = new THREE.LineBasicMaterial({
  color: 0xbae6fd,
  transparent: true,
  opacity: 0.48,
  depthWrite: false,
});
const weatherRain = new THREE.LineSegments(rainGeo, rainMat);
weatherRain.visible = false;
scene.add(weatherRain);

const lightningLight = new THREE.PointLight(0xe0f2fe, 0, 140);
lightningLight.position.set(0, 38, -8);
scene.add(lightningLight);
let lightningTimer = 4.0;
let lightningFlash = 0;

function formatHour(h) {
  const wrapped = ((h % 24) + 24) % 24;
  const hh = Math.floor(wrapped);
  const mm = Math.floor((wrapped - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function getWeatherMeta(w, isNight) {
  if (w === 'rain') return { icon: '🌧️', name: 'Mưa rào' };
  if (w === 'storm') return { icon: '⛈️', name: 'Mưa giông' };
  if (w === 'cloudy') return { icon: isNight ? '☁️' : '⛅', name: 'Nhiều mây' };
  return { icon: isNight ? '🌙' : '☀️', name: isNight ? 'Trời quang' : 'Nắng đẹp' };
}

function updateWeatherPillUI() {
  if (!btnWeather || !weatherIconEl || !weatherLabelEl) return;
  const isNight = currentHour < 6 || currentHour >= 18.5;
  const meta = getWeatherMeta(activeWeather, isNight);
  weatherIconEl.textContent = meta.icon;
  const prefix = weatherMode === 'auto' ? `${liveWeatherSource} • ` : '';
  weatherLabelEl.textContent = `${prefix}${meta.name} ${Math.round(liveTemperatureC)}°C`;
  btnWeather.classList.toggle('rainy', activeWeather === 'rain');
  btnWeather.classList.toggle('stormy', activeWeather === 'storm');
}

function applyTimeOfDay(hour) {
  currentHour = ((hour % 24) + 24) % 24;
  const isDay = currentHour >= 6 && currentHour <= 18.5;
  const tNorm = Math.max(0, Math.min(1, (currentHour - 6) / 12.5));
  const sunAngle = Math.max(0.08, Math.min(Math.PI - 0.08, tNorm * Math.PI));
  dirLight.position.set(
    Math.cos(sunAngle) * 42,
    isDay ? Math.max(8, Math.sin(sunAngle) * 44) : 18,
    24
  );

  const skyDawn = new THREE.Color(0x4a3b69);
  const skyDay = new THREE.Color(0xcde2f7);
  const skySunset = new THREE.Color(0x9a3412);
  const skyNight = new THREE.Color(0x0b1528);

  let skyColor = skyNight.clone();
  let sunColor = new THREE.Color(0x93c5fd);
  let hemiInt = 1.12;
  let dirInt = 1.55;
  let starOp = 0.82;
  let beamOp = 0.085;
  let bloomStr = 0.28;
  let icon = '🌙';
  let period = currentHour < 5 ? 'Khuya' : 'Đêm';

  if (currentHour >= 5.5 && currentHour < 8.5) {
    const k = (currentHour - 5.5) / 3.0;
    skyColor.copy(skyDawn).lerp(skyDay, k);
    sunColor.setHex(0xfed7aa).lerp(new THREE.Color(0xffffff), k);
    hemiInt = 1.18 + k * 0.44;
    dirInt = 1.35 + k * 0.7;
    starOp = Math.max(0, 0.55 * (1 - k));
    beamOp = Math.max(0, 0.055 * (1 - k));
    bloomStr = 0.23 - k * 0.09;
    icon = '🌅';
    period = 'Sáng';
  } else if (currentHour >= 8.5 && currentHour < 16.0) {
    skyColor.copy(skyDay);
    sunColor.setHex(0xffffff);
    hemiInt = 1.62;
    dirInt = 2.05;
    starOp = 0;
    beamOp = 0;
    bloomStr = 0.14;
    icon = '☀️';
    period = currentHour < 11.5 ? 'Sáng' : currentHour < 14 ? 'Trưa' : 'Chiều';
  } else if (currentHour >= 16.0 && currentHour < 19.0) {
    const k = (currentHour - 16.0) / 3.0;
    if (k < 0.5) {
      skyColor.copy(skyDay).lerp(skySunset, k * 2);
      sunColor.setHex(0xffffff).lerp(new THREE.Color(0xfb923c), k * 2);
    } else {
      skyColor.copy(skySunset).lerp(skyNight, (k - 0.5) * 2);
      sunColor.setHex(0xfb923c).lerp(new THREE.Color(0x93c5fd), (k - 0.5) * 2);
    }
    hemiInt = 1.6 - k * 0.48;
    dirInt = 2.0 - k * 0.45;
    starOp = Math.max(0, (k - 0.4) * 1.2);
    beamOp = Math.max(0, (k - 0.35) * 0.13);
    bloomStr = 0.16 + k * 0.12;
    icon = '🌇';
    period = 'Hoàng hôn';
  }

  // Blend realistic Weather modifiers (Clouds / Rain / Storm)
  if (activeWeather === 'cloudy') {
    skyColor.lerp(new THREE.Color(isDay ? 0x8ea3b8 : 0x0f1a2e), 0.38);
    dirInt *= 0.82;
    cloudGroup.visible = true;
    cloudMat.opacity = isDay ? 0.52 : 0.25;
    cloudMat.color.setHex(isDay ? 0xe2e8f0 : 0x334155);
    weatherRain.visible = false;
  } else if (activeWeather === 'rain') {
    skyColor.lerp(new THREE.Color(isDay ? 0x475569 : 0x07101f), 0.62);
    dirInt *= 0.58;
    hemiInt *= 0.85;
    starOp *= 0.15;
    bloomStr += 0.06;
    cloudGroup.visible = true;
    cloudMat.opacity = isDay ? 0.68 : 0.38;
    cloudMat.color.setHex(isDay ? 0x94a3b8 : 0x1e293b);
    weatherRain.visible = true;
    rainMat.opacity = 0.45;
  } else if (activeWeather === 'storm') {
    skyColor.lerp(new THREE.Color(0x0f172a), 0.78);
    dirInt *= 0.42;
    hemiInt *= 0.72;
    starOp = 0;
    bloomStr += 0.1;
    cloudGroup.visible = true;
    cloudMat.opacity = 0.72;
    cloudMat.color.setHex(0x334155);
    weatherRain.visible = true;
    rainMat.opacity = 0.68;
  } else {
    // Clear
    cloudGroup.visible = isDay;
    cloudMat.opacity = 0.22;
    cloudMat.color.setHex(0xf8fafc);
    weatherRain.visible = false;
  }

  scene.background.copy(skyColor);
  scene.fog.color.copy(skyColor);
  dirLight.color.copy(sunColor);
  dirLight.intensity = dirInt;
  hemiLight.intensity = hemiInt;
  renderer.shadowMap.needsUpdate = true;
  studioPlane.material.color.copy(skyColor).multiplyScalar(0.55);

  // Sync 3D Gradient Sky Dome + Celestial Sun & Moon Orbs (Golden-Peach Horizon Twilight!)
  const horizonTint =
    currentHour >= 16.0 && currentHour < 19.6
      ? new THREE.Color(0xfb923c).lerp(new THREE.Color(0xfde68a), 0.28)
      : currentHour >= 5.5 && currentHour < 8.5
      ? new THREE.Color(0xfdba74).lerp(skyColor, 0.35)
      : isDay
      ? new THREE.Color(0xe0f2fe).lerp(skyColor, 0.35)
      : new THREE.Color(0xd97706).lerp(new THREE.Color(0x1e3a5f), 0.68);
  skyDomeMat.uniforms.topColor.value.copy(skyColor).multiplyScalar(isDay ? 0.88 : 0.82);
  skyDomeMat.uniforms.horizonColor.value.copy(horizonTint);
  skyDomeMat.uniforms.bottomColor.value.copy(skyColor).multiplyScalar(0.5);

  const skyR = 138;
  sunOrb.position.set(Math.cos(sunAngle) * skyR, Math.sin(sunAngle) * 86 - 6, -78);
  sunOrb.visible = isDay && activeWeather !== 'storm';
  sunOrb.material.opacity = activeWeather === 'rain' ? 0.2 : activeWeather === 'cloudy' ? 0.55 : 0.95;

  const nightNorm = currentHour >= 18.5 ? (currentHour - 18.5) / 11.5 : (currentHour + 5.5) / 11.5;
  const moonAngle = Math.max(0.15, Math.min(Math.PI - 0.15, nightNorm * Math.PI));
  moonOrb.position.set(Math.cos(moonAngle) * skyR, Math.sin(moonAngle) * 76 + 8, -82);
  moonOrb.visible = !isDay && activeWeather !== 'storm';
  moonOrb.material.opacity = activeWeather === 'rain' ? 0.25 : 0.9;

  if (complex.starfield) complex.starfield.material.opacity = starOp;
  if (complex.skyBeams) {
    complex.skyBeams.forEach((b) => {
      b.material.opacity = beamOp;
    });
  }
  if (complex.lampPools) {
    const needLamps = currentHour < 7.2 || currentHour > 16.8 || activeWeather === 'rain' || activeWeather === 'storm';
    const lampOp = needLamps ? Math.min(0.92, Math.max(0.32, starOp * 1.15)) : 0.0;
    complex.lampPools.forEach((mat) => {
      mat.opacity = lampOp;
    });
  }

  const wMeta = getWeatherMeta(activeWeather, !isDay);
  timeIcon.textContent = activeWeather === 'rain' || activeWeather === 'storm' ? wMeta.icon : icon;
  timeLabel.textContent = `${period} ${formatHour(currentHour)}`;
  updateWeatherPillUI();
}

function updateTimeSpeedBtnUI() {
  if (!btnAutoTime) return;
  btnAutoTime.classList.toggle('active', timeCycleSpeed > 0);
  if (timeCycleSpeed === 1) btnAutoTime.textContent = '⏩ Tự động 1x';
  else if (timeCycleSpeed === 3) btnAutoTime.textContent = '⏩ Siêu nhanh 3x';
  else btnAutoTime.textContent = '⏸ Tạm dừng';
}

timeSlider.addEventListener('input', (e) => {
  timeCycleSpeed = 0;
  updateTimeSpeedBtnUI();
  applyTimeOfDay(parseFloat(e.target.value));
});

if (btnAutoTime) {
  btnAutoTime.addEventListener('click', () => {
    timeCycleSpeed = timeCycleSpeed === 1 ? 3 : timeCycleSpeed === 3 ? 0 : 1;
    updateTimeSpeedBtnUI();
  });
}

if (btnWeather) {
  const WEATHER_CYCLE = ['auto', 'clear', 'cloudy', 'rain', 'storm'];
  const WEATHER_TEMPS = { clear: 28, cloudy: 25, rain: 22, storm: 20 };
  btnWeather.addEventListener('click', () => {
    const nextIdx = (WEATHER_CYCLE.indexOf(weatherMode) + 1) % WEATHER_CYCLE.length;
    weatherMode = WEATHER_CYCLE[nextIdx];
    if (weatherMode === 'auto') {
      const slot = AUTO_WEATHER_SCHEDULE[autoWeatherIdx];
      activeWeather = slot.w;
      liveTemperatureC = slot.temp;
      autoWeatherTimer = slot.dur;
    } else {
      activeWeather = weatherMode;
      liveTemperatureC = WEATHER_TEMPS[weatherMode] ?? 25;
    }
    applyTimeOfDay(currentHour);
  });
}

// Initialize in Play Together-style fast continuous Day/Night & Auto Weather mode!
updateTimeSpeedBtnUI();
applyTimeOfDay(currentHour);

// 3 UI Theme Switcher (Cyber Blue / Executive Gold / Light Glass)
const themeDots = document.querySelectorAll('.theme-dot');
themeDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const t = dot.dataset.theme;
    document.body.dataset.uiTheme = t;
    themeDots.forEach((d) => d.classList.toggle('active', d === dot));
  });
});

const btnLabels = document.getElementById('btn-labels');
btnLabels.addEventListener('click', () => {
  labelsVisible = !labelsVisible;
  complex.floatingLabels.forEach((lbl) => {
    lbl.visible = labelsVisible;
  });
  btnLabels.classList.toggle('active', labelsVisible);
});

// Walk Mode Toggle (Controllable Director Hoàng Đức Anh)
const btnWalk = document.getElementById('btn-walk');

// ============================================================================
// 7B. VIETNAMESE VOICE COMMAND SYSTEM (RA LỆNH NHÂN VIÊN BẰNG GIỌNG NÓI)
// ============================================================================
const ZONE_BUBBLE_POS = {
  overview: new THREE.Vector3(0, 7.2, -1.5),
  board: new THREE.Vector3(0, 6.2, -16.2),
  ai: new THREE.Vector3(0, 7.6, -1.5),
  hr: new THREE.Vector3(-14.2, 5.2, -9.8),
  accounting: new THREE.Vector3(-15.0, 5.2, -2.0),
  it: new THREE.Vector3(-14.2, 5.2, 5.8),
  sales: new THREE.Vector3(14.2, 5.2, -9.8),
  marketing: new THREE.Vector3(15.0, 5.2, -2.0),
  warehouse: new THREE.Vector3(14.2, 5.2, 5.8),
  meeting: new THREE.Vector3(-6.8, 4.6, 13.0),
  reception: new THREE.Vector3(6.8, 4.6, 13.0),
  campus: new THREE.Vector3(-20.0, 5.2, 24.0),
};

function triggerEmployeeReply(speaker, bubbleMsg, voiceMsg, zoneId, highlightMap, routes = []) {
  stopTour();
  stopScenario();
  if (zoneId) selectZone(zoneId);
  if (highlightMap) customHighlights = highlightMap;
  activeRouteBoosts = routes;
  syncBoostTimer = 4.5;

  const pos = ZONE_BUBBLE_POS[zoneId] || ZONE_BUBBLE_POS.ai;
  if (complex.showCommandBubble) {
    complex.showCommandBubble(speaker, bubbleMsg, pos);
    bubbleTimer = 6.0;
  }

  tourStepEl.textContent = '🎙️ Lệnh Giám đốc';
  tourTextEl.textContent = `${speaker}: "${bubbleMsg}"`;
  tourBanner.classList.remove('hidden');

  aiResponseText.innerHTML = `<strong>🎙️ ${speaker} phản hồi lệnh GĐ Hoàng Đức Anh:</strong> ${voiceMsg}`;
  speakVi(voiceMsg, { force: true });
}

const workStatusPill = document.getElementById('work-status-pill');
const workStatusText = document.getElementById('work-status-text');
const cmdLogListEl = document.getElementById('cmd-log-list');
const cmdLogCountEl = document.getElementById('cmd-log-count');
const commandLogs = [];

function renderCommandLog() {
  if (!cmdLogListEl || !cmdLogCountEl) return;
  const doneCount = commandLogs.filter((c) => c.done).length;
  cmdLogCountEl.textContent = `${commandLogs.length} lệnh (${doneCount} xong)`;
  if (commandLogs.length === 0) {
    cmdLogListEl.innerHTML =
      '<div class="cmd-log-empty">Chưa có lệnh chỉ đạo nào. Hãy bấm 🎙️ hoặc chọn lệnh phía trên!</div>';
    return;
  }
  cmdLogListEl.innerHTML = commandLogs
    .slice(0, 12)
    .map(
      (c) => `
      <div class="cmd-log-item ${c.done ? 'done' : ''}">
        <div class="cmd-log-meta">
          <span>🕒 ${c.time} • <strong>${c.dept}</strong></span>
          <span class="${c.done ? 'cmd-status-done' : 'cmd-status-running'}">${
            c.done ? '✓ Hoàn thành' : '⚡ Đang làm'
          }</span>
        </div>
        <div>"${c.text}"</div>
      </div>`
    )
    .join('');
}

function addCommandLog(text, dept) {
  const now = new Date();
  const time = now.toTimeString().slice(0, 8);
  const entry = { id: Date.now() + Math.random(), time, text, dept, done: false };
  commandLogs.unshift(entry);
  renderCommandLog();
  setTimeout(() => {
    entry.done = true;
    renderCommandLog();
  }, 5500);
}

const RALLY_FORMATIONS = {
  ai: {
    lookAt: new THREE.Vector3(0, 0.12, -1.5),
    pts: [
      [-3.4, 3.6],
      [-1.7, 4.3],
      [0, 4.6],
      [1.7, 4.3],
      [3.4, 3.6],
    ],
  },
  board: {
    lookAt: new THREE.Vector3(0, 0.12, -16.5),
    pts: [
      [-3.2, -11.0],
      [-1.6, -11.0],
      [0, -11.0],
      [1.6, -11.0],
      [3.2, -11.0],
    ],
  },
  warehouse: {
    lookAt: new THREE.Vector3(14.2, 0.12, 5.8),
    pts: [
      [9.4, 4.0],
      [9.4, 5.1],
      [9.4, 6.2],
      [8.2, 4.6],
      [8.2, 5.7],
    ],
  },
  it: {
    lookAt: new THREE.Vector3(-14.2, 0.12, 5.8),
    pts: [
      [-9.4, 4.0],
      [-9.4, 5.1],
      [-9.4, 6.2],
      [-8.2, 4.6],
      [-8.2, 5.7],
    ],
  },
  sales: {
    lookAt: new THREE.Vector3(14.2, 0.12, -9.8),
    pts: [
      [9.4, -11.2],
      [9.4, -10.1],
      [9.4, -9.0],
      [8.2, -10.6],
      [8.2, -9.5],
    ],
  },
  hr: {
    lookAt: new THREE.Vector3(-14.2, 0.12, -9.8),
    pts: [
      [-9.4, -11.2],
      [-9.4, -10.1],
      [-9.4, -9.0],
      [-8.2, -10.6],
      [-8.2, -9.5],
    ],
  },
  meeting: {
    lookAt: new THREE.Vector3(-6.8, 0.12, 13.0),
    pts: [
      [-4.8, 9.5],
      [-5.8, 9.5],
      [-6.8, 9.5],
      [-7.8, 9.5],
      [-8.8, 9.5],
    ],
  },
};

function rallyStaffTo(zoneKey) {
  const form = RALLY_FORMATIONS[zoneKey] || RALLY_FORMATIONS.ai;
  if (!complex.roamingStaff) return;
  if (staffWorkSpeed === 0) {
    staffWorkSpeed = 1.6;
    agvSpeedMult = 1.4;
    setWorkStatusUI('working');
  }
  complex.roamingStaff.forEach((item, idx) => {
    const [tx, tz] = form.pts[idx % form.pts.length];
    item.rallyTarget = new THREE.Vector3(tx, 0.12, tz);
    item.rallyLookAt = form.lookAt.clone();
  });
}

function releaseStaffToPatrol() {
  if (!complex.roamingStaff) return;
  complex.roamingStaff.forEach((item) => {
    item.rallyTarget = null;
    item.rallyLookAt = null;
  });
}

function setWorkStatusUI(mode) {
  if (!workStatusPill || !workStatusText) return;
  workStatusPill.classList.remove('working', 'boosted', 'resting');
  workStatusPill.classList.add(mode);
  if (mode === 'resting') {
    workStatusText.textContent = 'Nhân sự: Chờ lệnh / Nghỉ';
  } else if (mode === 'boosted') {
    workStatusText.textContent = 'Nhân sự: Tăng tốc 200%';
  } else {
    workStatusText.textContent = 'Nhân sự: Đang làm việc';
  }
}

// Floor 1 -> 3-Story Glass Elevator -> Floor 3 Phòng Giám Đốc Reporting Flow
const reportFlow = {
  phase: 'idle', // 'idle' | 'to_elevator' | 'riding_up' | 'walk_to_director' | 'reporting' | 'walk_to_elevator_down' | 'riding_down'
  waypoints: [],
  wpIndex: 0,
};

function dispatchEmployeeToReport(rawText) {
  stopTour();
  stopScenario();
  if (!complex.reportActor) return;

  if (staffWorkSpeed === 0) {
    staffWorkSpeed = 1.4;
    agvSpeedMult = 1.2;
    setWorkStatusUI('working');
  }

  // Place reporting employee at Floor 1 elevator lobby (3.5, -9.8) -> ride Glass Elevator UP to Floor 3 -> Phòng Giám Đốc!
  const actor = complex.reportActor;
  actor.visible = true;
  actor.position.set(3.5, 0.06, -9.8);
  reportFlow.phase = 'to_elevator';

  selectZone('director', { moveCamera: false });
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(-4.2, 14.5, 4.2),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(-3.5, 6.2, -11.8),
    progress: 0,
    duration: 1.0,
  };
  customHighlights = { director: 0xffb000, ai: 0x00f5ff };
  activeRouteBoosts = ['director', 'board'];

  addCommandLog(rawText, 'NV đi thang máy lên Tầng 3 → P.GĐ Hoàng Đức Anh');
  tourStepEl.textContent = '🛗 Đang lên Tầng 3';
  tourTextEl.textContent =
    'Nhân viên Điều phối AI đang vào thang máy kính lên Tầng 3 tới Phòng Giám Đốc Hoàng Đức Anh để báo cáo...';
  tourBanner.classList.remove('hidden');
  speakVi('Vâng thưa Giám đốc Hoàng Đức Anh, tôi đang đi thang máy lên phòng Giám đốc tầng 3 để báo cáo ngay.', {
    force: true,
  });
}

function dismissReportEmployee(rawText) {
  if (reportFlow.phase !== 'idle' && reportFlow.phase !== 'walk_to_elevator_down' && reportFlow.phase !== 'riding_down') {
    reportFlow.phase = 'walk_to_elevator_down';
    reportFlow.waypoints = [
      new THREE.Vector3(-4.5, 8.05, -9.6),
      new THREE.Vector3(3.5, 8.05, -9.8),
      new THREE.Vector3(3.5, 8.05, -13.3),
    ];
    reportFlow.wpIndex = 0;

    if (complex.reportActor && complex.showCommandBubble) {
      complex.showCommandBubble(
        'Nhân viên Báo cáo AI',
        'Vâng thưa Giám đốc! Tôi xin phép đi thang máy về chỗ ngay!',
        new THREE.Vector3(complex.reportActor.position.x, complex.reportActor.position.y + 2.55, complex.reportActor.position.z)
      );
      bubbleTimer = 3.5;
    }
    customHighlights = null;
    activeRouteBoosts = [];
    addCommandLog(rawText, 'NV Báo cáo → Thang máy về chỗ');
    tourStepEl.textContent = '✓ Đang về chỗ';
    tourTextEl.textContent = 'Nhân viên đã chào Giám đốc Hoàng Đức Anh, đi thang máy kính từ Tầng 3 xuống chỗ làm việc!';
    tourBanner.classList.remove('hidden');
    aiResponseText.innerHTML =
      '<strong>🎙️ Nhân viên Báo cáo AI:</strong> Vâng thưa Giám đốc <strong>Hoàng Đức Anh</strong>! Tôi xin phép đi thang máy về chỗ tiếp tục làm việc ngay ạ.';
    speakVi('Vâng thưa Giám đốc Hoàng Đức Anh! Tôi xin phép đi thang máy về chỗ tiếp tục làm việc ngay ạ.', { force: true });
    return true;
  }
  return false;
}

function normalizeVi(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function executeVoiceCommand(rawText) {
  const cmd = rawText.toLowerCase().trim();
  const cmdPlain = normalizeVi(rawText);
  if (!cmd) return;
  const has = (...terms) => terms.some((t) => cmd.includes(t) || cmdPlain.includes(normalizeVi(t)));

  // 0. Fireworks Celebration voice command
  if (has('pháo hoa', 'bắn pháo hoa', 'lễ hội')) {
    setFireworksActive(!fireworksActive);
    return;
  }

  // 0. Helicopter Patrol & IT Overheat Drill voice commands
  if (has('trực thăng', 'cất cánh', 'tuần tra bầu trời')) {
    startHelicopterFlight();
    return;
  }
  if (has('sự cố it', 'quá nhiệt', 'cứu hộ server', 'cháy server')) {
    startItOverheatDrill();
    return;
  }

  // 0. 3D Output Models & System Outputs voice command ("Sản phẩm đầu ra", "Đầu ra 3D", "Mô hình đầu ra")
  if (has('ẩn đầu ra', 'tắt đầu ra', 'đóng đầu ra')) {
    setOutputs3DVisible(false);
    outputsModal?.classList.add('hidden');
    addCommandLog(rawText, 'Ẩn Mô hình 3D Đầu ra');
    return;
  }
  if (has('đầu ra', 'sản phẩm đầu ra', 'mô hình đầu ra')) {
    addCommandLog(rawText, '5 Mô hình 3D Sản phẩm Đầu ra');
    setOutputs3DVisible(true);
    return;
  }

  // 0. Payroll / Salary Disbursement voice command ("Trả lương", "Phát lương", "Thanh toán lương")
  if (has('trả lương', 'phát lương', 'thanh toán lương', 'chuyển lương')) {
    payAllSalaries(rawText);
    return;
  }

  // 0. End-of-Day -> Zalo summary voice command ("Hết ngày", "Gửi Zalo", "Tổng kết Zalo")
  if (has('zalo', 'hết ngày', 'cuối ngày', 'tổng kết')) {
    addCommandLog(rawText, 'Tổng kết 17:00 → Zalo');
    triggerEndOfDayToZalo({ openZalo: true });
    return;
  }

  // 0. Report command ("Báo cáo"): 1 employee walks to Giám đốc Hoàng Đức Anh's office entrance and reports!
  if (
    cmdPlain === 'bao cao' ||
    has('lên báo cáo', 'báo cáo đi', 'nhân viên báo cáo') ||
    (has('báo cáo') && !has('24h', 'kế toán', 'thu chi'))
  ) {
    dispatchEmployeeToReport(rawText);
    return;
  }

  // 0A. Dismiss / send employee back to their seat / patrol ("Về chỗ", "Được rồi", "Giải tán", ...)
  if (has('về chỗ', 'về đi', 'lui ra', 'được rồi', 'xong rồi', 'giải tán', 'tuần tra', 'về vị trí')) {
    const dismissedFloor3 = dismissReportEmployee(rawText);
    releaseStaffToPatrol();
    if (staffWorkSpeed === 0) {
      staffWorkSpeed = 1.0;
      agvSpeedMult = 1.0;
    }
    setWorkStatusUI('working');
    if (dismissedFloor3) return;

    addCommandLog(rawText, 'Toàn công ty');
    triggerEmployeeReply(
      'Đội ngũ Nhân sự',
      'Đã nhận lệnh! Nhân viên đang quay về chỗ làm việc!',
      'Rõ thưa Giám đốc! Các nhân viên đã quay về chỗ và tiếp tục làm việc.',
      'overview',
      null,
      []
    );
    return;
  }

  // 0B. Rally all roaming staff to AI Plaza / Ban Giám Đốc / Specific Room
  if (has('tập trung', 'lại đây', 'điều nhân viên', 'điều sang', 'hỗ trợ')) {
    let targetZone = 'ai';
    let targetLabel = 'Sảnh Trung Tâm AI';
    if (has('kho')) {
      targetZone = 'warehouse';
      targetLabel = 'Phòng Kho';
    } else if (has('it', 'server', 'máy chủ')) {
      targetZone = 'it';
      targetLabel = 'Phòng Công Nghệ & IT';
    } else if (has('kinh doanh', 'sales')) {
      targetZone = 'sales';
      targetLabel = 'Phòng Kinh Doanh';
    } else if (has('nhân sự')) {
      targetZone = 'hr';
      targetLabel = 'Phòng Nhân Sự';
    } else if (has('họp')) {
      targetZone = 'meeting';
      targetLabel = 'Phòng Họp Thông Minh';
    } else if (has('giám đốc')) {
      targetZone = 'director';
      targetLabel = 'Phòng Giám Đốc';
    }

    rallyStaffTo(targetZone);
    addCommandLog(rawText, targetLabel);
    triggerEmployeeReply(
      `Điều động → ${targetLabel}`,
      `Nhân sự cơ động đang di chuyển tập trung về ${targetLabel}!`,
      `Rõ thưa Giám đốc Hoàng Đức Anh! Toàn bộ nhân sự cơ động đang di chuyển ngay tới ${targetLabel} để thực hiện nhiệm vụ.`,
      targetZone === 'ai' ? 'overview' : targetZone,
      { [targetZone]: 0x00f5ff },
      [targetZone]
    );
    return;
  }

  // 1. Rest / Pause all employees & robots so Director can command them to work!
  if (has('nghỉ', 'dừng', 'ngừng', 'chờ lệnh')) {
    staffWorkSpeed = 0;
    agvSpeedMult = 0;
    customHighlights = null;
    activeRouteBoosts = [];
    setWorkStatusUI('resting');
    addCommandLog(rawText, 'Toàn công ty');
    triggerEmployeeReply(
      'Toàn thể 45 Nhân sự',
      'Đã tạm dừng — Toàn bộ nhân sự đang nghỉ ngơi & chờ lệnh GĐ!',
      'Rõ thưa Giám đốc Hoàng Đức Anh! Toàn bộ nhân viên và robot đã tạm dừng nghỉ ngơi, sẵn sàng chờ lệnh làm việc tiếp theo.',
      'overview',
      { director: 0xffb000 },
      []
    );
    return;
  }

  // 2. Normal work speed
  if (has('bình thường', 'tiêu chuẩn')) {
    staffWorkSpeed = 1.0;
    agvSpeedMult = 1.0;
    customHighlights = null;
    activeRouteBoosts = [];
    setWorkStatusUI('working');
    triggerEmployeeReply(
      'Trung Tâm AI',
      'Đã chuyển toàn công ty về nhịp làm việc tiêu chuẩn.',
      'Đã nhận lệnh. Toàn bộ nhân sự và robot đã chuyển về tốc độ làm việc tiêu chuẩn.',
      'overview',
      null,
      []
    );
    return;
  }

  // 3. All staff start working / boost!
  if (has('tất cả', 'tăng tốc', 'làm việc', 'vào việc', 'làm đi', 'chạy đi', 'hoạt động', 'hết công suất')) {
    staffWorkSpeed = 2.6;
    agvSpeedMult = 2.4;
    releaseStaffToPatrol();
    setWorkStatusUI('boosted');
    addCommandLog(rawText, 'Toàn công ty (45 NS)');
    triggerEmployeeReply(
      'Toàn thể 45 Nhân sự',
      'Rõ thưa Giám đốc! Toàn công ty đã vào việc hết công suất!',
      'Rõ thưa Giám đốc Hoàng Đức Anh! Toàn thể 45 nhân sự ở 8 phòng ban và 2 robot AGV đã nhận lệnh, đang tập trung làm việc hết công suất.',
      'overview',
      { hr: 0x00f5ff, accounting: 0x00f5ff, it: 0x00f5ff, sales: 0x22c55e, marketing: 0x22c55e, warehouse: 0xffb000, ai: 0x00f5ff },
      ['director', 'deputy', 'hr', 'accounting', 'it', 'sales', 'marketing', 'warehouse', 'meeting', 'reception']
    );
    return;
  }

  // 3. Approve all executive proposals
  if (has('duyệt', 'ký')) {
    proposals.forEach((p) => {
      p.approved = true;
    });
    renderProposals();
    switchTab('approvals');
    addCommandLog(rawText, 'Ban Giám Đốc');
    triggerEmployeeReply(
      'Ban Giám Đốc',
      'Đã ký duyệt toàn bộ 3 đề xuất AI!',
      'Đã ký duyệt số thành công toàn bộ 3 đề xuất của Trung Tâm AI. Lệnh thực thi đã gửi xuống các phòng ban.',
      'director',
      { director: 0xffb000, deputy: 0x38bdf8, ai: 0x00f5ff },
      ['director', 'warehouse', 'hr', 'accounting']
    );
    return;
  }

  // 4. Warehouse / AGV / Export
  if (has('kho', 'xuất hàng', 'robot', 'kiểm kê')) {
    staffWorkSpeed = 2.2;
    agvSpeedMult = 2.8;
    setWorkStatusUI('boosted');
    addCommandLog(rawText, 'Phòng Kho & AGV');
    triggerEmployeeReply(
      'Phòng Kho & AGV',
      'Rõ thưa GĐ! 2 Robot AGV & băng chuyền đang xuất hàng!',
      'Phòng Kho đã nhận lệnh! 2 Robot AGV, băng chuyền laser và 2 cánh tay robot đang tăng tốc xuất hàng và kiểm kê tự động.',
      'warehouse',
      { warehouse: 0x22c55e, ai: 0x00f5ff },
      ['warehouse', 'director']
    );
    return;
  }

  // 5. IT / Server / Security
  if (has('it', 'server', 'bảo mật', 'máy chủ')) {
    staffWorkSpeed = 2.4;
    setWorkStatusUI('boosted');
    addCommandLog(rawText, 'Phòng Công Nghệ & IT');
    triggerEmployeeReply(
      'Phòng Công Nghệ & IT',
      'Đang quét bảo mật 4 cụm Server AI (99.99% an toàn)!',
      'Phòng Công Nghệ và IT đã nhận lệnh! Đội ngũ kỹ sư đang quét an ninh toàn bộ 4 cụm máy chủ AI, hệ thống an toàn 99.99 phần trăm.',
      'it',
      { it: 0x00f5ff, ai: 0x00f5ff },
      ['it', 'director']
    );
    return;
  }

  // 6. Sales / New Order Scenario
  if (has('kinh doanh', 'chốt đơn', 'đơn hàng', 'doanh số')) {
    staffWorkSpeed = 2.2;
    setWorkStatusUI('boosted');
    addCommandLog(rawText, 'Phòng Kinh Doanh');
    startScenario('orderFlow');
    return;
  }

  // 7. Emergency Meeting -> trigger real live 3D Emergency Meeting walk & conversation!
  if (has('họp', 'triệu tập')) {
    if (has('kết thúc', 'tan họp')) {
      endEmergencyMeeting();
    } else {
      startEmergencyMeeting();
    }
    return;
  }

  // 8. HR / Attendance
  if (has('nhân sự', 'chấm công', 'đào tạo')) {
    staffWorkSpeed = 2.0;
    rallyStaffTo('hr');
    addCommandLog(rawText, 'Phòng Nhân Sự');
    triggerEmployeeReply(
      'Phòng Nhân Sự',
      'Đã tổng hợp chấm công AI FaceID cho 45+ nhân sự!',
      'Phòng Nhân Sự đã nhận lệnh! Tỉ lệ chuyên cần hôm nay đạt 98.5 phần trăm và các lớp đào tạo AI đang hoạt động ổn định.',
      'hr',
      { hr: 0x00f5ff, ai: 0x00f5ff },
      ['hr', 'director']
    );
    return;
  }

  // 9. Accounting / Finance
  if (has('kế toán', 'tài chính', 'thu chi', 'chi phí')) {
    staffWorkSpeed = 2.0;
    rallyStaffTo('accounting');
    addCommandLog(rawText, 'Phòng Kế Toán');
    triggerEmployeeReply(
      'Phòng Kế Toán',
      'Đã gửi báo cáo thu chi 18.4 tỷ lên Giám đốc!',
      'Phòng Kế Toán đã nhận lệnh! Báo cáo doanh thu 18.4 tỷ đồng và kế hoạch tiết kiệm 420 triệu chi phí đã được gửi lên Giám đốc Hoàng Đức Anh.',
      'accounting',
      { accounting: 0xffb000, ai: 0x00f5ff },
      ['accounting', 'director']
    );
    return;
  }

  // 10. Marketing
  if (has('marketing', 'quảng cáo', 'chiến dịch')) {
    staffWorkSpeed = 2.2;
    triggerEmployeeReply(
      'Phòng Marketing',
      'Đang đẩy mạnh 14 chiến dịch AI (ROAS 4.8x)!',
      'Phòng Marketing đã nhận lệnh! 14 chiến dịch truyền thông AI đang chạy hết công suất với hiệu quả ROAS đạt 4.8 lần.',
      'marketing',
      { marketing: 0xf472b6, ai: 0x00f5ff },
      ['marketing', 'sales']
    );
    return;
  }

  // 11. Day / Night / Campus / Director / Overview navigation
  if (has('ban ngày', 'buổi sáng')) {
    timeSlider.value = '12';
    applyTimeOfDay(12);
    speakVi('Đã chuyển không gian 3D sang chế độ ban ngày.', { force: true });
    return;
  }
  if (has('ban đêm', 'buổi tối')) {
    timeSlider.value = '21.5';
    applyTimeOfDay(21.5);
    speakVi('Đã chuyển không gian 3D sang chế độ ban đêm 21 giờ 30.', { force: true });
    return;
  }
  if (has('khuôn viên', 'xe điện')) {
    triggerEmployeeReply('Khuôn viên Tập đoàn', 'Trạm sạc EV năng lượng mặt trời đang hoạt động 100%!', 'Đang di chuyển tới khu vực bãi sạc xe điện năng lượng mặt trời và tuyến xe tải giao nhận.', 'campus', null, []);
    return;
  }
  if (has('phó giám đốc', 'bùi xuân diệu')) {
    triggerEmployeeReply('Phòng Phó Giám Đốc', 'Kính chào Phó Giám đốc Bùi Xuân Diệu!', 'Đang đưa góc nhìn về Phòng Phó Giám Đốc Bùi Xuân Diệu tại Tầng 3.', 'deputy', { deputy: 0x38bdf8 }, ['deputy']);
    return;
  }
  if (has('giám đốc', 'hoàng đức anh')) {
    triggerEmployeeReply('Phòng Giám Đốc', 'Kính chào Giám đốc Hoàng Đức Anh!', 'Đang đưa góc nhìn về Phòng Giám Đốc Hoàng Đức Anh tại Tầng 3.', 'director', { director: 0xffb000 }, ['director']);
    return;
  }

  // Fallback: run freeform AI response
  const res = answerFreeformAiQuery(rawText);
  triggerEmployeeReply('Trung Tâm AI', `Đã nhận lệnh: "${rawText}"`, res.text, res.zone || 'ai', { [res.zone || 'ai']: 0x00f5ff }, [res.zone || 'ai']);
}

// Clickable sample voice commands inside AI tab
const voiceOrdersGrid = document.getElementById('voice-orders-grid');
if (voiceOrdersGrid) {
  voiceOrdersGrid.addEventListener('click', (e) => {
    const chip = e.target.closest('.voice-chip');
    if (!chip) return;
    executeVoiceCommand(chip.dataset.cmd);
  });
}

// Web Speech Recognition (Vietnamese Microphone Control + Reliable Floating Voice HUD)
const btnMic = document.getElementById('btn-mic');
const micLabel = document.getElementById('mic-label');
const voiceHud = document.getElementById('voice-hud');
const voiceHudDot = document.getElementById('voice-hud-dot');
const voiceHudTitle = document.getElementById('voice-hud-title');
const voiceHudTranscript = document.getElementById('voice-hud-transcript');
const voiceHudRetry = document.getElementById('voice-hud-retry');
const voiceHudClose = document.getElementById('voice-hud-close');
const voiceHudChips = document.getElementById('voice-hud-chips');
const voiceHudForm = document.getElementById('voice-hud-form');
const voiceHudInput = document.getElementById('voice-hud-input');

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;

function setMicUiState(listening, titleText, transcriptText) {
  isListening = listening;
  if (btnMic) btnMic.classList.toggle('listening', listening);
  if (micLabel) micLabel.textContent = listening ? 'Đang nghe lệnh...' : 'Ra lệnh giọng nói';
  if (voiceHudDot) voiceHudDot.classList.toggle('listening', listening);
  if (voiceHudTitle && titleText) voiceHudTitle.textContent = titleText;
  if (voiceHudTranscript && transcriptText) voiceHudTranscript.textContent = transcriptText;
}

function stopVoiceRecognition() {
  if (recognition) {
    try { recognition.abort(); } catch { /* ignore */ }
    recognition = null;
  }
  setMicUiState(false, '🎙️ Trung tâm Ra lệnh Giọng nói (Tiếng Việt)');
}

function startVoiceRecognition() {
  if (voiceHud) voiceHud.classList.remove('hidden');
  // Cancel any ongoing TTS voice so the microphone never hears our own speakers!
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (recognition) {
    try { recognition.abort(); } catch { /* ignore */ }
    recognition = null;
  }

  if (!SpeechRec) {
    setMicUiState(
      false,
      '🎙️ Trình duyệt không hỗ trợ Micro trực tiếp',
      'Bạn hãy bấm chọn nhanh các lệnh bên dưới hoặc gõ lệnh vào ô nhập liệu (khuyên dùng Chrome/Edge để nói trực tiếp)!'
    );
    return;
  }

  let latestTranscript = '';
  let executedThisSession = false;

  const rec = new SpeechRec();
  rec.lang = 'vi-VN';
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 3;
  recognition = rec;

  rec.onstart = () => {
    setMicUiState(
      true,
      '🔴 Đang nghe lệnh tiếng Việt...',
      'Hãy nói rõ lệnh (VD: "Báo cáo", "Về chỗ", "Tất cả làm việc", "Họp khẩn cấp", "Trả lương", "Phòng kho xuất hàng")...'
    );
    tourStepEl.textContent = '🎙️ Đang nghe';
    tourTextEl.textContent = 'Hãy nói lệnh tiếng Việt vào Micro...';
    tourBanner.classList.remove('hidden');
  };

  rec.onresult = (event) => {
    let interim = '';
    let finalText = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) finalText += res[0].transcript;
      else interim += res[0].transcript;
    }
    const text = (finalText || interim).trim();
    if (text) {
      latestTranscript = text;
      if (voiceHudTranscript) voiceHudTranscript.textContent = `🗣️ Bạn vừa nói: "${text}"`;
      tourTextEl.textContent = `Bạn vừa nói: "${text}"`;
    }
    if (finalText.trim() && !executedThisSession) {
      executedThisSession = true;
      executeVoiceCommand(finalText.trim());
      setMicUiState(false, '✅ Đã thực thi lệnh giọng nói!', `Đã nhận & thực thi: "${finalText.trim()}"`);
    }
  };

  rec.onerror = (event) => {
    const errMap = {
      'not-allowed': 'Trình duyệt đang chặn quyền Micro — bấm biểu tượng ổ khóa 🔒 trên thanh địa chỉ → Cho phép Micro, hoặc bấm lệnh nhanh bên dưới!',
      'service-not-allowed': 'Trình duyệt chặn dịch vụ nhận diện giọng nói — hãy dùng nút lệnh nhanh hoặc ô gõ lệnh bên dưới!',
      'audio-capture': 'Không tìm thấy Micro trên máy tính — hãy kiểm tra mic hoặc dùng nút lệnh nhanh / ô gõ lệnh bên dưới!',
      'network': 'Lỗi mạng tới máy chủ nhận diện giọng nói Google/Edge — hãy bấm "Nghe lại" hoặc dùng nút lệnh nhanh bên dưới!',
      'no-speech': 'Chưa nghe thấy giọng nói — hãy bấm "🎙️ Nghe lại" và nói gần Micro hơn nhé!',
      'aborted': 'Đã dừng nghe Micro.',
    };
    const msg = errMap[event.error] || `Lỗi Micro (${event.error}) — bạn có thể bấm "Nghe lại" hoặc chọn lệnh nhanh bên dưới.`;
    setMicUiState(false, '⚠️ Lưu ý Micro', msg);
    tourStepEl.textContent = '🎙️ Lưu ý Micro';
    tourTextEl.textContent = msg;
    tourBanner.classList.remove('hidden');
  };

  rec.onend = () => {
    // If user spoke a short command (e.g. "Báo cáo") and recognition ended before marking isFinal, still execute it!
    if (latestTranscript && !executedThisSession) {
      executedThisSession = true;
      executeVoiceCommand(latestTranscript);
      setMicUiState(false, '✅ Đã thực thi lệnh giọng nói!', `Đã nhận & thực thi: "${latestTranscript}"`);
    } else if (isListening) {
      setMicUiState(false, '🎙️ Đã dừng nghe — Bấm "Nghe lại" để nói tiếp');
    }
    recognition = null;
  };

  try {
    rec.start();
  } catch (err) {
    setMicUiState(false, '⚠️ Không thể khởi động Micro', 'Hãy bấm "🎙️ Nghe lại" hoặc chọn nhanh lệnh bên dưới!');
  }
}

if (btnMic) {
  btnMic.addEventListener('click', () => {
    if (isListening) {
      stopVoiceRecognition();
    } else {
      startVoiceRecognition();
    }
  });
}

if (voiceHudRetry) {
  voiceHudRetry.addEventListener('click', () => startVoiceRecognition());
}

if (voiceHudClose) {
  voiceHudClose.addEventListener('click', () => {
    stopVoiceRecognition();
    if (voiceHud) voiceHud.classList.add('hidden');
  });
}

if (voiceHudChips) {
  voiceHudChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.vh-chip');
    if (!chip) return;
    stopVoiceRecognition();
    const cmdText = chip.dataset.cmd;
    if (voiceHudTranscript) voiceHudTranscript.textContent = `✅ Đã thực thi lệnh: "${cmdText}"`;
    executeVoiceCommand(cmdText);
  });
}

if (voiceHudForm) {
  voiceHudForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = voiceHudInput?.value?.trim();
    if (!val) return;
    stopVoiceRecognition();
    if (voiceHudTranscript) voiceHudTranscript.textContent = `✅ Đã thực thi lệnh: "${val}"`;
    executeVoiceCommand(val);
    voiceHudInput.value = '';
  });
}
function setWalkMode(enabled) {
  walkMode = enabled;
  btnWalk.classList.toggle('active', walkMode);
  if (walkMode) {
    stopTour();
    stopScenario();
    tourStepEl.textContent = 'Di chuyển 3D';
    tourTextEl.textContent =
      'Dùng phím W A S D / Mũi tên hoặc nhấp trực tiếp xuống sàn để di chuyển Giám đốc Hoàng Đức Anh!';
    tourBanner.classList.remove('hidden');
  } else if (!tourActive && !activeScenario) {
    tourBanner.classList.add('hidden');
  }
}
btnWalk.addEventListener('click', () => setWalkMode(!walkMode));

window.addEventListener('keydown', (e) => {
  if (document.activeElement === aiInput || document.activeElement === voiceHudInput) return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    keysPressed.add(k);
    walkTarget = null;
  }
});
window.addEventListener('keyup', (e) => {
  keysPressed.delete(e.key.toLowerCase());
});

// Screenshot Capture
document.getElementById('btn-capture').addEventListener('click', () => {
  renderer.render(scene, camera);
  const dataUrl = renderer.domElement.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `smart-enterprise-3d-${currentZoneId}.png`;
  link.href = dataUrl;
  link.click();
});

// Presentation Mode
const btnPresent = document.getElementById('btn-present');
const btnExitPresent = document.getElementById('btn-exit-present');
function setPresentationMode(enabled) {
  document.body.classList.toggle('presentation-mode', enabled);
  btnExitPresent.classList.toggle('hidden', !enabled);
}
btnPresent.addEventListener('click', () => setPresentationMode(true));
btnExitPresent.addEventListener('click', () => setPresentationMode(false));
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setPresentationMode(false);
});

// Guided Tour Mode
const btnTour = document.getElementById('btn-tour');
function runTourStep() {
  if (!tourActive) return;
  const zoneId = TOUR_SEQUENCE[tourIndex];
  const zone = ENTERPRISE_ZONES[zoneId];
  selectZone(zoneId);
  tourStepEl.textContent = `${tourIndex + 1}/${TOUR_SEQUENCE.length}`;
  tourTextEl.textContent = zone.tourText;
  speakVi(zone.tourText);
  tourIndex = (tourIndex + 1) % TOUR_SEQUENCE.length;
}

btnTour.addEventListener('click', () => {
  if (tourActive) {
    stopTour();
  } else {
    stopScenario();
    tourActive = true;
    tourIndex = 0;
    btnTour.classList.add('active');
    tourBanner.classList.remove('hidden');
    runTourStep();
    tourTimer = setInterval(runTourStep, 5400);
  }
});

// Raycasting for clicking & hovering rooms in 3D
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

const roomHoverTooltip = document.getElementById('room-hover-tooltip');
const rhtTitleEl = document.getElementById('rht-title');
const rhtMetaEl = document.getElementById('rht-meta');

let lastMoveRaycast = 0;
renderer.domElement.addEventListener('pointermove', (e) => {
  const now = performance.now();
  if (now - lastMoveRaycast < 70) return;
  lastMoveRaycast = now;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (walkMode) {
    const floorHits = raycaster.intersectObject(complex.walkFloor, false);
    renderer.domElement.style.cursor = floorHits.length > 0 ? 'crosshair' : 'grab';
    hoveredZoneId = null;
    if (roomHoverTooltip) roomHoverTooltip.classList.add('hidden');
    return;
  }
  const hits = raycaster.intersectObjects(complex.interactables, false);
  const charHover = complex.characterInteractables?.length
    ? raycaster.intersectObjects(complex.characterInteractables, false)
    : [];
  if (hits.length > 0 || charHover.length > 0) {
    hoveredZoneId = hits.length > 0 ? hits[0].object.userData.zoneId : null;
    renderer.domElement.style.cursor = 'pointer';
  } else {
    hoveredZoneId = null;
    renderer.domElement.style.cursor = 'grab';
  }
  if (roomHoverTooltip) roomHoverTooltip.classList.add('hidden');
});

renderer.domElement.addEventListener('pointerleave', () => {
  hoveredZoneId = null;
  if (roomHoverTooltip) roomHoverTooltip.classList.add('hidden');
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (walkMode) {
    const floorHits = raycaster.intersectObject(complex.walkFloor, false);
    if (floorHits.length > 0) {
      const pt = floorHits[0].point;
      walkTarget = new THREE.Vector3(pt.x, 0.12, pt.z);
      complex.walkMarker.position.set(pt.x, 0.14, pt.z);
      complex.walkMarker.material.opacity = 0.9;
    }
    return;
  }

  // Check 3D Character Profile clicks first (Giám đốc, Phó Giám đốc & walking employees!)
  if (complex.characterInteractables?.length) {
    const charHits = raycaster.intersectObjects(complex.characterInteractables, false);
    if (charHits.length > 0 && charHits[0].object.userData.personProfile) {
      openPersonProfile(charHits[0].object.userData.personProfile);
      return;
    }
  }

  const hits = raycaster.intersectObjects(complex.interactables, false);
  if (hits.length > 0) {
    stopTour();
    stopScenario();
    const zoneId = hits[0].object.userData.zoneId;
    if (zoneId) {
      selectZone(zoneId);
      speakVi(ENTERPRISE_ZONES[zoneId].tourText);
    }
  }
});

// Initialize default UI
renderProposals();
selectZone('overview', { moveCamera: false });

// ============================================================================
// 7C. LABOPS DAILY EXECUTIVE BRIEF & QUICK QUERY CONSOLE
// ============================================================================
const labopsContentEl = document.getElementById('labops-content');
const labopsChipsEl = document.getElementById('labops-chips');
const labopsForm = document.getElementById('labops-form');
const labopsInput = document.getElementById('labops-input');
const labopsTerminal = document.getElementById('labops-terminal');
const labopsTermBody = document.getElementById('labops-term-body');
const labopsAlertBadge = document.getElementById('labops-alert-count');

function renderLabOpsBrief() {
  if (!labopsContentEl) return;
  const openIncs = labopsState.incidents.filter((i) => !i.resolved);
  const p0Count = openIncs.filter((i) => i.severity === 'P0').length;
  const onlineNodes = labopsState.trackOnline ? 2 : 1;
  const isCritical = openIncs.length > 0;

  if (labopsAlertBadge) {
    labopsAlertBadge.textContent = String(openIncs.length);
    labopsAlertBadge.style.display = openIncs.length > 0 ? 'inline-block' : 'none';
  }

  const ws = labopsState.nodes.workstation;
  const d24 = labopsState.delta24h;
  const overdueSsh = labopsState.slaCleared ? 0 : labopsState.ssh.overdue24h;

  labopsContentEl.innerHTML = `
    <div class="labops-header-card">
      <div class="labops-time">⏰ ${labopsState.summaryTime}</div>
      <div class="labops-sub">
        <strong>1. ${labopsState.title} — ${labopsState.briefTime}</strong><br/>
        👤 ${labopsState.recipient}<br/>
        🕒 Kỳ: ${labopsState.period}
      </div>
    </div>

    <div class="verdict-box ${isCritical ? 'critical' : 'healthy'}">
      <div class="verdict-title">2. VERDICT: ${isCritical ? 'CẢNH BÁO (CRITICAL)' : 'ỔN ĐỊNH (HEALTHY)'}</div>
      <div>• Cụm: <strong>${onlineNodes}/2 online</strong> | Sự cố đang mở: <strong>${openIncs.length}</strong> (P0: ${p0Count})</div>
      ${
        labopsState.trackOnline
          ? '<div>• Trạng thái kết nối: ✓ Đã xác minh tất cả máy chủ cụm.</div>'
          : '<div>• Thiếu dữ liệu: <strong>track: Node OFFLINE</strong> (Chưa xác minh kết nối từ xa)</div>'
      }
    </div>

    <div class="labops-block">
      <div class="labops-block-title">3. TÌNH TRẠNG MÁY CHỦ (WS & RACK)</div>
      <div class="node-row">
        <strong>track (aiotlab-rack)</strong>
        <span class="status-pill ${labopsState.trackOnline ? 'online' : 'offline'}">${labopsState.trackOnline ? 'ONLINE' : 'OFFLINE'}</span><br/>
        ${
          labopsState.trackOnline
            ? 'CPU 12% | RAM 44.2/256G | 2 GPU (22%, 61°C) | Disk 3.4/12TB'
            : 'CPU/RAM/GPU/Disk: N/A (mất kết nối)'
        }
      </div>
      <div class="node-row">
        <strong>workstation</strong>
        <span class="status-pill online">ONLINE</span><br/>
        CPU ${ws.cpu} | RAM ${ws.ram} | ${ws.gpu} | Disk ${ws.disk} | Jobs 8/0
      </div>
    </div>

    <div class="labops-block">
      <div class="labops-block-title">4. THAY ĐỔI 24H & SECURITY</div>
      <div>• So với 24h trước (${d24.samples}):<br/>
      CPU TB <strong>${d24.cpu}</strong> | RAM TB <strong>${d24.ram}</strong> | GPU TB <strong>${d24.gpu}</strong> | Disk <strong>${d24.disk}</strong></div>
      <div>• Repo mới clone: ${d24.repoCloned} | Cần kiểm duyệt: ${d24.pendingReview} | Training: <strong>${d24.training}</strong></div>
    </div>

    <div class="labops-block">
      <div class="labops-block-title">5. VIỆC CẦN ADMIN XỬ LÝ</div>
      ${labopsState.incidents
        .map(
          (inc, idx) => `
          <div class="inc-row ${inc.resolved ? 'resolved' : ''}">
            <span>${idx + 1}. <strong>[${inc.severity}][${inc.node}]</strong> ${inc.text}</span>
            ${
              inc.resolved
                ? '<span style="color:#4ade80;font-weight:700;">✓ Xong</span>'
                : `<button class="inc-btn" data-resolve="${inc.id}">Xử lý</button>`
            }
          </div>`
        )
        .join('')}
      <div style="margin-top:4px;color:var(--text-muted);font-size:10px;">
        • SSH: ${labopsState.ssh.pending} chờ | ${overdueSsh} quá hạn 24h | ${labopsState.ssh.expiringSoon} sắp hết hạn
      </div>
    </div>
  `;
}

function executeLabOpsQuery(rawCmd) {
  const res = runLabOpsCommand(rawCmd, labopsState);
  if (!res) {
    labopsTermBody.innerHTML = `<span style="color:#fca5a5;">Không nhận diện lệnh "${rawCmd}".</span> Thử: <code>xem ssh</code>, <code>xem canh bao</code>, <code>chi tiet ws</code>, <code>chi tiet rack</code>, <code>xem gpu</code>, <code>xem repo</code>, <code>xem jobs</code>, <code>bao cao 24h</code>.`;
    return;
  }
  const titleEl = labopsTerminal.querySelector('.term-title');
  if (titleEl) titleEl.textContent = `> ${rawCmd.toUpperCase()} — ${res.title}`;
  labopsTermBody.innerHTML = res.lines.map((l) => `<div>${l}</div>`).join('');

  if (res.zone) {
    selectZone(res.zone);
    const hlColor = !labopsState.trackOnline && res.zone === 'it' ? 0xef4444 : 0x00f5ff;
    customHighlights = { [res.zone]: hlColor };
  }
}

if (labopsChipsEl) {
  labopsChipsEl.innerHTML = LABOPS_QUICK_COMMANDS.map(
    (c) => `<button class="labops-chip" data-lcmd="${c}">${c}</button>`
  ).join('');
  labopsChipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.labops-chip');
    if (!btn) return;
    executeLabOpsQuery(btn.dataset.lcmd);
  });
}

if (labopsForm) {
  labopsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = labopsInput.value.trim();
    if (!val) return;
    executeLabOpsQuery(val);
    labopsInput.value = '';
  });
}

if (labopsContentEl) {
  labopsContentEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.inc-btn');
    if (!btn) return;
    const id = btn.dataset.resolve;
    const inc = labopsState.incidents.find((x) => x.id === id);
    if (!inc || inc.resolved) return;
    inc.resolved = true;

    if (id === 'inc-260542ac66' || id === 'node-track') {
      // Bringing aiotlab-rack back online resolves both track offline incidents
      labopsState.trackOnline = true;
      labopsState.incidents.forEach((x) => {
        if (x.node === 'track') x.resolved = true;
      });
      triggerEmployeeReply(
        'Phòng Công Nghệ & IT',
        'Đã khôi phục kết nối aiotlab-rack (track) — Cụm 2/2 ONLINE!',
        'Đã khôi phục kết nối máy chủ track thành công. Toàn bộ cụm 2 trên 2 máy chủ đã trực tuyến an toàn.',
        'it',
        { it: 0x22c55e, ai: 0x00f5ff },
        ['it', 'board']
      );
    } else if (id === 'mram-ssh-queue') {
      labopsState.slaCleared = true;
      triggerEmployeeReply(
        'LabOps Admin',
        'Đã dọn sạch 9 đơn SSH quá hạn SLA 24h!',
        'Đã xử lý xong 9 đơn SSH quá hạn SLA 24 giờ trên hàng đợi cụm máy chủ.',
        'it',
        { it: 0x00f5ff },
        ['it']
      );
    }
    renderLabOpsBrief();
    executeLabOpsQuery('xem canh bao');
  });
}

const btnLabops = document.getElementById('btn-labops');
if (btnLabops) {
  btnLabops.addEventListener('click', () => {
    infoDrawer.classList.remove('collapsed');
    drawerReopen.classList.add('hidden');
    switchTab('labops');
    selectZone('it');
    customHighlights = { it: labopsState.trackOnline ? 0x22c55e : 0xef4444 };
    executeLabOpsQuery('xem canh bao');
  });
}

renderLabOpsBrief();

// ============================================================================
// 7D. REAL ZALO BOT SERVER INTEGRATION & END-OF-DAY (17:00 ICT) REPORT
// ============================================================================
const ZALO_API_BASE = 'http://127.0.0.1:3001/api/zalo';
const zaloBotTokenInput = document.getElementById('zalo-bot-token');
const zaloChatIdInput = document.getElementById('zalo-chat-id');
const zaloAuto17Check = document.getElementById('zalo-auto-17');
const btnDetectChat = document.getElementById('btn-detect-chat');
const btnSendZaloBot = document.getElementById('btn-send-zalo-bot');
const btnEodZalo = document.getElementById('btn-eod-zalo');
const zaloPreviewEl = document.getElementById('zalo-preview');
const zaloStatusEl = document.getElementById('zalo-status');

// Load saved status from local Zalo Bot server
async function syncZaloBotStatus() {
  try {
    const r = await fetch(`${ZALO_API_BASE}/status`);
    if (!r.ok) return;
    const data = await r.json();
    if (zaloChatIdInput && data.chatId) zaloChatIdInput.value = data.chatId;
    if (zaloAuto17Check && typeof data.autoEnabled === 'boolean') zaloAuto17Check.checked = data.autoEnabled;
    if (zaloStatusEl && data.configured) {
      zaloStatusEl.textContent = `✓ Zalo Bot đã kết nối (Chat ID: ${data.chatId})${data.lastSentAt ? ` • Gửi gần nhất: ${data.lastSentAt}` : ''}`;
    }
  } catch {
    // Server offline fallback handled on send
  }
}
syncZaloBotStatus();

function buildEndOfDayZaloText() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const openIncs = labopsState.incidents.filter((i) => !i.resolved);
  const p0Count = openIncs.filter((i) => i.severity === 'P0').length;
  const approvedProps = proposals.filter((p) => p.approved);
  const ws = labopsState.nodes.workstation;
  const d24 = labopsState.delta24h;
  const overdueSsh = labopsState.slaCleared ? 0 : labopsState.ssh.overdue24h;

  const lines = [
    `SMART ENTERPRISE | BÁO CÁO NGÀY ${dd}/${mm}/${yyyy}`,
    `Kính gửi Giám đốc Hoàng Đức Anh`,
    `Phó Giám đốc Bùi Xuân Diệu • Tổng hợp tự động`,
    ``,
    `AI & Điều hành: ${commandLogs.length} lệnh chỉ đạo; ${approvedProps.length}/${proposals.length} đề xuất đã ký duyệt; 0 lỗi.`,
    `LabOps & Server: Cụm ${labopsState.trackOnline ? '2/2' : '1/2'} online (workstation ONLINE; track ${labopsState.trackOnline ? 'ONLINE' : 'OFFLINE'}); ${openIncs.length} sự cố mở (P0: ${p0Count}).`,
    `Tài nguyên WS: CPU ${ws.cpu} | RAM ${ws.ram} | ${ws.gpu} | Jobs 8/0.`,
    `Thay đổi 24h: CPU ${d24.cpu} | RAM ${d24.ram} | GPU ${d24.gpu} | Disk ${d24.disk} | SSH quá hạn: ${overdueSsh}.`,
    `Kinh doanh & Kho: Doanh thu 18.4 tỷ VNĐ (+19.2%); 412 đơn hàng; 12,680 SP (2 AGV).`,
    `Nhân sự & 3D: 148 nhân sự (FaceID 98.5%); Hiệu suất tổng hợp 98.8%.`,
    ``,
    `NHẬT KÝ CHỈ ĐẠO TRONG NGÀY:`,
    ...(commandLogs.length > 0
      ? commandLogs.slice(0, 6).map((c) => `• [${c.time}] (${c.dept}) ${c.text}`)
      : ['• Không có lệnh chỉ đạo phát sinh thêm trong phiên.']),
    ``,
    `Nguồn: Smart Enterprise 3D Digital Twin (nhật ký & mô phỏng nội bộ).`,
    `Đồng bộ cuối: ${dd}/${mm} ${hhmm}.`,
  ];

  return lines.join('\n');
}

async function triggerEndOfDayToZalo({ openZalo = false, sendViaBot = true } = {}) {
  timeSlider.value = '17';
  applyTimeOfDay(17);

  infoDrawer.classList.remove('collapsed');
  drawerReopen.classList.add('hidden');
  switchTab('labops');

  const summaryText = buildEndOfDayZaloText();
  if (zaloPreviewEl) zaloPreviewEl.textContent = summaryText;

  try {
    await navigator.clipboard.writeText(summaryText);
  } catch {
    // ignore clipboard error
  }

  if (sendViaBot) {
    if (zaloStatusEl) zaloStatusEl.textContent = '⏳ Đang gửi báo cáo qua Zalo Bot...';
    try {
      const resp = await fetch(`${ZALO_API_BASE}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botToken: zaloBotTokenInput?.value.trim() || '',
          chatId: zaloChatIdInput?.value.trim() || '',
          text: summaryText,
        }),
      });
      const data = await resp.json();
      if (data.ok) {
        if (zaloStatusEl) zaloStatusEl.textContent = `✓ Đã gửi báo cáo trực tiếp vào Zalo lúc ${data.sentAt}!`;
        tourStepEl.textContent = '🤖 Zalo Bot';
        tourTextEl.textContent = 'Đã gửi thành công Báo cáo cuối ngày vào Zalo của Giám đốc Hoàng Đức Anh!';
        tourBanner.classList.remove('hidden');
        speakVi('Đã gửi báo cáo tổng hợp cuối ngày trực tiếp vào Zalo của Giám đốc Hoàng Đức Anh thành công!', { force: true });
        return;
      }
      if (zaloStatusEl) zaloStatusEl.textContent = `⚠️ ${data.error || 'Chưa cấu hình Bot Token / Chat ID'}`;
    } catch {
      if (zaloStatusEl) zaloStatusEl.textContent = '⚠️ Chưa kết nối được Zalo Bot Server (cổng 3001). Đã copy sẵn báo cáo!';
    }
  }

  if (openZalo) {
    window.open('https://zalo.me/0377296933', '_blank', 'noopener');
    if (zaloStatusEl) zaloStatusEl.textContent = '✓ Đã copy báo cáo & mở Zalo (0377296933) — bấm Ctrl+V để gửi!';
  }
}

if (btnDetectChat) {
  btnDetectChat.addEventListener('click', async () => {
    const token = zaloBotTokenInput?.value.trim() || '';
    if (zaloStatusEl) zaloStatusEl.textContent = '🔍 Đang dò Chat ID từ tin nhắn mới nhất gửi tới Bot...';
    try {
      const resp = await fetch(`${ZALO_API_BASE}/detect-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botToken: token }),
      });
      const data = await resp.json();
      if (data.ok && data.chatId) {
        if (zaloChatIdInput) zaloChatIdInput.value = data.chatId;
        if (zaloStatusEl) {
          zaloStatusEl.textContent = `✓ Đã tìm thấy Chat ID: ${data.chatId}${data.senderName ? ` (${data.senderName})` : ''}! Bấm "Gửi qua Zalo Bot" ngay.`;
        }
      } else if (zaloStatusEl) {
        zaloStatusEl.textContent = `⚠️ ${data.error || 'Không tìm thấy Chat ID.'}`;
      }
    } catch {
      if (zaloStatusEl) zaloStatusEl.textContent = '⚠️ Không kết nối được Zalo Bot Server (http://127.0.0.1:3001).';
    }
  });
}

if (zaloAuto17Check) {
  zaloAuto17Check.addEventListener('change', () => {
    fetch(`${ZALO_API_BASE}/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        autoEnabled: zaloAuto17Check.checked,
        scheduleTime: '17:00',
        latestReportText: buildEndOfDayZaloText(),
      }),
    }).catch(() => {});
  });
}

if (btnSendZaloBot) {
  btnSendZaloBot.addEventListener('click', () => triggerEndOfDayToZalo({ openZalo: false, sendViaBot: true }));
}
if (btnEodZalo) {
  btnEodZalo.addEventListener('click', () => triggerEndOfDayToZalo({ openZalo: true, sendViaBot: false }));
}

// ============================================================================
// 7E. REAL 3D EMERGENCY MEETING (GĐ, PGĐ & HR WALK TO MEETING ROOM, SIT & TALK!)
// ============================================================================
const btnEmergencyMeeting = document.getElementById('btn-emergency-meeting');
const MEETING_DIALOGUE = [
  {
    speakerIdx: 0,
    speaker: 'GĐ Hoàng Đức Anh',
    bubble: 'Triệu tập họp khẩn: Rà soát tiến độ Q4 & sự cố LabOps!',
    speech: 'Chào các anh chị! Tôi triệu tập cuộc họp khẩn để rà soát tiến độ đơn hàng quý 4 và phương án xử lý sự cố máy chủ LabOps.',
  },
  {
    speakerIdx: 1,
    speaker: 'PGĐ Bùi Xuân Diệu',
    bubble: 'Hiệu suất 8 phòng đạt 98.8%, IT đang khôi phục node track!',
    speech: 'Thưa Giám đốc Hoàng Đức Anh, hiện 8 phòng ban đang đạt hiệu suất 98.8 phần trăm. Phòng IT đã khoanh vùng và đang khôi phục máy chủ track.',
  },
  {
    speakerIdx: 2,
    speaker: 'Trưởng Phòng Nhân Sự',
    bubble: 'Phòng Nhân Sự đã điều 2 chuyên viên hỗ trợ ca chiều!',
    speech: 'Báo cáo Giám đốc và Phó Giám đốc, Phòng Nhân Sự đã hoàn tất điều động thêm 2 chuyên viên hỗ trợ ca chiều cho Phòng Kinh Doanh và Phòng Kho.',
  },
  {
    speakerIdx: 0,
    speaker: 'GĐ Hoàng Đức Anh (Kết luận)',
    bubble: 'Rất tốt! Triển khai ngay & gửi tổng kết 17h vào Zalo!',
    speech: 'Rất tốt! Đề nghị các phòng triển khai ngay, đồng bộ qua Trung Tâm AI và gửi báo cáo tổng kết 17 giờ vào Zalo của tôi. Cảm ơn mọi người!',
  },
];

const emergencyMeeting = {
  phase: 'idle', // 'idle' | 'walking_in' | 'talking' | 'walking_out'
  turnIdx: 0,
  timer: null,
  activeSpeakerIdx: -1,
};

function runMeetingDialogueTurn() {
  if (emergencyMeeting.phase !== 'talking') return;
  const turn = MEETING_DIALOGUE[emergencyMeeting.turnIdx];
  if (!turn) {
    // Loop softly or stay seated ready to dismiss
    emergencyMeeting.activeSpeakerIdx = -1;
    clearInterval(emergencyMeeting.timer);
    tourStepEl.textContent = '✓ Đã thống nhất';
    tourTextEl.textContent = 'Cuộc họp khẩn đã kết thúc phần phát biểu — bấm lại "🚨 Họp khẩn cấp" để mọi người về phòng!';
    return;
  }

  emergencyMeeting.activeSpeakerIdx = turn.speakerIdx;
  const actor = complex.meetingActors?.[turn.speakerIdx];
  const pos = actor
    ? new THREE.Vector3(actor.person.position.x, actor.person.position.y + 2.35, actor.person.position.z)
    : new THREE.Vector3(9.8, 10.6, -11.8);

  if (complex.showCommandBubble) {
    complex.showCommandBubble(turn.speaker, turn.bubble, pos);
    bubbleTimer = 6.2;
  }
  tourStepEl.textContent = `Họp khẩn ${emergencyMeeting.turnIdx + 1}/${MEETING_DIALOGUE.length}`;
  tourTextEl.textContent = `${turn.speaker}: "${turn.bubble}"`;
  tourBanner.classList.remove('hidden');
  aiResponseText.innerHTML = `<strong>🚨 [Họp khẩn] ${turn.speaker}:</strong> ${turn.speech}`;
  speakVi(turn.speech, { force: true });

  emergencyMeeting.turnIdx++;
}

function startEmergencyMeeting() {
  if (!complex.meetingActors) return;
  if (emergencyMeeting.phase !== 'idle') {
    endEmergencyMeeting();
    return;
  }
  stopTour();
  stopScenario();
  clearInterval(emergencyMeeting.timer);

  emergencyMeeting.phase = 'walking_in';
  emergencyMeeting.turnIdx = 0;
  emergencyMeeting.activeSpeakerIdx = -1;
  if (btnEmergencyMeeting) btnEmergencyMeeting.classList.add('active');

  // Hide seated desk figures for Director & Deputy + 4 chairs they will occupy in Phòng Họp AI
  if (complex.directorDeskPerson) complex.directorDeskPerson.visible = false;
  if (complex.deputyDeskPerson) complex.deputyDeskPerson.visible = false;
  if (complex.meetingDefaultSeats) {
    [0, 1, 3, 5].forEach((i) => {
      if (complex.meetingDefaultSeats[i]) complex.meetingDefaultSeats[i].visible = false;
    });
  }

  complex.meetingActors.forEach((a) => {
    a.person.position.copy(a.homePos);
    a.person.visible = true;
    a.arrived = false;
    a.wpIdx = 0;
  });

  // Camera overview of Executive Avenue so you see GĐ, PGĐ & Dept Heads walking cleanly into 10. Phòng Họp AI!
  selectZone('meeting', { moveCamera: false });
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(2.0, 18.5, 6.5),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(3.5, 1.5, -14.2),
    progress: 0,
    duration: 1.0,
  };
  customHighlights = { director: 0xffb000, deputy: 0x00f5ff, meeting: 0x22c55e };
  activeRouteBoosts = ['director', 'deputy', 'meeting'];
  addCommandLog('Triệu tập Họp khẩn cấp', 'Ban Giám Đốc + Nhân Sự → Phòng Họp AI');

  tourStepEl.textContent = '🚨 Họp khẩn cấp';
  tourTextEl.textContent = 'Giám đốc Hoàng Đức Anh, Phó Giám đốc Bùi Xuân Diệu và nhân sự đang đi qua cầu kính Tầng 3 vào Phòng Họp AI!';
  tourBanner.classList.remove('hidden');
  speakVi('Triệu tập họp khẩn cấp! Giám đốc Hoàng Đức Anh, Phó Giám đốc Bùi Xuân Diệu và đại diện Phòng Nhân Sự đang di chuyển vào Phòng Họp AI.', { force: true });
}

function endEmergencyMeeting() {
  if (!complex.meetingActors || emergencyMeeting.phase === 'idle') return;
  clearInterval(emergencyMeeting.timer);
  emergencyMeeting.phase = 'walking_out';
  emergencyMeeting.activeSpeakerIdx = -1;
  if (btnEmergencyMeeting) btnEmergencyMeeting.classList.remove('active');

  complex.meetingActors.forEach((a) => {
    a.person.position.y = a.homePos.y;
    a.arrived = false;
    a.wpIdx = 0;
    a.pathOut = [...(a.pathIn || []).slice(0, -1).reverse(), a.homePos];
  });
  tourStepEl.textContent = '✓ Tan họp';
  tourTextEl.textContent = 'Ban Giám Đốc và nhân sự đang trở về phòng làm việc!';
  tourBanner.classList.remove('hidden');
  speakVi('Cuộc họp khẩn đã kết thúc. Ban Giám Đốc và nhân sự đang quay về phòng làm việc.', { force: true });
}

if (btnEmergencyMeeting) {
  btnEmergencyMeeting.addEventListener('click', () => startEmergencyMeeting());
}

// ============================================================================
// 7E. HEATMAP MODE & LIVE 2D TACTICAL MINIMAP (VISUAL POLISH)
// ============================================================================
let heatmapMode = false;
let minimapFloor = 'all';
let hoveredMinimapRoom = null;

const btnHeatmap = document.getElementById('btn-heatmap');
const heatmapLegend = document.getElementById('heatmap-legend');
const heatmapHotLabel = document.getElementById('heatmap-hot-label');
const minimapWidget = document.getElementById('minimap-widget');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;
const minimapHoverEl = document.getElementById('minimap-hover');
const minimapCollapseBtn = document.getElementById('minimap-collapse');
const minimapFloorBtns = document.querySelectorAll('.mm-floor');

const ZONE_BASE_LOAD = {
  director: 76,
  deputy: 74,
  meeting: 58,
  hr: 68,
  accounting: 72,
  marketing: 79,
  it: 80,
  sales: 89,
  warehouse: 86,
  reception: 61,
  ai: 84,
  campus: 54,
};

const ZONE_SHORT_LABELS = {
  director: 'Phòng Giám Đốc',
  deputy: 'Phòng Phó GĐ',
  meeting: 'Phòng Họp AI',
  hr: 'Phòng Nhân Sự',
  accounting: 'Phòng Kế Toán',
  marketing: 'Phòng Marketing',
  it: 'Phòng IT & Server',
  sales: 'Phòng Kinh Doanh',
  warehouse: 'Phòng Kho & AGV',
  reception: 'Sảnh Lễ Tân VIP',
  ai: 'Trung Tâm AI',
  campus: 'Khuôn Viên & EV',
};

function getZoneHeatmapLoad(zId) {
  let load = ZONE_BASE_LOAD[zId] ?? 65;
  if (zId === 'it' && !labopsState.trackOnline) load = 96;
  if (zId === 'meeting' && emergencyMeeting.phase !== 'idle') load = 93;
  if (zId === 'warehouse' && activeRouteBoosts.includes('warehouse')) load = 94;
  if (staffWorkSpeed === 0 && zId !== 'it' && zId !== 'ai') {
    load = Math.max(22, Math.round(load * 0.38));
  } else if (staffWorkSpeed > 1.3) {
    load = Math.min(98, Math.round(load + 7));
  }
  return load;
}

function getHeatmapHex(load) {
  if (load > 92) return 0xef4444;
  if (load >= 85) return 0xf59e0b;
  if (load >= 65) return 0x00f5ff;
  return 0x22c55e;
}

function getHeatmapCss(load) {
  if (load > 92) return '#ef4444';
  if (load >= 85) return '#f59e0b';
  if (load >= 65) return '#00f5ff';
  return '#22c55e';
}

function updateHeatmapHotLabel() {
  if (!heatmapHotLabel) return;
  let maxId = 'it';
  let maxVal = -1;
  Object.keys(ZONE_BASE_LOAD).forEach((zId) => {
    const v = getZoneHeatmapLoad(zId);
    if (v > maxVal) {
      maxVal = v;
      maxId = zId;
    }
  });
  heatmapHotLabel.textContent = `Nóng nhất: ${ZONE_SHORT_LABELS[maxId] || maxId} (${maxVal}%)`;
}

if (btnHeatmap) {
  btnHeatmap.addEventListener('click', () => {
    heatmapMode = !heatmapMode;
    btnHeatmap.classList.toggle('active', heatmapMode);
    if (heatmapLegend) heatmapLegend.classList.toggle('hidden', !heatmapMode);
    if (heatmapMode) {
      updateHeatmapHotLabel();
      aiResponseText.innerHTML =
        '<strong>🌡️ Đã bật Bản đồ nhiệt hiệu suất 3D:</strong> Màu sắc từng phòng ban phản ánh mức tải vận hành trực tiếp (Xanh: ổn định, Cyan: tối ưu, Cam: cao tải, Đỏ: cảnh báo).';
    }
  });
}

  // 2D Tactical Minimap layout matching the Octagonal 3-Story Building
const MINIMAP_ROOMS = [
  { id: 'director', code: 'GĐ', floor: '3', x: -10.6, z: -11.8, w: 7.4, d: 6.2, color: '#fbbf24' },
  { id: 'deputy', code: 'PGĐ', floor: '3', x: -2.4, z: -11.8, w: 7.4, d: 6.2, color: '#38bdf8' },
  { id: 'meeting', code: 'HỌP', floor: '3', x: 9.8, z: -11.8, w: 8.6, d: 6.2, color: '#a78bfa' },
  { id: 'hr', code: 'NS', floor: '2', x: -13.0, z: -3.6, w: 8.2, d: 6.2, color: '#38bdf8' },
  { id: 'accounting', code: 'KT', floor: '2', x: -13.0, z: 3.2, w: 8.2, d: 6.2, color: '#34d399' },
  { id: 'marketing', code: 'MKT', floor: '2', x: -11.4, z: 9.8, w: 8.2, d: 6.2, color: '#f472b6' },
  { id: 'it', code: 'IT', floor: '2', x: 12.6, z: -3.2, w: 8.4, d: 7.0, color: '#60a5fa' },
  { id: 'sales', code: 'KD', floor: '1', x: 9.2, z: 3.8, w: 8.2, d: 5.4, color: '#38bdf8' },
  { id: 'reception', code: 'SẢNH', floor: '1', x: -1.4, z: 11.4, w: 9.2, d: 6.2, color: '#22d3ee' },
  { id: 'warehouse', code: 'KHO', floor: '1', x: 12.0, z: 12.4, w: 9.0, d: 7.8, color: '#fb923c' },
  { id: 'campus', code: 'EV', floor: '1', x: 0.5, z: 24.5, w: 14.0, d: 5.0, color: '#4ade80' },
  { id: 'ai', code: 'AI', floor: 'all', x: 0.0, z: -3.2, r: 3.6, color: '#00f5ff' },
];

function worldToMinimap(wx, wz) {
  const cw = minimapCanvas ? minimapCanvas.width : 210;
  const ch = minimapCanvas ? minimapCanvas.height : 156;
  const mx = ((wx + 21) / 42) * (cw - 16) + 8;
  const my = ((wz + 17.5) / 46.5) * (ch - 14) + 7;
  return { x: mx, y: my };
}

function getVisibleMinimapRooms() {
  if (minimapFloor === 'all') return MINIMAP_ROOMS;
  return MINIMAP_ROOMS.filter((r) => r.floor === minimapFloor || r.floor === 'all');
}

function drawMinimap(elapsed) {
  if (!minimapCtx || !minimapCanvas || minimapWidget?.classList.contains('collapsed')) return;
  const cw = minimapCanvas.width;
  const ch = minimapCanvas.height;
  minimapCtx.clearRect(0, 0, cw, ch);

  // Subtle tactical grid
  minimapCtx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
  minimapCtx.lineWidth = 1;
  for (let gx = 20; gx < cw; gx += 26) {
    minimapCtx.beginPath();
    minimapCtx.moveTo(gx, 0);
    minimapCtx.lineTo(gx, ch);
    minimapCtx.stroke();
  }
  for (let gy = 20; gy < ch; gy += 26) {
    minimapCtx.beginPath();
    minimapCtx.moveTo(0, gy);
    minimapCtx.lineTo(cw, gy);
    minimapCtx.stroke();
  }

  // Octagonal building perimeter outline
  minimapCtx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const pt = worldToMinimap(Math.cos(a) * 20.2, Math.sin(a) * 20.2);
    if (i === 0) minimapCtx.moveTo(pt.x, pt.y);
    else minimapCtx.lineTo(pt.x, pt.y);
  }
  minimapCtx.strokeStyle = 'rgba(0, 245, 255, 0.28)';
  minimapCtx.lineWidth = 1.2;
  minimapCtx.stroke();

  // Draw visible rooms
  const rooms = getVisibleMinimapRooms();
  rooms.forEach((rm) => {
    const isSelected = currentZoneId === rm.id;
    const isHovered = hoveredMinimapRoom === rm.id;
    const baseCol = heatmapMode ? getHeatmapCss(getZoneHeatmapLoad(rm.id)) : rm.color;

    if (rm.r) {
      const c = worldToMinimap(rm.x, rm.z);
      const rad = (rm.r / 42) * (cw - 16);
      minimapCtx.beginPath();
      minimapCtx.arc(c.x, c.y, rad, 0, Math.PI * 2);
      minimapCtx.fillStyle = isSelected || isHovered ? 'rgba(0, 245, 255, 0.36)' : 'rgba(0, 245, 255, 0.16)';
      minimapCtx.fill();
      minimapCtx.strokeStyle = baseCol;
      minimapCtx.lineWidth = isSelected || isHovered ? 2 : 1.2;
      minimapCtx.stroke();

      minimapCtx.fillStyle = '#ffffff';
      minimapCtx.font = '800 8.5px "Be Vietnam Pro", sans-serif';
      minimapCtx.textAlign = 'center';
      minimapCtx.textBaseline = 'middle';
      minimapCtx.fillText(rm.code, c.x, c.y);
    } else {
      const tl = worldToMinimap(rm.x - rm.w / 2, rm.z - rm.d / 2);
      const br = worldToMinimap(rm.x + rm.w / 2, rm.z + rm.d / 2);
      const rw = br.x - tl.x;
      const rh = br.y - tl.y;

      minimapCtx.fillStyle = heatmapMode
        ? `${baseCol}44`
        : isSelected
        ? 'rgba(0, 245, 255, 0.28)'
        : isHovered
        ? 'rgba(56, 189, 248, 0.22)'
        : 'rgba(15, 34, 64, 0.62)';
      minimapCtx.strokeStyle = isSelected || isHovered ? '#ffffff' : baseCol;
      minimapCtx.lineWidth = isSelected || isHovered ? 1.8 : 1;
      minimapCtx.beginPath();
      minimapCtx.roundRect(tl.x, tl.y, rw, rh, 3);
      minimapCtx.fill();
      minimapCtx.stroke();

      minimapCtx.fillStyle = '#e2e8f0';
      minimapCtx.font = '700 8px "Be Vietnam Pro", sans-serif';
      minimapCtx.textAlign = 'center';
      minimapCtx.textBaseline = 'middle';
      minimapCtx.fillText(rm.code, tl.x + rw / 2, tl.y + rh / 2);
    }
  });

  // Live AGV Robot dots (orange)
  if (complex.agvList && (minimapFloor === 'all' || minimapFloor === '1')) {
    minimapCtx.fillStyle = '#fb923c';
    complex.agvList.forEach((a) => {
      const p = worldToMinimap(a.mesh.position.x, a.mesh.position.z);
      minimapCtx.beginPath();
      minimapCtx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      minimapCtx.fill();
    });
  }

  // Live Roaming Staff dots (green)
  if (complex.roamingStaff) {
    minimapCtx.fillStyle = '#4ade80';
    complex.roamingStaff.forEach((s) => {
      const p = worldToMinimap(s.person.position.x, s.person.position.z);
      minimapCtx.beginPath();
      minimapCtx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
      minimapCtx.fill();
    });
  }

  // Live PGĐ Bùi Xuân Diệu dot (cyan pulsing — Floor 3 Phòng PGĐ)
  let pgdX = -2.4;
  let pgdZ = -11.8;
  if (emergencyMeeting.phase !== 'idle' && complex.meetingActors?.[1]) {
    pgdX = complex.meetingActors[1].person.position.x;
    pgdZ = complex.meetingActors[1].person.position.z;
  }
  const pgdPt = worldToMinimap(pgdX, pgdZ);
  minimapCtx.fillStyle = '#38bdf8';
  minimapCtx.beginPath();
  minimapCtx.arc(pgdPt.x, pgdPt.y, 3.4, 0, Math.PI * 2);
  minimapCtx.fill();

  // Live GĐ Hoàng Đức Anh dot (gold pulsing — Floor 3 Phòng GĐ or walking avatar)
  let gdX = -10.6;
  let gdZ = -11.8;
  if (walkMode && complex.playerAvatar) {
    gdX = complex.playerAvatar.position.x;
    gdZ = complex.playerAvatar.position.z;
  } else if (emergencyMeeting.phase !== 'idle' && complex.meetingActors?.[0]) {
    gdX = complex.meetingActors[0].person.position.x;
    gdZ = complex.meetingActors[0].person.position.z;
  }
  const gdPt = worldToMinimap(gdX, gdZ);
  const pulseR = 4.2 + Math.sin(elapsed * 5) * 1.4;
  minimapCtx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
  minimapCtx.lineWidth = 1.2;
  minimapCtx.beginPath();
  minimapCtx.arc(gdPt.x, gdPt.y, pulseR, 0, Math.PI * 2);
  minimapCtx.stroke();
  minimapCtx.fillStyle = '#fbbf24';
  minimapCtx.beginPath();
  minimapCtx.arc(gdPt.x, gdPt.y, 3.6, 0, Math.PI * 2);
  minimapCtx.fill();
}

function hitTestMinimap(clientX, clientY) {
  if (!minimapCanvas) return null;
  const rect = minimapCanvas.getBoundingClientRect();
  const mx = ((clientX - rect.left) / rect.width) * minimapCanvas.width;
  const my = ((clientY - rect.top) / rect.height) * minimapCanvas.height;
  const rooms = getVisibleMinimapRooms();
  // Check circular AI core first, then rectangles in reverse order (topmost drawn)
  for (let i = rooms.length - 1; i >= 0; i--) {
    const rm = rooms[i];
    if (rm.r) {
      const c = worldToMinimap(rm.x, rm.z);
      const rad = (rm.r / 42) * (minimapCanvas.width - 16);
      if (Math.hypot(mx - c.x, my - c.y) <= rad + 2) return rm;
    } else {
      const tl = worldToMinimap(rm.x - rm.w / 2, rm.z - rm.d / 2);
      const br = worldToMinimap(rm.x + rm.w / 2, rm.z + rm.d / 2);
      if (mx >= tl.x && mx <= br.x && my >= tl.y && my <= br.y) return rm;
    }
  }
  return null;
}

if (minimapCanvas) {
  minimapCanvas.addEventListener('mousemove', (e) => {
    const hit = hitTestMinimap(e.clientX, e.clientY);
    hoveredMinimapRoom = hit ? hit.id : null;
    if (minimapHoverEl) {
      if (hit) {
        const load = getZoneHeatmapLoad(hit.id);
        minimapHoverEl.textContent = `${ZONE_SHORT_LABELS[hit.id] || hit.id} • Tải ${load}%`;
      } else {
        minimapHoverEl.textContent = 'Nhấp phòng để nhảy camera';
      }
    }
  });

  minimapCanvas.addEventListener('mouseleave', () => {
    hoveredMinimapRoom = null;
    if (minimapHoverEl) minimapHoverEl.textContent = 'Nhấp phòng để nhảy camera';
  });

  minimapCanvas.addEventListener('click', (e) => {
    const hit = hitTestMinimap(e.clientX, e.clientY);
    if (hit) {
      selectZone(hit.id);
    }
  });
}

minimapFloorBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    minimapFloor = btn.dataset.floor || 'all';
    minimapFloorBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

if (minimapCollapseBtn && minimapWidget) {
  minimapCollapseBtn.addEventListener('click', () => {
    const collapsed = minimapWidget.classList.toggle('collapsed');
    minimapCollapseBtn.textContent = collapsed ? '+' : '—';
  });
}

// ============================================================================
// 7F. EMPLOYEE PAYROLL & SALARY DISBURSEMENT (TRẢ LƯƠNG NHÂN VIÊN)
// ============================================================================
const PAYROLL_DEPTS = [
  { id: 'director', name: 'Ban Giám Đốc (GĐ & PGĐ)', staff: 2, base: 185000000, kpi: '+15%', paid: false },
  { id: 'sales', name: 'Phòng Kinh Doanh', staff: 9, base: 295000000, kpi: '+15%', paid: false },
  { id: 'it', name: 'Phòng IT & Server', staff: 7, base: 260000000, kpi: '+12%', paid: false },
  { id: 'warehouse', name: 'Phòng Kho & AGV', staff: 8, base: 215000000, kpi: '+10%', paid: false },
  { id: 'marketing', name: 'Phòng Marketing', staff: 6, base: 175000000, kpi: '+12%', paid: false },
  { id: 'accounting', name: 'Phòng Kế Toán', staff: 5, base: 145000000, kpi: '+10%', paid: false },
  { id: 'hr', name: 'Phòng Nhân Sự', staff: 5, base: 135000000, kpi: '+10%', paid: false },
  { id: 'reception', name: 'Sảnh Lễ Tân VIP', staff: 3, base: 75000000, kpi: '+8%', paid: false },
];

let payrollBonusEnabled = false;
let payrollDisbursing = false;
let payrollLastPaidBannerTimer = 0;

const payrollListEl = document.getElementById('payroll-list');
const payrollTotalEl = document.getElementById('payroll-total');
const payrollStatusPill = document.getElementById('payroll-status-pill');
const payrollBonusToggle = document.getElementById('payroll-bonus-toggle');
const btnPayAll = document.getElementById('btn-pay-all');
const btnPayrollReset = document.getElementById('btn-payroll-reset');
const btnPayrollZalo = document.getElementById('btn-payroll-zalo');
const btnPayrollScenario = document.getElementById('btn-payroll-scenario');

function formatVnd(amount) {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

function getDeptAmount(dept) {
  return payrollBonusEnabled ? Math.round(dept.base * 1.1) : dept.base;
}

function getTotalPayroll() {
  return PAYROLL_DEPTS.reduce((sum, d) => sum + getDeptAmount(d), 0);
}

function renderPayroll() {
  if (!payrollListEl) return;
  const total = getTotalPayroll();
  if (payrollTotalEl) payrollTotalEl.textContent = formatVnd(total);

  const paidCount = PAYROLL_DEPTS.filter((d) => d.paid).length;
  const allPaid = paidCount === PAYROLL_DEPTS.length;

  if (payrollStatusPill) {
    payrollStatusPill.classList.remove('unpaid', 'paying', 'paid');
    if (payrollDisbursing) {
      payrollStatusPill.classList.add('paying');
      payrollStatusPill.textContent = `Đang chuyển (${paidCount}/${PAYROLL_DEPTS.length})`;
    } else if (allPaid) {
      payrollStatusPill.classList.add('paid');
      payrollStatusPill.textContent = '✓ Đã chi trả 45/45 NS';
    } else {
      payrollStatusPill.classList.add('unpaid');
      payrollStatusPill.textContent = paidCount > 0 ? `Đã trả ${paidCount}/${PAYROLL_DEPTS.length}` : 'Chờ GĐ duyệt';
    }
  }

  if (btnPayAll) {
    btnPayAll.disabled = allPaid || payrollDisbursing;
    btnPayAll.textContent = allPaid
      ? '✅ Đã hoàn tất trả lương Tháng 12'
      : payrollDisbursing
      ? '⚡ Đang chuyển khoản qua Phòng Kế Toán & AI...'
      : '💳 GĐ Duyệt & Trả Lương Toàn Công Ty';
  }

  payrollListEl.innerHTML = PAYROLL_DEPTS.map((d) => {
    const amt = getDeptAmount(d);
    return `
      <div class="payroll-row ${d.paid ? 'paid' : ''}">
        <div class="payroll-dept-info">
          <span class="payroll-dept-name">${d.name}</span>
          <span class="payroll-dept-meta">${d.staff} nhân sự • KPI ${d.kpi}</span>
        </div>
        <div class="payroll-dept-right">
          <span class="payroll-amount">${Math.round(amt / 1000000)} Tr</span>
          ${
            d.paid
              ? '<span class="payroll-paid-tag">✓ Đã trả</span>'
              : `<button class="payroll-mini-btn" data-pay-dept="${d.id}">Trả</button>`
          }
        </div>
      </div>
    `;
  }).join('');
}

function paySingleDept(deptId) {
  const dept = PAYROLL_DEPTS.find((d) => d.id === deptId);
  if (!dept || dept.paid) return;
  dept.paid = true;
  renderPayroll();
  const amtStr = formatVnd(getDeptAmount(dept));
  selectZone(dept.id);
  customHighlights = { [dept.id]: 0xfbbf24, accounting: 0x22c55e, ai: 0x00f5ff };
  activeRouteBoosts = [dept.id, 'accounting'];
  syncBoostTimer = 2.8;
  payrollLastPaidBannerTimer = 8;
  addCommandLog(`Trả lương ${dept.name}`, amtStr);
  if (complex.showCommandBubble) {
    complex.showCommandBubble(
      `💰 Chi trả lương • ${dept.name}`,
      `Đã chuyển ${amtStr} cho ${dept.staff} nhân sự!`,
      new THREE.Vector3(0, 10.2, -3.2)
    );
    bubbleTimer = 4.2;
  }
  speakVi(`Giám đốc Hoàng Đức Anh đã chi trả lương thành công cho ${dept.name}.`, { force: true });
}

function payAllSalaries(rawText = 'GĐ Hoàng Đức Anh duyệt trả lương toàn công ty') {
  switchTab('approvals');
  if (infoDrawer) infoDrawer.classList.remove('collapsed');
  if (drawerReopen) drawerReopen.classList.add('hidden');

  const unpaid = PAYROLL_DEPTS.filter((d) => !d.paid);
  if (unpaid.length === 0) {
    tourStepEl.textContent = '💰 Quỹ lương T12';
    tourTextEl.textContent = 'Toàn bộ 45/45 nhân sự đã nhận lương Tháng 12. Bấm "Kỳ lương mới" để tạo đợt chi mới!';
    tourBanner.classList.remove('hidden');
    return;
  }

  stopTour();
  stopScenario();
  payrollDisbursing = true;
  renderPayroll();

  // Frame overview so user watches gold salary waves flow from GĐ -> Kế toán -> AI -> All Departments!
  selectZone('overview');
  customHighlights = { director: 0xfbbf24, accounting: 0xfbbf24, ai: 0x00f5ff };
  activeRouteBoosts = ['director', 'accounting', 'hr', 'it', 'sales', 'marketing', 'warehouse', 'reception'];
  syncBoostTimer = 5.0;
  staffWorkSpeed = 1.9;
  agvSpeedMult = 1.6;
  setWorkStatusUI('boosted');

  tourStepEl.textContent = '💰 Đang chi trả lương';
  tourTextEl.textContent = 'GĐ Hoàng Đức Anh ký duyệt → Phòng Kế Toán & AI đang chuyển lương cho 45 nhân sự...';
  tourBanner.classList.remove('hidden');

  unpaid.forEach((dept, i) => {
    setTimeout(() => {
      dept.paid = true;
      customHighlights = {
        ...customHighlights,
        [dept.id]: 0x22c55e,
        director: 0xfbbf24,
        accounting: 0xfbbf24,
      };
      renderPayroll();

      if (i === unpaid.length - 1) {
        payrollDisbursing = false;
        payrollLastPaidBannerTimer = 14;
        renderPayroll();

        const totalStr = formatVnd(getTotalPayroll());
        const totalBil = (getTotalPayroll() / 1e9).toFixed(3);
        addCommandLog(rawText, `Đã trả lương 45/45 NS (${totalStr})`);
        if (complex.showCommandBubble) {
          complex.showCommandBubble(
            '💰 HOÀN TẤT CHI TRẢ LƯƠNG T12',
            `Đã chuyển ${totalStr} cho 45/45 nhân sự!`,
            new THREE.Vector3(0, 12.2, -3.2)
          );
          bubbleTimer = 6.5;
        }
        tourStepEl.textContent = '✅ Đã trả lương xong';
        tourTextEl.textContent = `Hoàn tất chi trả ${totalStr} cho toàn bộ 45 nhân sự ở 8 phòng ban!`;
        aiResponseText.innerHTML = `<strong>💰 Đã hoàn tất chi trả lương Tháng 12/2026:</strong> Giám đốc <strong>Hoàng Đức Anh</strong> đã phê duyệt chuyển tổng cộng <strong>${totalStr}</strong>${
          payrollBonusEnabled ? ' (đã gồm +10% thưởng nóng AI KPI)' : ''
        } qua Phòng Kế Toán & Trung tâm AI tới 45/45 nhân sự.`;
        speakVi(
          `Giám đốc Hoàng Đức Anh đã phê duyệt chi trả lương tháng 12 tổng cộng ${totalBil} tỷ đồng qua phòng kế toán và trung tâm AI. Toàn bộ 45 nhân sự ở 8 phòng ban đã nhận lương thành công!`,
          { force: true }
        );
      }
    }, 340 * (i + 1));
  });
}

async function sendPayrollToZalo() {
  const totalStr = formatVnd(getTotalPayroll());
  const paidCount = PAYROLL_DEPTS.filter((d) => d.paid).length;
  const lines = [
    '💰 SMART ENTERPRISE 3D | BẢNG LƯƠNG THÁNG 12/2026',
    '👤 Phê duyệt: GĐ Hoàng Đức Anh • PGĐ Bùi Xuân Diệu',
    `💵 Tổng quỹ lương: ${totalStr}${payrollBonusEnabled ? ' (Gồm +10% thưởng KPI)' : ''}`,
    `📊 Trạng thái: ${paidCount}/${PAYROLL_DEPTS.length} phòng ban đã chi trả (45 nhân sự)`,
    '',
    ...PAYROLL_DEPTS.map(
      (d) => `• ${d.name} (${d.staff} NS): ${formatVnd(getDeptAmount(d))} — ${d.paid ? '✓ Đã trả' : 'Chờ duyệt'}`
    ),
  ].join('\n');

  try {
    const res = await fetch(`${ZALO_API_BASE}/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        botToken: zaloBotTokenInput?.value.trim() || '',
        chatId: zaloChatIdInput?.value.trim() || '',
        text: lines,
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      tourStepEl.textContent = '📲 Zalo Bot';
      tourTextEl.textContent = 'Đã gửi Bảng lương Tháng 12 trực tiếp vào Zalo của GĐ Hoàng Đức Anh!';
      tourBanner.classList.remove('hidden');
      return;
    }
  } catch {
    // Fallback to copying + opening Zalo
  }
  try {
    await navigator.clipboard.writeText(lines);
  } catch {
    // ignore
  }
  tourStepEl.textContent = '📲 Bảng lương Zalo';
  tourTextEl.textContent = 'Đã sao chép bảng lương! Mở Zalo (0377296933) để dán hoặc kết nối Bot ở tab LabOps.';
  tourBanner.classList.remove('hidden');
}

if (payrollListEl) {
  payrollListEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pay-dept]');
    if (!btn) return;
    paySingleDept(btn.dataset.payDept);
  });
}

if (payrollBonusToggle) {
  payrollBonusToggle.addEventListener('change', () => {
    payrollBonusEnabled = payrollBonusToggle.checked;
    renderPayroll();
  });
}

if (btnPayAll) {
  btnPayAll.addEventListener('click', () => payAllSalaries('GĐ duyệt trả lương toàn công ty'));
}

if (btnPayrollScenario) {
  btnPayrollScenario.addEventListener('click', () => payAllSalaries('Kịch bản Trả lương nhân viên'));
}

if (btnPayrollReset) {
  btnPayrollReset.addEventListener('click', () => {
    payrollDisbursing = false;
    PAYROLL_DEPTS.forEach((d) => {
      d.paid = false;
    });
    customHighlights = null;
    activeRouteBoosts = [];
    renderPayroll();
  });
}

if (btnPayrollZalo) {
  btnPayrollZalo.addEventListener('click', () => sendPayrollToZalo());
}

renderPayroll();

// ============================================================================
// 7G. QUICK ZONE CLUSTER BAR (OPEN 12-ROOM SINGLE-LEVEL CAMPUS)
// ============================================================================
const clusterBtns = document.querySelectorAll('[data-cluster]');
const CLUSTER_CAMERAS = {
  all: { pos: [-21, 27, 36], target: [0, 4.2, -1.5] },
  exec: { pos: [-2, 14.8, 3.5], target: [0, 9.2, -11.8] },
  tech: { pos: [-2, 13.5, 16], target: [-2, 5.2, 2.0] },
  ops: { pos: [2, 10.5, 22], target: [4, 1.5, 8.0] },
  campus: { pos: [-6, 16, 44], target: [0.5, 0.5, 24] },
};

clusterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.cluster || 'all';
    clusterBtns.forEach((b) => b.classList.toggle('active', b === btn));
    const camCfg = CLUSTER_CAMERAS[key] || CLUSTER_CAMERAS.all;
    camTween = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...camCfg.pos),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...camCfg.target),
      progress: 0,
      duration: 0.95,
    };
  });
});

const btnCinematic = document.getElementById('btn-cinematic');
if (btnCinematic) {
  btnCinematic.addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    controls.autoRotateSpeed = 0.85;
    btnCinematic.classList.toggle('active', controls.autoRotate);
    if (controls.autoRotate) {
      camTween = null;
    }
  });
}

// Zen View Toggle (hide Left Rail, Right Drawer & Minimap for ultra-clean 3D view while keeping Bottom Dock!)
const btnZenView = document.getElementById('btn-zen-view');
if (btnZenView) {
  btnZenView.addEventListener('click', () => {
    const isZen = document.body.classList.toggle('zen-mode');
    btnZenView.classList.toggle('active', isZen);
  });
}

// Live Activity Ticker Strip
const liveTickerText = document.getElementById('live-ticker-text');
const TICKER_MESSAGES = [
  '⚡ AI Core đang đồng bộ 10 luồng dữ liệu quang (18 ms) • Hiệu suất 98.8%',
  '👤 Khách VIP vừa check-in qua cổng AI FaceID Sảnh Lễ Tân (< 1.4 giây)',
  '🤖 2 Robot AGV & băng chuyền laser Phòng Kho đang xử lý đơn hàng #412',
  '🏛️ Ban Giám Đốc: GĐ Hoàng Đức Anh & PGĐ Bùi Xuân Diệu đang trực tuyến Tầng 3',
  '💰 Quỹ lương Tháng 12/2026 (1.485 tỷ / 45 NS) sẵn sàng duyệt tại tab Duyệt & Lương',
  '📋 Nhấp trực tiếp vào GĐ, PGĐ hoặc nhân viên 3D để xem hồ sơ & giao việc ngay!',
];
let tickerIdx = 0;
if (liveTickerText) {
  setInterval(() => {
    tickerIdx = (tickerIdx + 1) % TICKER_MESSAGES.length;
    liveTickerText.textContent = TICKER_MESSAGES[tickerIdx];
  }, 5500);
}

// Clickable 3D Character Profile Card
const personProfileCard = document.getElementById('person-profile-card');
const ppcRole = document.getElementById('ppc-role');
const ppcName = document.getElementById('ppc-name');
const ppcDept = document.getElementById('ppc-dept');
const ppcTask = document.getElementById('ppc-task');
const ppcSalary = document.getElementById('ppc-salary');
const ppcClose = document.getElementById('ppc-close');
const ppcCallReport = document.getElementById('ppc-call-report');
const ppcFocusRoom = document.getElementById('ppc-focus-room');
let activePersonProfile = null;

function openPersonProfile(profile) {
  if (!personProfileCard || !profile) return;
  activePersonProfile = profile;
  if (ppcRole) ppcRole.textContent = profile.role;
  if (ppcName) ppcName.textContent = profile.name;
  if (ppcDept) ppcDept.textContent = profile.dept;
  if (ppcTask) ppcTask.textContent = profile.task;
  if (ppcSalary) ppcSalary.textContent = profile.salary;

  // Never show "Gọi lên báo cáo" on Giám đốc Hoàng Đức Anh himself!
  if (ppcCallReport) {
    if (profile.isDirector) {
      ppcCallReport.textContent = '🚨 Triệu tập họp khẩn';
    } else if (profile.isDeputy) {
      ppcCallReport.textContent = '🚨 Vào họp cùng GĐ';
    } else {
      ppcCallReport.textContent = '📋 Gọi lên P.GĐ báo cáo';
    }
  }
  personProfileCard.classList.remove('hidden');
}

if (ppcClose && personProfileCard) {
  ppcClose.addEventListener('click', () => personProfileCard.classList.add('hidden'));
}
if (ppcCallReport && personProfileCard) {
  ppcCallReport.addEventListener('click', () => {
    personProfileCard.classList.add('hidden');
    if (activePersonProfile?.isDirector || activePersonProfile?.isDeputy) {
      startEmergencyMeeting();
    } else {
      dispatchEmployeeToReport(`Gọi ${activePersonProfile?.name || 'nhân viên'} lên báo cáo`);
    }
  });
}
if (ppcFocusRoom && personProfileCard) {
  ppcFocusRoom.addEventListener('click', () => {
    personProfileCard.classList.add('hidden');
    if (activePersonProfile?.zoneId) selectZone(activePersonProfile.zoneId);
  });
}

function setFloorSlice() {}
function autoSliceForZone() {}
floorControlsReady = true;

const OFFICE_CHAT_LINES = [
  'Chốt đơn #412 rồi nhé, chuyển kho xuất ngay!',
  'Đã gửi bảng lương T12 lên Phòng GĐ duyệt!',
  '2 Robot AGV chạy ổn định, tồn kho khớp 99.9%!',
  'Khách VIP vừa check-in FaceID tại Sảnh Lễ Tân!',
  'Cụm Server AI xử lý mượt 18ms, KPI vượt 112%!',
  'Báo cáo tài chính đã đồng bộ sang Trung tâm AI!',
];
let officeChatCooldown = 8.0;
let officeChatActiveTimer = 0;

// ============================================================================
// 8. ANIMATION LOOP
// ============================================================================
const clock = new THREE.Clock();
let lastScreenUpdate = 0;
let lastFacadeLedUpdate = 0;
let lastMinimapUpdate = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (camTween) {
    camTween.progress += dt / camTween.duration;
    const t = Math.min(camTween.progress, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
    controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, ease);
    if (t >= 1) camTween = null;
  }

  let pulseSpeedMult = 1;
  if (syncBoostTimer > 0) {
    syncBoostTimer -= dt;
    pulseSpeedMult = 3.8;
  }

  // Dynamic Screens update (~1.7 FPS — smooth live look with minimal GPU texture upload)
  if (elapsed - lastScreenUpdate > 0.6) {
    lastScreenUpdate = elapsed;
    complex.dynamicScreens.forEach((scr) => {
      if (scr !== complex.facadeLed) scr.update(elapsed);
    });
  }

  // Architectural Facade LED Marquee (~5.5 FPS for smooth scrolling text with low CPU/GPU cost)
  if (payrollLastPaidBannerTimer > 0) payrollLastPaidBannerTimer -= dt;
  if (complex.facadeLed && elapsed - lastFacadeLedUpdate > 0.18) {
    lastFacadeLedUpdate = elapsed;
    const ledStatus =
      payrollDisbursing || payrollLastPaidBannerTimer > 0
        ? `💰 ĐÃ CHI TRẢ LƯƠNG THÁNG 12 • ${formatVnd(getTotalPayroll())} • 45/45 NHÂN SỰ`
        : reportFlow.phase !== 'idle'
        ? '📋 NHÂN VIÊN ĐANG LÊN PHÒNG GIÁM ĐỐC TẦNG 3 BÁO CÁO KẾT QUẢ'
        : emergencyMeeting.phase !== 'idle'
        ? '🚨 HỌP KHẨN CẤP BAN GIÁM ĐỐC • PHÒNG HỌP AI TẦNG 3'
        : heatmapMode
        ? '🌡️ CHẾ ĐỘ BẢN ĐỒ NHIỆT HIỆU SUẤT TOÀN TẬP ĐOÀN'
        : staffWorkSpeed === 0
        ? '☕ GIỜ NGHỈ NGƠI NHÂN SỰ • HỆ THỐNG AI GIÁM SÁT 24/7'
        : 'TRỤ SỞ TẬP ĐOÀN THÔNG MINH • AI DIGITAL TWIN';
    complex.facadeLed.update(elapsed, ledStatus);
  }

  // Live 2D Tactical Minimap (~10 FPS)
  if (elapsed - lastMinimapUpdate > 0.1) {
    lastMinimapUpdate = elapsed;
    drawMinimap(elapsed);
    if (heatmapMode) updateHeatmapHotLabel();
  }

  // Holographic AI Brain & Neural Core Orb animation inside 3-story glass tower
  const { brainCloud, orbWire, ring1, ring2 } = complex.holoBrain.userData;
  complex.holoBrain.position.y = 4.8 + Math.sin(elapsed * 1.8) * 0.18;
  complex.holoBrain.rotation.y = elapsed * 0.42 * pulseSpeedMult;
  if (orbWire) {
    orbWire.rotation.y = -elapsed * 0.25 * pulseSpeedMult;
    orbWire.rotation.x = Math.sin(elapsed * 0.5) * 0.15;
  }
  ring1.rotation.z = elapsed * 0.9 * pulseSpeedMult;
  ring2.rotation.z = -elapsed * 0.7 * pulseSpeedMult;
  if (brainCloud) {
    brainCloud.material.size = 0.085 + (syncBoostTimer > 0 ? 0.035 : 0);
  }
  aiPointLight.intensity = 3.6 + Math.sin(elapsed * 3.2) * 0.6 + (syncBoostTimer > 0 ? 2.5 : 0);

  // Counter-Rotating AI Radar Rings + Sync Shockwave Ripple + Patrol Drones + Fountain Jets!
  if (complex.aiRadarRing1) complex.aiRadarRing1.rotation.z = elapsed * 0.28 * pulseSpeedMult;
  if (complex.aiRadarRing2) complex.aiRadarRing2.rotation.z = -elapsed * 0.42 * pulseSpeedMult;
  if (complex.aiWaveRing) {
    if (syncBoostTimer > 0) {
      const waveT = (elapsed * 1.15) % 1;
      complex.aiWaveRing.scale.setScalar(1 + waveT * 4.2);
      complex.aiWaveRing.material.opacity = (1 - waveT) * 0.72;
    } else {
      complex.aiWaveRing.material.opacity *= 0.88;
    }
  }

  if (complex.sqFountain?.userData?.jets) {
    complex.sqFountain.userData.jets.forEach((jet, jIdx) => {
      jet.scale.y = 0.86 + Math.sin(elapsed * 5.2 + jIdx * 1.4) * 0.18;
    });
  }

  if (complex.patrolDrones) {
    complex.patrolDrones.forEach((dItem, dIdx) => {
      const dtPos = (elapsed * dItem.speed + dItem.offset) % 1;
      const p = dItem.curve.getPointAt(dtPos);
      const pNext = dItem.curve.getPointAt((dtPos + 0.01) % 1);
      dItem.mesh.position.set(p.x, p.y + Math.sin(elapsed * 2.6 + dIdx * 2) * 0.25, p.z);
      dItem.mesh.rotation.set(0, Math.atan2(pNext.x - p.x, pNext.z - p.z), 0);
      if (dItem.mesh.userData.rotors) {
        dItem.mesh.userData.rotors.forEach((b) => {
          b.rotation.y += dt * 24;
        });
      }
    });
  }

  // Zone highlight pulse (scenario overrides, Heatmap Mode, hovered room, or selected room)
  Object.entries(complex.zoneHighlights).forEach(([zId, hl]) => {
    let targetOpacity = 0;
    let targetColor = 0x00e5ff;

    if (customHighlights && customHighlights[zId]) {
      targetColor = customHighlights[zId];
      targetOpacity = 0.14 + Math.sin(elapsed * 6) * 0.06;
    } else if (heatmapMode) {
      const load = getZoneHeatmapLoad(zId);
      targetColor = getHeatmapHex(load);
      targetOpacity = (load > 90 ? 0.28 : 0.2) + Math.sin(elapsed * (load > 90 ? 6 : 2.8)) * 0.06;
    } else if (hoveredZoneId === zId) {
      targetColor = zId === 'director' ? 0xfbbf24 : 0x00f5ff;
      targetOpacity = 0.14;
    } else if (currentZoneId === zId) {
      targetColor = zId === 'director' ? 0xfbbf24 : 0x00e5ff;
      targetOpacity = 0.1 + Math.sin(elapsed * 3) * 0.03;
    }

    hl.mat.color.setHex(targetColor);
    hl.borderMat.color.setHex(targetColor);
    hl.mat.opacity += (targetOpacity - hl.mat.opacity) * 0.12;
    hl.borderMat.opacity += ((targetOpacity > 0 ? (heatmapMode ? 0.92 : 0.85) : 0) - hl.borderMat.opacity) * 0.12;
  });

  // Autonomous AGV Robots (2 units — stops when resting, speeds up on voice order!)
  if (complex.agvList) {
    complex.agvList.forEach((item, idx) => {
      if (agvSpeedMult > 0) {
        item.offset = (item.offset + dt * item.speed * agvSpeedMult) % 1;
      }
      const agvPos = item.curve.getPointAt(item.offset);
      const agvNext = item.curve.getPointAt((item.offset + 0.01) % 1);
      item.mesh.position.copy(agvPos);
      item.mesh.lookAt(agvNext.x, agvPos.y, agvNext.z);
      if (item.mesh.userData.beacon) {
        item.mesh.userData.beacon.material.color.setHex(
          agvSpeedMult === 0 ? 0xfbbf24 : Math.floor(elapsed * 4 + idx) % 2 === 0 ? 0x00e5ff : 0xfbbf24
        );
      }
    });
  }

  // Outdoor Autonomous Logistics Truck (use pure yaw rotation.y so it stays 100% flat on the road!)
  if (complex.movingTruck && complex.truckCurve) {
    const truckT = (elapsed * 0.022) % 1;
    const tPos = complex.truckCurve.getPointAt(truckT);
    const tNext = complex.truckCurve.getPointAt((truckT + 0.01) % 1);
    complex.movingTruck.position.copy(tPos);
    complex.movingTruck.rotation.set(0, Math.atan2(tNext.x - tPos.x, tNext.z - tPos.z), 0);
  }

  // Outdoor Campus Ring Road Electric Vehicles (pure yaw rotation.y — all wheels flat on asphalt!)
  if (complex.campusCars) {
    complex.campusCars.forEach((item) => {
      const ct = (elapsed * item.speed + item.offset) % 1;
      const cPos = item.curve.getPointAt(ct);
      const cNext = item.curve.getPointAt((ct + 0.01) % 1);
      item.mesh.position.copy(cPos);
      item.mesh.rotation.set(0, Math.atan2(cNext.x - cPos.x, cNext.z - cPos.z), 0);
    });
  }

  // Articulated Industrial Robotic Arms in Phòng Kho
  if (complex.robotArms) {
    complex.robotArms.forEach((arm, idx) => {
      const { turret, elbow } = arm.userData;
      if (turret) turret.rotation.y = Math.sin(elapsed * 1.6 * agvSpeedMult + idx * 1.8) * 0.85;
      if (elbow) elbow.rotation.z = -0.25 + Math.sin(elapsed * 3.2 * agvSpeedMult + idx) * 0.32;
    });
  }

  // Smart Meeting Room Hologram Globe rotation
  if (complex.meetingHoloGlobe) {
    complex.meetingHoloGlobe.rotation.y = elapsed * 0.9;
    complex.meetingHoloGlobe.rotation.x = Math.sin(elapsed * 0.6) * 0.25;
  }

  // Blinking Server Rack LEDs in Phòng IT
  if (complex.serverLeds) {
    complex.serverLeds.forEach((led, i) => {
      const blink = Math.sin(elapsed * 5.5 + i * 1.7) > -0.35;
      led.visible = blink;
    });
  }

  // Play Together-Style Fast Continuous Day/Night Cycle & Auto Weather Transition (throttled ~3 Hz for smooth FPS)
  if (timeCycleSpeed > 0) {
    const hoursPerSec = (24 / 180) * timeCycleSpeed;
    currentHour = (currentHour + dt * hoursPerSec) % 24;
    if (elapsed - (window.__lastTodUpdate || 0) > 0.32) {
      window.__lastTodUpdate = elapsed;
      if (timeSlider) timeSlider.value = currentHour.toFixed(2);
      applyTimeOfDay(currentHour);
    }
  }

  if (weatherMode === 'auto') {
    autoWeatherTimer -= dt * (timeCycleSpeed === 3 ? 1.8 : 1.0);
    if (autoWeatherTimer <= 0) {
      autoWeatherIdx = (autoWeatherIdx + 1) % AUTO_WEATHER_SCHEDULE.length;
      const nextSlot = AUTO_WEATHER_SCHEDULE[autoWeatherIdx];
      activeWeather = nextSlot.w;
      liveTemperatureC = nextSlot.temp;
      autoWeatherTimer = nextSlot.dur;
      applyTimeOfDay(currentHour);
    }
  }

  // Slow celestial rotation of night starfield + Live 3D Weather (Clouds, Rain & Storm Lightning)
  if (complex.starfield) {
    complex.starfield.rotation.y = elapsed * 0.008;
  }

  if (cloudGroup.visible) {
    weatherClouds.forEach((c) => {
      c.mesh.position.x += dt * c.speed * (activeWeather === 'storm' ? 2.4 : 1.0);
      if (c.mesh.position.x > 46) c.mesh.position.x = -46;
    });
  }

  if (weatherRain.visible) {
    const rPos = weatherRain.geometry.attributes.position.array;
    const speedMult = activeWeather === 'storm' ? 1.45 : 1.0;
    for (let i = 0; i < RAIN_COUNT; i++) {
      const fall = rainSpeeds[i] * speedMult * dt;
      rPos[i * 6 + 1] -= fall;
      rPos[i * 6 + 4] -= fall;
      if (rPos[i * 6 + 1] < 0) {
        const ny = 30 + Math.random() * 6;
        rPos[i * 6 + 1] = ny;
        rPos[i * 6 + 4] = ny - 1.15;
      }
    }
    weatherRain.geometry.attributes.position.needsUpdate = true;
  }

  if (activeWeather === 'storm') {
    lightningTimer -= dt;
    if (lightningTimer <= 0) {
      lightningFlash = 14.0;
      lightningTimer = 4.5 + Math.random() * 6.5;
    }
    if (lightningFlash > 0) {
      lightningFlash = Math.max(0, lightningFlash - dt * 38);
      lightningLight.intensity = lightningFlash;
    } else {
      lightningLight.intensity = 0;
    }
  } else if (lightningLight.intensity > 0) {
    lightningLight.intensity = 0;
  }

  // Floating AI Energy Particles swirling upward through 3-story AI Tower (0, y, -3.2)
  if (complex.aiParticles) {
    const posAttr = complex.aiParticles.geometry.attributes.position;
    const { pMeta } = complex.aiParticles.userData;
    for (let i = 0; i < pMeta.length; i++) {
      const m = pMeta[i];
      m.angle += dt * 0.45 * pulseSpeedMult;
      let y = posAttr.getY(i) + dt * m.speed * pulseSpeedMult;
      if (y > 11.4) y = 1.4;
      posAttr.setXYZ(i, Math.cos(m.angle) * m.radius, y, -3.2 + Math.sin(m.angle) * m.radius);
    }
    posAttr.needsUpdate = true;
  }

  // Rooftop Executive Helicopter spinning main & tail rotors + 3D Patrol Flight Mission!
  if (complex.rooftopHeli) {
    const heli = complex.rooftopHeli;
    const rotorMult = heliFlight.phase === 'idle' ? 1.0 : 2.1;
    if (heli.userData.rotors) {
      heli.userData.rotors.forEach((b) => {
        b.rotation.y += dt * 14 * rotorMult;
      });
    }
    if (heli.userData.tailRotor) {
      heli.userData.tailRotor.rotation.x += dt * 28 * rotorMult;
    }
    if (heliFlight.phase !== 'idle') {
      heliFlight.t += dt;
      if (heli.userData.searchLight) heli.userData.searchLight.visible = true;
      const homeX = 9.8;
      const homeY = 11.96;
      const homeZ = -11.8;
      if (heliFlight.phase === 'takeoff') {
        const k = Math.min(1, heliFlight.t / 3.2);
        const ease = k * k * (3 - 2 * k);
        heli.position.set(homeX, homeY + ease * 11.5, homeZ);
        heli.rotation.z = Math.sin(k * Math.PI) * 0.06;
        if (k >= 1) {
          heliFlight.phase = 'orbit';
          heliFlight.t = 0;
          heliFlight.startAngle = Math.atan2(homeZ, homeX);
        }
      } else if (heliFlight.phase === 'orbit') {
        const dur = 11.0;
        const k = Math.min(1, heliFlight.t / dur);
        const angle = heliFlight.startAngle + k * Math.PI * 2;
        const rad = 15.3 + Math.sin(k * Math.PI) * 9.5;
        const nx = Math.cos(angle) * rad;
        const nz = Math.sin(angle) * rad;
        const ny = 23.46 + Math.sin(k * Math.PI * 2) * 1.4;
        heli.position.set(nx, ny, nz);
        heli.rotation.y = -angle;
        heli.rotation.z = -0.14; // graceful banking into the turn
        if (k >= 1) {
          heliFlight.phase = 'landing';
          heliFlight.t = 0;
        }
      } else if (heliFlight.phase === 'landing') {
        const k = Math.min(1, heliFlight.t / 3.5);
        const ease = k * k * (3 - 2 * k);
        heli.position.set(
          heli.position.x + (homeX - heli.position.x) * Math.min(1, dt * 3.5),
          homeY + (1 - ease) * 11.5,
          heli.position.z + (homeZ - heli.position.z) * Math.min(1, dt * 3.5)
        );
        heli.rotation.y += (-0.65 - heli.rotation.y) * Math.min(1, dt * 3.0);
        heli.rotation.z *= Math.max(0, 1 - dt * 4);
        if (k >= 1) {
          heliFlight.phase = 'idle';
          heli.position.set(homeX, homeY, homeZ);
          heli.rotation.set(0, -0.65, 0);
          if (heli.userData.searchLight) heli.userData.searchLight.visible = false;
          if (btnHeliFlight) btnHeliFlight.classList.remove('active');
          tourStepEl.textContent = '✓ Hạ cánh an toàn';
          tourTextEl.textContent = 'Trực thăng điều hành đã hoàn tất vòng bay tuần tra thành phố và hạ cánh an toàn xuống bãi đáp "H"!';
          speakVi('Trực thăng điều hành đã hoàn tất vòng bay tuần tra và hạ cánh an toàn xuống bãi đáp tầng thượng.', { force: true });
        }
      }
    }
  }

  // IT Server Overheat Drill flashing red alert countdown
  if (itDrill.active) {
    itDrill.timer -= dt;
    const flash = Math.sin(elapsed * 12) > 0;
    customHighlights = { it: flash ? 0xef4444 : 0xffb000, director: 0xef4444 };
    activeRouteBoosts = ['it', 'director', 'ai'];
    const tempNow = Math.max(42, Math.round(42 + (itDrill.timer / 8.5) * 47));
    if (tourTextEl) {
      tourTextEl.textContent = `🔥 CẢNH BÁO P0 PHÒNG IT SERVER: Nhiệt độ ${tempNow}°C — AI đang kích hoạt làm mát khẩn cấp & báo cáo GĐ Hoàng Đức Anh!`;
    }
    if (itDrill.timer <= 0) {
      itDrill.active = false;
      customHighlights = { it: 0x22c55e, ai: 0x00f5ff };
      activeRouteBoosts = ['it', 'ai'];
      if (btnItAlert) btnItAlert.classList.remove('active');
      tourStepEl.textContent = '✅ IT Server An toàn (42°C)';
      tourTextEl.textContent = 'AI đã hạ nhiệt cụm Server xuống 42°C thành công — hệ thống khôi phục 99,99% ổn định!';
      speakVi('Đã xử lý thành công sự cố quá nhiệt tại phòng IT Server! Nhiệt độ máy chủ đã ổn định ở mức 42 độ C, hệ thống an toàn 99,99 phần trăm.', { force: true });
      setTimeout(() => {
        if (!itDrill.active) {
          customHighlights = null;
          activeRouteBoosts = [];
        }
      }, 4000);
    }
  }

  // Illuminated Circular Plaza Fountain pulsing water jets
  if (complex.plazaFountain && complex.plazaFountain.userData.jets) {
    complex.plazaFountain.userData.jets.forEach((jet, idx) => {
      const pulse = 0.84 + Math.sin(elapsed * 5.2 + idx * 0.9) * 0.22;
      jet.scale.y = pulse;
    });
  }

  // 5 Floating 3D Output Product Models Showcase
  if (complex.outputs3D) {
    complex.outputs3D.update(elapsed, dt);
  }

  // Living Waterfront Metropolis Animation (Ferris Wheel, Luxury Yachts, City Highway Lights, Shimmering River)
  if (complex.citySkyline?.userData) {
    const { ferrisWheel, yachts, highwayCars, riverTex } = complex.citySkyline.userData;
    if (ferrisWheel) ferrisWheel.rotation.z = elapsed * 0.22;
    if (riverTex) {
      riverTex.offset.x = (elapsed * 0.025) % 1;
      riverTex.offset.y = (elapsed * 0.015) % 1;
    }
    if (yachts) {
      yachts.forEach((y) => {
        y.angle += dt * y.speed;
        const x = Math.cos(y.angle) * y.radius;
        const z = Math.sin(y.angle) * y.radius;
        y.mesh.position.set(x, -1.38, z);
        y.mesh.rotation.y = -y.angle + (y.speed > 0 ? 0 : Math.PI);
      });
    }
    if (highwayCars) {
      highwayCars.forEach((c) => {
        c.angle += dt * c.speed;
        const x = Math.cos(c.angle) * c.radius;
        const z = Math.sin(c.angle) * c.radius;
        c.mesh.position.set(x, -1.12, z);
        c.mesh.rotation.y = -c.angle;
      });
    }
  }

  // Sparkling 3D City Fireworks Show over the Waterfront Skyline
  if (fireworksActive) {
    fireworkBursts.forEach((b) => {
      b.age += dt;
      if (b.age > b.life) {
        b.age = 0;
        b.origin.set(
          (Math.random() - 0.5) * 95,
          28 + Math.random() * 24,
          -45 - Math.random() * 35
        );
      }
      const k = b.age / b.life;
      const posAttr = b.points.geometry.attributes.position;
      for (let i = 0; i < b.dirs.length; i++) {
        const d = b.dirs[i];
        const r = k * 14.5;
        const grav = k * k * 5.2;
        posAttr.setXYZ(i, b.origin.x + d.x * r, b.origin.y + d.y * r - grav, b.origin.z + d.z * r);
      }
      posAttr.needsUpdate = true;
      b.points.material.opacity = Math.max(0, 1 - k * k);
    });
  }

  // 3-Story Glass Elevator & Floor 3 Executive Report Flow
  if (complex.elevatorCabin) {
    if (reportFlow.phase === 'idle') {
      complex.elevatorCabin.position.y = 0.25 + (Math.sin(elapsed * 0.42) * 0.5 + 0.5) * 7.8;
    } else if (complex.reportActor) {
      const actor = complex.reportActor;
      const elev = complex.elevatorCabin;
      if (reportFlow.phase === 'to_elevator') {
        elev.position.y += (0.25 - elev.position.y) * Math.min(1, dt * 4.5);
        const target = new THREE.Vector3(3.5, 0.06, -13.3);
        const diff = target.clone().sub(actor.position);
        diff.y = 0;
        const dist = diff.length();
        if (dist > 0.18) {
          const dir = diff.normalize();
          actor.position.x += dir.x * Math.min(dist, 4.4 * dt);
          actor.position.z += dir.z * Math.min(dist, 4.4 * dt);
          actor.rotation.set(0, Math.atan2(dir.x, dir.z), 0);
          animateWalkLimbs(actor, elapsed * 8.5, true);
        } else if (Math.abs(elev.position.y - 0.25) < 0.25) {
          elev.position.y = 0.25;
          actor.position.set(3.5, 0.32, -13.3);
          reportFlow.phase = 'riding_up';
        }
      } else if (reportFlow.phase === 'riding_up') {
        const nextY = Math.min(8.05, elev.position.y + 3.8 * dt);
        elev.position.y = nextY;
        actor.position.set(3.5, nextY + 0.08, -13.3);
        if (nextY >= 8.04) {
          reportFlow.phase = 'walk_to_director';
          reportFlow.waypoints = [
            new THREE.Vector3(3.5, 8.05, -9.8),
            new THREE.Vector3(-4.5, 8.05, -9.6),
            new THREE.Vector3(-10.6, 8.05, -9.6),
          ];
          reportFlow.wpIndex = 0;
          camTween = {
            startPos: camera.position.clone(),
            endPos: new THREE.Vector3(-10.2, 13.6, -2.4),
            startTarget: controls.target.clone(),
            endTarget: new THREE.Vector3(-10.6, 9.2, -11.6),
            progress: 0,
            duration: 1.1,
          };
        }
      } else if (reportFlow.phase === 'walk_to_director') {
        const wp = reportFlow.waypoints[reportFlow.wpIndex];
        const diff = wp.clone().sub(actor.position);
        diff.y = 0;
        const dist = diff.length();
        if (dist > 0.18) {
          const dir = diff.normalize();
          actor.position.x += dir.x * Math.min(dist, 5.2 * dt);
          actor.position.z += dir.z * Math.min(dist, 5.2 * dt);
          actor.position.y = 8.05;
          actor.rotation.set(0, Math.atan2(dir.x, dir.z), 0);
          animateWalkLimbs(actor, elapsed * 9.0, true);
        } else if (reportFlow.wpIndex < reportFlow.waypoints.length - 1) {
          reportFlow.wpIndex += 1;
        } else {
          reportFlow.phase = 'reporting';
          actor.position.set(-10.6, 8.05, -9.6);
          actor.rotation.set(0, Math.PI, 0);
          animateWalkLimbs(actor, 0, false);
          const totalPayrollStr = formatVnd(getTotalPayroll());
          const paidAll = PAYROLL_DEPTS.every((d) => d.paid);
          const bubbleText = `Báo cáo GĐ: Doanh thu 18.4 tỷ, 412 đơn, hiệu suất 98.8%, lương T12 ${paidAll ? 'đã chi trả' : 'chờ duyệt'}!`;
          const speechText = `Kính báo Giám đốc Hoàng Đức Anh! Doanh thu đạt 18.4 tỷ, 412 đơn hàng, hiệu suất 98.8 phần trăm, quỹ lương tháng 12 ${totalPayrollStr} ${paidAll ? 'đã chi trả xong' : 'sẵn sàng chờ duyệt'}.`;
          if (complex.showCommandBubble) {
            complex.showCommandBubble('NV Báo cáo (Tầng 3) → GĐ Hoàng Đức Anh', bubbleText, new THREE.Vector3(-10.6, 10.65, -9.6));
            bubbleTimer = 9.0;
          }
          tourStepEl.textContent = '📋 Đang báo cáo tại P.GĐ';
          tourTextEl.textContent = `Nhân viên: "${bubbleText}"`;
          tourBanner.classList.remove('hidden');
          speakVi(speechText, { force: true });
        }
      } else if (reportFlow.phase === 'reporting') {
        animateWalkLimbs(actor, 0, false);
        animateFace(actor, 0.5, true);
        if (actor.userData.headGroup?.userData?.mouth) {
          actor.userData.headGroup.userData.mouth.scale.y = 1.0 + Math.abs(Math.sin(elapsed * 13.0)) * 1.4;
        }
      } else if (reportFlow.phase === 'walk_to_elevator_down') {
        const wp = reportFlow.waypoints[reportFlow.wpIndex];
        const diff = wp.clone().sub(actor.position);
        diff.y = 0;
        const dist = diff.length();
        if (dist > 0.18) {
          const dir = diff.normalize();
          actor.position.x += dir.x * Math.min(dist, 5.2 * dt);
          actor.position.z += dir.z * Math.min(dist, 5.2 * dt);
          actor.position.y = 8.05;
          actor.rotation.set(0, Math.atan2(dir.x, dir.z), 0);
          animateWalkLimbs(actor, elapsed * 9.0, true);
        } else if (reportFlow.wpIndex < reportFlow.waypoints.length - 1) {
          reportFlow.wpIndex += 1;
        } else {
          actor.position.set(3.5, 8.12, -13.3);
          reportFlow.phase = 'riding_down';
        }
      } else if (reportFlow.phase === 'riding_down') {
        const nextY = Math.max(0.25, elev.position.y - 3.8 * dt);
        elev.position.y = nextY;
        actor.position.set(3.5, nextY + 0.08, -13.3);
        if (nextY <= 0.26) {
          actor.visible = false;
          reportFlow.phase = 'idle';
        }
      }
    }
  }

  // Emergency Meeting Actors Walking Cleanly Along Floor 3 Corridor Waypoints (NO wall/AI clipping!)
  if (complex.meetingActors && emergencyMeeting.phase !== 'idle') {
    let allArrived = true;
    complex.meetingActors.forEach((a, idx) => {
      if (emergencyMeeting.phase === 'walking_in' || emergencyMeeting.phase === 'walking_out') {
        const path = emergencyMeeting.phase === 'walking_out' ? (a.pathOut || [a.homePos]) : (a.pathIn || [a.seatPos]);
        const target = path[Math.min(a.wpIdx || 0, path.length - 1)];
        const diff = target.clone().sub(a.person.position);
        diff.y = 0;
        const dist = diff.length();
        if (dist > 0.2) {
          allArrived = false;
          const step = Math.min(dist, 5.2 * dt);
          const dirV = diff.normalize();
          a.person.position.x += dirV.x * step;
          a.person.position.z += dirV.z * step;
          a.person.position.y = a.homePos.y;
          a.person.rotation.set(0, Math.atan2(dirV.x, dirV.z), 0);
          animateWalkLimbs(a.person, elapsed * 9.0 + idx * 1.1, true);
          animateFace(a.person, idx * 0.9, false);
        } else if ((a.wpIdx || 0) < path.length - 1) {
          allArrived = false;
          a.wpIdx = (a.wpIdx || 0) + 1;
        } else {
          a.arrived = true;
          if (emergencyMeeting.phase === 'walking_in') {
            a.person.position.set(a.seatPos.x, a.seatPos.y - 0.18, a.seatPos.z);
            a.person.rotation.set(
              0,
              Math.atan2(a.seatLookAt.x - a.seatPos.x, a.seatLookAt.z - a.seatPos.z),
              0
            );
            const { legL, legR } = a.person.userData;
            if (legL) legL.rotation.x = -Math.PI * 0.42;
            if (legR) legR.rotation.x = -Math.PI * 0.42;
          }
        }
      } else if (emergencyMeeting.phase === 'talking') {
        const isSpeaking = emergencyMeeting.activeSpeakerIdx === idx;
        const { armL, armR, headGroup } = a.person.userData;
        if (isSpeaking) {
          if (armL) armL.rotation.x = -0.55 + Math.sin(elapsed * 7.0) * 0.28;
          if (armR) armR.rotation.x = -0.55 + Math.cos(elapsed * 6.5) * 0.28;
          if (headGroup) {
            headGroup.rotation.y = Math.sin(elapsed * 3.2) * 0.28;
            headGroup.rotation.x = Math.sin(elapsed * 5.0) * 0.08;
            if (headGroup.userData.mouth) {
              headGroup.userData.mouth.scale.y = 1.0 + Math.abs(Math.sin(elapsed * 14.0)) * 1.45;
            }
          }
        } else {
          if (armL) armL.rotation.x = -0.22;
          if (armR) armR.rotation.x = -0.22;
          if (headGroup?.userData?.mouth) headGroup.userData.mouth.scale.y = 1.0;
          animateFace(a.person, idx * 1.2, true);
        }
      }
    });

    if (allArrived && emergencyMeeting.phase === 'walking_in') {
      emergencyMeeting.phase = 'talking';
      camTween = {
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(10.6, 13.4, -3.0),
        startTarget: controls.target.clone(),
        endTarget: new THREE.Vector3(9.8, 9.4, -11.8),
        progress: 0,
        duration: 1.0,
      };
      runMeetingDialogueTurn();
      emergencyMeeting.timer = setInterval(runMeetingDialogueTurn, 6800);
    } else if (allArrived && emergencyMeeting.phase === 'walking_out') {
      emergencyMeeting.phase = 'idle';
      complex.meetingActors.forEach((a) => {
        a.person.visible = false;
      });
      if (complex.directorDeskPerson) complex.directorDeskPerson.visible = true;
      if (complex.deputyDeskPerson) complex.deputyDeskPerson.visible = true;
      if (complex.meetingDefaultSeats) {
        [0, 1, 3, 5].forEach((i) => {
          if (complex.meetingDefaultSeats[i]) complex.meetingDefaultSeats[i].visible = true;
        });
      }
      customHighlights = null;
      activeRouteBoosts = [];
    }
  }

  // Sweeping Cinematic Sky Spotlight Beams
  if (complex.skyBeams) {
    complex.skyBeams.forEach((beam, idx) => {
      beam.rotation.z = Math.sin(elapsed * 0.35 + idx * 2.1) * 0.22;
      beam.rotation.x = Math.cos(elapsed * 0.28 + idx * 1.4) * 0.14;
    });
  }

  // Warehouse Motorized Conveyor Belt Cartons
  if (complex.conveyor) {
    const { cartons, length, scanLaser } = complex.conveyor.userData;
    const half = length / 2 - 0.35;
    let scanning = false;
    cartons.forEach((box) => {
      box.position.x += dt * 0.85 * agvSpeedMult;
      if (box.position.x > half) box.position.x = -half;
      if (Math.abs(box.position.x - 0.4) < 0.25) scanning = true;
    });
    if (scanLaser) {
      scanLaser.material.color.setHex(scanning ? 0x22c55e : 0x00e5ff);
      scanLaser.material.opacity = scanning ? 0.95 : 0.45;
    }
  }

  // Helper: blink eyes & subtle head motion for expressive faces
  function animateFace(person, seed, allowHeadTurn = false) {
    const hg = person?.userData?.headGroup;
    if (!hg) return;
    const blinkCycle = (elapsed + seed) % 3.6;
    const isBlinking = blinkCycle > 3.45;
    if (hg.userData.eyesGroup) {
      hg.userData.eyesGroup.scale.y = isBlinking ? 0.12 : 1.0;
    }
    if (allowHeadTurn) {
      hg.rotation.y = Math.sin(elapsed * 0.9 + seed) * 0.22;
    }
  }

  // Helper: articulated walking swing for legs & arms
  function animateWalkLimbs(person, walkPhase, moving = true) {
    const { legL, legR, armL, armR } = person.userData;
    const amp = moving ? Math.sin(walkPhase) * 0.45 : 0;
    if (legL) legL.rotation.x = amp;
    if (legR) legR.rotation.x = -amp;
    if (armL) armL.rotation.x = -amp * 0.75;
    if (armR) armR.rotation.x = amp * 0.75;
  }

  // Front Entrance AI FaceID Visitor Walk + Scan Flash (z = 15.8 .. 18.6 around gate at z = 17.2)
  if (complex.visitor && complex.faceGate) {
    const walkZ = 15.8 + (Math.sin(elapsed * 0.7) * 0.5 + 0.5) * 2.8;
    const dir = Math.cos(elapsed * 0.7) >= 0 ? 1 : -1;
    complex.visitor.position.z = walkZ;
    complex.visitor.rotation.y = dir > 0 ? 0 : Math.PI;
    animateWalkLimbs(complex.visitor, elapsed * 5.2, true);
    animateFace(complex.visitor, 0.7, false);

    const nearGate = Math.abs(walkZ - 17.2) < 0.55;
    complex.faceGate.userData.scanMat.color.setHex(nearGate ? 0x22c55e : 0x00e5ff);
    complex.faceGate.userData.scanMat.opacity = nearGate ? 0.65 : 0.22;
  }

  // Autonomous Roaming Staff across the Enterprise (supports real Rally/Dispatch targets + Patrol!)
  if (complex.roamingStaff) {
    complex.roamingStaff.forEach((item, idx) => {
      if (item.rallyTarget) {
        const diff = item.rallyTarget.clone().sub(item.person.position);
        diff.y = 0;
        const dist = diff.length();
        if (dist > 0.2) {
          const step = Math.min(dist, 5.6 * dt);
          const dirVec = diff.normalize();
          const nextPos = item.person.position.clone().addScaledVector(dirVec, step);
          // Steer smoothly around central AI pedestal (0, -1.5, r=3.95)
          const dx = nextPos.x;
          const dz = nextPos.z + 1.5;
          const dAi = Math.hypot(dx, dz);
          if (dAi < 4.1 && dAi > 0.01) {
            nextPos.x = (dx / dAi) * 4.15;
            nextPos.z = -1.5 + (dz / dAi) * 4.15;
          }
          item.person.position.copy(nextPos);
          item.person.lookAt(nextPos.x + dirVec.x, nextPos.y, nextPos.z + dirVec.z);
          animateWalkLimbs(item.person, elapsed * 9.2 + idx * 1.3, true);
          animateFace(item.person, idx * 1.1 + 0.4, false);
        } else {
          if (item.rallyLookAt) {
            item.person.lookAt(item.rallyLookAt.x, item.person.position.y, item.rallyLookAt.z);
          }
          animateWalkLimbs(item.person, 0, false);
          animateFace(item.person, idx * 1.1 + 0.4, true);

          // Deliver spoken + 3D bubble report upon arriving in front of Giám đốc Hoàng Đức Anh!
          if (item.pendingReport) {
            item.pendingReport = false;
            const bubbleText = 'Báo cáo GĐ: Doanh thu 18.4 tỷ, 412 đơn, hiệu suất 98.8%!';
            const speechText =
              'Kính báo Giám đốc Hoàng Đức Anh và Phó Giám đốc Bùi Xuân Diệu! ' +
              'Tính đến hiện tại, doanh thu đạt 18.4 tỷ đồng, tăng 19.2 phần trăm; 412 đơn hàng đang xử lý đúng tiến độ; ' +
              '2 robot AGV và 8 phòng ban đạt hiệu suất 98.8 phần trăm. Kính trình Giám đốc chỉ đạo tiếp theo!';

            if (complex.showCommandBubble) {
              complex.showCommandBubble(
                'NV Báo cáo → GĐ Hoàng Đức Anh',
                bubbleText,
                new THREE.Vector3(item.person.position.x, 2.85, item.person.position.z)
              );
              bubbleTimer = 8.0;
            }
            tourStepEl.textContent = '📋 Đang báo cáo GĐ';
            tourTextEl.textContent = `Nhân viên: "${bubbleText}"`;
            tourBanner.classList.remove('hidden');
            aiResponseText.innerHTML = `<strong>📋 Nhân viên báo cáo trực tiếp trước phòng GĐ Hoàng Đức Anh:</strong> ${speechText}`;
            syncBoostTimer = 3.5;
            speakVi(speechText, { force: true });
          }
        }
        return;
      }

      const isWorking = staffWorkSpeed > 0;

      // Organic Workplace Social Interaction: periodically pause to exchange quick work updates!
      if (item.chatPauseTimer > 0) {
        item.chatPauseTimer -= dt;
        animateWalkLimbs(item.person, 0, false);
        const { armL, armR, headGroup } = item.person.userData;
        if (armL) armL.rotation.x = -0.32 + Math.sin(elapsed * 5.2 + idx) * 0.16;
        if (armR) armR.rotation.x = -0.25 + Math.cos(elapsed * 4.8 + idx) * 0.14;
        if (headGroup?.userData?.mouth) {
          headGroup.userData.mouth.scale.y = 1.0 + Math.abs(Math.sin(elapsed * 12.0 + idx)) * 1.25;
        }
        animateFace(item.person, idx * 1.1 + 0.4, true);
        return;
      }

      if (isWorking) {
        item.offset = (item.offset + dt * item.speed * staffWorkSpeed) % 1;
      }
      const pos = item.curve.getPointAt(item.offset);
      const next = item.curve.getPointAt((item.offset + 0.01) % 1);
      item.person.position.copy(pos);
      item.person.lookAt(next.x, pos.y, next.z);
      if (item.person.userData.headGroup?.userData?.mouth) {
        item.person.userData.headGroup.userData.mouth.scale.y = 1.0;
      }
      animateWalkLimbs(item.person, elapsed * 6.4 * staffWorkSpeed + idx * 1.5, isWorking);
      animateFace(item.person, idx * 1.1 + 0.4, !isWorking);
    });

    // Trigger natural office social chat every ~12s (when no executive command bubble is showing)
    if (officeChatActiveTimer > 0) {
      officeChatActiveTimer -= dt;
      if (officeChatActiveTimer <= 0 && complex.officeChatSprite) {
        complex.officeChatSprite.visible = false;
      }
    } else if (staffWorkSpeed > 0 && bubbleTimer <= 0 && emergencyMeeting.phase === 'idle' && reportFlow.phase === 'idle') {
      officeChatCooldown -= dt;
      if (officeChatCooldown <= 0 && complex.roamingStaff.length > 0) {
        officeChatCooldown = 11.5 + Math.random() * 4.0;
        const pick = complex.roamingStaff[Math.floor(Math.random() * complex.roamingStaff.length)];
        if (pick && !pick.rallyTarget) {
          pick.chatPauseTimer = 4.4;
          officeChatActiveTimer = 4.4;
          const line = OFFICE_CHAT_LINES[Math.floor(Math.random() * OFFICE_CHAT_LINES.length)];
          if (complex.showOfficeChat) {
            complex.showOfficeChat(
              pick.profile?.name || 'Nhân sự',
              line,
              new THREE.Vector3(pick.person.position.x, pick.person.position.y + 2.45, pick.person.position.z)
            );
          }
        }
      }
    }
  }

  // Standing IT Server Engineer (Tầng 2) patrolling between server racks & checking diagnostic tablet!
  if (complex.itInspector && staffWorkSpeed > 0) {
    const itCycle = Math.sin(elapsed * 0.42 * staffWorkSpeed);
    const prevX = complex.itInspector.position.x;
    const nextX = 1.2 + itCycle * 1.55;
    const movingIt = Math.abs(nextX - prevX) > 0.002;
    complex.itInspector.position.x = nextX;
    complex.itInspector.rotation.y = movingIt ? (nextX > prevX ? Math.PI / 2 : -Math.PI / 2) : Math.PI;
    animateWalkLimbs(complex.itInspector, elapsed * 5.8 * staffWorkSpeed, movingIt);
    animateFace(complex.itInspector, 2.3, true);
  }

  // Standing Warehouse Inspector (Tầng 1) checking conveyor cartons & passing AGV robots!
  if (complex.warehouseInspector && staffWorkSpeed > 0) {
    complex.warehouseInspector.rotation.y = Math.PI + Math.sin(elapsed * 0.65) * 0.65;
    const { armL, armR } = complex.warehouseInspector.userData;
    if (armL) armL.rotation.x = -0.35 + Math.sin(elapsed * 2.8) * 0.12;
    if (armR) armR.rotation.x = -0.42;
    animateFace(complex.warehouseInspector, 3.7, true);
  }

  // Receptionist politely bowing when VIP visitor scans at AI FaceID gate!
  if (complex.receptionistPerson && complex.visitor) {
    const visitorNearGate = Math.abs(complex.visitor.position.z - 17.2) < 1.1;
    const targetBow = visitorNearGate ? 0.22 : 0;
    complex.receptionistPerson.rotation.x += (targetBow - complex.receptionistPerson.rotation.x) * 0.1;
  }

  // 3D Employee Command Reply Bubble lifetime & subtle float
  if (bubbleTimer > 0 && complex.bubbleSprite) {
    bubbleTimer -= dt;
    complex.bubbleSprite.position.y += Math.sin(elapsed * 4) * 0.004;
    if (bubbleTimer <= 0) {
      complex.bubbleSprite.visible = false;
    }
  }

  // Controllable Director Avatar (Giám đốc Hoàng Đức Anh): WASD / Arrows or Click-to-Walk
  if (complex.playerAvatar) {
    const avatar = complex.playerAvatar;
    let moveVec = new THREE.Vector3();
    if (keysPressed.has('w') || keysPressed.has('arrowup')) moveVec.z -= 1;
    if (keysPressed.has('s') || keysPressed.has('arrowdown')) moveVec.z += 1;
    if (keysPressed.has('a') || keysPressed.has('arrowleft')) moveVec.x -= 1;
    if (keysPressed.has('d') || keysPressed.has('arrowright')) moveVec.x += 1;

    let isMoving = false;
    const walkSpeed = 4.6;

    if (moveVec.lengthSq() > 0) {
      moveVec.normalize().multiplyScalar(walkSpeed * dt);
      isMoving = true;
    } else if (walkTarget) {
      const diff = walkTarget.clone().sub(avatar.position);
      diff.y = 0;
      if (diff.length() > 0.16) {
        moveVec = diff.normalize().multiplyScalar(walkSpeed * dt);
        isMoving = true;
      } else {
        walkTarget = null;
        complex.walkMarker.material.opacity = 0;
      }
    }

    if (isMoving) {
      const nextPos = avatar.position.clone().add(moveVec);
      // Keep outside central AI Tower (0, -3.2, r=4.15), plaza fountain (0, 4.6, r=2.75) & inside Octagonal floor (r=21.8)
      const distToAi = Math.hypot(nextPos.x, nextPos.z + 3.2);
      const distToFountain = Math.hypot(nextPos.x, nextPos.z - 4.6);
      const distFromCenter = Math.hypot(nextPos.x, nextPos.z);
      if (distToAi > 4.15 && distToFountain > 2.75 && distFromCenter < 21.8 && nextPos.z > -14.0) {
        avatar.position.copy(nextPos);
      }
      avatar.lookAt(avatar.position.x + moveVec.x, avatar.position.y, avatar.position.z + moveVec.z);
      animateWalkLimbs(avatar, elapsed * 8.5, true);
      // 3rd-Person Follow Camera OR First-Person Director Eye-Level Camera!
      if (fpvMode) {
        const eyePos = new THREE.Vector3(avatar.position.x, avatar.position.y + 1.62, avatar.position.z);
        const lookAhead = new THREE.Vector3(
          avatar.position.x + Math.sin(avatar.rotation.y) * 8,
          avatar.position.y + 1.5,
          avatar.position.z + Math.cos(avatar.rotation.y) * 8
        );
        camera.position.lerp(eyePos, Math.min(1, dt * 8));
        controls.target.lerp(lookAhead, Math.min(1, dt * 8));
      } else if (walkMode && !camTween) {
        const desiredTarget = new THREE.Vector3(avatar.position.x, avatar.position.y + 1.35, avatar.position.z);
        const desiredCam = new THREE.Vector3(avatar.position.x, avatar.position.y + 6.5, avatar.position.z + 10.5);
        controls.target.lerp(desiredTarget, Math.min(1, dt * 4.5));
        camera.position.lerp(desiredCam, Math.min(1, dt * 2.8));
      }
    } else {
      animateWalkLimbs(avatar, 0, false);
    }
    animateFace(avatar, 0.2, !isMoving);
    if (complex.walkMarker.material.opacity > 0) {
      complex.walkMarker.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.12);
    }
  }

  // Animated floor data pulses
  complex.dataPulses.forEach((p) => {
    const isRouteBoosted = activeRouteBoosts.includes(p.zoneId);
    const mult = isRouteBoosted ? 3.2 : pulseSpeedMult;
    p.offset = (p.offset + dt * p.speed * mult) % 1;
    const pt = p.curve.getPointAt(p.offset);
    p.mesh.position.copy(pt);
    p.mesh.scale.setScalar(isRouteBoosted || syncBoostTimer > 0 ? 1.5 : 1.0);
  });

  // Seated staff & executives: realistic independent typing, periodic coffee sipping & executive signing!
  complex.animatedStaff.forEach((person, idx) => {
    if (!person) return;
    const { armL, armR, armGroup, handMug, isExecutive } = person.userData;

    if (staffWorkSpeed === 0) {
      person.position.y = Math.sin(elapsed * 1.1 + idx) * 0.006;
      if (handMug) handMug.visible = false;
      if (armL) armL.rotation.x = 0.12;
      if (armR) armR.rotation.x = 0.12;
      else if (armGroup) armGroup.rotation.x = 0.12;
      animateFace(person, idx * 0.85, true);
      return;
    }

    const phase = elapsed * 2.8 * staffWorkSpeed + idx * 1.3;
    person.position.y = Math.sin(phase * 0.65) * 0.014;

    if (armL && armR) {
      // Periodic natural coffee sip (2.6s every 19s, staggered per employee!)
      const sipCycle = (elapsed + idx * 4.3) % 19.0;
      const isSipping = !isExecutive && sipCycle > 16.4;

      if (isSipping) {
        const sipProg = Math.sin(((sipCycle - 16.4) / 2.6) * Math.PI);
        armR.rotation.x = -0.82 * sipProg;
        armL.rotation.x = 0.04;
        if (handMug) handMug.visible = sipProg > 0.15;
      } else {
        if (handMug) handMug.visible = false;
        if (isExecutive) {
          // Executive: smooth document signing motion with right hand + calm strategic posture
          const signCycle = (elapsed + idx * 3.1) % 10.0;
          if (signCycle > 6.5) {
            armR.rotation.x = -0.1 + Math.sin(elapsed * 9.0) * 0.06;
            armR.rotation.y = Math.sin(elapsed * 6.0) * 0.12;
            armL.rotation.x = 0.02;
          } else {
            armR.rotation.y = 0;
            armL.rotation.x = Math.sin(phase * 3.4) * 0.055;
            armR.rotation.x = Math.cos(phase * 3.7) * 0.055;
          }
        } else {
          // Regular office staff: alternating independent typing hands with brief reading pauses
          const pauseBurst = Math.sin(elapsed * 0.55 + idx * 1.7) > -0.55;
          const amp = pauseBurst ? 0.075 * Math.min(staffWorkSpeed, 2.0) : 0.01;
          armL.rotation.x = Math.sin(phase * 4.6) * amp;
          armR.rotation.x = Math.sin(phase * 4.6 + 1.9) * amp;
          armR.rotation.y = 0;
        }
      }
    } else if (armGroup) {
      armGroup.rotation.x = Math.sin(phase * 3.8) * (0.065 * Math.min(staffWorkSpeed, 2.2));
    }
    animateFace(person, idx * 0.85, true);
  });

  // Flexible Floor Slicer, Smooth Vertical Exploded View & X-Ray Exterior Shell Animation!
  if (complex.floorGroups) {
    const { f1, f2, f3, roof } = complex.floorGroups;
    const lerpRate = Math.min(1, dt * 6.5);

    const targets = explodedView
      ? { f1: 0, f2: 3.4, f3: 6.8, roof: 10.2 }
      : {
          f1: 0,
          f2: floorSliceMode === '1' ? 14 : 0,
          f3: floorSliceMode === '1' || floorSliceMode === '2' ? 16 : 0,
          roof: floorSliceMode !== 'all' ? 18 : 0,
        };

    const vis = explodedView
      ? { f1: true, f2: true, f3: true, roof: true }
      : {
          f1: true,
          f2: floorSliceMode !== '1',
          f3: floorSliceMode === 'all' || floorSliceMode === '3',
          roof: floorSliceMode === 'all',
        };

    [
      [f1, targets.f1, vis.f1],
      [f2, targets.f2, vis.f2],
      [f3, targets.f3, vis.f3],
      [roof, targets.roof, vis.roof],
    ].forEach(([grp, ty, shouldShow]) => {
      if (!grp) return;
      if (shouldShow) grp.visible = true;
      grp.position.y += (ty - grp.position.y) * lerpRate;
      if (!shouldShow && Math.abs(grp.position.y - ty) < 1.8) {
        grp.visible = false;
      }
    });

    if (complex.exteriorShellGroup) {
      complex.exteriorShellGroup.visible = !xrayWalls && !explodedView && floorSliceMode === 'all';
    }
  }

  controls.update();
  renderer.render(scene, camera);
  if (videoRecorderState.active) {
    renderVideoCompositeFrame(dt);
  }
}

// ============================================================================
// 8B. CINEMATIC 3D INTRO VIDEO STUDIO (AUTO 35s HD WEBM + MUSIC + CAPTIONS)
// ============================================================================
const btnRecordVideo = document.getElementById('btn-record-video');
const videoBtnLabel = document.getElementById('video-btn-label');
const videoRecHud = document.getElementById('video-rec-hud');
const videoRecText = document.getElementById('video-rec-text');
const btnStopVideo = document.getElementById('btn-stop-video');

const VIDEO_DURATION = 95; // seconds (dynamically aligned to exact 10-scene voiceover length)
const VIDEO_SCENES = [
  {
    start: 0,
    end: 10.0,
    mode: 'intro',
    kicker: 'SMART ENTERPRISE 3D  •  AI DIGITAL TWIN',
    title: 'HỆ THỐNG QUẢN TRỊ DOANH NGHIỆP THÔNG MINH TÍCH HỢP AI',
    sub: 'Giám đốc: Hoàng Đức Anh  •  Phó Giám đốc: Bùi Xuân Diệu',
    camPos: [-23, 25, 39],
    camTarget: [0, 4.5, 1.5],
    hour: 21.5,
    weather: 'clear',
    heatmap: false,
  },
  {
    start: 10.0,
    end: 19.0,
    mode: 'scene',
    kicker: '01 • CỔNG CHÀO, ĐÀI PHUN NƯỚC & SẢNH VIP',
    title: 'Cổng chào Smart Enterprise 3D • Đài phun nước & Chấm công FaceID',
    sub: 'Quảng trường ánh sáng đêm • Giám đốc Hoàng Đức Anh trực tiếp thị sát sảnh lễ tân VIP',
    camPos: [-5.5, 6.2, 24.5],
    camTarget: [0, 2.2, 6.5],
    hour: 21.5,
    weather: 'clear',
    heatmap: false,
  },
  {
    start: 19.0,
    end: 29.0,
    mode: 'scene',
    kicker: '02 • TẦNG 3 — BAN GIÁM ĐỐC ĐIỀU HÀNH',
    title: 'Phòng Giám Đốc Hoàng Đức Anh & Phó Giám Đốc Bùi Xuân Diệu',
    sub: 'Ký duyệt số đề xuất AI • Ra lệnh giọng nói tiếng Việt • Nhân viên đi thang máy lên báo cáo',
    camPos: [-7.5, 13.6, -1.2],
    camTarget: [-6.2, 9.2, -11.8],
    hour: 21.4,
    weather: 'clear',
    heatmap: false,
  },
  {
    start: 29.0,
    end: 39.0,
    mode: 'scene',
    kicker: '03 • TRUNG TÂM AI (NEURAL CORE)',
    title: 'Lõi Trí tuệ nhân tạo xuyên 3 tầng — Đồng bộ 18 ms',
    sub: 'Quả cầu não bộ Hologram • 2 vòng radar lượng tử • Hiệu suất vận hành đạt 98.8%',
    camPos: [2.2, 8.8, 10.8],
    camTarget: [0, 5.2, -3.2],
    hour: 21.5,
    weather: 'clear',
    heatmap: false,
    boost: true,
  },
  {
    start: 39.0,
    end: 48.0,
    mode: 'scene',
    kicker: '04 • TẦNG 2 — KHỐI VĂN PHÒNG & PHÒNG IT SERVER',
    title: 'Phòng Nhân Sự • Kế Toán • Marketing & Trung tâm IT Server 24/7',
    sub: 'Không gian vách kính cắt lớp hiện đại • Dàn máy chủ đèn tín hiệu realtime',
    camPos: [17.5, 11.2, 7.5],
    camTarget: [2.0, 5.0, -1.0],
    hour: 21.3,
    weather: 'clear',
    heatmap: false,
  },
  {
    start: 48.0,
    end: 58.0,
    mode: 'scene',
    kicker: '05 • TẦNG 1 — PHÒNG KINH DOANH & KHO ROBOT AGV',
    title: 'Phòng Kinh Doanh CRM & Kho thông minh Robot tự hành AGV',
    sub: 'Băng chuyền quét laser phân loại tự động • Bến bốc dỡ kết nối xe tải giao nhận',
    camPos: [21.5, 8.5, 19.5],
    camTarget: [10.6, 1.8, 8.6],
    hour: 21.2,
    weather: 'clear',
    heatmap: false,
  },
  {
    start: 58.0,
    end: 68.0,
    mode: 'scene',
    kicker: '06 • PHÒNG HỌP AI HOLOGRAM & SÂN THƯỢNG TRỰC THĂNG',
    title: 'Họp khẩn cấp 1 chạm • Bãi đáp Trực thăng điều hành & Pin mặt trời',
    sub: 'Bàn họp Hologram trực tuyến • Vườn xanh tầng thượng & Trực thăng cánh quạt quay 3D',
    camPos: [18.5, 17.8, -1.5],
    camTarget: [9.5, 11.2, -11.8],
    hour: 21.4,
    weather: 'clear',
    heatmap: false,
  },
  {
    start: 68.0,
    end: 77.0,
    mode: 'scene',
    kicker: '07 • KHUÔN VIÊN XANH & TRẠM SẠC XE ĐIỆN EV',
    title: '4 Trạm sạc EV năng lượng mặt trời • Giao thông tự hành & Thời tiết',
    sub: 'Chu kỳ ngày/đêm & thời tiết tự động • Đèn đường chiếu sáng cảnh đêm bền vững',
    camPos: [12.5, 11.5, 36.5],
    camTarget: [0, 1.0, 23.5],
    hour: 17.4,
    weather: 'clear',
    heatmap: false,
  },
  {
    start: 77.0,
    end: 87.0,
    mode: 'scene',
    kicker: '08 • TRẢ LƯƠNG 45 NHÂN SỰ, BẢN ĐỒ NHIỆT & ZALO BOT',
    title: 'Chi trả lương 1 chạm • Bản đồ nhiệt 3D & Tổng kết 17:00 gửi Zalo',
    sub: 'Giám sát tải 8 phòng ban trực quan • Tự động gửi báo cáo cuối ngày về Zalo Giám đốc',
    camPos: [-22, 26, 33],
    camTarget: [0, 4.2, -1.5],
    hour: 21.5,
    weather: 'clear',
    heatmap: true,
    boost: true,
  },
  {
    start: 87.0,
    end: 95.0,
    mode: 'outro',
    kicker: 'SMART ENTERPRISE 3D  •  AI DIGITAL TWIN',
    title: 'CẢM ƠN QUÝ THẦY CÔ & BAN LÃNH ĐẠO ĐÃ THEO DÕI!',
    sub: 'Giám đốc: Hoàng Đức Anh  •  Phó Giám đốc: Bùi Xuân Diệu  •  Bot Zalo HTQTDNTHAI',
    camPos: [20, 23, 37],
    camTarget: [0, 4.5, 0.5],
    hour: 21.5,
    weather: 'clear',
    heatmap: false,
  },
];

const videoRecorderState = {
  active: false,
  elapsed: 0,
  totalDuration: VIDEO_DURATION,
  lastSceneIdx: -1,
  canvas: null,
  ctx: null,
  mediaRecorder: null,
  chunks: [],
  audioCtx: null,
  audioDest: null,
  voiceGain: null,
  voiceBuffers: [],
  voiceSources: [],
  audioTimer: null,
  autoDownload: true,
  savedTimeSpeed: 1,
};

async function initVideoAudioAndVoiceover() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    const actx = new AudioCtx();
    if (actx.state === 'suspended') await actx.resume();
    const dest = actx.createMediaStreamDestination();

    // Rich corporate cinematic background music (balanced warmly underneath crystal-clear voiceover)
    const musicMaster = actx.createGain();
    musicMaster.gain.value = 0.125;
    musicMaster.connect(dest);
    musicMaster.connect(actx.destination);

    // Clear Vietnamese Voiceover bus (routed to BOTH recorded video & live speakers!)
    const voiceGain = actx.createGain();
    voiceGain.gain.value = 1.25;
    voiceGain.connect(dest);
    voiceGain.connect(actx.destination);

    // Preload all 7 Vietnamese voiceover MP3s and dynamically align scene timings to exact speech duration!
    const buffers = [];
    let cursor = 0.4;
    for (let i = 0; i < VIDEO_SCENES.length; i++) {
      let buf = null;
      try {
        const resp = await fetch(`/voiceover/scene_${i}.mp3`);
        if (resp.ok) {
          const arr = await resp.arrayBuffer();
          buf = await actx.decodeAudioData(arr);
        }
      } catch {
        buf = null;
      }
      buffers.push(buf);
      const dur = buf ? Math.max(4.2, buf.duration + 0.65) : 5.2;
      VIDEO_SCENES[i].start = cursor;
      VIDEO_SCENES[i].end = cursor + dur;
      cursor += dur;
    }
    videoRecorderState.totalDuration = Math.ceil(cursor + 0.5);
    videoRecorderState.voiceBuffers = buffers;
    videoRecorderState.voiceSources = [];
    videoRecorderState.voiceGain = voiceGain;
    videoRecorderState.audioDest = dest;

    // Preload studio-mastered stereo cinematic BGM (/voiceover/bgm_cinematic.wav)
    let bgmStarted = false;
    try {
      const bgmResp = await fetch('/voiceover/bgm_cinematic.wav');
      if (bgmResp.ok) {
        const bgmArr = await bgmResp.arrayBuffer();
        const bgmBuf = await actx.decodeAudioData(bgmArr);
        const bgmSrc = actx.createBufferSource();
        bgmSrc.buffer = bgmBuf;
        bgmSrc.loop = true;
        const bgmGain = actx.createGain();
        bgmGain.gain.value = 0.28; // Rich, warm musical bed clearly audible yet never drowning the voiceover!
        bgmSrc.connect(bgmGain);
        bgmGain.connect(dest);
        bgmGain.connect(actx.destination);
        bgmSrc.start(0);
        videoRecorderState.bgmSource = bgmSrc;
        bgmStarted = true;
      }
    } catch {
      bgmStarted = false;
    }

    // Fallback synth soundtrack only if bgm_cinematic.wav fails to load
    let timer = null;
    if (!bgmStarted) {
      const progressions = [
        { bass: 65.41, pad: [261.63, 329.63, 392.0, 493.88], arp: [523.25, 659.25, 783.99, 987.77] },
        { bass: 55.0,  pad: [220.0, 261.63, 329.63, 392.0],  arp: [440.0, 523.25, 659.25, 783.99] },
      ];
      let step = 0;
      const playBar = () => {
        if (actx.state === 'closed') return;
        const now = actx.currentTime;
        const bar = progressions[step % progressions.length];
        bar.pad.forEach((freq) => {
          const osc = actx.createOscillator();
          const g = actx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.14, now + 0.65);
          g.gain.exponentialRampToValueAtTime(0.001, now + 3.75);
          osc.connect(g);
          g.connect(musicMaster);
          osc.start(now);
          osc.stop(now + 3.8);
        });
        step += 1;
      };
      playBar();
      timer = setInterval(playBar, 3600);
    }
    videoRecorderState.audioCtx = actx;
    videoRecorderState.audioTimer = timer;
    window.__VIDEO_AUDIO_STATE__ = actx.state;
    return dest.stream.getAudioTracks()[0];
  } catch {
    return null;
  }
}

function playSceneVoiceover(sceneIdx) {
  const st = videoRecorderState;
  // Stop any previous scene voiceover before starting the new one so 2 voices NEVER overlap!
  if (st.voiceSources?.length) {
    st.voiceSources.forEach((s) => {
      try { s.stop(); } catch { /* ignore */ }
    });
    st.voiceSources = [];
  }
  const buf = st.voiceBuffers?.[sceneIdx];
  if (!buf || !st.audioCtx || !st.voiceGain || st.audioCtx.state === 'closed') return;
  try {
    const src = st.audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(st.voiceGain);
    src.start(0);
    st.voiceSources.push(src);
  } catch {
    // ignore
  }
}

function drawVideoOverlay(ctx, w, h, sceneCfg, tSec) {
  // Subtle cinematic top/bottom letterbox gradient
  const topGrad = ctx.createLinearGradient(0, 0, 0, 120);
  topGrad.addColorStop(0, 'rgba(4, 12, 28, 0.72)');
  topGrad.addColorStop(1, 'rgba(4, 12, 28, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, 120);

  const botGrad = ctx.createLinearGradient(0, h - 185, 0, h);
  botGrad.addColorStop(0, 'rgba(4, 12, 28, 0)');
  botGrad.addColorStop(1, 'rgba(4, 12, 28, 0.9)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h - 185, w, 185);

  // Top-left brand watermark
  ctx.fillStyle = 'rgba(6, 20, 44, 0.78)';
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(28, 22, 310, 42, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#00f5ff';
  ctx.font = '800 14px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('★ SMART ENTERPRISE 3D • AI', 44, 43);

  // Top-right KPI badges
  const badges = ['45+ NHÂN SỰ', '8 PHÒNG BAN', 'AI 98.8%'];
  badges.forEach((b, i) => {
    const bx = w - 375 + i * 118;
    ctx.fillStyle = 'rgba(6, 20, 44, 0.78)';
    ctx.strokeStyle = i === 2 ? 'rgba(255, 176, 0, 0.7)' : 'rgba(56, 189, 248, 0.5)';
    ctx.beginPath();
    ctx.roundRect(bx, 24, 110, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = i === 2 ? '#fbbf24' : '#e0f2fe';
    ctx.font = '700 12px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b, bx + 55, 41);
  });

  const showCenterCard =
    (sceneCfg.mode === 'intro' && tSec < 2.8) ||
    (sceneCfg.mode === 'outro' && tSec > (videoRecorderState.totalDuration || VIDEO_DURATION) - 4.5);

  if (showCenterCard) {
    // Brief cinematic intro/outro glass title card (2.8s intro so 3D scene shines immediately!)
    ctx.fillStyle = 'rgba(5, 16, 36, 0.56)';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(8, 24, 52, 0.88)';
    ctx.strokeStyle = sceneCfg.mode === 'intro' ? '#00f5ff' : '#ffb000';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(120, h / 2 - 125, w - 240, 250, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffb000';
    ctx.font = '800 18px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sceneCfg.kicker, w / 2, h / 2 - 68);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(sceneCfg.title, w / 2, h / 2 - 6, w - 300);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 20px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(sceneCfg.sub, w / 2, h / 2 + 64, w - 300);
  } else {
    // Broadcast-style Lower-Third Caption Bar
    ctx.fillStyle = 'rgba(6, 20, 44, 0.84)';
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(36, h - 134, w - 72, 98, 16);
    ctx.fill();
    ctx.stroke();

    // Gold vertical accent bar
    ctx.fillStyle = '#ffb000';
    ctx.beginPath();
    ctx.roundRect(50, h - 118, 6, 66, 3);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffb000';
    ctx.font = '800 14px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(sceneCfg.kicker, 72, h - 106);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(sceneCfg.title, 72, h - 76, w - 160);

    ctx.fillStyle = '#bae6fd';
    ctx.font = '500 15px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(sceneCfg.sub, 72, h - 48, w - 160);
  }

  // Bottom cyan progress bar
  const totalDur = videoRecorderState.totalDuration || VIDEO_DURATION;
  const pct = Math.min(1, tSec / totalDur);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(0, h - 6, w, 6);
  const pGrad = ctx.createLinearGradient(0, 0, w * pct, 0);
  pGrad.addColorStop(0, '#00f5ff');
  pGrad.addColorStop(1, '#ffb000');
  ctx.fillStyle = pGrad;
  ctx.fillRect(0, h - 6, w * pct, 6);
}

function renderVideoCompositeFrame(dt) {
  const st = videoRecorderState;
  st.elapsed += dt;

  // Find active scene
  let idx = VIDEO_SCENES.findIndex((s) => st.elapsed >= s.start && st.elapsed < s.end);
  if (idx === -1) idx = VIDEO_SCENES.length - 1;
  const sc = VIDEO_SCENES[idx];

  if (idx !== st.lastSceneIdx) {
    st.lastSceneIdx = idx;
    playSceneVoiceover(idx);
    camTween = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...sc.camPos),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...sc.camTarget),
      progress: 0,
      duration: 2.2,
    };
    activeWeather = sc.weather;
    applyTimeOfDay(sc.hour);
    heatmapMode = Boolean(sc.heatmap);
    if (sc.boost) syncBoostTimer = 4.0;
  } else {
    // Gentle cinematic orbital drift during each scene
    const driftAngle = dt * 0.08;
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), driftAngle);
    camera.position.copy(controls.target).add(offset);
  }

  // Draw live 3D WebGL frame + cinematic overlays onto 1280x720 recording canvas
  const w = st.canvas.width;
  const h = st.canvas.height;
  st.ctx.drawImage(renderer.domElement, 0, 0, w, h);
  drawVideoOverlay(st.ctx, w, h, sc, st.elapsed);

  const totalDur = st.totalDuration || VIDEO_DURATION;
  if (videoRecText) {
    videoRecText.textContent = `🎙️ Đang quay Video + Giọng thuyết minh... ${String(Math.floor(st.elapsed)).padStart(2, '0')}s / ${totalDur}s`;
  }

  if (st.elapsed >= totalDur) {
    stopIntroVideoRecording();
  }
}

async function startIntroVideoRecording({ autoDownload = true } = {}) {
  if (videoRecorderState.active) return;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  stopTour();
  stopScenario();

  if (videoRecHud) videoRecHud.classList.remove('hidden');
  if (videoRecText) videoRecText.textContent = '⏳ Đang nạp giọng thuyết minh tiếng Việt & nhạc nền...';
  if (videoBtnLabel) videoBtnLabel.textContent = 'Đang nạp...';

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  videoRecorderState.canvas = canvas;
  videoRecorderState.ctx = ctx;
  videoRecorderState.chunks = [];
  videoRecorderState.elapsed = 0;
  videoRecorderState.lastSceneIdx = -1;
  videoRecorderState.autoDownload = autoDownload;
  videoRecorderState.savedTimeSpeed = timeCycleSpeed;
  timeCycleSpeed = 0;

  const videoStream = canvas.captureStream(30);
  const audioTrack = await initVideoAudioAndVoiceover();
  if (audioTrack) videoStream.addTrack(audioTrack);

  const preferredMimes = audioTrack
    ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mime = preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) || '';

  const recorder = mime
    ? new MediaRecorder(videoStream, { mimeType: mime, videoBitsPerSecond: 4200000 })
    : new MediaRecorder(videoStream, { videoBitsPerSecond: 4200000 });
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) videoRecorderState.chunks.push(e.data);
  };
  recorder.onstop = async () => {
    const blob = new Blob(videoRecorderState.chunks, { type: 'video/webm' });

    // 1. Auto-save directly into d:\BaiHTTQT\Smart_Enterprise_3D_Intro.webm (when running on Vite dev server)
    try {
      await fetch('/__save-video', { method: 'POST', body: blob });
    } catch {
      // ignore if static hosting
    }

    // 2. Also trigger browser download so user has it immediately
    if (videoRecorderState.autoDownload) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Smart_Enterprise_3D_Intro.webm';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }

    tourStepEl.textContent = '🎬 Video đã xong!';
    tourTextEl.textContent = 'Đã xuất xong Video Giới Thiệu 3D (Smart_Enterprise_3D_Intro.webm)!';
    tourBanner.classList.remove('hidden');
    window.__VIDEO_SAVED__ = true;
  };

  videoRecorderState.mediaRecorder = recorder;
  videoRecorderState.active = true;
  recorder.start(500);

  if (btnRecordVideo) btnRecordVideo.classList.add('recording');
  if (videoBtnLabel) videoBtnLabel.textContent = 'Đang quay...';
  if (videoRecHud) videoRecHud.classList.remove('hidden');
}

function stopIntroVideoRecording() {
  if (!videoRecorderState.active) return;
  videoRecorderState.active = false;
  heatmapMode = false;
  timeCycleSpeed = videoRecorderState.savedTimeSpeed;
  updateTimeSpeedBtnUI();

  if (videoRecorderState.bgmSource) {
    try { videoRecorderState.bgmSource.stop(); } catch { /* ignore */ }
    videoRecorderState.bgmSource = null;
  }
  if (videoRecorderState.voiceSources?.length) {
    videoRecorderState.voiceSources.forEach((s) => {
      try { s.stop(); } catch { /* ignore */ }
    });
    videoRecorderState.voiceSources = [];
  }
  if (videoRecorderState.audioTimer) {
    clearInterval(videoRecorderState.audioTimer);
    videoRecorderState.audioTimer = null;
  }
  if (videoRecorderState.audioCtx) {
    videoRecorderState.audioCtx.close().catch(() => {});
    videoRecorderState.audioCtx = null;
  }
  if (videoRecorderState.mediaRecorder && videoRecorderState.mediaRecorder.state !== 'inactive') {
    videoRecorderState.mediaRecorder.stop();
  }
  if (btnRecordVideo) btnRecordVideo.classList.remove('recording');
  if (videoBtnLabel) videoBtnLabel.textContent = 'Video Intro';
  if (videoRecHud) videoRecHud.classList.add('hidden');
}

if (btnRecordVideo) {
  btnRecordVideo.addEventListener('click', () => {
    const noDl = new URLSearchParams(window.location.search).get('nodownload') === '1';
    if (videoRecorderState.active) stopIntroVideoRecording();
    else startIntroVideoRecording({ autoDownload: !noDl });
  });
}

if (btnStopVideo) {
  btnStopVideo.addEventListener('click', () => stopIntroVideoRecording());
}

// Auto-trigger recording when opened with ?autorecord=1
if (new URLSearchParams(window.location.search).get('autorecord') === '1') {
  setTimeout(() => startIntroVideoRecording({ autoDownload: false }), 1200);
}

// ============================================================================
// 8C. INTERACTIVE 3D MISSIONS: HELICOPTER PATROL, IT OVERHEAT DRILL & FPV MODE
// ============================================================================
const heliFlight = { phase: 'idle', t: 0, startAngle: 0 };
const itDrill = { active: false, timer: 0 };
let fpvMode = false;

const btnHeliFlight = document.getElementById('btn-heli-flight');
const btnItAlert = document.getElementById('btn-it-alert');
const btnFpvDirector = document.getElementById('btn-fpv-director');

function startHelicopterFlight() {
  if (!complex.rooftopHeli) return;
  if (heliFlight.phase !== 'idle') return;
  stopTour();
  stopScenario();
  heliFlight.phase = 'takeoff';
  heliFlight.t = 0;
  if (btnHeliFlight) btnHeliFlight.classList.add('active');
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(-22, 32, 42),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(0, 14, -4),
    progress: 0,
    duration: 1.5,
  };
  tourStepEl.textContent = '🚁 Trực thăng cất cánh';
  tourTextEl.textContent = 'Trực thăng điều hành đang cất cánh từ bãi đáp "H", bật đèn pha tuần tra 360° quanh tòa nhà & thành phố ven sông!';
  tourBanner.classList.remove('hidden');
  speakVi('Trực thăng điều hành đang cất cánh từ bãi đáp tầng thượng, thực hiện vòng bay tuần tra quanh trụ sở và thành phố thông minh.', { force: true });
}

function startItOverheatDrill() {
  stopTour();
  stopScenario();
  itDrill.active = true;
  itDrill.timer = 8.5;
  syncBoostTimer = 8.5;
  if (btnItAlert) btnItAlert.classList.add('active');
  selectZone('it');
  tourStepEl.textContent = '🔥 Sự cố IT Server (P0)';
  tourTextEl.textContent = '🔥 CẢNH BÁO P0 PHÒNG IT SERVER: Nhiệt độ 89°C — AI đang kích hoạt làm mát khẩn cấp & báo cáo GĐ Hoàng Đức Anh!';
  tourBanner.classList.remove('hidden');
  speakVi('Cảnh báo khẩn cấp P0 tại phòng IT Server! Nhiệt độ cụm máy chủ tăng lên 89 độ C. Trung tâm AI đã kích hoạt hệ thống làm mát tự động và gửi cảnh báo lên Giám đốc Hoàng Đức Anh.', { force: true });
}

function setFpvDirectorMode(enabled) {
  fpvMode = enabled;
  if (btnFpvDirector) {
    btnFpvDirector.classList.toggle('active', fpvMode);
    btnFpvDirector.textContent = fpvMode ? '🕶️ Mắt GĐ: BẬT' : '🕶️ Mắt GĐ';
  }
  if (fpvMode) {
    setWalkMode(true);
    if (complex.playerAvatar) {
      complex.playerAvatar.visible = false;
      const av = complex.playerAvatar;
      camTween = {
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(av.position.x, av.position.y + 1.62, av.position.z),
        startTarget: controls.target.clone(),
        endTarget: new THREE.Vector3(av.position.x, av.position.y + 1.5, av.position.z - 8),
        progress: 0,
        duration: 0.9,
      };
    }
    tourStepEl.textContent = '🕶️ Góc nhìn Mắt Giám đốc';
    tourTextEl.textContent = 'Đang nhập vai góc nhìn thứ nhất của Giám đốc Hoàng Đức Anh — dùng phím W A S D hoặc nhấp sàn để đi dạo trong công ty!';
    tourBanner.classList.remove('hidden');
    speakVi('Đã chuyển sang góc nhìn thứ nhất của Giám đốc Hoàng Đức Anh. Bạn có thể dùng phím W A S D để đi dạo trực tiếp trong công ty.', { force: true });
  } else {
    if (complex.playerAvatar) complex.playerAvatar.visible = true;
    setWalkMode(false);
    selectZone('overview');
  }
}

if (btnHeliFlight) btnHeliFlight.addEventListener('click', () => startHelicopterFlight());
if (btnItAlert) btnItAlert.addEventListener('click', () => startItOverheatDrill());
if (btnFpvDirector) btnFpvDirector.addEventListener('click', () => setFpvDirectorMode(!fpvMode));

// Sparkling 3D Waterfront City Fireworks Show
let fireworksActive = false;
const fireworksGroup = new THREE.Group();
fireworksGroup.visible = false;
scene.add(fireworksGroup);
const fireworkColors = [0xffb000, 0x00f5ff, 0xf472b6, 0x4ade80];
const fireworkBursts = fireworkColors.map((col, idx) => {
  const count = 42;
  const dirs = [];
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const spd = 0.55 + Math.random() * 0.55;
    dirs.push(new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd, Math.sin(phi) * Math.sin(theta) * spd));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: col, size: 1.05, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fireworksGroup.add(points);
  return {
    points,
    dirs,
    origin: new THREE.Vector3(-36 + idx * 26, 34 + (idx % 2) * 10, -58),
    age: idx * 0.65,
    life: 2.6,
  };
});

const btnFireworks = document.getElementById('btn-fireworks');
function setFireworksActive(active) {
  fireworksActive = active;
  fireworksGroup.visible = active;
  if (btnFireworks) {
    btnFireworks.classList.toggle('active', active);
    btnFireworks.textContent = active ? '🎆 Pháo hoa: BẬT' : '🎆 Pháo hoa';
  }
  if (active) {
    camTween = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(-18, 22, 46),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(0, 14, -22),
      progress: 0,
      duration: 1.4,
    };
    tourStepEl.textContent = '🎆 Pháo hoa Đô thị';
    tourTextEl.textContent = 'Đang trình diễn pháo hoa nghệ thuật rực rỡ trên bầu trời thành phố ven sông, Vòng quay Mặt Trời & Tháp đôi Sky-Bridge!';
    tourBanner.classList.remove('hidden');
  } else {
    tourBanner.classList.add('hidden');
  }
}
if (btnFireworks) btnFireworks.addEventListener('click', () => setFireworksActive(!fireworksActive));

animate();

// ============================================================================
// 9. RESPONSIVE RESIZE
// ============================================================================
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});


// ============================================================================
// 10. SYSTEM OUTPUTS HUB (5 CORE BUSINESS OUTPUTS + PDF / EXCEL CSV / ZALO)
// ============================================================================
const btnOutputs = document.getElementById('btn-outputs');
const outputsModal = document.getElementById('outputs-modal');
const outputsClose = document.getElementById('outputs-close');
const outputsGrid = document.getElementById('outputs-grid');
const btnExportPdf = document.getElementById('btn-export-pdf');
const btnExportCsv = document.getElementById('btn-export-csv');
const btnExportZalo = document.getElementById('btn-export-zalo');

function getSystemOutputsSnapshot() {
  const approvedCount = proposals.filter((p) => p.approved).length;
  const totalProposals = proposals.length;
  const paidDepts = PAYROLL_DEPTS.filter((p) => p.paid).length;
  const totalPayrollStr = formatVnd(getTotalPayroll());
  const workLabel =
    staffWorkSpeed === 0 ? 'Đang nghỉ chờ lệnh' : staffWorkSpeed > 1.5 ? 'Tăng tốc hết công suất' : 'Vận hành chuẩn';

  return [
    {
      title: '1. Báo cáo Điều hành & Dự báo AI',
      badge: `${approvedCount}/${totalProposals} Đề xuất đã duyệt`,
      bullets: [
        'Báo cáo tổng kết cuối ngày <strong>Daily Executive Brief (17:00 ICT)</strong> gửi tự động qua <strong>Zalo Bot</strong>.',
        'Dự báo doanh thu tháng: <strong>18,4 tỷ VNĐ (+19,2%)</strong> với độ chính xác AI <strong>96,4%</strong>.',
        `Ký duyệt số đề xuất AI cho Ban Giám đốc (<strong>Hoàng Đức Anh</strong> & <strong>Bùi Xuân Diệu</strong>): <strong>${approvedCount}/${totalProposals}</strong> đã phê duyệt.`,
      ],
    },
    {
      title: '2. Đầu ra Tài chính – Kế toán & Nhân sự',
      badge: paidDepts === PAYROLL_DEPTS.length ? 'Đã chi trả 100%' : `${paidDepts}/${PAYROLL_DEPTS.length} phòng đã trả`,
      bullets: [
        'Chấm công tự động <strong>AI FaceID</strong> cho <strong>45+ nhân sự</strong> (chuyên cần đạt <strong>98,5%</strong>).',
        `Bảng lương tự động & lệnh chi trả: <strong>${totalPayrollStr}</strong> (gồm lương cơ bản + thưởng AI KPI).`,
        'Báo cáo thu – chi & đề xuất tối ưu tiết kiệm <strong>420 triệu VNĐ/quý</strong>.',
      ],
    },
    {
      title: '3. Đầu ra Kinh doanh & Marketing (CRM)',
      badge: 'ROAS 4.8x',
      bullets: [
        'Xử lý đơn hàng khép kín: <strong>412 đơn hàng</strong> đồng bộ trực tiếp từ Kinh doanh → Kho → Kế toán.',
        'Phân loại khách hàng VIP tự động & chạy <strong>14 chiến dịch AI Marketing</strong> hiệu quả <strong>ROAS 4.8x</strong>.',
        'Hợp đồng & đề xuất ưu đãi gửi trực tiếp qua hệ thống số hóa.',
      ],
    },
    {
      title: '4. Đầu ra Vận hành Kho & Chuỗi cung ứng',
      badge: 'Tự động hóa 95%',
      bullets: [
        'Lệnh điều phối <strong>2 Robot AGV tự hành</strong> + <strong>băng chuyền quét laser</strong> phân loại hàng hóa.',
        'Cảnh báo tồn kho thời gian thực & lịch trình xuất hàng cho <strong>2 xe tải giao vận</strong>.',
        'Quản lý năng lượng xanh tại <strong>4 trạm sạc xe điện EV năng lượng mặt trời</strong>.',
      ],
    },
    {
      title: '5. Giám sát Hạ tầng IT & Cảnh báo LabOps',
      badge: 'Đồng bộ 18 ms',
      bullets: [
        `Trạng thái vận hành toàn tập đoàn: <strong>${workLabel}</strong> • Hiệu suất tổng hợp <strong>98,8%</strong>.`,
        'Giám sát máy chủ <strong>IT Server 24/7</strong>, phân loại cảnh báo sự cố <strong>P0/P1</strong> cho Admin.',
        'Bản đồ nhiệt hiệu suất <strong>3D Heatmap</strong> giúp nhận diện điểm nóng tức thời.',
      ],
    },
  ];
}

function renderOutputsModal() {
  if (!outputsGrid) return;
  const items = getSystemOutputsSnapshot();
  outputsGrid.innerHTML = items
    .map(
      (item) => `
      <div class="output-card">
        <div class="output-card-head">
          <div class="output-card-title">${item.title}</div>
          <span class="output-badge">${item.badge}</span>
        </div>
        <ul>
          ${item.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
      </div>
    `
    )
    .join('');
}

function exportOutputsCsv() {
  const rows = [
    ['Nhóm Sản Phẩm Đầu Ra', 'Chỉ Số / Trạng Thái', 'Chi Tiết Đầu Ra Hệ Thống'],
    ...getSystemOutputsSnapshot().map((it) => [
      it.title,
      it.badge,
      it.bullets.map((b) => b.replace(/<[^>]+>/g, '')).join(' | '),
    ]),
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'San_Pham_Dau_Ra_Smart_Enterprise_AI.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function printOutputsPdf() {
  const items = getSystemOutputsSnapshot();
  const nowStr = new Date().toLocaleString('vi-VN');
  const win = window.open('', '_blank', 'width=900,height=750');
  if (!win) return;
  win.document.write(`<!DOCTYPE html>
  <html lang="vi"><head><meta charset="UTF-8"><title>Báo Cáo Sản Phẩm Đầu Ra — Smart Enterprise 3D AI</title>
  <style>
    body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 28px; line-height: 1.5; }
    h1 { color: #0c4a6e; margin: 0 0 6px; font-size: 22px; }
    .meta { color: #475569; font-size: 13px; margin-bottom: 18px; border-bottom: 2px solid #0284c7; padding-bottom: 10px; }
    .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 16px; margin-bottom: 12px; background: #f8fafc; }
    .card h3 { margin: 0 0 6px; color: #0369a1; font-size: 15px; display: flex; justify-content: space-between; }
    .badge { font-size: 12px; color: #15803d; background: #dcfce7; padding: 2px 8px; border-radius: 999px; }
    ul { margin: 4px 0 0; padding-left: 18px; font-size: 13px; }
    .sign { margin-top: 26px; display: flex; justify-content: space-between; font-size: 13px; text-align: center; }
  </style></head><body>
    <h1>BÁO CÁO SẢN PHẨM ĐẦU RA — HỆ THỐNG QUẢN TRỊ DOANH NGHIỆP TÍCH HỢP AI</h1>
    <div class="meta">Giám đốc: <strong>Hoàng Đức Anh</strong> • Phó Giám đốc: <strong>Bùi Xuân Diệu</strong> • Xuất lúc: ${nowStr}</div>
    ${items
      .map(
        (it) => `<div class="card"><h3><span>${it.title}</span><span class="badge">${it.badge}</span></h3><ul>${it.bullets
          .map((b) => `<li>${b}</li>`)
          .join('')}</ul></div>`
      )
      .join('')}
    <div class="sign">
      <div><strong>PHÓ GIÁM ĐỐC ĐIỀU HÀNH</strong><br><br><br>Bùi Xuân Diệu</div>
      <div><strong>GIÁM ĐỐC ĐIỀU HÀNH</strong><br><br><br>Hoàng Đức Anh</div>
    </div>
    <script>window.onload = () => { window.print(); };</script>
  </body></html>`);
  win.document.close();
}

if (btnOutputs && outputsModal) {
  btnOutputs.addEventListener('click', () => {
    renderOutputsModal();
    outputsModal.classList.remove('hidden');
  });
}
if (outputsClose && outputsModal) {
  outputsClose.addEventListener('click', () => outputsModal.classList.add('hidden'));
}
if (outputsModal) {
  outputsModal.addEventListener('click', (e) => {
    if (e.target === outputsModal) outputsModal.classList.add('hidden');
  });
}
if (btnExportCsv) btnExportCsv.addEventListener('click', exportOutputsCsv);
if (btnExportPdf) btnExportPdf.addEventListener('click', printOutputsPdf);
if (btnExportZalo) {
  btnExportZalo.addEventListener('click', () => {
    outputsModal?.classList.add('hidden');
    triggerEndOfDayToZalo({ openZalo: true });
  });
}

// Toggle 5 Floating 3D Output Product Models above the Smart Enterprise Building
const btnOutputs3DRail = document.getElementById('btn-outputs-3d-rail');
const btnOutputs3DTop = document.getElementById('btn-outputs-3d-top');
const btnViewOutputs3D = document.getElementById('btn-view-outputs-3d');

function setOutputs3DVisible(show) {
  if (!complex.outputs3D) return;
  complex.outputs3D.group.visible = show;
  if (btnOutputs3DRail) btnOutputs3DRail.classList.toggle('active', show);
  if (btnOutputs3DTop) {
    btnOutputs3DTop.classList.toggle('active', show);
    btnOutputs3DTop.textContent = show ? '🧊 Đầu ra 3D: BẬT' : '🧊 Đầu ra 3D: TẮT';
  }
  if (show) {
    outputsModal?.classList.add('hidden');
    syncBoostTimer = 4.5;
    camTween = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(-2, 23.5, 39.5),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(0, 12.2, -1.5),
      progress: 0,
      duration: 1.35,
    };
    tourStepEl.textContent = '🧊 Mô hình 3D Đầu ra';
    tourTextEl.textContent =
      'Đang hiển thị 5 Mô hình 3D Sản phẩm Đầu ra nổi trên tòa nhà: Báo cáo AI • Bảng lương ERP • Zalo Bot 17:00 • Đơn hàng CRM • Kho Robot AGV!';
    tourBanner.classList.remove('hidden');
    speakVi(
      'Đang hiển thị 5 mô hình ba chiều sản phẩm đầu ra của hệ thống: Báo cáo điều hành dự báo AI, Bảng lương tài chính ERP, Báo cáo Zalo Bot 17 giờ, Đơn hàng Marketing CRM và Lệnh xuất kho Robot AGV.',
      { force: true }
    );
  } else {
    tourBanner.classList.add('hidden');
  }
}

if (btnOutputs3DRail) {
  btnOutputs3DRail.addEventListener('click', () => {
    const next = !complex.outputs3D?.group?.visible;
    setOutputs3DVisible(next);
  });
}
if (btnOutputs3DTop) {
  btnOutputs3DTop.addEventListener('click', () => {
    const next = !complex.outputs3D?.group?.visible;
    setOutputs3DVisible(next);
  });
}
if (btnViewOutputs3D) {
  btnViewOutputs3D.addEventListener('click', () => {
    const next = !complex.outputs3D?.group?.visible;
    setOutputs3DVisible(next);
  });
}
