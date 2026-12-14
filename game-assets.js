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
renderer.toneMappingExposure = 1.32;
renderer.outputEncoding = THREE.sRGBEncoding;
threeRoot.appendChild(renderer.domElement);
const maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4;

// Procedural Studio PMREM Environment Map (gives realistic specular reflections on metal/chrome!)
(function buildStudioEnv() {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x1e293b);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(20, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.BackSide })
    );
    envScene.add(dome);
    [
      [0, 14, 10, 14, 6, 0xfffbeb],
      [-14, 6, 6, 8, 8, 0x7dd3fc],
      [14, 5, -8, 9, 7, 0xfde047],
      [0, -12, 0, 18, 18, 0x1e1b4b]
    ].forEach(([px, py, pz, sw, sh, col]) => {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(sw, sh),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
      );
      panel.position.set(px, py, pz);
      panel.lookAt(0, 0, 0);
      envScene.add(panel);
    });
    const rt = pmrem.fromScene(envScene, 0.04);
    scene.environment = rt.texture;
    pmrem.dispose();
  } catch (_) {}
})();

// Crisp 3-Band Cel-Shading Gradient Map (Nintendo Switch / Anime style)
const toonGradientMap = (() => {
  const data = new Uint8Array([
    105, 105, 105, 255,
    188, 188, 188, 255,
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
    emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.14,
    transparent: !!opts.transparent,
    opacity: opts.opacity !== undefined ? opts.opacity : 1.0
  });
}

// Inverted-Hull Outline (crisp ink silhouette around meshes)
function addOutlineMesh(mesh, scaleFactor = 1.08, outlineColor = 0x140a1f) {
  const outMat = new THREE.MeshBasicMaterial({ color: outlineColor, side: THREE.BackSide });
  const outline = new THREE.Mesh(mesh.geometry, outMat);
  outline.scale.setScalar(scaleFactor);
  outline.userData.isOutline = true;
  mesh.add(outline);
  return outline;
}

// Custom GLSL Fresnel Rim-Light Shader (luminous cartoon edge highlight)
function createFresnelRimMaterial(colorHex, power = 2.4, opacity = 0.62) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uPower: { value: power },
      uOpacity: { value: opacity }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uPower;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), uPower);
        gl_FragColor = vec4(uColor, fresnel * uOpacity);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
}

// Rounded Capsule-style Limb Builder (compatible with Three.js r128)
function createCapsuleLimb(radius, length, mat, outlineColor = 0x140a1f) {
  const g = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.92, length, 10), mat);
  cyl.position.y = -length * 0.5;
  addOutlineMesh(cyl, 1.15, outlineColor);
  const topCap = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), mat);
  const botCap = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.96, 10, 8), mat);
  botCap.position.y = -length;
  addOutlineMesh(botCap, 1.14, outlineColor);
  g.add(cyl, topCap, botCap);
  return g;
}

// Expressive Cartoon Eye with Dual Specular Highlights
function createCartoonEye(radius = 0.095, irisColor = 0x160904) {
  const g = new THREE.Group();
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 12),
    new THREE.MeshBasicMaterial({ color: irisColor })
  );
  eye.scale.set(0.88, 1.18, 0.72);
  const shineMain = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.36, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  shineMain.position.set(radius * 0.25, radius * 0.38, radius * 0.62);
  const shineSub = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.16, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  shineSub.position.set(-radius * 0.22, -radius * 0.28, radius * 0.65);
  g.add(eye, shineMain, shineSub);
  return g;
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

  // Sculpted Teardrop Flame Body (LatheGeometry for smooth organic cartoon silhouette)
  const flamePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.06),
    new THREE.Vector2(0.68, 0.34),
    new THREE.Vector2(0.70, 0.68),
    new THREE.Vector2(0.56, 1.02),
    new THREE.Vector2(0.30, 1.24),
    new THREE.Vector2(0.0, 1.36)
  ];
  const bodyMat = makeToonMat(0xff6b00, { emissive: 0xea580c, emissiveIntensity: 0.32 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(flamePts, 24), bodyMat);
  body.scale.set(1.0, 1.0, 0.88);
  body.position.y = 0.24;
  body.castShadow = true;
  addOutlineMesh(body, 1.075, 0x2a0a02);
  bodyPivot.add(body);

  // Luminous Fresnel Flame Rim Shell
  const rimMesh = new THREE.Mesh(
    new THREE.LatheGeometry(flamePts, 20),
    createFresnelRimMaterial(0xfef08a, 2.2, 0.72)
  );
  rimMesh.scale.set(1.05, 1.04, 0.94);
  rimMesh.position.y = 0.23;
  bodyPivot.add(rimMesh);

  // 5-Tip Dynamic Flame Hair Crown
  const tipMat = makeToonMat(0xff922b, { emissive: 0xf97316, emissiveIntensity: 0.42 });
  const tips = [];
  [
    [-0.44, 1.26, 0.19, 0.48, 0.45, 0.04],
    [-0.22, 1.46, 0.22, 0.56, 0.22, 0.02],
    [0.0,   1.56, 0.26, 0.68, 0.0,  0.0],
    [0.24,  1.44, 0.21, 0.54, -0.24, 0.02],
    [0.44,  1.24, 0.18, 0.46, -0.46, 0.04]
  ].forEach(([tx, ty, tr, th, rz, tz]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tr, th, 10), tipMat);
    cone.position.set(tx, ty, tz);
    cone.rotation.z = rz;
    addOutlineMesh(cone, 1.11, 0x2a0a02);
    bodyPivot.add(cone);
    tips.push(cone);
  });

  // Glowing Inner Yellow Face Core + Rosy Cheeks
  const face = new THREE.Mesh(
    new THREE.SphereGeometry(0.47, 18, 16),
    makeToonMat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.48 })
  );
  face.position.set(0.16, 0.78, 0.30);
  face.scale.set(0.92, 0.90, 0.58);
  bodyPivot.add(face);

  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.75 });
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), cheekMat);
  const cheekR = cheekL.clone();
  cheekL.scale.set(1.2, 0.7, 0.4); cheekR.scale.set(1.2, 0.7, 0.4);
  cheekL.position.set(-0.08, 0.73, 0.55); cheekR.position.set(0.42, 0.73, 0.52);
  bodyPivot.add(cheekL, cheekR);

  // Expressive Cartoon Eyes + Cheerful Smile
  const eyeL = createCartoonEye(0.105, 0x230d04);
  const eyeR = createCartoonEye(0.105, 0x230d04);
  eyeL.position.set(0.02, 0.87, 0.54);
  eyeR.position.set(0.32, 0.87, 0.52);
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.026, 8, 16, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x230d04 })
  );
  smile.position.set(0.17, 0.74, 0.56);
  smile.rotation.z = Math.PI;
  bodyPivot.add(eyeL, eyeR, smile);

  // Articulated Fiery Arms with Golden Cuffs & Gloves
  const armMat = makeToonMat(0xff7b00, { emissive: 0xea580c, emissiveIntensity: 0.25 });
  const gloveMat = makeToonMat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.35 });
  const armL = new THREE.Group();
  armL.position.set(-0.62, 0.86, 0.06);
  const aLMesh = createCapsuleLimb(0.10, 0.28, armMat, 0x2a0a02);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 10), gloveMat);
  handL.position.y = -0.34;
  addOutlineMesh(handL, 1.14, 0x2a0a02);
  armL.add(aLMesh, handL);

  const armR = new THREE.Group();
  armR.position.set(0.62, 0.86, 0.06);
  const aRMesh = createCapsuleLimb(0.10, 0.28, armMat, 0x2a0a02);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 10), gloveMat);
  handR.position.y = -0.34;
  addOutlineMesh(handR, 1.14, 0x2a0a02);
  armR.add(aRMesh, handR);
  bodyPivot.add(armL, armR);

  // Articulated Boots / Legs
  const bootMat = makeToonMat(0x7c2d12, { emissive: 0x431407, emissiveIntensity: 0.15 });
  const cuffMat = makeToonMat(0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.25 });
  const legL = new THREE.Group(); legL.position.set(-0.24, 0.34, 0);
  const legR = new THREE.Group(); legR.position.set(0.24, 0.34, 0);
  [legL, legR].forEach((leg) => {
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.09, 10), cuffMat);
    cuff.position.y = -0.06;
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), bootMat);
    foot.scale.set(1.25, 0.82, 1.1);
    foot.position.set(0.06, -0.22, 0);
    addOutlineMesh(foot, 1.14, 0x1a0702);
    leg.add(cuff, foot);
  });
  bodyPivot.add(legL, legR);

  // Orbiting Outlined 3D Star Companion
  const star = createStarMesh(0.36, 0xfde047, true);
  star.position.set(0, 2.15, 0);
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.03, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.65 })
  );
  halo.rotation.x = Math.PI / 2;
  star.add(halo);
  bodyPivot.add(star);

  const light = new THREE.PointLight(0xff9233, 2.3, 12);
  light.position.set(0, 1.05, 1.5);
  group.add(light);

  group.userData = {
    bodyPivot, armL, armR, legL, legR, eyes: [eyeL, eyeR],
    star, tips, rimMesh, light, charId: 'fire'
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

  // Polished Cel-Shaded Bomb Sphere + Cartoon Specular Patch
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 24, 20),
    makeToonMat(0x334155, { emissive: 0x0f172a, emissiveIntensity: 0.2 })
  );
  body.position.y = 0.86;
  body.castShadow = true;
  addOutlineMesh(body, 1.07, 0x05070d);
  bodyPivot.add(body);

  const glossPatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 })
  );
  glossPatch.scale.set(1.25, 0.72, 0.35);
  glossPatch.position.set(-0.34, 1.18, 0.56);
  glossPatch.rotation.z = 0.55;
  bodyPivot.add(glossPatch);

  // Fresnel Rim Shell
  const rimMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 18, 16),
    createFresnelRimMaterial(0xfacc15, 2.6, 0.52)
  );
  rimMesh.position.y = 0.86;
  bodyPivot.add(rimMesh);

  // Metallic Collar Cap with Studio EnvMap Reflection + Brass Rivets
  const capGroup = new THREE.Group();
  capGroup.position.set(-0.36, 1.46, 0);
  capGroup.rotation.z = 0.52;
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.26, 0.26, 14),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.2, metalness: 0.82 })
  );
  addOutlineMesh(cap, 1.12, 0x05070d);
  const capRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.035, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.8 })
  );
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = -0.06;
  capGroup.add(cap, capRing);
  bodyPivot.add(capGroup);

  // Curved Braided Fuse (TubeGeometry) + Multi-Layer Crackling Spark Star
  const fuseCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.44, 1.56, 0),
    new THREE.Vector3(-0.68, 1.92, 0.05),
    new THREE.Vector3(-0.96, 1.72, 0)
  );
  const fuse = new THREE.Mesh(
    new THREE.TubeGeometry(fuseCurve, 14, 0.052, 8, false),
    makeToonMat(0xd6b888, { emissive: 0x78350f, emissiveIntensity: 0.12 })
  );
  addOutlineMesh(fuse, 1.22, 0x1c1008);
  bodyPivot.add(fuse);

  const spark = new THREE.Group();
  spark.position.set(-0.98, 1.72, 0);
  const sparkCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.15, 0),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  const sparkMid = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.23, 0),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
  );
  sparkMid.rotation.y = Math.PI / 4;
  const sparkOuter = new THREE.Mesh(
    new THREE.SphereGeometry(0.30, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff5500, transparent: true, opacity: 0.45 })
  );
  spark.add(sparkCore, sparkMid, sparkOuter);
  bodyPivot.add(spark);

  // Expressive Eyes + Brows + Mouth
  const eyeL = createCartoonEye(0.10, 0x05070d);
  const eyeR = createCartoonEye(0.10, 0x05070d);
  eyeL.position.set(0.06, 0.94, 0.67);
  eyeR.position.set(0.36, 0.94, 0.61);
  const browMat = new THREE.MeshBasicMaterial({ color: 0x05070d });
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.042, 0.04), browMat);
  const browR = browL.clone();
  browL.position.set(0.06, 1.09, 0.67); browL.rotation.z = -0.18;
  browR.position.set(0.36, 1.09, 0.61); browR.rotation.z = 0.18;
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.05), browMat);
  mouth.position.set(0.21, 0.72, 0.68);
  bodyPivot.add(eyeL, eyeR, browL, browR, mouth);

  // Articulated Arms & Heavy Boots
  const limbMat = makeToonMat(0x1e293b, { emissive: 0x09090b, emissiveIntensity: 0.1 });
  const gloveMat = makeToonMat(0xf97316, { emissive: 0xc2410c, emissiveIntensity: 0.25 });
  const armL = new THREE.Group(); armL.position.set(-0.70, 0.84, 0.05);
  armL.add(createCapsuleLimb(0.095, 0.30, limbMat, 0x05070d));
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 10), gloveMat);
  handL.position.y = -0.35; addOutlineMesh(handL, 1.14, 0x05070d); armL.add(handL);

  const armR = new THREE.Group(); armR.position.set(0.70, 0.84, 0.05);
  armR.add(createCapsuleLimb(0.095, 0.30, limbMat, 0x05070d));
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 10), gloveMat);
  handR.position.y = -0.35; addOutlineMesh(handR, 1.14, 0x05070d); armR.add(handR);
  bodyPivot.add(armL, armR);

  const bootMat = makeToonMat(0x475569, { emissive: 0x1e293b, emissiveIntensity: 0.15 });
  const legL = new THREE.Group(); legL.position.set(-0.25, 0.30, 0);
  const legR = new THREE.Group(); legR.position.set(0.25, 0.30, 0);
  [legL, legR].forEach((leg) => {
    const stem = createCapsuleLimb(0.085, 0.16, limbMat, 0x05070d);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 10), bootMat);
    boot.scale.set(1.3, 0.8, 1.1); boot.position.set(0.06, -0.20, 0);
    addOutlineMesh(boot, 1.14, 0x05070d);
    leg.add(stem, boot);
  });
  bodyPivot.add(legL, legR);

  const light = new THREE.PointLight(0xf97316, 1.9, 10);
  light.position.set(-0.5, 1.45, 1.4);
  group.add(light);

  group.userData = {
    bodyPivot, armL, armR, legL, legR, eyes: [eyeL, eyeR],
    spark, rimMesh, light, charId: 'bomby'
  };
  return group;
}

function createLeafyHero3D() {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, -0.78);
  leafShape.bezierCurveTo(0.70, -0.34, 0.68, 0.44, 0, 0.88);
  leafShape.bezierCurveTo(-0.68, 0.44, -0.70, -0.34, 0, -0.78);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.26, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4
  });
  leafGeo.center();

  const leafBody = new THREE.Group();
  leafBody.position.y = 1.04;
  const leafMesh = new THREE.Mesh(
    leafGeo,
    makeToonMat(0x22c55e, { emissive: 0x15803d, emissiveIntensity: 0.22 })
  );
  leafMesh.castShadow = true;
  addOutlineMesh(leafMesh, 1.075, 0x052e16);
  leafBody.add(leafMesh);

  // Fresnel Emerald Rim Shell
  const rimMesh = new THREE.Mesh(
    leafGeo,
    createFresnelRimMaterial(0xbef264, 2.3, 0.65)
  );
  rimMesh.scale.set(1.06, 1.05, 1.12);
  leafBody.add(rimMesh);

  // Raised Midrib + Diagonal Leaf Veins
  const veinMat = makeToonMat(0xbef264, { emissive: 0x84cc16, emissiveIntensity: 0.32 });
  const vein = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.28, 0.06), veinMat);
  vein.position.set(0, 0.0, 0.20);
  leafBody.add(vein);
  [[-0.20, 0.22, 0.65], [0.20, 0.22, -0.65], [-0.22, -0.18, 0.72], [0.22, -0.18, -0.72]].forEach(([vx, vy, rz]) => {
    const sv = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.04), veinMat);
    sv.position.set(vx, vy, 0.19);
    sv.rotation.z = rz;
    leafBody.add(sv);
  });

  // Cute Bouncy Sprout Top
  const sprout = new THREE.Group();
  sprout.position.set(0, 0.88, 0);
  const sStem = createCapsuleLimb(0.04, 0.24, veinMat, 0x052e16);
  sStem.position.y = 0.24;
  const sBudL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), veinMat);
  sBudL.scale.set(1.5, 0.65, 0.7); sBudL.position.set(-0.14, 0.28, 0); sBudL.rotation.z = 0.4;
  const sBudR = sBudL.clone();
  sBudR.position.set(0.14, 0.28, 0); sBudR.rotation.z = -0.4;
  addOutlineMesh(sBudL, 1.16, 0x052e16);
  addOutlineMesh(sBudR, 1.16, 0x052e16);
  sprout.add(sStem, sBudL, sBudR);
  leafBody.add(sprout);

  // Expressive Eyes + Blush Cheeks + Smile
  const eyeL = createCartoonEye(0.095, 0x052e16);
  const eyeR = createCartoonEye(0.095, 0x052e16);
  eyeL.position.set(-0.16, 0.10, 0.24);
  eyeR.position.set(0.18, 0.10, 0.24);
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfda4af, transparent: true, opacity: 0.78 });
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), cheekMat);
  const cheekR = cheekL.clone();
  cheekL.scale.set(1.2, 0.65, 0.4); cheekR.scale.set(1.2, 0.65, 0.4);
  cheekL.position.set(-0.28, -0.02, 0.24); cheekR.position.set(0.30, -0.02, 0.24);
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.13, 0.026, 8, 16, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x052e16 })
  );
  smile.position.set(0.02, -0.10, 0.25);
  smile.rotation.z = Math.PI + 0.12;
  leafBody.add(eyeL, eyeR, cheekL, cheekR, smile);
  bodyPivot.add(leafBody);

  // Articulated Arms & Agile Sneakers
  const limbMat = makeToonMat(0x166534, { emissive: 0x14532d, emissiveIntensity: 0.15 });
  const armL = new THREE.Group(); armL.position.set(-0.56, 0.96, 0.05);
  armL.add(createCapsuleLimb(0.075, 0.30, limbMat, 0x052e16));
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), veinMat);
  handL.position.y = -0.34; addOutlineMesh(handL, 1.15, 0x052e16); armL.add(handL);

  const armR = new THREE.Group(); armR.position.set(0.56, 0.96, 0.05);
  armR.add(createCapsuleLimb(0.075, 0.30, limbMat, 0x052e16));
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), veinMat);
  handR.position.y = -0.34; addOutlineMesh(handR, 1.15, 0x052e16); armR.add(handR);
  bodyPivot.add(armL, armR);

  const shoeMat = makeToonMat(0xfef9c3, { emissive: 0x84cc16, emissiveIntensity: 0.15 });
  const legL = new THREE.Group(); legL.position.set(-0.20, 0.34, 0);
  const legR = new THREE.Group(); legR.position.set(0.20, 0.34, 0);
  [legL, legR].forEach((leg) => {
    const stem = createCapsuleLimb(0.068, 0.18, limbMat, 0x052e16);
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), shoeMat);
    shoe.scale.set(1.32, 0.78, 1.0); shoe.position.set(0.05, -0.22, 0);
    addOutlineMesh(shoe, 1.15, 0x052e16);
    leg.add(stem, shoe);
  });
  bodyPivot.add(legL, legR);

  const light = new THREE.PointLight(0x4ade80, 1.95, 10);
  light.position.set(0, 1.05, 1.4);
  group.add(light);

  group.userData = {
    bodyPivot, armL, armR, legL, legR, eyes: [eyeL, eyeR],
    leafBody, sprout, rimMesh, light, charId: 'leafy'
  };
  return group;
}

function createNeedleHero3D() {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const redMat = makeToonMat(0xf43f5e, { emissive: 0x9f1239, emissiveIntensity: 0.24 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.18, metalness: 0.85 });

  const baseFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.58, 0.28, 20), redMat);
  baseFlange.position.y = 0.44; baseFlange.castShadow = true;
  addOutlineMesh(baseFlange, 1.08, 0x2b0410);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.60, 20), redMat);
  waist.position.y = 0.86; waist.castShadow = true;
  addOutlineMesh(waist, 1.09, 0x2b0410);

  const topFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.38, 0.26, 20), redMat);
  topFlange.position.y = 1.26; topFlange.castShadow = true;
  addOutlineMesh(topFlange, 1.08, 0x2b0410);

  // Metallic Gold Trim Rings on Spool
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 8, 24), trimMat);
  ringTop.rotation.x = Math.PI / 2; ringTop.position.y = 1.38;
  const ringBot = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 8, 24), trimMat);
  ringBot.rotation.x = Math.PI / 2; ringBot.position.y = 0.32;
  bodyPivot.add(baseFlange, waist, topFlange, ringTop, ringBot);

  // Chrome-Plated Steel Needle Spike (reflects Studio PMREM Environment!)
  const spike = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.78, 14),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x38bdf8, emissiveIntensity: 0.22, roughness: 0.08, metalness: 0.95 })
  );
  spike.position.y = 1.76;
  spike.castShadow = true;
  addOutlineMesh(spike, 1.12, 0x0f172a);
  bodyPivot.add(spike);

  // Animated Star Glint at Needle Tip
  const glint = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.12, 0),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  glint.position.set(0.08, 2.08, 0.12);
  bodyPivot.add(glint);

  // Fresnel Crimson/Cyan Rim
  const rimMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 1.05, 16),
    createFresnelRimMaterial(0x38bdf8, 2.5, 0.55)
  );
  rimMesh.position.y = 0.86;
  bodyPivot.add(rimMesh);

  // Expressive Determined Eyes + Brows + Grin
  const eyeL = createCartoonEye(0.088, 0x0f172a);
  const eyeR = createCartoonEye(0.088, 0x0f172a);
  eyeL.position.set(-0.13, 0.96, 0.39);
  eyeR.position.set(0.17, 0.96, 0.39);
  const browMat = new THREE.MeshBasicMaterial({ color: 0x2b0410 });
  const bL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.038, 0.04), browMat);
  const bR = bL.clone();
  bL.position.set(-0.13, 1.09, 0.40); bL.rotation.z = -0.24;
  bR.position.set(0.17, 1.09, 0.40); bR.rotation.z = 0.24;
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.13, 0.032, 8, 16, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x450a0a })
  );
  smile.position.set(0.02, 0.74, 0.40);
  smile.rotation.z = Math.PI;
  bodyPivot.add(eyeL, eyeR, bL, bR, smile);

  // Articulated Swift Arms & Sporty Boots
  const limbMat = makeToonMat(0x1e293b, { emissive: 0x0f172a, emissiveIntensity: 0.1 });
  const gloveMat = makeToonMat(0xf8fafc, { emissive: 0x38bdf8, emissiveIntensity: 0.2 });
  const armL = new THREE.Group(); armL.position.set(-0.46, 0.96, 0.05);
  armL.add(createCapsuleLimb(0.075, 0.32, limbMat, 0x0f172a));
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), gloveMat);
  handL.position.y = -0.36; addOutlineMesh(handL, 1.14, 0x0f172a); armL.add(handL);

  const armR = new THREE.Group(); armR.position.set(0.46, 0.96, 0.05);
  armR.add(createCapsuleLimb(0.075, 0.32, limbMat, 0x0f172a));
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), gloveMat);
  handR.position.y = -0.36; addOutlineMesh(handR, 1.14, 0x0f172a); armR.add(handR);
  bodyPivot.add(armL, armR);

  const bootMat = makeToonMat(0xf43f5e, { emissive: 0x881337, emissiveIntensity: 0.18 });
  const legL = new THREE.Group(); legL.position.set(-0.21, 0.32, 0);
  const legR = new THREE.Group(); legR.position.set(0.21, 0.32, 0);
  [legL, legR].forEach((leg) => {
    const stem = createCapsuleLimb(0.068, 0.16, limbMat, 0x0f172a);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), bootMat);
    boot.scale.set(1.35, 0.78, 1.0); boot.position.set(0.06, -0.20, 0);
    addOutlineMesh(boot, 1.14, 0x2b0410);
    leg.add(stem, boot);
  });
  bodyPivot.add(legL, legR);

  const light = new THREE.PointLight(0xf87171, 1.9, 10);
  light.position.set(0, 1.15, 1.4);
  group.add(light);

  group.userData = {
    bodyPivot, armL, armR, legL, legR, eyes: [eyeL, eyeR],
    spike, glint, rimMesh, light, charId: 'needle'
  };
  return group;
}

function enhanceHeroVividness(group, auraColor) {
  // Crisp Ground Aura Ring + Soft Contact Shadow Disc for clearer jump depth!
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.64, 0.055, 8, 28),
    new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.72 })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.05;

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.56, 20),
    new THREE.MeshBasicMaterial({ color: 0x050714, transparent: true, opacity: 0.36, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;

  const heroLight = new THREE.PointLight(auraColor, 1.45, 6.5);
  heroLight.position.set(0, 0.95, 1.3);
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

function createBoss3D(theme) {
  const g = new THREE.Group();
  let body = null;
  let crown = new THREE.Group();
  let baseEmissive = 0x331111;
  let armL = null, armR = null, spinPart = null;

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.42, metalness: 0.75, roughness: 0.18 });

  if (theme === 'MUSHROOM') {
    baseEmissive = 0x451a03;
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xfde6c4, emissive: baseEmissive, emissiveIntensity: 0.22, roughness: 0.45 });
    body = new THREE.Mesh(new THREE.SphereGeometry(1.18, 18, 16), stemMat);
    body.scale.set(1.05, 1.15, 0.95); body.position.y = 1.48; body.castShadow = true;

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.72, 12), stemMat);
    const legR = legL.clone();
    legL.position.set(-0.55, 0.36, 0); legR.position.set(0.55, 0.36, 0);

    armL = new THREE.Group(); armL.position.set(-1.32, 1.72, 0.1);
    const aLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.15, 10), stemMat);
    aLMesh.rotation.z = 0.55; aLMesh.position.set(-0.32, -0.25, 0);
    const brL = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.10, 8, 14), goldMat);
    brL.position.set(-0.62, -0.52, 0); brL.rotation.y = Math.PI / 2;
    const fistL = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 10), stemMat);
    fistL.position.set(-0.82, -0.68, 0.1);
    armL.add(aLMesh, brL, fistL);

    armR = new THREE.Group(); armR.position.set(1.32, 1.72, 0.1);
    const aRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.15, 10), stemMat);
    aRMesh.rotation.z = -0.55; aRMesh.position.set(0.32, -0.25, 0);
    const brR = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.10, 8, 14), goldMat);
    brR.position.set(0.62, -0.52, 0); brR.rotation.y = Math.PI / 2;
    const fistR = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 10), stemMat);
    fistR.position.set(0.82, -0.68, 0.1);
    armR.add(aRMesh, brR, fistR);

    const cape = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 2.05, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x581c87, emissiveIntensity: 0.4, roughness: 0.5 })
    );
    cape.position.set(0, 1.38, -0.95); cape.rotation.x = 0.22;

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.35, roughness: 0.26 })
    );
    cap.position.y = 2.42; cap.castShadow = true;
    const spotMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.2, roughness: 0.4 });
    [[0, 3.85, 1.25], [-1.35, 3.25, 1.35], [1.35, 3.25, 1.35], [-1.75, 3.05, -0.5], [1.75, 3.05, -0.5], [0, 3.7, -1.35]].forEach(([sx, sy, sz]) => {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), spotMat);
      sp.scale.set(1, 0.65, 0.75); sp.position.set(sx, sy, sz); g.add(sp);
    });

    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.5 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.46, 2.02, 1.04); eyeR.position.set(0.46, 2.02, 1.04);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.25), new THREE.MeshBasicMaterial({ color: 0x2a0808 }));
    mouth.position.set(0, 1.48, 1.06);

    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.72, 0.68, 8), goldMat);
    const cGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.2 }));
    cGem.position.set(0, 0.05, 0.78);
    crown.add(cBase, cGem);
    crown.position.y = 4.65;

    g.add(body, legL, legR, armL, armR, cape, cap, eyeL, eyeR, mouth, crown);
    const bossGlow = new THREE.PointLight(0xc084fc, 3.2, 14); bossGlow.position.set(0, 2.2, 2.2); g.add(bossGlow);

  } else if (theme === 'WATER') {
    baseEmissive = 0x0c4a6e;
    const scaleMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: baseEmissive, emissiveIntensity: 0.42, roughness: 0.22, metalness: 0.25 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.35, roughness: 0.3 });
    const crysMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x00e5ff, emissiveIntensity: 1.2, roughness: 0.12 });

    body = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.85, 2.35, 14), scaleMat);
    body.position.y = 1.45; body.castShadow = true;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.86, 14, 12), bellyMat);
    belly.scale.set(0.95, 1.25, 0.6); belly.position.set(0, 1.45, 0.68);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.65, 10), scaleMat);
    tail.position.set(0, 0.55, -1.1); tail.rotation.x = -1.1;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.86, 14, 12), scaleMat);
    head.scale.set(1.1, 0.92, 1.15); head.position.set(0, 2.82, 0.28);
    const finL = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.05, 5), crysMat);
    const finR = finL.clone();
    finL.position.set(-0.98, 2.88, 0.15); finL.rotation.z = 1.25;
    finR.position.set(0.98, 2.88, 0.15); finR.rotation.z = -1.25;
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.5 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 10), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.40, 2.98, 1.04); eyeR.position.set(0.40, 2.98, 1.04);

    armL = new THREE.Group(); armL.position.set(-1.35, 2.25, 0);
    const shL1 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.35, 6), crysMat); shL1.position.set(-0.2, 0.45, 0); shL1.rotation.z = 0.55;
    const shL2 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.05, 6), crysMat); shL2.position.set(-0.55, 0.25, 0.2); shL2.rotation.z = 0.95;
    const aL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.45, 10), scaleMat); aL.position.set(-0.38, -0.58, 0.2); aL.rotation.z = 0.35;
    armL.add(shL1, shL2, aL);

    armR = new THREE.Group(); armR.position.set(1.35, 2.25, 0);
    const shR1 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.35, 6), crysMat); shR1.position.set(0.2, 0.45, 0); shR1.rotation.z = -0.55;
    const shR2 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.05, 6), crysMat); shR2.position.set(0.55, 0.25, 0.2); shR2.rotation.z = -0.95;
    const aR = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.45, 10), scaleMat); aR.position.set(0.38, -0.58, 0.2); aR.rotation.z = -0.35;
    armR.add(shR1, shR2, aR);

    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.68, 0.72, 6), goldMat);
    const cGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), crysMat); cGem.position.set(0, 0.1, 0.72);
    crown.add(cBase, cGem); crown.position.set(0, 3.82, 0.25);

    g.add(body, belly, tail, head, finL, finR, eyeL, eyeR, armL, armR, crown);
    const bossGlow = new THREE.PointLight(0x00e5ff, 3.4, 15); bossGlow.position.set(0, 2.4, 2.4); g.add(bossGlow);

  } else if (theme === 'FIRE') {
    baseEmissive = 0x9a3412;
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x271515, emissive: baseEmissive, emissiveIntensity: 0.55, roughness: 0.45, metalness: 0.2 });
    const lavaMat = new THREE.MeshStandardMaterial({ color: 0xff6b00, emissive: 0xff4500, emissiveIntensity: 1.45, roughness: 0.15 });

    body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.38, 0), rockMat);
    body.scale.set(1.15, 1.15, 0.95); body.position.y = 1.75; body.castShadow = true;
    const coreGlow = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 1), lavaMat);
    coreGlow.position.set(0, 1.72, 0.68); coreGlow.scale.set(0.9, 1.0, 0.4);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.95, 0.72), rockMat);
    const legR = legL.clone();
    legL.position.set(-0.62, 0.48, 0); legR.position.set(0.62, 0.48, 0);

    armL = new THREE.Group(); armL.position.set(-1.55, 2.15, 0.1);
    const shL = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.4, 5), lavaMat); shL.position.set(-0.15, 0.65, 0); shL.rotation.z = 0.48;
    const fistL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), rockMat); fistL.position.set(-0.35, -1.05, 0.35);
    const fistGlowL = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), lavaMat); fistGlowL.position.set(-0.35, -1.05, 0.55);
    armL.add(shL, fistL, fistGlowL);

    armR = new THREE.Group(); armR.position.set(1.55, 2.15, 0.1);
    const shR = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.4, 5), lavaMat); shR.position.set(0.15, 0.65, 0); shR.rotation.z = -0.48;
    const fistR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), rockMat); fistR.position.set(0.35, -1.05, 0.35);
    const fistGlowR = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), lavaMat); fistGlowR.position.set(0.35, -1.05, 0.55);
    armR.add(shR, fistR, fistGlowR);

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.15, 1.12), rockMat);
    head.position.set(0, 3.02, 0.18);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.6 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.34, 3.16, 0.76); eyeR.position.set(0.34, 3.16, 0.76);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.34, 0.2), lavaMat);
    mouth.position.set(0, 2.72, 0.74);

    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.72, 0.68, 6), goldMat);
    const cFlame = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.15, 7), lavaMat); cFlame.position.y = 0.65;
    crown.add(cBase, cFlame); crown.position.set(0, 3.92, 0.18);

    g.add(body, coreGlow, legL, legR, armL, armR, head, eyeL, eyeR, mouth, crown);
    const bossGlow = new THREE.PointLight(0xff5500, 3.8, 16); bossGlow.position.set(0, 2.2, 2.4); g.add(bossGlow);

  } else if (theme === 'THUNDER') {
    baseEmissive = 0x312e81;
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x312e81, emissive: baseEmissive, emissiveIntensity: 0.45, metalness: 0.55, roughness: 0.26 });
    const voltMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x00e5ff, emissiveIntensity: 1.4, roughness: 0.12 });

    body = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.96, 2.05, 10), armorMat);
    body.position.y = 1.68; body.castShadow = true;
    const chestBolt = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), goldMat);
    chestBolt.position.set(0, 1.95, 1.05); chestBolt.scale.set(0.8, 1.2, 0.4);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.3, 0.16), new THREE.MeshStandardMaterial({ color: 0x4c1d95, emissive: 0x3b0764, emissiveIntensity: 0.4 }));
    cape.position.set(0, 1.48, -0.95); cape.rotation.x = 0.18;
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.95, 8), armorMat);
    const legR = legL.clone();
    legL.position.set(-0.52, 0.48, 0); legR.position.set(0.52, 0.48, 0);

    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.96, 10), armorMat);
    helm.position.set(0, 3.08, 0.08);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.44, 0.35), new THREE.MeshBasicMaterial({ color: 0x09090b }));
    visor.position.set(0, 3.05, 0.58);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff1744, emissive: 0xff1744, emissiveIntensity: 1.7 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.24, 3.08, 0.78); eyeR.position.set(0.24, 3.08, 0.78);

    [-1.08, 1.08].forEach((tx) => {
      const coil = new THREE.Group();
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.75, 8), goldMat);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 10), voltMat); orb.position.y = 0.95;
      coil.add(rod, orb);
      coil.position.set(tx, 3.05, -0.58);
      coil.rotation.z = tx < 0 ? 0.32 : -0.32;
      g.add(coil);
    });

    armL = new THREE.Group(); armL.position.set(-1.38, 2.35, 0);
    const shL = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.25, 6), voltMat); shL.position.set(-0.15, 0.45, 0); shL.rotation.z = 0.65;
    const aL = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 1.25, 8), armorMat); aL.position.set(-0.32, -0.45, 0.15); aL.rotation.z = 0.3;
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), goldMat); staff.position.set(-0.68, -0.1, 0.35);
    const staffOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), voltMat); staffOrb.position.set(-0.68, 1.55, 0.35);
    armL.add(shL, aL, staff, staffOrb);

    armR = new THREE.Group(); armR.position.set(1.38, 2.35, 0);
    const shR = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.25, 6), voltMat); shR.position.set(0.15, 0.45, 0); shR.rotation.z = -0.65;
    const aR = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 1.25, 8), armorMat); aR.position.set(0.32, -0.45, 0.15); aR.rotation.z = -0.3;
    armR.add(shR, aR);

    [-0.45, 0, 0.45].forEach((cx, idx) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.18, idx === 1 ? 1.15 : 0.85, 5), goldMat);
      sp.position.set(cx, idx === 1 ? 0.35 : 0.2, 0); sp.rotation.z = -cx * 0.45;
      crown.add(sp);
    });
    crown.position.set(0, 3.78, 0.08);

    g.add(body, chestBolt, cape, legL, legR, helm, visor, eyeL, eyeR, armL, armR, crown);
    const bossGlow = new THREE.PointLight(0x00e5ff, 3.6, 16); bossGlow.position.set(0, 2.5, 2.5); g.add(bossGlow);

  } else if (theme === 'ICE') {
    baseEmissive = 0x0369a1;
    const iceMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: baseEmissive, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.92 });
    const frostMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 0.95, roughness: 0.1 });

    body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.34, 0), iceMat);
    body.scale.set(1.12, 1.18, 0.92); body.position.y = 1.78; body.castShadow = true;
    const legL = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), iceMat);
    const legR = legL.clone();
    legL.scale.set(0.9, 1.45, 0.9); legL.position.set(-0.58, 0.58, 0);
    legR.scale.set(0.9, 1.45, 0.9); legR.position.set(0.58, 0.58, 0);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), iceMat);
    head.position.set(0, 3.05, 0.15);
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.05, 6), frostMat);
    beard.position.set(0, 2.38, 0.65); beard.rotation.x = Math.PI;
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.6 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 10), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.30, 3.16, 0.78); eyeR.position.set(0.30, 3.16, 0.78);

    armL = new THREE.Group(); armL.position.set(-1.48, 2.28, 0);
    const shL = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.5, 5), frostMat); shL.position.set(-0.18, 0.62, 0); shL.rotation.z = 0.58;
    const fistL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), iceMat); fistL.position.set(-0.35, -0.92, 0.25);
    armL.add(shL, fistL);

    armR = new THREE.Group(); armR.position.set(1.48, 2.28, 0);
    const shR = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.5, 5), frostMat); shR.position.set(0.18, 0.62, 0); shR.rotation.z = -0.58;
    const fistR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), iceMat); fistR.position.set(0.35, -0.65, 0.35);
    spinPart = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.08, 8, 22), frostMat);
    spinPart.position.set(0.55, 0.25, 0.45); spinPart.rotation.x = Math.PI / 3;
    armR.add(shR, fistR, spinPart);

    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.68, 0.68, 6), goldMat);
    const cGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), frostMat); cGem.position.set(0, 0.05, 0.74);
    crown.add(cBase, cGem); crown.position.set(0, 3.92, 0.15);

    g.add(body, legL, legR, head, beard, eyeL, eyeR, armL, armR, crown);
    const bossGlow = new THREE.PointLight(0x7dd3fc, 3.6, 16); bossGlow.position.set(0, 2.4, 2.5); g.add(bossGlow);

  } else {
    baseEmissive = 0x581c87;
    const nebMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, emissive: baseEmissive, emissiveIntensity: 0.55, metalness: 0.55, roughness: 0.22 });
    const magMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xe879f9, emissiveIntensity: 1.4, roughness: 0.12 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 1.7 });

    body = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 0.88, 2.15, 12), nebMat);
    body.position.y = 1.82; body.castShadow = true;
    const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), magMat);
    chestGem.position.set(0, 2.12, 1.02);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.45, 0.16), new THREE.MeshStandardMaterial({ color: 0xa21caf, emissive: 0x701a75, emissiveIntensity: 0.55 }));
    cape.position.set(0, 1.55, -0.92); cape.rotation.x = 0.2;
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.95, 8), nebMat);
    const legR = legL.clone();
    legL.position.set(-0.48, 0.55, 0); legR.position.set(0.48, 0.55, 0);

    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 12), nebMat);
    helm.position.set(0, 3.18, 0.08);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.35), new THREE.MeshBasicMaterial({ color: 0x090418 }));
    visor.position.set(0, 3.15, 0.62);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), cyanMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.26, 3.22, 0.80); eyeR.position.set(0.26, 3.22, 0.80);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.05, 8), magMat);
    const hornR = hornL.clone();
    hornL.position.set(-0.82, 3.68, 0); hornL.rotation.z = 0.55;
    hornR.position.set(0.82, 3.68, 0); hornR.rotation.z = -0.55;

    armL = new THREE.Group(); armL.position.set(-1.45, 2.42, 0);
    const shL = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.45, 6), magMat); shL.position.set(-0.18, 0.52, 0); shL.rotation.z = 0.65;
    const aL = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 1.25, 8), nebMat); aL.position.set(-0.32, -0.45, 0.18); aL.rotation.z = 0.35;
    armL.add(shL, aL);

    armR = new THREE.Group(); armR.position.set(1.45, 2.42, 0);
    const shR = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.45, 6), magMat); shR.position.set(0.18, 0.52, 0); shR.rotation.z = -0.65;
    const aR = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 1.25, 8), nebMat); aR.position.set(0.32, -0.45, 0.18); aR.rotation.z = -0.35;
    armR.add(shR, aR);

    spinPart = new THREE.Group();
    spinPart.position.set(0, 1.95, 0);
    const galRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.08, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.78 }));
    galRing1.rotation.x = 1.25; galRing1.rotation.y = 0.35;
    const galRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.06, 8, 32), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.72 }));
    galRing2.rotation.x = 1.45; galRing2.rotation.y = -0.42;
    const miniPlanet = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), goldMat);
    miniPlanet.position.set(2.35, 0, 0);
    spinPart.add(galRing1, galRing2, miniPlanet);

    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.60, 0.65, 6), goldMat);
    const cHalo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    cHalo.rotation.x = Math.PI / 2; cHalo.position.y = 0.62;
    crown.add(cBase, cHalo); crown.position.set(0, 4.02, 0.08);

    g.add(body, chestGem, cape, legL, legR, helm, visor, eyeL, eyeR, hornL, hornR, armL, armR, spinPart, crown);
    const bossGlow = new THREE.PointLight(0xe879f9, 4.0, 18); bossGlow.position.set(0, 2.5, 2.6); g.add(bossGlow);
  }

  // Add subtle crisp toon outline to Boss primary body for cohesive stylized look
  if (body) addOutlineMesh(body, 1.045, 0x0f071a);

  g.userData = { crown, body, baseEmissive, armL, armR, spinPart };
  return g;
}

// --- Game State (2D Physics X-Y, Z = 0) ---