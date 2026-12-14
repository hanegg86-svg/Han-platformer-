// ============================================================
// Fire & Star Adventure Space — Module 1: Audio, Assets & 3D Models
// Upgraded: Cel-Shading (Toon), Inverted-Hull Outlines, PMREM Studio Env & Articulated Heroes
// ============================================================
'use strict';

// --- Web Audio API SFX + 4-Theme Looping BGM Sequencer ---
const AudioFX = {
  ctx: null,
  muted: false,
  bgmTimer: null,
  bgmKey: null,
  bgmStep: 0,
  tracks: {
    MUSHROOM: {
      label: '🎵 ดนตรี: ทุ่งเห็ดแฟนตาซี 3D', bpm: 138, leadType: 'square', bassType: 'triangle',
      lead: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 1046.5, 880.0, 783.99, 0],
      bass: [261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0, 174.61, 0, 196.0, 0, 261.63, 0, 196.0, 0]
    },
    WATER: {
      label: '🎵 ดนตรี: โลกแห่งน้ำ 3D', bpm: 116, leadType: 'sine', bassType: 'triangle',
      lead: [440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 0, 392.0, 493.88, 587.33, 739.99, 659.25, 587.33, 493.88, 0],
      bass: [220.0, 261.63, 329.63, 261.63, 196.0, 246.94, 293.66, 246.94, 174.61, 220.0, 261.63, 220.0, 196.0, 246.94, 293.66, 0]
    },
    FIRE: {
      label: '🎵 ดนตรี: โลกแห่งไฟ 3D', bpm: 148, leadType: 'sawtooth', bassType: 'square',
      lead: [329.63, 349.23, 440.0, 349.23, 329.63, 293.66, 329.63, 0, 440.0, 493.88, 523.25, 493.88, 440.0, 349.23, 329.63, 0],
      bass: [164.81, 164.81, 174.61, 164.81, 146.83, 146.83, 164.81, 0, 220.0, 220.0, 174.61, 174.61, 164.81, 146.83, 130.81, 0]
    },
    THUNDER: {
      label: '🎵 ดนตรี: โลกแห่งสายฟ้า 3D', bpm: 158, leadType: 'square', bassType: 'sawtooth',
      lead: [587.33, 0, 698.46, 880.0, 783.99, 698.46, 587.33, 523.25, 587.33, 880.0, 1046.5, 880.0, 783.99, 698.46, 659.25, 0],
      bass: [146.83, 293.66, 146.83, 293.66, 130.81, 261.63, 130.81, 261.63, 174.61, 349.23, 174.61, 349.23, 164.81, 329.63, 146.83, 0]
    },
    ICE: {
      label: '🎵 ดนตรี: โลกแห่งน้ำแข็ง 3D', bpm: 132, leadType: 'triangle', bassType: 'sine',
      lead: [783.99, 987.77, 1174.66, 987.77, 880.0, 783.99, 659.25, 0, 783.99, 1046.5, 1318.51, 1046.5, 987.77, 880.0, 783.99, 0],
      bass: [196.0, 293.66, 196.0, 293.66, 174.61, 261.63, 164.81, 246.94, 130.81, 261.63, 146.83, 293.66, 196.0, 246.94, 196.0, 0]
    },
    SPACE: {
      label: '🎵 ดนตรี: โลกอวกาศ 3D', bpm: 142, leadType: 'sine', bassType: 'sawtooth',
      lead: [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33, 523.25, 783.99, 1174.66, 1046.5, 880.0, 783.99, 659.25, 0],
      bass: [130.81, 130.81, 196.0, 130.81, 110.0, 110.0, 164.81, 110.0, 146.83, 146.83, 220.0, 146.83, 196.0, 164.81, 130.81, 0]
    }
  },
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  tone(f1, f2, dur, type = 'sine', vol = 0.13, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, now);
    if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  },
  noise(dur, vol = 0.16, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const sz = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, sz, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < sz; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(900, now);
    flt.frequency.exponentialRampToValueAtTime(120, now + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  },
  jump() { this.tone(330, 690, 0.14, 'triangle', 0.15); },
  doubleJump() { this.tone(480, 960, 0.16, 'sine', 0.15); },
  spring() { this.tone(240, 1080, 0.25, 'sine', 0.17); },
  geyser() { this.noise(0.18, 0.13); this.tone(340, 860, 0.18, 'sine', 0.12); },
  lavaDrop() { this.noise(0.22, 0.15); this.tone(180, 65, 0.22, 'sawtooth', 0.1); },
  thunder() { this.noise(0.36, 0.22); this.tone(900, 140, 0.18, 'sawtooth', 0.12); this.tone(130, 42, 0.34, 'square', 0.13, 0.05); },
  coin() { this.tone(880, 1320, 0.08, 'sine', 0.11); this.tone(1320, 1760, 0.12, 'sine', 0.11, 0.06); },
  dash() { this.noise(0.15, 0.14); this.tone(520, 180, 0.15, 'sawtooth', 0.08); },
  starThrow() { this.tone(720, 1280, 0.1, 'triangle', 0.12); },
  hit() { this.tone(220, 75, 0.14, 'square', 0.11); this.noise(0.08, 0.1); },
  hurt() { this.tone(260, 90, 0.24, 'sawtooth', 0.14); },
  portal() { for (let i = 0; i < 6; i++) this.tone(300 + i * 140, 520 + i * 180, 0.22, 'sine', 0.1, i * 0.09); },
  bossSlam() { this.noise(0.32, 0.22); this.tone(120, 42, 0.34, 'sawtooth', 0.15); },
  explode() { this.tone(140, 38, 0.24, 'sawtooth', 0.16, 0); this.tone(90, 28, 0.22, 'triangle', 0.14, 0.04); },
  iceWarn() { this.tone(1320, 1760, 0.10, 'sine', 0.08, 0); },
  lightning() { this.tone(1680, 320, 0.14, 'sawtooth', 0.14, 0); this.tone(920, 180, 0.16, 'square', 0.10, 0.04); },
  iceShatter() { this.tone(1180, 460, 0.09, 'triangle', 0.10, 0); this.tone(1560, 740, 0.08, 'sine', 0.07, 0.03); },
  burst() { this.noise(0.3, 0.18); this.tone(400, 1400, 0.35, 'sawtooth', 0.11); },
  finale() {
    this.noise(0.9, 0.26);
    this.tone(160, 36, 0.9, 'sawtooth', 0.18);
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0.85, 1.03, 1.21, 1.39, 1.65, 1.83];
    const durs = [0.16, 0.16, 0.16, 0.24, 0.16, 0.55];
    notes.forEach((n, idx) => this.tone(n, n, durs[idx], 'triangle', 0.14, delays[idx]));
  },
  stopBGM() {
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
  },
  playBGM(theme, isBoss = false) {
    const key = theme + (isBoss ? '_BOSS' : '');
    if (this.bgmKey === key && this.bgmTimer) return;
    this.bgmKey = key;
    this.stopBGM();
    const tr = this.tracks[theme] || this.tracks.MUSHROOM;
    const ind = document.getElementById('bgm-indicator');
    if (ind) ind.textContent = isBoss ? `${tr.label} (บอส!)` : tr.label;
    if (this.muted || !this.ctx) return;

    const effBpm = isBoss ? Math.round(tr.bpm * 1.15) : tr.bpm;
    const stepMs = Math.round((60 / effBpm / 2) * 1000);
    this.bgmStep = 0;
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const i = this.bgmStep % tr.lead.length;
      const dur = (stepMs / 1000) * 0.85;
      if (tr.lead[i] > 0) this.tone(tr.lead[i], tr.lead[i], dur, tr.leadType, isBoss ? 0.042 : 0.036);
      if (tr.bass[i] > 0) this.tone(tr.bass[i], tr.bass[i], dur * 0.95, tr.bassType, isBoss ? 0.05 : 0.042);
      if (isBoss && i % 2 === 0) this.tone(95, 48, 0.06, 'triangle', 0.038);
      this.bgmStep++;
    }, stepMs);
  }
};

// --- DOM Refs ---
const viewport = document.getElementById('viewport');
const threeRoot = document.getElementById('three-root');
const hudHearts = document.getElementById('hud-hearts');
const hudStarBar = document.getElementById('hud-star-bar');
const hudStarBarMobile = document.getElementById('hud-star-bar-mobile');
const hudStage = document.getElementById('hud-stage');
const hudScore = document.getElementById('hud-score');
const bossHud = document.getElementById('boss-hud');
const bossNameEl = document.getElementById('boss-name');
const bossHpFill = document.getElementById('boss-hp-fill');
const bossHpText = document.getElementById('boss-hp-text');
const tipBanner = document.getElementById('tip-banner');
const warpOverlay = document.getElementById('warp-overlay');
const warpText = document.getElementById('warp-text');
const lightningFlashEl = document.getElementById('lightning-flash');
const overlayTitle = document.getElementById('overlay-title');
const overlayGameOver = document.getElementById('overlay-gameover');
const overlayVictory = document.getElementById('overlay-victory');
const victoryTitleBox = document.getElementById('victory-title-box');
const gameoverScore = document.getElementById('gameover-score');
const victoryScore = document.getElementById('victory-score');
const btnMute = document.getElementById('btn-mute');
const overlayShop = document.getElementById('overlay-shop');
const shopGrid = document.getElementById('shop-grid');
const shopWalletEl = document.getElementById('shop-wallet');
const titleWalletEl = document.getElementById('title-wallet');
const btnShopTop = document.getElementById('btn-shop-top');
const btnOpenShop = document.getElementById('btn-open-shop');
const btnCloseShop = document.getElementById('btn-close-shop');

function updateAttackButtonLabel() {
  const ch = getCurrentChar();
  const ctrlStarEl = document.getElementById('ctrl-star');
  if (ctrlStarEl) {
    ctrlStarEl.innerHTML = '<span>' + ch.attackLabel + '</span><span class="key-hint">X</span>';
  }
  if (titleWalletEl) titleWalletEl.textContent = shopData.coins;
  if (shopWalletEl) shopWalletEl.textContent = shopData.coins;
}

function renderShop() {
  if (shopWalletEl) shopWalletEl.textContent = shopData.coins;
  if (titleWalletEl) titleWalletEl.textContent = shopData.coins;
  shopGrid.innerHTML = '';
  CHARACTER_ORDER.forEach((cid) => {
    const ch = CHARACTERS[cid];
    const isOwned = shopData.owned.includes(cid);
    const isSelected = shopData.selected === cid;
    const canAfford = shopData.coins >= ch.price;

    const card = document.createElement('div');
    card.className = 'rounded-2xl p-3 border transition-all flex flex-col justify-between gap-2 ' + (
      isSelected
        ? 'bg-amber-400/12 border-amber-300 shadow-lg shadow-amber-500/15'
        : 'bg-slate-950/70 border-white/12 hover:border-white/25'
    );

    const lockBanner = document.getElementById('shop-lock-banner');
    if (lockBanner) lockBanner.classList.toggle('hidden', !!shopData.shopUnlocked);

    let btnHtml = '';
    if (isSelected) {
      btnHtml = '<button type="button" disabled class="w-full py-2 rounded-xl bg-emerald-500/25 border border-emerald-400/60 text-emerald-200 text-xs font-extrabold">✓ กำลังใช้งาน</button>';
    } else if (isOwned) {
      btnHtml = '<button type="button" data-shop-action="equip" data-char="' + cid + '" class="game-btn w-full py-2 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/60 text-sky-100 text-xs font-extrabold cursor-pointer">เลือกใช้ตัวละครนี้</button>';
    } else if (!shopData.shopUnlocked) {
      btnHtml = '<button type="button" data-shop-action="buy" data-char="' + cid + '" class="w-full py-2 rounded-xl bg-rose-950/70 border border-rose-400/40 text-rose-200 text-[11px] font-bold cursor-not-allowed">🔒 จบเกมครั้งแรกเพื่อปลดล็อก (' + ch.price + ' ★)</button>';
    } else if (canAfford) {
      btnHtml = '<button type="button" data-shop-action="buy" data-char="' + cid + '" class="game-btn w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-extrabold cursor-pointer shadow">ซื้อ ' + ch.price + ' ★</button>';
    } else {
      btnHtml = '<button type="button" data-shop-action="buy" data-char="' + cid + '" class="w-full py-2 rounded-xl bg-slate-800/80 border border-white/10 text-slate-400 text-xs font-bold cursor-not-allowed">🔒 ต้องใช้ ' + ch.price + ' ★</button>';
    }

    card.innerHTML =
      '<div class="flex items-center gap-2.5">' +
        '<div class="w-14 h-14 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center shrink-0">' + ch.avatarSvg + '</div>' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-1.5"><span class="text-sm font-extrabold text-white">' + ch.name + '</span>' +
          (isSelected ? '<span class="px-1.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-bold">ใช้งาน</span>' : '') +
          '</div>' +
          '<div class="text-[11px] font-bold text-amber-300">' + ch.attackTitle + '</div>' +
          '<div class="text-[10px] text-slate-300 leading-snug mt-0.5">' + ch.desc + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="space-y-1 text-[10px] bg-slate-900/75 rounded-xl p-2 border border-white/5">' +
        '<div class="flex items-center gap-2"><span class="w-16 text-slate-300">ความแรง</span><div class="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-rose-400 rounded-full" style="width:' + ch.statAtk + '%"></div></div></div>' +
        '<div class="flex items-center gap-2"><span class="w-16 text-slate-300">ความรัว</span><div class="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-amber-300 rounded-full" style="width:' + ch.statRate + '%"></div></div></div>' +
        '<div class="flex items-center gap-2"><span class="w-16 text-slate-300">ความคล่อง</span><div class="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-sky-400 rounded-full" style="width:' + ch.statSpd + '%"></div></div></div>' +
      '</div>' +
      btnHtml;

    shopGrid.appendChild(card);
  });
}

function openShop() {
  AudioFX.init();
  renderShop();
  overlayShop.classList.remove('hidden');
}

function closeShop() {
  overlayShop.classList.add('hidden');
  updateAttackButtonLabel();
}

shopGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-shop-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-shop-action');
  const cid = btn.getAttribute('data-char');
  const ch = CHARACTERS[cid];
  if (!ch) return;

  if (action === 'buy') {
    if (!shopData.shopUnlocked) {
      AudioFX.hurt();
      showTip('🔒 ต้องจบเกมครั้งแรก (พิชิตบอสใหญ่โลก 6) ก่อนจึงจะซื้อตัวละครได้!', 2.6);
      return;
    }
    if (shopData.coins < ch.price) {
      AudioFX.hurt();
      showTip('เหรียญไม่พอ! ขาดอีก ' + (ch.price - shopData.coins) + ' ★', 1.8);
      return;
    }
    shopData.coins -= ch.price;
    if (!shopData.owned.includes(cid)) shopData.owned.push(cid);
    shopData.selected = cid;
    saveShopData();
    AudioFX.portal();
    equipHeroMesh(cid);
    renderShop();
    showTip('🎉 ปลดล็อกและเลือกใช้ ' + ch.name + ' แล้ว!', 2.2);
  } else if (action === 'equip') {
    if (!shopData.owned.includes(cid)) return;
    shopData.selected = cid;
    saveShopData();
    AudioFX.coin();
    equipHeroMesh(cid);
    renderShop();
    showTip('✨ เปลี่ยนเป็น ' + ch.name + ' เรียบร้อย!', 1.8);
  }
});

btnShopTop.addEventListener('click', openShop);
btnOpenShop.addEventListener('click', openShop);
btnCloseShop.addEventListener('click', closeShop);
const btnBurst = document.getElementById('ctrl-burst');

const stageIntroBanner = document.getElementById('stage-intro-banner');
const stageIntroTag = document.getElementById('stage-intro-tag');
const stageIntroTitle = document.getElementById('stage-intro-title');
const stageIntroSub = document.getElementById('stage-intro-sub');
let stageIntroTimeout = null;

function showStageIntro(tag, title, sub, borderCls) {
  if (stageIntroTimeout) clearTimeout(stageIntroTimeout);
  stageIntroTag.textContent = tag;
  stageIntroTitle.textContent = title;
  stageIntroSub.textContent = sub;
  stageIntroBanner.className = `absolute top-14 sm:top-16 left-1/2 z-20 pointer-events-none text-center px-6 py-3 rounded-2xl bg-slate-950/85 border-2 ${borderCls} shadow-2xl backdrop-blur-sm min-w-[260px] sm:min-w-[360px]`;
  void stageIntroBanner.offsetWidth;
  stageIntroBanner.classList.add('stage-banner-anim');
  stageIntroTimeout = setTimeout(() => {
    stageIntroBanner.classList.add('hidden');
    stageIntroBanner.classList.remove('stage-banner-anim');
  }, 2650);
}

// --- Three.js Setup (Crisp ACES Filmic Tone Mapping + Procedural Studio Env + Cel Shading) ---
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x93c5fd, 0.011);

const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 160);
camera.position.set(0, 4.2, 16.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.outputEncoding = THREE.sRGBEncoding;
threeRoot.appendChild(renderer.domElement);
const maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4;

// Crisp 3-Band Cel-Shading Gradient Map (for props/bosses)
const toonGradientMap = (() => {
  const data = new Uint8Array([
    115, 115, 115, 255,
    196, 196, 196, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

function makeToonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: toonGradientMap,
    emissive: opts.emissive !== undefined ? opts.emissive : color,
    emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.08,
    transparent: !!opts.transparent,
    opacity: opts.opacity !== undefined ? opts.opacity : 1.0
  });
}

// Watertight Smooth-Normal Outline Geometry Builder (eliminates cracks on ExtrudeGeometry/Cylinder seams)
function buildSmoothOutlineGeometry(srcGeo) {
  const geo = srcGeo.clone();
  const pos = geo.attributes.position;
  if (!pos) return geo;
  geo.computeVertexNormals();
  const norm = geo.attributes.normal;
  const map = new Map();
  for (let i = 0; i < pos.count; i++) {
    const k = `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`;
    let acc = map.get(k);
    if (!acc) { acc = [0, 0, 0]; map.set(k, acc); }
    acc[0] += norm.getX(i);
    acc[1] += norm.getY(i);
    acc[2] += norm.getZ(i);
  }
  const smooth = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const k = `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`;
    const acc = map.get(k);
    const len = Math.hypot(acc[0], acc[1], acc[2]) || 1;
    smooth[i * 3] = acc[0] / len;
    smooth[i * 3 + 1] = acc[1] / len;
    smooth[i * 3 + 2] = acc[2] / len;
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(smooth, 3));
  return geo;
}

// Uniform Normal-Extruded Cartoon Ink Outline (crisp 2D illustration linework in 3D)
function addSmoothOutline(mesh, thickness = 0.042, outlineColor = 0x541f08) {
  const outGeo = buildSmoothOutlineGeometry(mesh.geometry);
  const outMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(outlineColor) },
      uThickness: { value: thickness }
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        vec3 displaced = position + normalize(normal) * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide,
    toneMapped: false
  });
  const outline = new THREE.Mesh(outGeo, outMat);
  outline.userData.isOutline = true;
  mesh.add(outline);
  return outline;
}

// Legacy alias for boss/projectile compatibility
function addOutlineMesh(mesh, scaleFactor = 1.07, outlineColor = 0x140a1f) {
  const thick = Math.max(0.022, (scaleFactor - 1.0) * 0.48);
  return addSmoothOutline(mesh, thick, outlineColor);
}

// Custom GLSL 2D-Illustration Cartoon Hero Shader (vivid trailer-exact colors, never washed out!)
function createCartoonHeroMat(opts = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorBottom: { value: new THREE.Color(opts.bottom !== undefined ? opts.bottom : 0xff5a12) },
      uColorTop: { value: new THREE.Color(opts.top !== undefined ? opts.top : 0xff8c1a) },
      uColorCore: { value: new THREE.Color(opts.core !== undefined ? opts.core : 0xffd54a) },
      uShadowTint: { value: new THREE.Color(opts.shadow !== undefined ? opts.shadow : 0xcf3808) },
      uRimColor: { value: new THREE.Color(opts.rim !== undefined ? opts.rim : 0xfff099) },
      uCoreCenter: { value: new THREE.Vector3(...(opts.coreCenter || [0, 0.42, 0.34])) },
      uCoreRadius: { value: opts.coreRadius !== undefined ? opts.coreRadius : 0.54 },
      uCoreStrength: { value: opts.coreStrength !== undefined ? opts.coreStrength : 0.0 },
      uRimStrength: { value: opts.rimStrength !== undefined ? opts.rimStrength : 0.24 },
      uYMin: { value: opts.yMin !== undefined ? opts.yMin : -0.2 },
      uYMax: { value: opts.yMax !== undefined ? opts.yMax : 1.35 }
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorBottom;
      uniform vec3 uColorTop;
      uniform vec3 uColorCore;
      uniform vec3 uShadowTint;
      uniform vec3 uRimColor;
      uniform vec3 uCoreCenter;
      uniform float uCoreRadius;
      uniform float uCoreStrength;
      uniform float uRimStrength;
      uniform float uYMin;
      uniform float uYMax;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(vec3(-0.32, 0.72, 0.62));

        // Vertical gradient from rich base to vibrant upper hue
        float h = clamp((vLocalPos.y - uYMin) / max(0.001, (uYMax - uYMin)), 0.0, 1.0);
        vec3 baseCol = mix(uColorBottom, uColorTop, smoothstep(0.0, 1.0, h));

        // Soft inner front-belly/face golden glow (matches trailer artwork!)
        if (uCoreStrength > 0.001) {
          float dist = length((vLocalPos - uCoreCenter) * vec3(1.05, 0.92, 0.85));
          float coreMask = (1.0 - smoothstep(uCoreRadius * 0.22, uCoreRadius, dist)) * smoothstep(-0.05, 0.25, vLocalPos.z);
          baseCol = mix(baseCol, uColorCore, coreMask * uCoreStrength);
        }

        // Clean 2-band studio cartoon cel shading (saturated shadow, never muddy or white-out)
        float ndl = dot(N, L);
        float lit = smoothstep(-0.18, 0.22, ndl);
        vec3 shaded = mix(mix(baseCol, uShadowTint, 0.34), baseCol, lit);

        // Subtle sunlit upper-left rim highlight
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);
        float upperMask = smoothstep(-0.1, 0.75, N.y);
        shaded = mix(shaded, uRimColor, fresnel * upperMask * uRimStrength);

        gl_FragColor = vec4(shaded, 1.0);
      }
    `,
    toneMapped: false
  });
}

// Soft Radial Glow Sprite Texture (cached for floating star & sparks)
const softGlowSpriteTex = (() => {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 252, 210, 0.95)');
  g.addColorStop(0.32, 'rgba(255, 215, 70, 0.55)');
  g.addColorStop(0.7, 'rgba(255, 168, 20, 0.16)');
  g.addColorStop(1, 'rgba(255, 140, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
})();

// Smooth Seamless Capsule Limb (single LatheGeometry so normal-extruded outline has zero seams!)
function createSmoothCapsuleGeometry(radius, length, radialSegs = 14) {
  const pts = [];
  const half = length * 0.5;
  const capSegs = 6;
  for (let i = 0; i <= capSegs; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / capSegs);
    pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * radius), -half - Math.sin(a) * -radius));
  }
  // Fix: build clean bottom-to-top profile from y = -length to y = 0
  pts.length = 0;
  for (let i = 0; i <= capSegs; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / capSegs);
    pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * radius), -length + Math.sin(a) * radius));
  }
  for (let i = 0; i <= capSegs; i++) {
    const a = (Math.PI / 2) * (i / capSegs);
    pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * radius), Math.sin(a) * radius));
  }
  return new THREE.LatheGeometry(pts, radialSegs);
}

function createCapsuleLimb(radius, length, mat, outlineColor = 0x541f08, outlineThick = 0.036) {
  const geo = createSmoothCapsuleGeometry(radius, length, 14);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  addSmoothOutline(mesh, outlineThick, outlineColor);
  return mesh;
}

// Expressive Trailer-Accurate Glossy Cartoon Eye (clean dark oval + crisp specular dot)
function createCartoonEye(radius = 0.09, irisColor = 0x261006) {
  const g = new THREE.Group();
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 14, 12),
    new THREE.MeshBasicMaterial({ color: irisColor, toneMapped: false })
  );
  eye.scale.set(0.84, 1.15, 0.46);
  const shineMain = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.34, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
  );
  shineMain.position.set(-radius * 0.24, radius * 0.36, radius * 0.42);
  g.add(eye, shineMain);
  return g;
}

// Dual-State Expressive Mouth (cute curved smile + happy open 'D' mouth when jumping/attacking)
function createCartoonMouth(inkColor = 0x261006, scale = 1.0) {
  const g = new THREE.Group();
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.088 * scale, 0.022 * scale, 8, 18, Math.PI),
    new THREE.MeshBasicMaterial({ color: inkColor, toneMapped: false })
  );
  smile.rotation.z = Math.PI;
  smile.position.y = 0.03 * scale;

  const openGroup = new THREE.Group();
  const cavity = new THREE.Mesh(
    new THREE.CircleGeometry(0.105 * scale, 18, Math.PI, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x4a120a, side: THREE.DoubleSide, toneMapped: false })
  );
  cavity.position.y = 0.04 * scale;
  const tongue = new THREE.Mesh(
    new THREE.CircleGeometry(0.062 * scale, 14, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0xff6b81, side: THREE.DoubleSide, toneMapped: false })
  );
  tongue.position.set(0, -0.055 * scale, 0.008);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.105 * scale, 0.017 * scale, 6, 18, Math.PI),
    new THREE.MeshBasicMaterial({ color: inkColor, toneMapped: false })
  );
  rim.rotation.z = Math.PI;
  rim.position.set(0, 0.04 * scale, 0.006);
  const topLip = new THREE.Mesh(
    new THREE.BoxGeometry(0.21 * scale, 0.026 * scale, 0.018),
    new THREE.MeshBasicMaterial({ color: inkColor, toneMapped: false })
  );
  topLip.position.set(0, 0.04 * scale, 0.006);
  openGroup.add(cavity, tongue, rim, topLip);
  openGroup.visible = false;

  g.add(smile, openGroup);
  g.userData = { smile, openGroup };
  return g;
}

// Chubby Rounded 5-Pointed Cartoon Star (exact match to trailer's golden star companion!)
function createCartoonStarMesh(outerR = 0.28, innerR = 0.145) {
  const shape = new THREE.Shape();
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  // Smooth rounded star tips using quadratic curves between midpoints
  const mid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
  const start = mid(pts[9], pts[0]);
  shape.moveTo(start[0], start[1]);
  for (let i = 0; i < 10; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % 10];
    const m = mid(curr, next);
    shape.quadraticCurveTo(curr[0], curr[1], m[0], m[1]);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.038,
    bevelSegments: 6,
    curveSegments: 10
  });
  geo.center();
  const mat = createCartoonHeroMat({
    bottom: 0xffa800,
    top: 0xffe44d,
    core: 0xfff9c4,
    shadow: 0xd97706,
    rim: 0xffffff,
    coreCenter: [0, 0, 0.08],
    coreRadius: outerR * 0.85,
    coreStrength: 0.65,
    rimStrength: 0.35,
    yMin: -outerR,
    yMax: outerR
  });
  const starMesh = new THREE.Mesh(geo, mat);
  addSmoothOutline(starMesh, 0.026, 0x8a4500);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGlowSpriteTex,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  glow.scale.set(outerR * 3.6, outerR * 3.6, 1);
  starMesh.add(glow);
  return starMesh;
}

function makeCanvasTex(w, h, drawFn, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = maxAniso;
  if (rx !== 1 || ry !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
  }
  return tex;
}

// 6 Procedural Sky Textures
const skyTextures = {
  MUSHROOM: makeCanvasTex(512, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0.0, '#0284c7');
    grd.addColorStop(0.42, '#38bdf8');
    grd.addColorStop(0.76, '#67e8f9');
    grd.addColorStop(1.0, '#fef08a');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    ['rgba(244,63,94,0.22)', 'rgba(251,146,60,0.22)', 'rgba(250,204,21,0.22)', 'rgba(52,211,153,0.22)', 'rgba(168,85,247,0.22)'].forEach((col, i) => {
      g.strokeStyle = col; g.lineWidth = 14;
      g.beginPath(); g.arc(w * 0.5, h * 0.92, 230 - i * 14, Math.PI, 0); g.stroke();
    });
    const sun = g.createRadialGradient(w * 0.78, h * 0.22, 10, w * 0.78, h * 0.22, 130);
    sun.addColorStop(0, 'rgba(255,253,200,0.98)'); sun.addColorStop(0.5, 'rgba(253,224,71,0.45)'); sun.addColorStop(1, 'rgba(253,224,71,0)');
    g.fillStyle = sun; g.fillRect(0, 0, w, h);
  }),
  WATER: makeCanvasTex(512, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0.0, '#0284c7');
    grd.addColorStop(0.38, '#06b6d4');
    grd.addColorStop(0.72, '#2dd4bf');
    grd.addColorStop(1.0, '#a5f3fc');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const rays = g.createRadialGradient(w * 0.5, 0, 20, w * 0.5, 0, 420);
    rays.addColorStop(0, 'rgba(240,253,250,0.65)'); rays.addColorStop(0.5, 'rgba(56,189,248,0.25)'); rays.addColorStop(1, 'rgba(6,182,212,0)');
    g.fillStyle = rays; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 28; i++) {
      g.beginPath(); g.arc((i * 73) % w, (i * 59) % h, 3 + (i % 5) * 2.5, 0, Math.PI * 2); g.fill();
    }
  }),
  FIRE: makeCanvasTex(512, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0.0, '#3b0764');
    grd.addColorStop(0.32, '#be123c');
    grd.addColorStop(0.68, '#f97316');
    grd.addColorStop(1.0, '#facc15');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w * 0.5, h * 0.85, 20, w * 0.5, h * 0.85, 320);
    glow.addColorStop(0, 'rgba(254,240,138,0.85)'); glow.addColorStop(1, 'rgba(249,115,22,0)');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
  }),
  THUNDER: makeCanvasTex(512, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0.0, '#0f0728');
    grd.addColorStop(0.38, '#4c1d95');
    grd.addColorStop(0.72, '#0284c7');
    grd.addColorStop(1.0, '#38bdf8');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w * 0.5, h * 0.25, 10, w * 0.5, h * 0.25, 260);
    glow.addColorStop(0, 'rgba(250,204,21,0.45)'); glow.addColorStop(0.5, 'rgba(232,121,249,0.28)'); glow.addColorStop(1, 'rgba(56,189,248,0)');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
  }),
  ICE: makeCanvasTex(512, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1e1b4b');
    grad.addColorStop(0.36, '#0284c7');
    grad.addColorStop(0.72, '#38bdf8');
    grad.addColorStop(1, '#e0f2fe');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    const aur1 = g.createLinearGradient(0, h * 0.08, w, h * 0.34);
    aur1.addColorStop(0, 'rgba(52,211,153,0.0)');
    aur1.addColorStop(0.28, 'rgba(52,211,153,0.52)');
    aur1.addColorStop(0.55, 'rgba(244,114,182,0.48)');
    aur1.addColorStop(0.82, 'rgba(34,211,238,0.46)');
    aur1.addColorStop(1, 'rgba(56,189,248,0.0)');
    g.fillStyle = aur1;
    g.fillRect(0, h * 0.08, w, h * 0.28);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    for (let i = 0; i < 85; i++) {
      const r = (i % 3 === 0) ? 2.6 : 1.5;
      g.beginPath(); g.arc((i * 71) % w, (i * 53) % (h * 0.85), r, 0, Math.PI * 2); g.fill();
    }
  }),
  SPACE: makeCanvasTex(512, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#020617');
    grad.addColorStop(0.38, '#1e1b4b');
    grad.addColorStop(0.72, '#4c1d95');
    grad.addColorStop(1.0, '#0f172a');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    const neb1 = g.createRadialGradient(w * 0.25, h * 0.35, 10, w * 0.25, h * 0.35, 190);
    neb1.addColorStop(0, 'rgba(232,121,249,0.45)'); neb1.addColorStop(1, 'rgba(232,121,249,0)');
    g.fillStyle = neb1; g.fillRect(0, 0, w, h);
    const neb2 = g.createRadialGradient(w * 0.78, h * 0.58, 10, w * 0.78, h * 0.58, 210);
    neb2.addColorStop(0, 'rgba(56,189,248,0.42)'); neb2.addColorStop(1, 'rgba(56,189,248,0)');
    g.fillStyle = neb2; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      g.fillStyle = i % 4 === 0 ? '#fde047' : (i % 3 === 0 ? '#67e8f9' : '#ffffff');
      const r = (i % 5 === 0) ? 2.4 : 1.3;
      g.beginPath(); g.arc((i * 89) % w, (i * 61) % h, r, 0, Math.PI * 2); g.fill();
    }
  })
};

// Procedural Platform Textures
const texBrick = makeCanvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d97706'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c <= 4; c++) {
      const x = c * 64 + off, y = r * 64;
      const grd = g.createLinearGradient(x, y, x, y + 64);
      grd.addColorStop(0, '#fbbf24'); grd.addColorStop(1, '#d97706');
      g.fillStyle = grd; g.fillRect(x + 3, y + 3, 58, 58);
      g.fillStyle = 'rgba(255,255,255,0.32)'; g.fillRect(x + 4, y + 4, 56, 5);
      g.strokeStyle = '#78350f'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, 60, 60);
    }
  }
}, 2, 1);

const texDirt = makeCanvasTex(256, 256, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#9a4c18'); grd.addColorStop(1, '#5c280a');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(255,200,140,0.14)' : 'rgba(40,15,5,0.22)';
    g.beginPath(); g.arc((i * 53) % w, (i * 89) % h, 6 + (i % 4) * 4, 0, Math.PI * 2); g.fill();
  }
}, 3, 1);

const texGrass = makeCanvasTex(256, 256, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#4ade80'); grd.addColorStop(1, '#16a34a');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(220,252,231,0.28)';
  for (let i = 0; i < 50; i++) g.fillRect((i * 43) % w, (i * 71) % h, 10, 4);
}, 3, 1);

const texMush = makeCanvasTex(256, 128, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#f472b6'); grd.addColorStop(1, '#be185d');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.92)';
  [[36, 36, 18], [116, 78, 22], [198, 40, 19], [244, 96, 15]].forEach(([x, y, r]) => {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  });
});

const texAqua = makeCanvasTex(256, 128, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#67e8f9'); grd.addColorStop(0.5, '#0ea5e9'); grd.addColorStop(1, '#0284c7');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 48, 0); g.lineTo(i * 48 + 34, h); g.stroke(); }
});

const texMagma = makeCanvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#292524'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#f97316'; g.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    g.beginPath(); g.moveTo(i * 58, 0); g.lineTo(i * 58 + 20, h * 0.5); g.lineTo(i * 58 - 8, h); g.stroke();
  }
  g.fillStyle = '#fde047'; g.fillRect(0, 0, w, 10);
});

const texVolt = makeCanvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#1e293b'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#38bdf8'; g.lineWidth = 4;
  g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#facc15'; g.fillRect(0, 0, w, 10);
});

const texIce = makeCanvasTex(256, 128, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(0.35, '#7dd3fc');
  grad.addColorStop(1, '#0284c7');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.45)';
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(i * 48, 0); g.lineTo(i * 48 + 20, 0);
    g.lineTo(i * 48 - 16, h); g.lineTo(i * 48 - 36, h);
    g.closePath(); g.fill();
  }
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 8);
});

const texSpace = makeCanvasTex(256, 128, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#312e81');
  grad.addColorStop(1, '#0f172a');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c084fc'; g.lineWidth = 3;
  g.strokeRect(4, 4, w - 8, h - 8);
  g.strokeStyle = 'rgba(56,189,248,0.55)'; g.lineWidth = 2;
  for (let x = 32; x < w; x += 32) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, h - 8); g.stroke(); }
  g.fillStyle = '#e879f9'; g.fillRect(0, 0, w, 9);
});

scene.background = skyTextures.MUSHROOM;

let portraitZoom = 1.0;
let portraitYOffset = 0.0;

function handleResize() {
  const rect = viewport.getBoundingClientRect();
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  const aspect = w / h;
  camera.aspect = aspect;

  if (aspect < 1.15) {
    camera.fov = Math.min(54, 40 + (1.15 - aspect) * 20);
    portraitZoom = Math.min(1.85, Math.max(1.0, 1.02 / Math.max(0.45, aspect)));
    portraitYOffset = (portraitZoom - 1.0) * 3.4;
  } else {
    camera.fov = 40;
    portraitZoom = 1.0;
    portraitYOffset = 0.0;
  }

  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

// 3-Point Studio Lighting
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.08);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.48);
dirLight.position.set(14, 24, 16);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.bias = -0.0005;
dirLight.shadow.camera.left = -24;
dirLight.shadow.camera.right = 24;
dirLight.shadow.camera.top = 16;
dirLight.shadow.camera.bottom = -10;
scene.add(dirLight);
scene.add(dirLight.target);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
rimLight.position.set(-14, 10, -14);
scene.add(rimLight);

const worldGroup = new THREE.Group();
scene.add(worldGroup);

// --- 3D Object Builders ---
function createStarMesh(radius = 0.42, color = 0xfde047, withOutline = false) {
  const shape = new THREE.Shape();
  const inner = radius * 0.48;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
  geo.center();
  const mesh = new THREE.Mesh(
    geo,
    makeToonMat(color, { emissive: color, emissiveIntensity: 0.42 })
  );
  if (withOutline) addOutlineMesh(mesh, 1.12, 0x451a03);
  return mesh;
}

// ============================================================
// Upgraded Cel-Shaded Articulated 3D Heroes (Option 1)
// ============================================================
function createFlameHero3D() {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  // Sculpted Trailer-Accurate Seamless Chubby Flame-Drop Body (Bezier ExtrudeGeometry with pillowy bevels)
  const flameShape = new THREE.Shape();
  flameShape.moveTo(0.0, 0.0);
  // Plump right cheek & belly
  flameShape.bezierCurveTo(0.32, 0.0, 0.45, 0.18, 0.45, 0.44);
  // Cute curved right flame wisp
  flameShape.bezierCurveTo(0.46, 0.60, 0.56, 0.72, 0.48, 0.86);
  flameShape.bezierCurveTo(0.40, 0.80, 0.33, 0.75, 0.27, 0.80);
  // Main central curved flame peak (sweeping gently like the trailer!)
  flameShape.bezierCurveTo(0.22, 1.00, 0.10, 1.18, -0.03, 1.24);
  flameShape.bezierCurveTo(-0.15, 1.13, -0.22, 0.95, -0.26, 0.81);
  // Cute curved left flame wisp
  flameShape.bezierCurveTo(-0.34, 0.86, -0.44, 0.91, -0.50, 0.84);
  flameShape.bezierCurveTo(-0.56, 0.70, -0.46, 0.58, -0.45, 0.44);
  // Plump left cheek back to bottom center
  flameShape.bezierCurveTo(-0.45, 0.18, -0.32, 0.0, 0.0, 0.0);

  const flameGeo = new THREE.ExtrudeGeometry(flameShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.28,
    bevelSize: 0.16,
    bevelSegments: 14,
    curveSegments: 28
  });
  flameGeo.translate(0, 0, -0.07);

  const bodyMat = createCartoonHeroMat({
    bottom: 0xff5a12,
    top: 0xff8a1d,
    core: 0xffd54a,
    shadow: 0xd13806,
    rim: 0xffe97d,
    coreCenter: [0.0, 0.43, 0.34],
    coreRadius: 0.54,
    coreStrength: 0.84,
    rimStrength: 0.24,
    yMin: -0.15,
    yMax: 1.38
  });

  const body = new THREE.Mesh(flameGeo, bodyMat);
  body.position.y = 0.44;
  body.castShadow = true;
  addSmoothOutline(body, 0.044, 0x541f08);
  bodyPivot.add(body);

  // Adorable Trailer Face (centered cleanly on the pillowy front surface)
  const eyeL = createCartoonEye(0.088, 0x261006);
  const eyeR = createCartoonEye(0.088, 0x261006);
  eyeL.position.set(-0.17, 0.90, 0.365);
  eyeR.position.set(0.17, 0.90, 0.365);

  const cheekMat = new THREE.MeshBasicMaterial({
    color: 0xff5232,
    transparent: true,
    opacity: 0.55,
    toneMapped: false
  });
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), cheekMat);
  const cheekR = cheekL.clone();
  cheekL.scale.set(1.25, 0.68, 0.32);
  cheekR.scale.set(1.25, 0.68, 0.32);
  cheekL.position.set(-0.31, 0.80, 0.345);
  cheekR.position.set(0.31, 0.80, 0.345);

  const mouth = createCartoonMouth(0x261006, 0.96);
  mouth.position.set(0.0, 0.76, 0.372);
  bodyPivot.add(eyeL, eyeR, cheekL, cheekR, mouth);

  // Cute Chubby Orange Cartoon Arms (same vibrant tangerine orange as body, exact trailer match!)
  const limbMat = createCartoonHeroMat({
    bottom: 0xf95510,
    top: 0xff7e1a,
    shadow: 0xc93506,
    rim: 0xffd56b,
    coreStrength: 0.0,
    rimStrength: 0.18,
    yMin: -0.35,
    yMax: 0.12
  });

  const armL = new THREE.Group();
  armL.position.set(-0.56, 0.80, 0.02);
  armL.add(createCapsuleLimb(0.105, 0.25, limbMat, 0x541f08, 0.036));

  const armR = new THREE.Group();
  armR.position.set(0.56, 0.80, 0.02);
  armR.add(createCapsuleLimb(0.105, 0.25, limbMat, 0x541f08, 0.036));
  bodyPivot.add(armL, armR);

  // Cute Chubby Orange Legs & Rounded Feet (exact trailer match, no bulky boots!)
  const legL = new THREE.Group(); legL.position.set(-0.20, 0.34, 0.0);
  const legR = new THREE.Group(); legR.position.set(0.20, 0.34, 0.0);
  [legL, legR].forEach((leg) => {
    const legMesh = createCapsuleLimb(0.11, 0.22, limbMat, 0x541f08, 0.036);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), limbMat);
    foot.scale.set(1.06, 0.72, 1.28);
    foot.position.set(0.0, -0.24, 0.045);
    addSmoothOutline(foot, 0.034, 0x541f08);
    leg.add(legMesh, foot);
  });
  bodyPivot.add(legL, legR);

  // Floating Chubby Golden 5-Pointed Star Companion (clean gap above flame tip!)
  const star = createCartoonStarMesh(0.27, 0.14);
  star.position.set(0, 2.20, 0.04);
  bodyPivot.add(star);

  group.userData = {
    bodyPivot,
    flameBody: body,
    armL, armR, legL, legR,
    eyes: [eyeL, eyeR],
    mouthSmile: mouth.userData.smile,
    mouthOpen: mouth.userData.openGroup,
    star,
    starBaseY: 2.20,
    charId: 'fire'
  };
  return group;
}

// --- Character Roster & Persistent Shop State ---
const CHARACTERS = {
  fire: {
    id: 'fire',
    name: 'Fire & Star',
    price: 0,
    emoji: '🔥',
    attackLabel: '★ ดาว',
    attackTitle: 'ขว้างดาว 3D (สมดุล)',
    desc: 'สายสมดุล ยิงดาวตรงแม่นยำ กระโดดคล่องตัว',
    dmg: 1.0,
    cooldown: 0.28,
    moveSpeed: 10.6,
    jumpMult: 1.0,
    gravMult: 1.0,
    dashMult: 1.0,
    statAtk: 55,
    statRate: 72,
    statSpd: 75,
    accent: '#f97316',
    avatarSvg: '<svg viewBox="0 0 64 64" class="w-12 h-12"><circle cx="32" cy="36" r="18" fill="#f97316"/><path d="M18 32 L24 16 L32 26 L40 16 L46 32 Z" fill="#fb923c"/><circle cx="32" cy="38" r="11" fill="#fde047"/><circle cx="27" cy="37" r="2.5" fill="#230d04"/><circle cx="37" cy="37" r="2.5" fill="#230d04"/><path d="M27 42 Q32 47 37 42" stroke="#230d04" stroke-width="2.5" fill="none" stroke-linecap="round"/><polygon points="32,4 35,11 42,11 36,15 38,22 32,18 26,22 28,15 22,11 29,11" fill="#fde047"/></svg>'
  },
  leafy: {
    id: 'leafy',
    name: 'Leafy',
    price: 500,
    emoji: '🍃',
    attackLabel: '🍃 ใบไม้',
    attackTitle: 'ปล่อยใบไม้คู่ (รัวไวมาก)',
    desc: 'ตัวเบา กระโดดสูง ยิงใบไม้คู่หมุนรัวเร็วมาก',
    dmg: 0.72,
    cooldown: 0.18,
    moveSpeed: 11.4,
    jumpMult: 1.12,
    gravMult: 0.88,
    dashMult: 1.05,
    statAtk: 42,
    statRate: 98,
    statSpd: 90,
    accent: '#4ade80',
    avatarSvg: '<svg viewBox="0 0 64 64" class="w-12 h-12"><path d="M32 6 C50 18 52 44 32 58 C12 44 14 18 32 6 Z" fill="#4ade80" stroke="#16a34a" stroke-width="2.5"/><line x1="32" y1="12" x2="32" y2="52" stroke="#bef264" stroke-width="2.5"/><ellipse cx="26" cy="30" rx="2.5" ry="4" fill="#0f172a"/><ellipse cx="38" cy="30" rx="2.5" ry="4" fill="#0f172a"/><path d="M25 39 Q33 44 40 37" stroke="#0f172a" stroke-width="2.8" fill="none" stroke-linecap="round"/></svg>'
  },
  needle: {
    id: 'needle',
    name: 'Needle',
    price: 900,
    emoji: '📍',
    attackLabel: '📍 พุ่งเข็ม',
    attackTitle: 'พุ่งเข็มเงิน (แรง + ทะลุศัตรู)',
    desc: 'วิ่งเร็วที่สุด ยิงเข็มเงินความเร็วสูงทะลุศัตรูได้',
    dmg: 2.0,
    cooldown: 0.40,
    moveSpeed: 11.9,
    jumpMult: 1.04,
    gravMult: 1.0,
    dashMult: 1.16,
    statAtk: 78,
    statRate: 62,
    statSpd: 96,
    accent: '#ef4444',
    avatarSvg: '<svg viewBox="0 0 64 64" class="w-12 h-12"><polygon points="32,4 37,22 27,22" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.5"/><path d="M14 22 L50 22 L43 32 L43 44 L50 54 L14 54 L21 44 L21 32 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="2"/><ellipse cx="27" cy="35" rx="2.3" ry="3.8" fill="#0f172a"/><ellipse cx="37" cy="35" rx="2.3" ry="3.8" fill="#0f172a"/><path d="M24 42 Q32 50 40 42 Z" fill="#7f1d1d" stroke="#0f172a" stroke-width="2"/></svg>'
  },
  bomby: {
    id: 'bomby',
    name: 'Bomby',
    price: 1400,
    emoji: '💣',
    attackLabel: '💣 ระเบิด',
    attackTitle: 'ปาลูกระเบิด (ระเบิดวงกว้างแรงสุด)',
    desc: 'ปาลูกระเบิดโค้ง ระเบิด AOE แรงมหาศาล ล้างศัตรูเป็นกลุ่ม',
    dmg: 3.5,
    cooldown: 0.68,
    moveSpeed: 9.8,
    jumpMult: 0.98,
    gravMult: 1.04,
    dashMult: 0.96,
    statAtk: 100,
    statRate: 36,
    statSpd: 64,
    accent: '#94a3b8',
    avatarSvg: '<svg viewBox="0 0 64 64" class="w-12 h-12"><path d="M24 18 Q18 8 10 12" stroke="#c2a878" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="10" cy="12" r="4" fill="#f97316"/><rect x="20" y="13" width="10" height="8" rx="2" transform="rotate(-30 25 17)" fill="#475569"/><circle cx="34" cy="36" r="20" fill="#3f3f46" stroke="#18181b" stroke-width="2.5"/><ellipse cx="31" cy="33" rx="2.2" ry="3.5" fill="#09090b"/><ellipse cx="42" cy="33" rx="2.2" ry="3.5" fill="#09090b"/><path d="M29 41 Q34 41 39 41" stroke="#09090b" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>'
  }
};
const CHARACTER_ORDER = ['fire', 'leafy', 'needle', 'bomby'];

const DIFFICULTIES = {
  EASY:     { id: 'EASY',     label: '🟢 ง่าย',     short: 'ง่าย',  lives: 3, maxHp: 6, enemyHpMult: 0.75, bossHpMult: 0.78, speedMult: 0.85, coinMult: 1.0, desc: '3 ชีวิต • พลัง 6 ♥ • ศัตรูและบอสอ่อนลง 25%' },
  NORMAL:   { id: 'NORMAL',   label: '🟡 ปกติ',     short: 'ปกติ',  lives: 3, maxHp: 5, enemyHpMult: 1.0,  bossHpMult: 1.0,  speedMult: 1.0,  coinMult: 1.2, desc: '3 ชีวิต • พลัง 5 ♥ • ความยากสมดุลมาตรฐาน (เหรียญ ×1.2)' },
  HARD:     { id: 'HARD',     label: '🔴 ยาก',      short: 'ยาก',   lives: 3, maxHp: 4, enemyHpMult: 1.35, bossHpMult: 1.35, speedMult: 1.22, coinMult: 1.5, desc: '3 ชีวิต • พลัง 4 ♥ • ศัตรู/บอสโหดขึ้น 35% (จบเพื่อปลดล็อก HARDCORE!)' },
  HARDCORE: { id: 'HARDCORE', label: '💀 HARDCORE', short: 'HC',    lives: 1, maxHp: 4, enemyHpMult: 1.45, bossHpMult: 1.50, speedMult: 1.30, coinMult: 2.0, desc: '💀 1 ชีวิตเดียว! ตายเริ่มโลก 1-1 ทันที • พลัง 4 ♥ • เหรียญ ×2.0' }
};

const SHOP_STORAGE_KEY = 'fire_star_shop_v1';
let shopData = {
  coins: 0, owned: ['fire'], selected: 'fire',
  shopUnlocked: false, hardcoreUnlocked: false, selectedDiff: 'NORMAL'
};
try {
  const saved = JSON.parse(localStorage.getItem(SHOP_STORAGE_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    shopData.coins = Math.max(0, Number(saved.coins) || 0);
    shopData.owned = Array.isArray(saved.owned) ? Array.from(new Set(['fire', ...saved.owned])) : ['fire'];
    shopData.selected = CHARACTERS[saved.selected] && shopData.owned.includes(saved.selected) ? saved.selected : 'fire';
    shopData.shopUnlocked = Boolean(saved.shopUnlocked);
    shopData.hardcoreUnlocked = Boolean(saved.hardcoreUnlocked);
    if (saved.selectedDiff && DIFFICULTIES[saved.selectedDiff]) {
      shopData.selectedDiff = (saved.selectedDiff === 'HARDCORE' && !shopData.hardcoreUnlocked) ? 'NORMAL' : saved.selectedDiff;
    }
  }
} catch (_) {}

function saveShopData() {
  try { localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(shopData)); } catch (_) {}
}

function getCurrentChar() {
  return CHARACTERS[shopData.selected] || CHARACTERS.fire;
}

function getCurrentDiff() {
  const key = (typeof STATE !== 'undefined' && STATE.difficulty) ? STATE.difficulty : (shopData.selectedDiff || 'NORMAL');
  return DIFFICULTIES[key] || DIFFICULTIES.NORMAL;
}

function addScoreAndCoins(pts) {
  const mult = getCurrentDiff().coinMult || 1.0;
  const amount = Math.round(pts * mult);
  STATE.score += amount;
  shopData.coins += amount;
  saveShopData();
}

function createBombyHero3D() {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  // Glossy Charcoal-Navy Cartoon Bomb Sphere (vibrant, never washed out)
  const bodyMat = createCartoonHeroMat({
    bottom: 0x1e293b,
    top: 0x3b4d66,
    core: 0x64748b,
    shadow: 0x0f172a,
    rim: 0x93c5fd,
    coreCenter: [-0.24, 0.26, 0.56],
    coreRadius: 0.42,
    coreStrength: 0.52,
    rimStrength: 0.28,
    yMin: -0.7,
    yMax: 0.7
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.66, 24, 20), bodyMat);
  body.position.y = 0.88;
  body.castShadow = true;
  addSmoothOutline(body, 0.044, 0x090d16);
  bodyPivot.add(body);

  // Cartoon Specular Shine Oval
  const gloss = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.55, toneMapped: false })
  );
  gloss.scale.set(1.2, 0.65, 0.25);
  gloss.position.set(-0.32, 1.22, 0.52);
  gloss.rotation.z = 0.55;
  bodyPivot.add(gloss);

  // Brass Fuse Cap
  const capGroup = new THREE.Group();
  capGroup.position.set(-0.22, 1.48, 0);
  capGroup.rotation.z = 0.34;
  const capMat = createCartoonHeroMat({
    bottom: 0xb45309, top: 0xfacc15, shadow: 0x78350f, rim: 0xfef08a, yMin: -0.15, yMax: 0.15
  });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.22, 16), capMat);
  addSmoothOutline(cap, 0.032, 0x1c1008);
  capGroup.add(cap);
  bodyPivot.add(capGroup);

  // Curved Rope Fuse + Crackling Cartoon Spark
  const fuseCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.28, 1.58, 0),
    new THREE.Vector3(-0.52, 1.94, 0.04),
    new THREE.Vector3(-0.82, 1.78, 0)
  );
  const fuseMat = createCartoonHeroMat({
    bottom: 0xb0895a, top: 0xe6cca5, shadow: 0x78552b, rim: 0xfef3c7, yMin: 1.5, yMax: 2.0
  });
  const fuse = new THREE.Mesh(new THREE.TubeGeometry(fuseCurve, 14, 0.052, 8, false), fuseMat);
  addSmoothOutline(fuse, 0.024, 0x261508);
  bodyPivot.add(fuse);

  const spark = createCartoonStarMesh(0.20, 0.095);
  spark.position.set(-0.84, 1.78, 0.02);
  bodyPivot.add(spark);

  // Cute Expressive Face (centered cleanly on front +Z)
  const eyeL = createCartoonEye(0.092, 0x090d16);
  const eyeR = createCartoonEye(0.092, 0x090d16);
  eyeL.position.set(-0.18, 0.94, 0.63);
  eyeR.position.set(0.18, 0.94, 0.63);
  // White sclera backing so dark eyes pop crisply against charcoal bomb!
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  [eyeL, eyeR].forEach((e) => {
    const sc = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), scleraMat);
    sc.scale.set(0.92, 1.15, 0.35);
    sc.position.z = -0.02;
    e.add(sc);
  });
  const mouth = createCartoonMouth(0x090d16, 0.95);
  mouth.position.set(0.0, 0.74, 0.65);
  bodyPivot.add(eyeL, eyeR, mouth);

  // Cute Chubby Cartoon Arms & Legs
  const limbMat = createCartoonHeroMat({
    bottom: 0x1e293b, top: 0x334155, shadow: 0x090d16, rim: 0x94a3b8, yMin: -0.35, yMax: 0.12
  });
  const armL = new THREE.Group(); armL.position.set(-0.62, 0.84, 0.02);
  armL.add(createCapsuleLimb(0.10, 0.26, limbMat, 0x090d16, 0.036));
  const armR = new THREE.Group(); armR.position.set(0.62, 0.84, 0.02);
  armR.add(createCapsuleLimb(0.10, 0.26, limbMat, 0x090d16, 0.036));
  bodyPivot.add(armL, armR);

  const bootMat = createCartoonHeroMat({
    bottom: 0xea580c, top: 0xfb923c, shadow: 0x9a3412, rim: 0xfde047, yMin: -0.35, yMax: 0.05
  });
  const legL = new THREE.Group(); legL.position.set(-0.22, 0.34, 0);
  const legR = new THREE.Group(); legR.position.set(0.22, 0.34, 0);
  [legL, legR].forEach((leg) => {
    const stem = createCapsuleLimb(0.105, 0.22, limbMat, 0x090d16, 0.034);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), bootMat);
    boot.scale.set(1.08, 0.74, 1.28);
    boot.position.set(0, -0.24, 0.045);
    addSmoothOutline(boot, 0.034, 0x090d16);
    leg.add(stem, boot);
  });
  bodyPivot.add(legL, legR);

  group.userData = {
    bodyPivot, armL, armR, legL, legR,
    eyes: [eyeL, eyeR],
    mouthSmile: mouth.userData.smile,
    mouthOpen: mouth.userData.openGroup,
    spark, charId: 'bomby'
  };
  return group;
}

function createLeafyHero3D() {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  // Seamless Pillowy Cartoon Leaf Body
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, -0.58);
  leafShape.bezierCurveTo(0.56, -0.30, 0.56, 0.36, 0, 0.76);
  leafShape.bezierCurveTo(-0.56, 0.36, -0.56, -0.30, 0, -0.58);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.14,
    bevelSegments: 12,
    curveSegments: 24
  });
  leafGeo.translate(0, 0, -0.07);

  const leafBody = new THREE.Group();
  leafBody.position.y = 0.98;
  const bodyMat = createCartoonHeroMat({
    bottom: 0x16a34a,
    top: 0x4ade80,
    core: 0xbef264,
    shadow: 0x14532d,
    rim: 0xd9f99d,
    coreCenter: [0, -0.02, 0.30],
    coreRadius: 0.52,
    coreStrength: 0.62,
    rimStrength: 0.25,
    yMin: -0.7,
    yMax: 0.9
  });
  const leafMesh = new THREE.Mesh(leafGeo, bodyMat);
  leafMesh.castShadow = true;
  addSmoothOutline(leafMesh, 0.042, 0x0a361a);
  leafBody.add(leafMesh);

  // Cute Bouncy Twin-Leaf Sprout on Top
  const sproutMat = createCartoonHeroMat({
    bottom: 0x65a30d, top: 0xbef264, shadow: 0x365314, rim: 0xf7fee7, yMin: -0.1, yMax: 0.3
  });
  const sprout = new THREE.Group();
  sprout.position.set(0, 0.88, 0);
  const sStem = createCapsuleLimb(0.042, 0.22, sproutMat, 0x0a361a, 0.022);
  sStem.position.y = 0.22;
  const sBudL = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), sproutMat);
  sBudL.scale.set(1.5, 0.65, 0.65); sBudL.position.set(-0.14, 0.26, 0); sBudL.rotation.z = 0.42;
  const sBudR = sBudL.clone();
  sBudR.position.set(0.14, 0.26, 0); sBudR.rotation.z = -0.42;
  addSmoothOutline(sBudL, 0.024, 0x0a361a);
  addSmoothOutline(sBudR, 0.024, 0x0a361a);
  sprout.add(sStem, sBudL, sBudR);
  leafBody.add(sprout);

  // Adorable Face
  const eyeL = createCartoonEye(0.088, 0x0a2e16);
  const eyeR = createCartoonEye(0.088, 0x0a2e16);
  eyeL.position.set(-0.17, 0.06, 0.32);
  eyeR.position.set(0.17, 0.06, 0.32);
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.62, toneMapped: false });
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 8), cheekMat);
  const cheekR = cheekL.clone();
  cheekL.scale.set(1.25, 0.65, 0.32); cheekR.scale.set(1.25, 0.65, 0.32);
  cheekL.position.set(-0.30, -0.04, 0.30); cheekR.position.set(0.30, -0.04, 0.30);
  const mouth = createCartoonMouth(0x0a2e16, 0.92);
  mouth.position.set(0.0, -0.09, 0.33);
  leafBody.add(eyeL, eyeR, cheekL, cheekR, mouth);
  bodyPivot.add(leafBody);

  // Cute Chubby Green Arms & Legs
  const limbMat = createCartoonHeroMat({
    bottom: 0x15803d, top: 0x22c55e, shadow: 0x052e16, rim: 0x86efac, yMin: -0.35, yMax: 0.1
  });
  const armL = new THREE.Group(); armL.position.set(-0.56, 0.86, 0.02);
  armL.add(createCapsuleLimb(0.095, 0.25, limbMat, 0x0a361a, 0.034));
  const armR = new THREE.Group(); armR.position.set(0.56, 0.86, 0.02);
  armR.add(createCapsuleLimb(0.095, 0.25, limbMat, 0x0a361a, 0.034));
  bodyPivot.add(armL, armR);

  const legL = new THREE.Group(); legL.position.set(-0.19, 0.34, 0);
  const legR = new THREE.Group(); legR.position.set(0.19, 0.34, 0);
  [legL, legR].forEach((leg) => {
    const legMesh = createCapsuleLimb(0.10, 0.22, limbMat, 0x0a361a, 0.034);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), limbMat);
    foot.scale.set(1.06, 0.72, 1.25); foot.position.set(0, -0.24, 0.045);
    addSmoothOutline(foot, 0.032, 0x0a361a);
    leg.add(legMesh, foot);
  });
  bodyPivot.add(legL, legR);

  group.userData = {
    bodyPivot, armL, armR, legL, legR,
    eyes: [eyeL, eyeR],
    mouthSmile: mouth.userData.smile,
    mouthOpen: mouth.userData.openGroup,
    leafBody, sprout, charId: 'leafy'
  };
  return group;
}

function createNeedleHero3D() {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  // Cute Chubby Crimson Spool Hero Body (LatheGeometry so it's 100% seamless!)
  const spoolPts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.50, 0.0),
    new THREE.Vector2(0.55, 0.08),
    new THREE.Vector2(0.46, 0.20),
    new THREE.Vector2(0.40, 0.50),
    new THREE.Vector2(0.46, 0.82),
    new THREE.Vector2(0.55, 0.94),
    new THREE.Vector2(0.48, 1.04),
    new THREE.Vector2(0.001, 1.06)
  ];
  const bodyMat = createCartoonHeroMat({
    bottom: 0xcf1242,
    top: 0xfb7185,
    core: 0xffcdd6,
    shadow: 0x881337,
    rim: 0xffe4e6,
    coreCenter: [0, 0.52, 0.40],
    coreRadius: 0.44,
    coreStrength: 0.45,
    rimStrength: 0.26,
    yMin: 0.0,
    yMax: 1.06
  });
  const body = new THREE.Mesh(new THREE.LatheGeometry(spoolPts, 24), bodyMat);
  body.position.y = 0.32;
  body.castShadow = true;
  addSmoothOutline(body, 0.040, 0x3b0616);
  bodyPivot.add(body);

  // Gleaming Silver-Steel Cartoon Needle Crest
  const steelMat = createCartoonHeroMat({
    bottom: 0x94a3b8, top: 0xf8fafc, shadow: 0x475569, rim: 0x38bdf8, rimStrength: 0.42, yMin: -0.35, yMax: 0.35
  });
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.68, 16), steelMat);
  spike.position.y = 1.68;
  spike.castShadow = true;
  addSmoothOutline(spike, 0.030, 0x0f172a);
  bodyPivot.add(spike);

  const glint = createCartoonStarMesh(0.14, 0.065);
  glint.position.set(0.08, 1.98, 0.12);
  bodyPivot.add(glint);

  // Cute Face
  const eyeL = createCartoonEye(0.085, 0x1e0710);
  const eyeR = createCartoonEye(0.085, 0x1e0710);
  eyeL.position.set(-0.15, 0.90, 0.42);
  eyeR.position.set(0.15, 0.90, 0.42);
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfda4af, transparent: true, opacity: 0.65, toneMapped: false });
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), cheekMat);
  const cheekR = cheekL.clone();
  cheekL.scale.set(1.25, 0.65, 0.32); cheekR.scale.set(1.25, 0.65, 0.32);
  cheekL.position.set(-0.27, 0.80, 0.40); cheekR.position.set(0.27, 0.80, 0.40);
  const mouth = createCartoonMouth(0x1e0710, 0.9);
  mouth.position.set(0.0, 0.76, 0.43);
  bodyPivot.add(eyeL, eyeR, cheekL, cheekR, mouth);

  // Cute Chubby Crimson Arms & Legs
  const limbMat = createCartoonHeroMat({
    bottom: 0xbe123c, top: 0xf43f5e, shadow: 0x881337, rim: 0xfda4af, yMin: -0.35, yMax: 0.1
  });
  const armL = new THREE.Group(); armL.position.set(-0.48, 0.84, 0.02);
  armL.add(createCapsuleLimb(0.095, 0.26, limbMat, 0x3b0616, 0.034));
  const armR = new THREE.Group(); armR.position.set(0.48, 0.84, 0.02);
  armR.add(createCapsuleLimb(0.095, 0.26, limbMat, 0x3b0616, 0.034));
  bodyPivot.add(armL, armR);

  const legL = new THREE.Group(); legL.position.set(-0.20, 0.34, 0);
  const legR = new THREE.Group(); legR.position.set(0.20, 0.34, 0);
  [legL, legR].forEach((leg) => {
    const legMesh = createCapsuleLimb(0.10, 0.22, limbMat, 0x3b0616, 0.034);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), limbMat);
    foot.scale.set(1.06, 0.72, 1.25); foot.position.set(0, -0.24, 0.045);
    addSmoothOutline(foot, 0.032, 0x3b0616);
    leg.add(legMesh, foot);
  });
  bodyPivot.add(legL, legR);

  group.userData = {
    bodyPivot, armL, armR, legL, legR,
    eyes: [eyeL, eyeR],
    mouthSmile: mouth.userData.smile,
    mouthOpen: mouth.userData.openGroup,
    spike, glint, charId: 'needle'
  };
  return group;
}

function enhanceHeroVividness(group, auraColor) {
  // Subtle Ground Contact Shadow + Soft Aura Ring (no blinding PointLight!)
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.038, 8, 28),
    new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.42, toneMapped: false })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.04;

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.54, 20),
    new THREE.MeshBasicMaterial({ color: 0x050714, transparent: true, opacity: 0.32, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.025;

  // Very gentle ambient warm bounce (0.38 instead of 3.8!) so it never bleaches nearby blocks
  const heroLight = new THREE.PointLight(auraColor, 0.38, 5.0);
  heroLight.position.set(0, 0.9, 1.2);
  group.add(auraRing, shadowDisc, heroLight);
  group.userData.auraRing = auraRing;
  return group;
}

function createHero3D(charId) {
  if (charId === 'bomby') return enhanceHeroVividness(createBombyHero3D(), 0xfacc15);
  if (charId === 'leafy') return enhanceHeroVividness(createLeafyHero3D(), 0x22c55e);
  if (charId === 'needle') return enhanceHeroVividness(createNeedleHero3D(), 0xf43f5e);
  return enhanceHeroVividness(createFlameHero3D(), 0xff6b00);
}

function createBombProjectileMesh(scale = 1) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(
    new THREE.SphereGeometry(0.36 * scale, 14, 12),
    makeToonMat(0x18181b, { emissive: 0x7f1d1d, emissiveIntensity: 0.45 })
  );
  addOutlineMesh(b, 1.12, 0x05070d);
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.36 * scale, 0.055 * scale, 8, 18),
    new THREE.MeshBasicMaterial({ color: 0xff3b30 })
  );
  const sp = new THREE.Mesh(
    new THREE.SphereGeometry(0.17 * scale, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  sp.position.set(0, 0.38 * scale, 0);
  const spHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.25 * scale, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.65 })
  );
  spHalo.position.set(0, 0.38 * scale, 0);
  g.add(b, band, sp, spHalo);
  return g;
}

function createLeafProjectileMesh(scale = 1) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.36 * scale);
  shape.bezierCurveTo(0.28 * scale, -0.1, 0.28 * scale, 0.16 * scale, 0, 0.40 * scale);
  shape.bezierCurveTo(-0.28 * scale, 0.16 * scale, -0.28 * scale, -0.1, 0, -0.36 * scale);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.07 * scale, bevelEnabled: false });
  geo.center();
  const leaf = new THREE.Mesh(
    geo,
    makeToonMat(0x00ff66, { emissive: 0x16a34a, emissiveIntensity: 0.95 })
  );
  addOutlineMesh(leaf, 1.12, 0x052e16);
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.36 * scale, 0.045 * scale, 6, 16),
    new THREE.MeshBasicMaterial({ color: 0xbef264, transparent: true, opacity: 0.85 })
  );
  g.add(leaf, halo);
  return g;
}

function createNeedleProjectileMesh(facing = 1, scale = 1) {
  const g = new THREE.Group();
  const needle = new THREE.Mesh(
    new THREE.ConeGeometry(0.13 * scale, 1.08 * scale, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x00e5ff, emissiveIntensity: 1.0, roughness: 0.08, metalness: 0.92 })
  );
  needle.rotation.z = facing >= 0 ? -Math.PI / 2 : Math.PI / 2;
  addOutlineMesh(needle, 1.14, 0x0f172a);
  const tail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14 * scale, 0.14 * scale, 0.22 * scale, 10),
    makeToonMat(0xff1744, { emissive: 0xff1744, emissiveIntensity: 0.85 })
  );
  tail.rotation.z = Math.PI / 2;
  tail.position.x = -facing * 0.46 * scale;
  const sonicRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24 * scale, 0.04 * scale, 6, 14),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
  );
  sonicRing.rotation.y = Math.PI / 2;
  sonicRing.position.x = -facing * 0.12 * scale;
  g.add(needle, tail, sonicRing);
  return g;
}

function createGiantMushroomBg(x, y, z, scale = 1, capColor = 0xef4444) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * scale, 0.75 * scale, 2.8 * scale, 12), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }));
  stem.position.y = 1.4 * scale;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1.7 * scale, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.4 }));
  cap.position.y = 2.6 * scale;
  g.add(stem, cap);
  const spotMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  [[0.8, 3.3, 0.9], [-0.9, 3.2, 0.8], [0.1, 3.9, 0.7]].forEach(([sx, sy, sz]) => {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.28 * scale, 10, 10), spotMat);
    sp.position.set(sx * scale, sy * scale, sz * scale); g.add(sp);
  });
  g.position.set(x, y, z);
  return g;
}

function createPortal3D(x, y) {
  const pg = new THREE.Group();
  const ringCols = [0xf43f5e, 0xf97316, 0xfacc15, 0x4ade80, 0x38bdf8, 0xa855f7];
  const rings = [];
  ringCols.forEach((col, idx) => {
    const rMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.75 - idx * 0.22, 0.09, 12, 32),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.8, roughness: 0.2 })
    );
    pg.add(rMesh); rings.push(rMesh);
  });
  pg.add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 14), new THREE.MeshBasicMaterial({ color: 0xffffff })));
  pg.add(new THREE.PointLight(0x38bdf8, 2.5, 11));
  pg.position.set(x, y, 0);
  worldGroup.add(pg);
  return { x, y, r: 1.8, group: pg, rings };
}

// --- Boss Procedural Textures & Ornate Builders (Matched to 6 Boss Concept Arts) ---
const bossTextures = (() => {
  // 1. Mushroom fibrous stem & radial gill underside
  const mushGills = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d9bfa0';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    for (let i = 0; i < 48; i++) {
      ctx.rotate((Math.PI * 2) / 48);
      ctx.fillStyle = i % 2 === 0 ? '#a88763' : '#f3e1c6';
      ctx.fillRect(10, -2.5, w * 0.48, 5);
    }
  });
  // 2. Sea Serpent aquatic scales
  const seaScales = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#144975';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h + 32; y += 24) {
      const off = (Math.floor(y / 24) % 2) * 16;
      for (let x = -16; x < w + 32; x += 32) {
        ctx.fillStyle = '#1e78a8';
        ctx.beginPath();
        ctx.arc(x + off, y, 15, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#0a2945';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(103, 232, 249, 0.25)';
        ctx.beginPath();
        ctx.arc(x + off, y + 4, 8, 0, Math.PI);
        ctx.fill();
      }
    }
  }, 2, 2);
  // 3. Magma Golem cracked obsidian + glowing lava veins
  const magmaRock = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#251c20';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ff6a00';
    ctx.lineWidth = 7;
    const cracks = [
      [[0, 40], [85, 95], [160, 70], [256, 120]],
      [[45, 0], [85, 95], [70, 190], [110, 256]],
      [[190, 0], [160, 70], [210, 175], [256, 220]],
      [[0, 185], [70, 190], [150, 215], [210, 175]]
    ];
    cracks.forEach(pts => {
      ctx.beginPath();
      pts.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.stroke();
    });
    ctx.strokeStyle = '#ffdf4d';
    ctx.lineWidth = 2.5;
    cracks.forEach(pts => {
      ctx.beginPath();
      pts.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.stroke();
    });
  }, 2, 2);
  // 4. Cosmic Overlord starfield constellation armor
  const cosmicArmor = makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#2e1065');
    g.addColorStop(0.5, '#4c1d95');
    g.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const stars = [[36, 48], [98, 72], [148, 42], [208, 92], [165, 152], [86, 178], [40, 218], [210, 210]];
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    stars.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.stroke();
    stars.forEach(([x, y]) => {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    });
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#f472b6' : '#ffffff';
      ctx.fillRect((i * 53) % w, (i * 97) % h, 2.5, 2.5);
    }
  }, 1, 1);
  return { mushGills, seaScales, magmaRock, cosmicArmor };
})();

function buildOrnateCrown(goldMat, gemMat, radius = 0.78, points = 5, height = 0.72, outlineCol = 0x2b1204) {
  const cg = new THREE.Group();
  const band = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.88, 0.36, 16), goldMat);
  addSmoothOutline(band, 0.032, outlineCol);
  cg.add(band);
  const rimBot = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.89, 0.055, 8, 20), goldMat);
  rimBot.rotation.x = Math.PI / 2; rimBot.position.y = -0.17;
  cg.add(rimBot);
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const isFront = i === 0;
    const h = isFront ? height * 1.18 : height;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.24, h, 5), goldMat);
    sp.position.set(Math.sin(a) * radius * 0.92, 0.16 + h * 0.45, Math.cos(a) * radius * 0.92);
    addSmoothOutline(sp, 0.025, outlineCol);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), goldMat);
    pearl.position.set(Math.sin(a) * radius * 0.92, 0.16 + h * 0.92, Math.cos(a) * radius * 0.92);
    cg.add(sp, pearl);
    if (gemMat && (isFront || i === 1 || i === points - 1)) {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(isFront ? 0.18 : 0.13, 0), gemMat);
      gem.scale.set(0.85, 1.25, 0.55);
      gem.position.set(Math.sin(a) * (radius + 0.05), 0.04, Math.cos(a) * (radius + 0.05));
      cg.add(gem);
    }
  }
  return cg;
}

function createBoss3D(theme) {
  const g = new THREE.Group();
  let body = null;
  let crown = new THREE.Group();
  let baseEmissive = 0x331111;
  let armL = null, armR = null, spinPart = null;

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x92400e, emissiveIntensity: 0.28, metalness: 0.78, roughness: 0.22 });
  const darkMouthMat = new THREE.MeshBasicMaterial({ color: 0x240707, toneMapped: false });
  const toothMat = new THREE.MeshBasicMaterial({ color: 0xfff8eb, toneMapped: false });

  if (theme === 'MUSHROOM') {
    // --- Boss 1: Mushroom King (matches 1000062690.jpg) ---
    baseEmissive = 0x3a2414;
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xf2dfc0, emissive: baseEmissive, emissiveIntensity: 0.18, roughness: 0.55 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xd62828, emissive: 0x6b1111, emissiveIntensity: 0.22, roughness: 0.30 });
    const spotMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd5, roughness: 0.45 });
    const gillMat = new THREE.MeshStandardMaterial({ map: bossTextures.mushGills, roughness: 0.7 });
    const capeMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, emissive: 0x3b0764, emissiveIntensity: 0.28, roughness: 0.5 });
    const gemMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.1, roughness: 0.15 });

    // Plump muscular mushroom torso
    body = new THREE.Mesh(new THREE.SphereGeometry(1.18, 22, 18), stemMat);
    body.scale.set(1.06, 1.18, 0.96); body.position.y = 1.54; body.castShadow = true;
    addSmoothOutline(body, 0.055, 0x2a1408);

    // Stout stompy legs with toes
    [-0.58, 0.58].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.78, 12), stemMat);
      leg.position.set(lx, 0.40, 0.05);
      addSmoothOutline(leg, 0.042, 0x2a1408);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), stemMat);
      foot.scale.set(1.05, 0.58, 1.25); foot.position.set(lx, 0.14, 0.18);
      addSmoothOutline(foot, 0.038, 0x2a1408);
      g.add(leg, foot);
    });

    // Muscular arms with spiked golden wrist bracers & chunky fists
    [[-1, 'L'], [1, 'R']].forEach(([dir, side]) => {
      const arm = new THREE.Group();
      arm.position.set(dir * 1.28, 1.88, 0.12);
      const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), stemMat);
      bicep.scale.set(1.15, 0.9, 0.95); bicep.position.set(dir * 0.24, -0.08, 0);
      addSmoothOutline(bicep, 0.038, 0x2a1408);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.92, 12), stemMat);
      forearm.position.set(dir * 0.56, -0.45, 0.14); forearm.rotation.z = -dir * 0.52;
      addSmoothOutline(forearm, 0.038, 0x2a1408);
      const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 0.30, 12), goldMat);
      bracer.position.set(dir * 0.74, -0.66, 0.22); bracer.rotation.z = -dir * 0.52;
      addSmoothOutline(bracer, 0.028, 0x2a1408);
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), goldMat);
        sp.position.set(Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44);
        sp.rotation.z = -Math.PI / 2; sp.rotation.y = -a;
        bracer.add(sp);
      }
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.40, 12, 10), stemMat);
      fist.scale.set(1.08, 0.95, 1.05); fist.position.set(dir * 0.94, -0.84, 0.32);
      addSmoothOutline(fist, 0.04, 0x2a1408);
      arm.add(bicep, forearm, bracer, fist);
      if (side === 'L') armL = arm; else armR = arm;
    });

    // Royal purple cape + two golden mushroom shoulder clasps
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.75, 2.25, 14, 1, true, Math.PI * 0.65, Math.PI * 0.7), capeMat);
    cape.position.set(0, 1.38, -0.22);
    cape.material.side = THREE.DoubleSide;
    [-0.92, 0.92].forEach(cx => {
      const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12), goldMat);
      clasp.rotation.x = Math.PI / 2; clasp.position.set(cx, 2.02, 0.88);
      addSmoothOutline(clasp, 0.024, 0x2a1408);
      g.add(clasp);
    });

    // Giant domed scarlet mushroom cap + ribbed gill underside + organic bumpy spots
    const cap = new THREE.Mesh(new THREE.SphereGeometry(2.25, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), capMat);
    cap.scale.set(1.06, 0.86, 1.02); cap.position.y = 2.52; cap.castShadow = true;
    addSmoothOutline(cap, 0.06, 0x3b0909);
    const gills = new THREE.Mesh(new THREE.CircleGeometry(2.28, 24), gillMat);
    gills.rotation.x = Math.PI / 2; gills.position.y = 2.66;

    [[0, 3.92, 1.32, 0.42], [-1.38, 3.35, 1.38, 0.38], [1.38, 3.35, 1.38, 0.38],
     [-1.92, 3.05, 0.15, 0.34], [1.92, 3.05, 0.15, 0.34], [-0.85, 4.02, 0.45, 0.32],
     [0.92, 3.98, 0.40, 0.34], [0, 3.78, -1.45, 0.40]].forEach(([sx, sy, sz, sr]) => {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(sr, 10, 8), spotMat);
      sp.scale.set(1.15, 0.55, 0.85); sp.position.set(sx, sy, sz);
      addSmoothOutline(sp, 0.025, 0x5c2010);
      g.add(sp);
    });

    // Fierce angry brow, glowing yellow eyes, roaring fanged mouth
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe047, toneMapped: false });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.scale.set(1.15, 0.82, 0.6); eyeR.scale.set(1.15, 0.82, 0.6);
    eyeL.position.set(-0.46, 2.10, 1.06); eyeR.position.set(0.46, 2.10, 1.06);
    const browL = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.26), stemMat);
    const browR = browL.clone();
    browL.position.set(-0.45, 2.34, 1.10); browL.rotation.z = -0.34;
    browR.position.set(0.45, 2.34, 1.10); browR.rotation.z = 0.34;
    addSmoothOutline(browL, 0.028, 0x2a1408); addSmoothOutline(browR, 0.028, 0x2a1408);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.48, 0.22), darkMouthMat);
    mouth.position.set(0, 1.54, 1.10);
    [-0.36, -0.12, 0.12, 0.36].forEach(tx => {
      const topT = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 5), toothMat);
      topT.rotation.x = Math.PI; topT.position.set(tx, 1.70, 1.18);
      const botT = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 5), toothMat);
      botT.position.set(tx * 0.9, 1.38, 1.18);
      g.add(topT, botT);
    });

    // Ornate 5-point gold crown with purple gems
    crown = buildOrnateCrown(goldMat, gemMat, 0.86, 5, 0.82, 0x2a1408);
    crown.position.y = 4.46;

    g.add(body, armL, armR, cape, cap, gills, eyeL, eyeR, browL, browR, mouth, crown);
    const bossGlow = new THREE.PointLight(0xc084fc, 2.2, 13); bossGlow.position.set(0, 2.2, 2.4); g.add(bossGlow);

  } else if (theme === 'WATER') {
    // --- Boss 2: Sea Serpent / Leviathan King (matches 1000062691.jpg) ---
    baseEmissive = 0x0a3b5c;
    const scaleMat = new THREE.MeshStandardMaterial({ map: bossTextures.seaScales, color: 0x38bdf8, emissive: baseEmissive, emissiveIntensity: 0.30, roughness: 0.26, metalness: 0.22 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x0f766e, emissiveIntensity: 0.24, roughness: 0.32 });
    const crysMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x00d8ff, emissiveIntensity: 0.95, roughness: 0.12 });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.45, roughness: 0.25 });

    // Muscular scaled torso + segmented teal belly + aquatic tail
    body = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 0.78, 2.42, 16), scaleMat);
    body.position.y = 1.48; body.castShadow = true;
    addSmoothOutline(body, 0.055, 0x061d33);
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.76 - i * 0.06, 12, 10), bellyMat);
      seg.scale.set(1.05, 0.42, 0.55); seg.position.set(0, 2.15 - i * 0.48, 0.72 - i * 0.05);
      addSmoothOutline(seg, 0.025, 0x061d33);
      g.add(seg);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.82, 2.1, 12), scaleMat);
    tail.position.set(0, 0.42, -1.05); tail.rotation.x = -1.18;
    addSmoothOutline(tail, 0.045, 0x061d33);

    // Dorsal spine fins down the back
    for (let i = 0; i < 4; i++) {
      const df = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.95 - i * 0.12, 4), finMat);
      df.position.set(0, 3.25 - i * 0.55, -0.82 - i * 0.08); df.rotation.x = -0.65;
      addSmoothOutline(df, 0.025, 0x061d33);
      g.add(df);
    }

    // Draconic sea-serpent head with snout, roaring fanged jaw & flared cheek gill fins
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.88, 16, 14), scaleMat);
    head.scale.set(1.08, 0.92, 1.15); head.position.set(0, 2.94, 0.25);
    addSmoothOutline(head, 0.045, 0x061d33);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 0.85), scaleMat);
    snout.position.set(0, 2.90, 0.96);
    addSmoothOutline(snout, 0.032, 0x061d33);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.75), bellyMat);
    jaw.position.set(0, 2.48, 0.94); jaw.rotation.x = 0.22;
    addSmoothOutline(jaw, 0.028, 0x061d33);
    const maw = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.45), darkMouthMat);
    maw.position.set(0, 2.68, 0.98);
    [-0.32, -0.14, 0.14, 0.32].forEach(fx => {
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 5), toothMat);
      f1.rotation.x = Math.PI; f1.position.set(fx, 2.74, 1.32);
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 5), toothMat);
      f2.position.set(fx * 0.88, 2.58, 1.28);
      g.add(f1, f2);
    });
    // Flared gill fins on cheeks
    [-1, 1].forEach(dir => {
      for (let k = 0; k < 2; k++) {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.05 - k * 0.2, 4), finMat);
        fin.position.set(dir * (0.98 + k * 0.12), 2.98 - k * 0.28, 0.18);
        fin.rotation.z = -dir * (1.15 + k * 0.28);
        addSmoothOutline(fin, 0.025, 0x061d33);
        g.add(fin);
      }
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd43b, toneMapped: false });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.42, 3.10, 1.04); eyeR.position.set(0.42, 3.10, 1.04);

    // Crystal-encrusted shoulders & webbed clawed arms
    [[-1, 'L'], [1, 'R']].forEach(([dir, side]) => {
      const arm = new THREE.Group(); arm.position.set(dir * 1.42, 2.30, 0.05);
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), scaleMat);
      pauldron.scale.set(1.15, 0.85, 1.0);
      addSmoothOutline(pauldron, 0.04, 0x061d33);
      arm.add(pauldron);
      [[0.12, 0.62, 0, 0.34, 1.38, 0.42], [0.46, 0.42, 0.16, 0.26, 1.05, 0.82], [-0.12, 0.52, -0.22, 0.24, 0.95, 0.22]].forEach(([cx, cy, cz, cr, ch, rz]) => {
        const crMesh = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 6), crysMat);
        crMesh.position.set(dir * cx, cy, cz); crMesh.rotation.z = -dir * rz;
        addSmoothOutline(crMesh, 0.028, 0x061d33);
        arm.add(crMesh);
      });
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.45, 10), scaleMat);
      limb.position.set(dir * 0.44, -0.62, 0.22); limb.rotation.z = -dir * 0.34;
      addSmoothOutline(limb, 0.038, 0x061d33);
      const clawHand = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), scaleMat);
      clawHand.position.set(dir * 0.70, -1.26, 0.36);
      addSmoothOutline(clawHand, 0.035, 0x061d33);
      for (let c = -1; c <= 1; c++) {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.36, 5), toothMat);
        cl.position.set(dir * 0.72 + c * 0.14, -1.56, 0.46); cl.rotation.x = Math.PI + 0.25;
        arm.add(cl);
      }
      arm.add(limb, clawHand);
      if (side === 'L') armL = arm; else armR = arm;
    });

    crown = buildOrnateCrown(goldMat, crysMat, 0.82, 5, 0.86, 0x061d33);
    crown.position.set(0, 3.84, 0.26);

    g.add(body, tail, head, snout, jaw, maw, eyeL, eyeR, armL, armR, crown);
    const bossGlow = new THREE.PointLight(0x00e5ff, 2.4, 14); bossGlow.position.set(0, 2.4, 2.5); g.add(bossGlow);

  } else if (theme === 'FIRE') {
    // --- Boss 3: Magma Golem King (matches 1000062692.jpg) ---
    baseEmissive = 0x7c2d12;
    const rockMat = new THREE.MeshStandardMaterial({ map: bossTextures.magmaRock, color: 0x5c4b4e, emissive: baseEmissive, emissiveIntensity: 0.45, roughness: 0.52, metalness: 0.15 });
    const lavaMat = new THREE.MeshStandardMaterial({ color: 0xff8c00, emissive: 0xff5500, emissiveIntensity: 1.35, roughness: 0.15 });
    const amberCrysMat = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xff6b00, emissiveIntensity: 1.15, roughness: 0.12 });

    // Hulking cracked volcanic torso with glowing magma abs
    body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.42, 1), rockMat);
    body.scale.set(1.18, 1.14, 0.94); body.position.y = 1.82; body.castShadow = true;
    addSmoothOutline(body, 0.06, 0x1a0804);
    const coreGlow = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 1), lavaMat);
    coreGlow.position.set(0, 1.78, 0.72); coreGlow.scale.set(0.88, 1.02, 0.35);

    [-0.68, 0.68].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), rockMat);
      leg.scale.set(1.0, 1.35, 1.0); leg.position.set(lx, 0.56, 0);
      addSmoothOutline(leg, 0.045, 0x1a0804);
      g.add(leg);
    });

    // Huge amber crystal shoulders + giant magma-cracked boulder fists
    [[-1, 'L'], [1, 'R']].forEach(([dir, side]) => {
      const arm = new THREE.Group(); arm.position.set(dir * 1.62, 2.25, 0.10);
      const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), rockMat);
      addSmoothOutline(shoulder, 0.045, 0x1a0804);
      arm.add(shoulder);
      [[0.15, 0.72, 0, 0.38, 1.48, 0.42], [0.52, 0.48, 0.18, 0.30, 1.15, 0.85], [-0.15, 0.56, -0.20, 0.26, 0.98, 0.18]].forEach(([cx, cy, cz, cr, ch, rz]) => {
        const crMesh = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 5), amberCrysMat);
        crMesh.position.set(dir * cx, cy, cz); crMesh.rotation.z = -dir * rz;
        addSmoothOutline(crMesh, 0.03, 0x3b1204);
        arm.add(crMesh);
      });
      const forearm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), rockMat);
      forearm.scale.set(0.9, 1.25, 0.95); forearm.position.set(dir * 0.28, -0.62, 0.20);
      addSmoothOutline(forearm, 0.045, 0x1a0804);
      const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), rockMat);
      fist.position.set(dir * 0.44, -1.32, 0.40);
      addSmoothOutline(fist, 0.052, 0x1a0804);
      arm.add(forearm, fist);
      if (side === 'L') armL = arm; else armR = arm;
    });

    // Volcanic roaring golem head with furnace jaw & stone fangs
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.92, 0), rockMat);
    head.scale.set(1.12, 0.98, 1.02); head.position.set(0, 3.04, 0.22);
    addSmoothOutline(head, 0.048, 0x1a0804);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe44d, toneMapped: false });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.scale.set(1.2, 0.78, 0.6); eyeR.scale.set(1.2, 0.78, 0.6);
    eyeL.position.set(-0.36, 3.16, 0.94); eyeR.position.set(0.36, 3.16, 0.94);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.44, 0.28), lavaMat);
    mouth.position.set(0, 2.68, 0.88);
    [-0.32, 0.32].forEach(fx => {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 5), rockMat);
      fang.position.set(fx, 2.54, 1.02);
      g.add(fang);
    });

    // Ornate gold crown + roaring crown flame
    crown = buildOrnateCrown(goldMat, amberCrysMat, 0.88, 5, 0.85, 0x1a0804);
    const cFlame = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.25, 7), lavaMat);
    cFlame.position.y = 0.65; crown.add(cFlame);
    crown.position.set(0, 3.92, 0.20);

    g.add(body, coreGlow, armL, armR, head, eyeL, eyeR, mouth, crown);
    const bossGlow = new THREE.PointLight(0xff6b00, 2.8, 15); bossGlow.position.set(0, 2.2, 2.5); g.add(bossGlow);

  } else if (theme === 'THUNDER') {
    // --- Boss 4: Storm Knight / Volt Emperor (matches 1000062693.jpg) ---
    baseEmissive = 0x262268;
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x3b3596, emissive: baseEmissive, emissiveIntensity: 0.32, metalness: 0.62, roughness: 0.25 });
    const voltMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x00d8ff, emissiveIntensity: 1.25, roughness: 0.12 });
    const capeMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, emissive: 0x2e1065, emissiveIntensity: 0.32, side: THREE.DoubleSide });

    // Armored knight breastplate + golden chest lightning emblem + gold belt
    body = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 0.92, 2.08, 12), armorMat);
    body.position.y = 1.72; body.castShadow = true;
    addSmoothOutline(body, 0.052, 0x0f0c29);
    const chestTrim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.09, 8, 16), goldMat);
    chestTrim.rotation.x = Math.PI / 2; chestTrim.position.y = 2.45;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.26, 12), goldMat);
    belt.position.y = 1.08;
    const chestBolt = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), goldMat);
    chestBolt.position.set(0, 1.92, 1.12); chestBolt.scale.set(0.65, 1.28, 0.32);
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.9, 2.35, 12, 1, true, Math.PI * 0.62, Math.PI * 0.76), capeMat);
    cape.position.set(0, 1.48, -0.25);

    [-0.54, 0.54].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 1.0, 10), armorMat);
      leg.position.set(lx, 0.52, 0); addSmoothOutline(leg, 0.038, 0x0f0c29);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), goldMat);
      knee.position.set(lx, 0.76, 0.32);
      g.add(leg, knee);
    });

    // Armored helm + dark visor + glowing crimson eyes
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.76, 0.98, 12), armorMat);
    helm.position.set(0, 3.10, 0.08); addSmoothOutline(helm, 0.042, 0x0f0c29);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.48, 0.36), new THREE.MeshBasicMaterial({ color: 0x090714, toneMapped: false }));
    visor.position.set(0, 3.06, 0.60);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e42, toneMapped: false });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.scale.set(1.35, 0.72, 0.6); eyeR.scale.set(1.35, 0.72, 0.6);
    eyeL.position.set(-0.24, 3.10, 0.79); eyeR.position.set(0.24, 3.10, 0.79);

    // Twin Back-Mounted Brass Tesla Coils with Stacked Rings + Glowing Electric Orbs
    [-1.18, 1.18].forEach(tx => {
      const coil = new THREE.Group();
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 1.95, 10), goldMat);
      coil.add(rod);
      for (let r = 0; r < 4; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 - r * 0.03, 0.06, 8, 14), goldMat);
        ring.rotation.x = Math.PI / 2; ring.position.y = -0.35 + r * 0.34;
        coil.add(ring);
      }
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), voltMat);
      orb.position.y = 1.05;
      coil.add(orb);
      coil.position.set(tx, 3.15, -0.55);
      coil.rotation.z = tx < 0 ? 0.36 : -0.36;
      g.add(coil);
    });

    // Gold-trimmed crystal pauldrons + Crescent Lightning Staff
    [[-1, 'L'], [1, 'R']].forEach(([dir, side]) => {
      const arm = new THREE.Group(); arm.position.set(dir * 1.48, 2.38, 0.05);
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), armorMat);
      pauldron.scale.set(1.18, 0.82, 1.02); addSmoothOutline(pauldron, 0.04, 0x0f0c29);
      const pTrim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 8, 16), goldMat);
      pTrim.rotation.x = Math.PI / 2; pTrim.position.y = -0.18;
      arm.add(pauldron, pTrim);
      [[0.12, 0.65, 0, 0.32, 1.25, 0.45], [0.42, 0.44, 0.16, 0.24, 0.95, 0.85]].forEach(([cx, cy, cz, cr, ch, rz]) => {
        const crMesh = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 5), voltMat);
        crMesh.position.set(dir * cx, cy, cz); crMesh.rotation.z = -dir * rz;
        arm.add(crMesh);
      });
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 1.28, 10), armorMat);
      limb.position.set(dir * 0.36, -0.52, 0.18); limb.rotation.z = -dir * 0.32;
      addSmoothOutline(limb, 0.035, 0x0f0c29);
      arm.add(limb);
      if (side === 'L') {
        // Ornate Golden Crescent Lightning Staff
        const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 3.65, 8), goldMat);
        staff.position.set(-0.78, 0.05, 0.36);
        const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.095, 8, 18, Math.PI * 1.45), goldMat);
        crescent.position.set(-0.78, 2.02, 0.36); crescent.rotation.z = Math.PI * 0.78;
        const staffOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), voltMat);
        staffOrb.position.set(-0.78, 2.02, 0.36);
        const topShard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.68, 5), voltMat);
        topShard.position.set(-0.78, 2.75, 0.36);
        arm.add(staff, crescent, staffOrb, topShard);
        armL = arm;
      } else {
        const sparkHand = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), voltMat);
        sparkHand.position.set(0.58, -1.08, 0.32);
        arm.add(sparkHand);
        armR = arm;
      }
    });

    // Jagged Golden Lightning-Bolt Crown
    crown = buildOrnateCrown(goldMat, voltMat, 0.80, 5, 1.05, 0x0f0c29);
    crown.position.set(0, 3.80, 0.08);

    g.add(body, chestTrim, belt, chestBolt, cape, helm, visor, eyeL, eyeR, armL, armR, crown);
    const bossGlow = new THREE.PointLight(0x00e5ff, 2.6, 15); bossGlow.position.set(0, 2.5, 2.6); g.add(bossGlow);

  } else if (theme === 'ICE') {
    // --- Boss 5: Frost Titan / Ice King (matches 1000062694.jpg) ---
    baseEmissive = 0x075985;
    const iceMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: baseEmissive, emissiveIntensity: 0.34, roughness: 0.14, metalness: 0.18 });
    const frostMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.65, roughness: 0.12 });

    // Faceted glacial crystal torso
    body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.38, 1), iceMat);
    body.scale.set(1.16, 1.18, 0.94); body.position.y = 1.82; body.castShadow = true;
    addSmoothOutline(body, 0.055, 0x082f49);

    [-0.62, 0.62].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.54, 0), iceMat);
      leg.scale.set(0.96, 1.38, 0.96); leg.position.set(lx, 0.58, 0);
      addSmoothOutline(leg, 0.042, 0x082f49);
      g.add(leg);
    });

    // Glacial head + iconic sculpted icicle beard & bushy frosted mustache + glowing golden eyes
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.84, 0), iceMat);
    head.position.set(0, 3.08, 0.16); addSmoothOutline(head, 0.045, 0x082f49);
    // Layered icicle beard
    [[-0.36, 2.48, 0.66, 0.24, 0.82, 0.25], [0, 2.34, 0.76, 0.30, 1.12, 0], [0.36, 2.48, 0.66, 0.24, 0.82, -0.25]].forEach(([bx, by, bz, br, bh, rz]) => {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(br, bh, 5), frostMat);
      shard.position.set(bx, by, bz); shard.rotation.x = Math.PI; shard.rotation.z = rz;
      addSmoothOutline(shard, 0.025, 0x0c4a6e);
      g.add(shard);
    });
    // Bushy icy mustache
    [-1, 1].forEach(dir => {
      const stache = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 5), frostMat);
      stache.position.set(dir * 0.36, 2.86, 0.86); stache.rotation.z = -dir * 1.32;
      addSmoothOutline(stache, 0.024, 0x0c4a6e);
      g.add(stache);
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe44d, toneMapped: false });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.30, 3.18, 0.84); eyeR.position.set(0.30, 3.18, 0.84);

    // Spiked ice crystal shoulders + hanging icicles + swirling blizzard vortex
    [[-1, 'L'], [1, 'R']].forEach(([dir, side]) => {
      const arm = new THREE.Group(); arm.position.set(dir * 1.54, 2.32, 0.05);
      const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), iceMat);
      addSmoothOutline(shoulder, 0.044, 0x082f49);
      arm.add(shoulder);
      [[0.16, 0.76, 0, 0.34, 1.52, 0.45], [0.54, 0.48, 0.14, 0.26, 1.12, 0.88]].forEach(([cx, cy, cz, cr, ch, rz]) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 5), frostMat);
        sp.position.set(dir * cx, cy, cz); sp.rotation.z = -dir * rz;
        addSmoothOutline(sp, 0.026, 0x082f49);
        arm.add(sp);
      });
      const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), iceMat);
      fist.position.set(dir * 0.38, side === 'L' ? -1.02 : -0.68, 0.30);
      addSmoothOutline(fist, 0.044, 0x082f49);
      const icicle = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 5), frostMat);
      icicle.rotation.x = Math.PI; icicle.position.set(dir * 0.36, -1.28, 0.24);
      arm.add(fist, icicle);
      if (side === 'R') {
        spinPart = new THREE.Group();
        spinPart.position.set(0.62, 0.36, 0.48);
        const v1 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.075, 8, 24), frostMat);
        v1.rotation.x = Math.PI / 2.6;
        const v2 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.06, 8, 20), frostMat);
        v2.rotation.x = Math.PI / 2.4; v2.position.y = 0.28;
        spinPart.add(v1, v2);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), frostMat);
          sh.position.set(Math.cos(a) * 0.85, 0.18, Math.sin(a) * 0.85);
          spinPart.add(sh);
        }
        arm.add(spinPart);
        armR = arm;
      } else {
        armL = arm;
      }
    });

    crown = buildOrnateCrown(goldMat, frostMat, 0.84, 5, 0.88, 0x082f49);
    crown.position.set(0, 3.92, 0.16);

    g.add(body, head, eyeL, eyeR, armL, armR, crown);
    const bossGlow = new THREE.PointLight(0x7dd3fc, 2.5, 15); bossGlow.position.set(0, 2.4, 2.6); g.add(bossGlow);

  } else {
    // --- Boss 6: Galaxy Overlord / Cosmic Emperor (matches 1000062695.jpg) ---
    baseEmissive = 0x3b0764;
    const nebMat = new THREE.MeshStandardMaterial({ map: bossTextures.cosmicArmor, color: 0xa855f7, emissive: baseEmissive, emissiveIntensity: 0.42, metalness: 0.55, roughness: 0.24 });
    const magMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xe879f9, emissiveIntensity: 1.25, roughness: 0.12 });
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, toneMapped: false });
    const capeMat = new THREE.MeshStandardMaterial({ map: bossTextures.cosmicArmor, color: 0xc026d3, emissive: 0x581c87, emissiveIntensity: 0.45, side: THREE.DoubleSide });

    // Cosmic starfield plate torso + gold trim + magenta chest gem
    body = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 0.88, 2.18, 14), nebMat);
    body.position.y = 1.84; body.castShadow = true;
    addSmoothOutline(body, 0.055, 0x120324);
    const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.40, 0), magMat);
    chestGem.position.set(0, 2.14, 1.08);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.24, 12), goldMat);
    belt.position.y = 1.15;
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.1, 2.5, 14, 1, true, Math.PI * 0.6, Math.PI * 0.8), capeMat);
    cape.position.set(0, 1.58, -0.25);

    [-0.50, 0.50].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 1.02, 10), nebMat);
      leg.position.set(lx, 0.58, 0); addSmoothOutline(leg, 0.038, 0x120324);
      const kneeGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), magMat);
      kneeGem.position.set(lx, 0.82, 0.30);
      g.add(leg, kneeGem);
    });

    // Horned cosmic helmet + dark shadow face + glowing cyan eyes & grin
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.80, 16, 14), nebMat);
    helm.position.set(0, 3.22, 0.08); addSmoothOutline(helm, 0.045, 0x120324);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.54, 0.38), new THREE.MeshBasicMaterial({ color: 0x070214, toneMapped: false }));
    visor.position.set(0, 3.16, 0.62);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), cyanMat);
    const eyeR = eyeL.clone();
    eyeL.scale.set(1.35, 0.72, 0.6); eyeR.scale.set(1.35, 0.72, 0.6);
    eyeL.position.set(-0.27, 3.24, 0.82); eyeR.position.set(0.27, 3.24, 0.82);
    const grin = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 16, Math.PI), cyanMat);
    grin.rotation.z = Math.PI; grin.position.set(0, 3.04, 0.82);

    // Curved purple cosmic bull horns (TubeGeometry)
    [-1, 1].forEach(dir => {
      const hCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(dir * 0.64, 3.45, 0.05),
        new THREE.Vector3(dir * 1.28, 3.72, 0.02),
        new THREE.Vector3(dir * 1.12, 4.38, 0.0)
      );
      const horn = new THREE.Mesh(new THREE.TubeGeometry(hCurve, 12, 0.16, 8, false), magMat);
      addSmoothOutline(horn, 0.032, 0x120324);
      g.add(horn);
    });

    // Gold-trimmed magenta-crystal pauldrons & cosmic gauntlet arms
    [[-1, 'L'], [1, 'R']].forEach(([dir, side]) => {
      const arm = new THREE.Group(); arm.position.set(dir * 1.52, 2.46, 0.04);
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.64, 12, 10), nebMat);
      pauldron.scale.set(1.2, 0.84, 1.02); addSmoothOutline(pauldron, 0.042, 0x120324);
      const pTrim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.085, 8, 16), goldMat);
      pTrim.rotation.x = Math.PI / 2; pTrim.position.y = -0.18;
      arm.add(pauldron, pTrim);
      [[0.14, 0.68, 0, 0.34, 1.42, 0.48], [0.46, 0.46, 0.16, 0.26, 1.08, 0.86]].forEach(([cx, cy, cz, cr, ch, rz]) => {
        const crMesh = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 5), magMat);
        crMesh.position.set(dir * cx, cy, cz); crMesh.rotation.z = -dir * rz;
        arm.add(crMesh);
      });
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.28, 10), nebMat);
      limb.position.set(dir * 0.36, -0.52, 0.22); limb.rotation.z = -dir * 0.35;
      addSmoothOutline(limb, 0.036, 0x120324);
      const orbHand = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 10), magMat);
      orbHand.position.set(dir * 0.62, -1.08, 0.38);
      arm.add(limb, orbHand);
      if (side === 'L') armL = arm; else armR = arm;
    });

    // Dual Tilted Planetary Galaxy Rings + Orbiting Mini-Planets
    spinPart = new THREE.Group();
    spinPart.position.set(0, 1.92, 0);
    const galRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.085, 8, 36), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.78, toneMapped: false }));
    galRing1.rotation.x = 1.25; galRing1.rotation.y = 0.35;
    const galRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.78, 0.06, 8, 36), new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.72, toneMapped: false }));
    galRing2.rotation.x = 1.45; galRing2.rotation.y = -0.42;
    const planet1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), goldMat);
    planet1.position.set(2.45, 0.25, 0);
    const planet1Ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 6, 18), new THREE.MeshBasicMaterial({ color: 0xfef08a, toneMapped: false }));
    planet1Ring.rotation.x = 1.2; planet1.add(planet1Ring);
    const planet2 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), magMat);
    planet2.position.set(-2.55, -0.20, 0.35);
    spinPart.add(galRing1, galRing2, planet1, planet2);

    // Celestial Golden Crown + Floating Halo Ring
    crown = buildOrnateCrown(goldMat, magMat, 0.76, 5, 0.92, 0x120324);
    const cHalo = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.055, 8, 22), new THREE.MeshBasicMaterial({ color: 0xfef08a, toneMapped: false }));
    cHalo.rotation.x = Math.PI / 2; cHalo.position.y = 1.12;
    crown.add(cHalo);
    crown.position.set(0, 3.98, 0.08);

    g.add(body, chestGem, belt, cape, helm, visor, eyeL, eyeR, grin, armL, armR, spinPart, crown);
    const bossGlow = new THREE.PointLight(0xe879f9, 2.8, 16); bossGlow.position.set(0, 2.5, 2.6); g.add(bossGlow);
  }

  g.userData = { crown, body, baseEmissive, armL, armR, spinPart };
  return g;
}

// --- Game State (2D Physics X-Y, Z = 0) ---