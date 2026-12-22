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
    },
    STONE: {
      label: '🎵 ดนตรี: วิหารอสูรหินโบราณ 3D', bpm: 128, leadType: 'sawtooth', bassType: 'square',
      lead: [293.66, 0, 349.23, 440.0, 415.30, 349.23, 293.66, 261.63, 293.66, 440.0, 523.25, 493.88, 440.0, 349.23, 329.63, 0],
      bass: [73.42, 73.42, 110.0, 73.42, 65.41, 65.41, 98.0, 65.41, 87.31, 87.31, 110.0, 87.31, 82.41, 73.42, 65.41, 0]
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

let activeShopTab = 'upgrades';

function renderShop() {
  if (shopWalletEl) shopWalletEl.textContent = shopData.coins;
  if (titleWalletEl) titleWalletEl.textContent = shopData.coins;
  const tabUp = document.getElementById('shop-tab-upgrades');
  const tabCh = document.getElementById('shop-tab-chars');
  if (tabUp && tabCh) {
    tabUp.className = 'game-btn flex-1 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ' + (
      activeShopTab === 'upgrades'
        ? 'bg-amber-400/20 border-amber-300 text-amber-200 shadow'
        : 'bg-slate-900/70 border-white/15 text-slate-300 hover:border-white/30'
    );
    tabCh.className = 'game-btn flex-1 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ' + (
      activeShopTab === 'chars'
        ? 'bg-amber-400/20 border-amber-300 text-amber-200 shadow'
        : 'bg-slate-900/70 border-white/15 text-slate-300 hover:border-white/30'
    );
  }
  const lockBanner = document.getElementById('shop-lock-banner');
  if (lockBanner) {
    lockBanner.classList.toggle('hidden', activeShopTab !== 'chars' || !!shopData.shopUnlocked);
  }

  shopGrid.innerHTML = '';

  if (activeShopTab === 'upgrades') {
    SKILL_UPGRADES.forEach((u) => {
      const lv = getUpgradeLevel(u.id);
      const isMax = lv >= u.maxLv;
      const nextCost = isMax ? 0 : u.costs[lv];
      const canAfford = !isMax && shopData.coins >= nextCost;

      const card = document.createElement('div');
      card.className = 'rounded-2xl p-3 border transition-all flex flex-col justify-between gap-2 ' + (
        isMax
          ? 'bg-emerald-950/35 border-emerald-400/50'
          : 'bg-slate-950/75 border-white/15 hover:border-amber-300/45'
      );

      let pips = '';
      for (let i = 0; i < u.maxLv; i++) {
        pips += '<span class="h-2 flex-1 rounded-full ' + (i < lv ? 'bg-gradient-to-r from-amber-300 to-orange-400' : 'bg-slate-800') + '"></span>';
      }

      let btnHtml = '';
      if (isMax) {
        btnHtml = '<button type="button" disabled class="w-full py-2 rounded-xl bg-emerald-500/25 border border-emerald-400/60 text-emerald-200 text-xs font-extrabold">★ อัปเกรดสูงสุดแล้ว (MAX)</button>';
      } else if (canAfford) {
        btnHtml = '<button type="button" data-shop-action="upgrade" data-upg="' + u.id + '" class="game-btn w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-extrabold cursor-pointer shadow">⚡ อัปเกรด Lv.' + (lv + 1) + ' (' + nextCost.toLocaleString() + ' ★)</button>';
      } else {
        btnHtml = '<button type="button" data-shop-action="upgrade" data-upg="' + u.id + '" class="w-full py-2 rounded-xl bg-slate-800/80 border border-white/10 text-slate-400 text-xs font-bold cursor-not-allowed">🔒 ต้องใช้ ' + nextCost.toLocaleString() + ' ★</button>';
      }

      card.innerHTML =
        '<div class="flex items-start gap-2.5">' +
          '<div class="w-11 h-11 rounded-xl bg-slate-900 border border-amber-300/30 flex items-center justify-center text-2xl shrink-0">' + u.icon + '</div>' +
          '<div class="min-w-0 flex-1">' +
            '<div class="flex items-center justify-between gap-1">' +
              '<span class="text-sm font-extrabold text-white">' + u.name + '</span>' +
              '<span class="px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-black">Lv.' + lv + '/' + u.maxLv + '</span>' +
            '</div>' +
            '<div class="text-[11px] text-slate-300 leading-snug mt-0.5">' + u.desc + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="flex items-center gap-1 pt-0.5">' + pips + '</div>' +
        btnHtml;
      shopGrid.appendChild(card);
    });

    // Summon Collection Status Card (unlocked & upgraded by defeating World Bosses!)
    const colCard = document.createElement('div');
    colCard.className = 'sm:col-span-2 rounded-2xl p-3 border border-indigo-400/45 bg-indigo-950/45 flex flex-col gap-2';
    const meta = [
      { id: 'nature',  icon: '🌿', label: 'ป่า (บอส 1)' },
      { id: 'water',   icon: '🌊', label: 'น้ำ (บอส 2)' },
      { id: 'fire',    icon: '🔥', label: 'ไฟ (บอส 3)' },
      { id: 'thunder', icon: '⚡', label: 'สายฟ้า (บอส 4)' },
      { id: 'ice',     icon: '❄️', label: 'น้ำแข็ง (บอส 5)' },
      { id: 'cosmos',  icon: '🌌', label: 'อวกาศ (บอส 6)' }
    ];
    const badges = meta.map((m) => {
      const slv = getSummonLevel(m.id);
      if (slv > 0) {
        return '<div class="px-2 py-1 rounded-xl bg-amber-400/15 border border-amber-300/60 text-amber-100 text-[11px] font-extrabold flex items-center justify-between gap-1"><span>' + m.icon + ' ' + m.label + '</span><span class="text-amber-300">Lv.' + slv + (slv >= SUMMON_MAX_LV ? ' MAX' : '') + '</span></div>';
      }
      return '<div class="px-2 py-1 rounded-xl bg-slate-900/80 border border-white/10 text-slate-400 text-[11px] font-bold flex items-center justify-between gap-1"><span>🔒 ' + m.label + '</span><span>ยังไม่ปลดล็อก</span></div>';
    }).join('');
    colCard.innerHTML =
      '<div class="flex items-center justify-between">' +
        '<span class="text-xs sm:text-sm font-extrabold text-indigo-200">🐉 คลังมนต์อสูร 6 ธาตุ (ได้จากการชนะบอสแต่ละโลก)</span>' +
        '<span class="text-[10px] font-bold text-amber-300">ชนะซ้ำเพื่ออัป Lv.!</span>' +
      '</div>' +
      '<div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">' + badges + '</div>';
    shopGrid.appendChild(colCard);
    return;
  }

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

    let btnHtml = '';
    const needsNormalWin = ch.unlockReq === 'NORMAL' && !shopData.iceingUnlocked;
    if (isSelected) {
      btnHtml = '<button type="button" disabled class="w-full py-2 rounded-xl bg-emerald-500/25 border border-emerald-400/60 text-emerald-200 text-xs font-extrabold">✓ กำลังใช้งาน</button>';
    } else if (isOwned) {
      btnHtml = '<button type="button" data-shop-action="equip" data-char="' + cid + '" class="game-btn w-full py-2 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/60 text-sky-100 text-xs font-extrabold cursor-pointer">เลือกใช้ตัวละครนี้</button>';
    } else if (needsNormalWin) {
      btnHtml = '<button type="button" data-shop-action="buy" data-char="' + cid + '" class="w-full py-2 rounded-xl bg-cyan-950/75 border border-cyan-400/45 text-cyan-200 text-[11px] font-bold cursor-not-allowed">🔒 ชนะโหมด Normal ขึ้นไป (' + ch.price.toLocaleString() + ' ★)</button>';
    } else if (!shopData.shopUnlocked) {
      btnHtml = '<button type="button" data-shop-action="buy" data-char="' + cid + '" class="w-full py-2 rounded-xl bg-rose-950/70 border border-rose-400/40 text-rose-200 text-[11px] font-bold cursor-not-allowed">🔒 จบเกมครั้งแรกเพื่อปลดล็อก (' + ch.price.toLocaleString() + ' ★)</button>';
    } else if (canAfford) {
      btnHtml = '<button type="button" data-shop-action="buy" data-char="' + cid + '" class="game-btn w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-extrabold cursor-pointer shadow">ซื้อ ' + ch.price.toLocaleString() + ' ★</button>';
    } else {
      btnHtml = '<button type="button" data-shop-action="buy" data-char="' + cid + '" class="w-full py-2 rounded-xl bg-slate-800/80 border border-white/10 text-slate-400 text-xs font-bold cursor-not-allowed">🔒 ต้องใช้ ' + ch.price.toLocaleString() + ' ★</button>';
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

(function bindShopTabs() {
  const tabUp = document.getElementById('shop-tab-upgrades');
  const tabCh = document.getElementById('shop-tab-chars');
  if (tabUp) tabUp.addEventListener('click', () => { activeShopTab = 'upgrades'; AudioFX.coin(); renderShop(); });
  if (tabCh) tabCh.addEventListener('click', () => { activeShopTab = 'chars'; AudioFX.coin(); renderShop(); });
})();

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

  if (action === 'upgrade') {
    const uid = btn.getAttribute('data-upg');
    const u = SKILL_UPGRADES.find(item => item.id === uid);
    if (!u) return;
    const lv = getUpgradeLevel(uid);
    if (lv >= u.maxLv) return;
    const cost = u.costs[lv];
    if (shopData.coins < cost) {
      AudioFX.hurt();
      showTip('เหรียญไม่พอ! ขาดอีก ' + (cost - shopData.coins) + ' ★', 1.8);
      return;
    }
    shopData.coins -= cost;
    shopData.upgrades[uid] = lv + 1;
    saveShopData();
    AudioFX.portal();
    if (uid === 'hp' && typeof player !== 'undefined' && player) {
      player.maxHp = getEffectiveMaxHp();
      player.hp = Math.min(player.maxHp, player.hp + 1);
      if (typeof updateHUD === 'function') updateHUD();
    }
    renderShop();
    showTip('⚡ อัปเกรด ' + u.name + ' เป็น Lv.' + (lv + 1) + ' สำเร็จ!', 2.2);
    return;
  }

  const cid = btn.getAttribute('data-char');
  const ch = CHARACTERS[cid];
  if (!ch) return;

  if (action === 'buy') {
    if (ch.unlockReq === 'NORMAL' && !shopData.iceingUnlocked) {
      AudioFX.hurt();
      showTip('🔒 ต้องเล่นชนะโหมด Normal ขึ้นไปก่อนจึงจะซื้อ ' + ch.name + ' ได้!', 2.6);
      return;
    }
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

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance',
  stencil: false,
  depth: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.shadowMap.enabled = false;
renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.88;
renderer.outputEncoding = THREE.sRGBEncoding;
threeRoot.appendChild(renderer.domElement);
const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);

function applyPerformanceProfile(mode) {
  const highFps = mode !== 'HIGH_RES';
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(Math.min(dpr, highFps ? 1.15 : 1.75));
  renderer.shadowMap.enabled = !highFps;
  if (typeof handleResize === 'function') handleResize();
  const btn = document.getElementById('btn-perf-mode');
  if (btn) {
    btn.textContent = highFps ? '⚡ โหมดภาพ: ลื่นมาก (High FPS)' : '✨ โหมดภาพ: คมชัด (HD)';
    btn.className = 'game-btn py-1.5 px-2 rounded-xl text-[11px] font-extrabold cursor-pointer border ' + (
      highFps
        ? 'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/55 text-emerald-200'
        : 'bg-sky-500/20 hover:bg-sky-500/35 border-sky-400/55 text-sky-200'
    );
  }
}

// --- Balanced ACES Filmic Rendering (no r128 UnrealBloomPass white-out washout) ---
let bloomComposer = null;
let bloomPass = null;
function initBloomPostProcessing() {
  // Direct renderer.render preserves true ACESFilmicToneMapping + sRGBEncoding
  // and keeps colors rich, crisp, and smooth on mobile without white-out glare.
  bloomComposer = null;
  bloomPass = null;
}
initBloomPostProcessing();

function renderGameFrame() {
  if (bloomComposer) {
    bloomComposer.render();
  } else {
    renderer.render(scene, camera);
  }
}

// --- Phase 1 & 2: Soft Sprite VFX Textures & Hand-Painted Grass Foliage ---
const vfxTextures = (() => {
  function mkTex(sz, fn) {
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    fn(c.getContext('2d'), sz);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  const star = mkTex(128, (g, s) => {
    const cx = s / 2, cy = s / 2;
    const grd = g.createRadialGradient(cx, cy, 2, cx, cy, s * 0.48);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.28, 'rgba(255,245,180,0.85)');
    grd.addColorStop(0.65, 'rgba(255,210,80,0.22)');
    grd.addColorStop(1, 'rgba(255,180,0,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
    // Crisp 4-point storybook star flare
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(cx, cy - s * 0.46);
    g.quadraticCurveTo(cx + s * 0.05, cy - s * 0.05, cx + s * 0.46, cy);
    g.quadraticCurveTo(cx + s * 0.05, cy + s * 0.05, cx, cy + s * 0.46);
    g.quadraticCurveTo(cx - s * 0.05, cy + s * 0.05, cx - s * 0.46, cy);
    g.quadraticCurveTo(cx - s * 0.05, cy - s * 0.05, cx, cy - s * 0.46);
    g.fill();
  });
  const glow = mkTex(128, (g, s) => {
    const cx = s / 2, cy = s / 2;
    const grd = g.createRadialGradient(cx, cy, 2, cx, cy, s * 0.48);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.35, 'rgba(255,255,255,0.65)');
    grd.addColorStop(0.72, 'rgba(255,255,255,0.15)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
  });
  const smoke = mkTex(128, (g, s) => {
    const cx = s / 2, cy = s / 2;
    const grd = g.createRadialGradient(cx, cy, 8, cx, cy, s * 0.46);
    grd.addColorStop(0, 'rgba(255,255,255,0.82)');
    grd.addColorStop(0.55, 'rgba(255,255,255,0.38)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
  });
  const grass = mkTex(128, (g, s) => {
    g.clearRect(0, 0, s, s);
    const blades = [
      [26, 126, 12, 54, '#15803d', '#4ade80'],
      [48, 126, 38, 34, '#16a34a', '#86efac'],
      [66, 126, 74, 24, '#22c55e', '#bbf7d0'],
      [88, 126, 108, 46, '#15803d', '#4ade80'],
      [104, 126, 118, 68, '#166534', '#22c55e']
    ];
    blades.forEach(([x0, y0, x1, y1, c1, c2]) => {
      const grd = g.createLinearGradient(x0, y0, x1, y1);
      grd.addColorStop(0, c1); grd.addColorStop(1, c2);
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(x0 - 9, y0);
      g.quadraticCurveTo((x0 + x1) * 0.5 - 4, (y0 + y1) * 0.5, x1, y1);
      g.quadraticCurveTo((x0 + x1) * 0.5 + 8, (y0 + y1) * 0.5, x0 + 9, y0);
      g.closePath();
      g.fill();
    });
  });
  return { star, glow, smoke, grass };
})();

// --- Phase 2 & 3: Hand-Painted 2.5D Texture Loader (Backgrounds + Transparent Boss Sprites) ---
const assetLoader = new THREE.TextureLoader();
const worldBgTextures = {};
const bossSpriteTextures = {};

const heroSpriteTextures = {
  fire:   { idle: null, run: null, jump: null, attack: null, guard: null, hurt: null },
  leafy:  { idle: null, run: null, attack: null, guard: null },
  needle: { idle: null, run: null, attack: null, guard: null },
  bomby:  { idle: null, run: null, attack: null, guard: null }
};
const HERO_SPRITE_FILES = {
  fire: {
    idle: './assets/hero_fire_idle.png',
    run: './assets/hero_fire_run.png',
    jump: './assets/hero_fire_jump.png',
    attack: './assets/hero_fire_attack.png',
    guard: './assets/hero_fire_guard.png',
    hurt: './assets/hero_fire_hurt.png'
  },
  leafy: {
    idle: './assets/hero_leafy.png',
    run: './assets/hero_leafy_run.png',
    attack: './assets/hero_leafy_attack.png',
    guard: './assets/hero_leafy_guard.png'
  },
  needle: {
    idle: './assets/hero_needle.png',
    run: './assets/hero_needle_run.png',
    attack: './assets/hero_needle_attack.png',
    guard: './assets/hero_needle_guard.png'
  },
  bomby: {
    idle: './assets/hero_bomby.png',
    run: './assets/hero_bomby_run.png',
    attack: './assets/hero_bomby_attack.png',
    guard: './assets/hero_bomby_guard.png'
  }
};
Object.entries(HERO_SPRITE_FILES).forEach(([cid, poses]) => {
  Object.entries(poses).forEach(([pName, url]) => {
    assetLoader.load(url, (tex) => {
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = maxAniso;
      heroSpriteTextures[cid][pName] = tex;
      if (pName === 'idle' && typeof heroMesh !== 'undefined' && heroMesh && heroMesh.userData && heroMesh.userData.is25DHybridHero && heroMesh.userData.charId === cid) {
        heroMesh.userData.heroShaderMat.uniforms.uMap.value = tex;
      }
    }, undefined, () => {});
  });
});

// 6 Elemental Summon Guardian Sprites
const summonSpriteTextures = { fire: null, water: null, nature: null, thunder: null, ice: null, cosmos: null };
const SUMMON_SPRITE_FILES = {
  fire:    './assets/summon_fire.png',
  water:   './assets/summon_water.png',
  nature:  './assets/summon_nature.png',
  thunder: './assets/summon_thunder.png',
  ice:     './assets/summon_ice.png',
  cosmos:  './assets/summon_cosmos.png'
};
Object.entries(SUMMON_SPRITE_FILES).forEach(([elId, url]) => {
  assetLoader.load(url, (tex) => {
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = maxAniso;
    summonSpriteTextures[elId] = tex;
  }, undefined, () => {});
});


const WORLD_BG_FILES = {
  MUSHROOM: './assets/bg_mushroom.jpg',
  WATER:    './assets/bg_water.jpg',
  FIRE:     './assets/bg_fire.jpg',
  THUNDER:  './assets/bg_thunder.jpg',
  ICE:      './assets/bg_ice.jpg',
  SPACE:    './assets/bg_space.jpg',
  STONE:    './assets/bg_stone.jpg'
};
const BOSS_SPRITE_FILES = {
  MUSHROOM: { idle: './assets/boss_mushroom.png', attack: './assets/boss_mushroom_attack.png', rage: './assets/boss_mushroom_rage.png' },
  WATER:    { idle: './assets/boss_water.png',    attack: './assets/boss_water_attack.png',    rage: './assets/boss_water_rage.png' },
  FIRE:     { idle: './assets/boss_fire.png',     attack: './assets/boss_fire_attack.png',     rage: './assets/boss_fire_rage.png' },
  THUNDER:  { idle: './assets/boss_thunder.png',  attack: './assets/boss_thunder_attack.png',  rage: './assets/boss_thunder_rage.png' },
  ICE:      { idle: './assets/boss_ice.png',      attack: './assets/boss_ice_attack.png',      rage: './assets/boss_ice_rage.png' },
  SPACE:    { idle: './assets/boss_space.png',    attack: './assets/boss_space_attack.png',    rage: './assets/boss_space_rage.png' },
  STONE:    { idle: './assets/boss_stone.png',    attack: './assets/boss_stone_attack.png',    rage: './assets/boss_stone_rage.png' }
};

Object.entries(WORLD_BG_FILES).forEach(([key, url]) => {
  assetLoader.load(url, (tex) => {
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = maxAniso;
    tex.wrapS = THREE.MirroredRepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 1);
    worldBgTextures[key] = tex;
    if (parallaxState && parallaxState.theme === key && parallaxState.farMat) {
      parallaxState.farMat.map = tex;
      parallaxState.farMat.color.setHex(0xc2cedd);
      parallaxState.farMat.needsUpdate = true;
    }
  }, undefined, () => {});
});

Object.entries(BOSS_SPRITE_FILES).forEach(([key, poses]) => {
  bossSpriteTextures[key] = { idle: null, attack: null, rage: null };
  Object.entries(poses).forEach(([poseName, url]) => {
    assetLoader.load(url, (tex) => {
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = maxAniso;
      bossSpriteTextures[key][poseName] = tex;
      if (poseName === 'idle' && typeof boss !== 'undefined' && boss && boss.theme === key && boss.mesh && boss.mesh.userData && boss.mesh.userData.bossShaderMat) {
        const u = boss.mesh.userData.bossShaderMat.uniforms;
        if (!boss.mesh.userData.activePose || boss.mesh.userData.activePose === 'idle') {
          u.uMap.value = tex;
          u.uPrevMap.value = tex;
          u.uHasMap.value = 1.0;
        }
      }
    }, undefined, () => {});
  });
});

// --- Phase 2: Multi-Layer 2.5D Hand-Painted Parallax & Atmospheric Motes ---
const parallaxGroup = new THREE.Group();
scene.add(parallaxGroup);
const parallaxState = {
  theme: 'MUSHROOM',
  farMesh: null,
  farMat: null,
  rayMesh: null,
  rayMat: null,
  motes: [],
  fgGroup: null
};

const THEME_ATMO = {
  MUSHROOM: { rayCol: 0xffe89e, moteCols: [0xfef08a, 0x86efac, 0xd9f99d], fgCol: 0x0b2914, rayAlpha: 0.08 },
  WATER:    { rayCol: 0x38bdf8, moteCols: [0x67e8f9, 0x38bdf8, 0xbae6fd], fgCol: 0x062436, rayAlpha: 0.09 },
  FIRE:     { rayCol: 0xff7b1c, moteCols: [0xfde047, 0xf97316, 0xef4444], fgCol: 0x1c0806, rayAlpha: 0.09 },
  THUNDER:  { rayCol: 0x60a5fa, moteCols: [0xfef08a, 0x38bdf8, 0xc084fc], fgCol: 0x0b0a24, rayAlpha: 0.08 },
  ICE:      { rayCol: 0x38bdf8, moteCols: [0xbae6fd, 0x7dd3fc, 0x67e8f9], fgCol: 0x082038, rayAlpha: 0.07 },
  SPACE:    { rayCol: 0xc084fc, moteCols: [0xfde047, 0x67e8f9, 0xf472b6], fgCol: 0x0c0524, rayAlpha: 0.09 },
  STONE:    { rayCol: 0x34d399, moteCols: [0x34d399, 0xfbbf24, 0x94a3b8], fgCol: 0x0b1715, rayAlpha: 0.10 }
};

function setupParallaxBackdrop(theme) {
  parallaxState.theme = theme || 'MUSHROOM';
  while (parallaxGroup.children.length > 0) parallaxGroup.remove(parallaxGroup.children[0]);
  parallaxState.motes = [];

  const atmo = THEME_ATMO[parallaxState.theme] || THEME_ATMO.MUSHROOM;
  const bgTex = worldBgTextures[parallaxState.theme] || skyTextures[parallaxState.theme] || skyTextures.MUSHROOM;

  // Layer 1: Far Hand-Painted Backdrop Plane (Mirrored seamless horizontal parallax)
  const farMat = new THREE.MeshBasicMaterial({
    map: bgTex,
    color: 0xc2cedd,
    fog: false,
    depthWrite: false
  });
  const farMesh = new THREE.Mesh(new THREE.PlaneGeometry(180, 44), farMat);
  farMesh.position.set(0, 6.5, -24);
  farMesh.renderOrder = -10;
  parallaxGroup.add(farMesh);
  parallaxState.farMesh = farMesh;
  parallaxState.farMat = farMat;

  // Layer 2: Soft Diagonal Sunbeams / Aurora / Nebula God-Rays Shader
  const rayMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(atmo.rayCol) },
      uAlpha: { value: atmo.rayAlpha }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uAlpha;
      varying vec2 vUv;
      void main() {
        float diag = vUv.x * 9.0 + vUv.y * 2.8;
        float beam1 = pow(0.5 + 0.5 * sin(diag * 2.4 + uTime * 0.45), 3.0);
        float beam2 = pow(0.5 + 0.5 * sin(diag * 4.1 - uTime * 0.32 + 1.7), 4.0);
        float fadeY = smoothstep(0.08, 0.92, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));
        float fadeX = smoothstep(0.0, 0.15, vUv.x) * (1.0 - smoothstep(0.85, 1.0, vUv.x));
        float a = (beam1 * 0.65 + beam2 * 0.35) * fadeY * fadeX * uAlpha;
        gl_FragColor = vec4(uColor, a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const rayMesh = new THREE.Mesh(new THREE.PlaneGeometry(58, 28), rayMat);
  rayMesh.position.set(0, 7.5, -15);
  parallaxGroup.add(rayMesh);
  parallaxState.rayMesh = rayMesh;
  parallaxState.rayMat = rayMat;

  // Layer 3: Soft Glowing Atmospheric Motes (fireflies, bubbles, embers, stardust)
  for (let i = 0; i < 32; i++) {
    const col = atmo.moteCols[i % atmo.moteCols.length];
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: i % 3 === 0 ? vfxTextures.star : vfxTextures.glow,
      color: col,
      transparent: true,
      opacity: 0.24 + Math.random() * 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    }));
    const sc = 0.24 + Math.random() * 0.42;
    sp.scale.set(sc, sc, 1);
    const ox = (Math.random() - 0.5) * 44;
    const oy = -1.5 + Math.random() * 14.5;
    const oz = -8 + Math.random() * 11;
    sp.position.set(ox, oy, oz);
    parallaxGroup.add(sp);
    parallaxState.motes.push({ sprite: sp, ox, oy, oz, spd: 0.4 + Math.random() * 1.1, phase: Math.random() * 6.28, baseSc: sc });
  }

  // Layer 4: Subtle Foreground Depth Silhouettes (bottom corners scrolling faster for 2.5D depth)
  const fgGroup = new THREE.Group();
  const fgMat = new THREE.SpriteMaterial({
    map: vfxTextures.grass,
    color: atmo.fgCol,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  for (let i = -3; i <= 14; i++) {
    const tuft = new THREE.Sprite(fgMat);
    const w = 2.6 + (Math.abs(i) % 3) * 0.85;
    tuft.scale.set(w, w * 0.78, 1);
    tuft.position.set(i * 13.5, -2.55, 3.6);
    fgGroup.add(tuft);
  }
  parallaxGroup.add(fgGroup);
  parallaxState.fgGroup = fgGroup;
}

function updateParallaxBackdrop(dt, camX, camY, time) {
  if (parallaxState.farMesh) {
    // Smooth horizontal parallax offset via UV repeat + camera tracking
    parallaxState.farMesh.position.x = camX;
    parallaxState.farMesh.position.y = camY * 0.45 + 4.8;
    if (parallaxState.farMat && parallaxState.farMat.map) {
      parallaxState.farMat.map.offset.x = (camX * 0.0085) % 2.0;
    }
  }
  if (parallaxState.rayMesh && parallaxState.rayMat) {
    parallaxState.rayMesh.position.x = camX;
    parallaxState.rayMesh.position.y = camY * 0.6 + 5.2;
    parallaxState.rayMat.uniforms.uTime.value = time;
  }
  if (parallaxState.fgGroup) {
    parallaxState.fgGroup.position.x = -camX * 0.24;
  }
  for (let i = 0; i < parallaxState.motes.length; i++) {
    const m = parallaxState.motes[i];
    const driftY = parallaxState.theme === 'WATER' || parallaxState.theme === 'FIRE'
      ? ((m.oy + time * m.spd * 1.1) % 15) - 1.5
      : (parallaxState.theme === 'ICE'
        ? 13.5 - ((m.oy + time * m.spd * 1.4) % 15)
        : m.oy + Math.sin(time * m.spd + m.phase) * 0.85);
    const driftX = camX + ((((m.ox - camX * 0.35 + Math.cos(time * 0.7 + m.phase) * 0.8) % 44) + 66) % 44) - 22;
    m.sprite.position.set(driftX, driftY, m.oz);
    const pulse = 0.78 + 0.32 * Math.sin(time * 3.2 + m.phase);
    m.sprite.scale.set(m.baseSc * pulse, m.baseSc * pulse, 1);
  }
}

// --- Phase 1: Dynamic Flame / Elemental Ribbon Trail behind Hero ---
const HeroTrail3D = (() => {
  const SEGMENTS = 18;
  const positions = new Float32Array(SEGMENTS * 2 * 3);
  const colors = new Float32Array(SEGMENTS * 2 * 3);
  const indices = [];
  for (let i = 0; i < SEGMENTS - 1; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.86,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const history = [];
  const PALETTES = {
    fire:   [new THREE.Color(0xfff59d), new THREE.Color(0xff7a12), new THREE.Color(0xd92600)],
    leafy:  [new THREE.Color(0xeaffb0), new THREE.Color(0x4ade80), new THREE.Color(0x15803d)],
    needle: [new THREE.Color(0xe0f2fe), new THREE.Color(0x38bdf8), new THREE.Color(0x0284c7)],
    bomby:  [new THREE.Color(0xfef08a), new THREE.Color(0xf97316), new THREE.Color(0xb91c1c)]
  };

  function reset(x, y) {
    history.length = 0;
    for (let i = 0; i < SEGMENTS; i++) history.push({ x, y });
  }

  function update(dt, p, visible) {
    mesh.visible = !!visible;
    if (!visible) return;
    const cx = p.x - (p.facing || 1) * 0.25;
    const cy = p.y + 0.78;
    const spd = Math.hypot(p.vx || 0, p.vy || 0);
    const active = spd > 1.8 || (p.dashTimer || 0) > 0 || (p.burstTimer || 0) > 0;

    if (history.length === 0) reset(cx, cy);
    history.unshift({ x: cx, y: cy });
    if (history.length > SEGMENTS) history.pop();

    // Gently pull older trail points backward when moving fast so it streams smoothly
    const pal = PALETTES[typeof shopData !== 'undefined' ? shopData.selected : 'fire'] || PALETTES.fire;
    const baseHalfW = ((p.dashTimer || 0) > 0 || (p.burstTimer || 0) > 0) ? 0.52 : (active ? 0.34 : 0.02);

    const posAttr = geo.attributes.position;
    const colAttr = geo.attributes.color;
    const tmpCol = new THREE.Color();

    for (let i = 0; i < SEGMENTS; i++) {
      const pt = history[i];
      const t = i / (SEGMENTS - 1);
      const wave = Math.sin((STATE.time || 0) * 18 - i * 0.65) * 0.10 * t;
      const hw = baseHalfW * Math.pow(1.0 - t, 1.35);

      const prev = history[Math.max(0, i - 1)];
      const next = history[Math.min(SEGMENTS - 1, i + 1)];
      let dx = prev.x - next.x;
      let dy = prev.y - next.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const x0 = pt.x + nx * hw;
      const y0 = pt.y + ny * hw + wave;
      const x1 = pt.x - nx * hw;
      const y1 = pt.y - ny * hw + wave;

      posAttr.setXYZ(i * 2,     x0, y0, -0.18 - t * 0.12);
      posAttr.setXYZ(i * 2 + 1, x1, y1, -0.18 - t * 0.12);

      if (t < 0.45) tmpCol.copy(pal[0]).lerp(pal[1], t / 0.45);
      else tmpCol.copy(pal[1]).lerp(pal[2], (t - 0.45) / 0.55);
      const fade = Math.pow(1.0 - t, 1.5) * (active ? 1.0 : 0.0);
      colAttr.setXYZ(i * 2,     tmpCol.r * fade, tmpCol.g * fade, tmpCol.b * fade);
      colAttr.setXYZ(i * 2 + 1, tmpCol.r * fade, tmpCol.g * fade, tmpCol.b * fade);
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }
  return { update, reset };
})();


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
  }),
  STONE: makeCanvasTex(512, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#0f172a');
    grad.addColorStop(0.45, '#1e293b');
    grad.addColorStop(0.78, '#134e4a');
    grad.addColorStop(1.0, '#0b1715');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    const mist = g.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.4, 230);
    mist.addColorStop(0, 'rgba(52,211,153,0.28)'); mist.addColorStop(1, 'rgba(52,211,153,0)');
    g.fillStyle = mist; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 65; i++) {
      g.fillStyle = i % 3 === 0 ? '#34d399' : '#fbbf24';
      g.globalAlpha = 0.35 + (i % 4) * 0.12;
      g.beginPath(); g.arc((i * 73) % w, (i * 97) % h, (i % 3 === 0) ? 2.2 : 1.2, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1.0;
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

const texStone = makeCanvasTex(256, 128, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#475569');
  grad.addColorStop(0.45, '#334155');
  grad.addColorStop(1, '#1e293b');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  // Carved stone slabs
  g.strokeStyle = '#0f172a'; g.lineWidth = 4;
  for (let x = 0; x < w; x += 64) {
    g.strokeRect(x + 2, 2, 60, h - 4);
  }
  // Glowing emerald & gold ancient runes along top ledge
  g.fillStyle = '#34d399'; g.fillRect(0, 0, w, 8);
  g.fillStyle = '#065f46'; g.fillRect(0, 8, w, 6);
  for (let x = 22; x < w; x += 64) {
    g.strokeStyle = (x % 128 === 22) ? 'rgba(52,211,153,0.75)' : 'rgba(251,191,36,0.75)';
    g.lineWidth = 3;
    g.strokeRect(x, 34, 20, 44);
    g.beginPath(); g.moveTo(x + 10, 26); g.lineTo(x + 10, 86); g.stroke();
  }
  // Moss flecks
  g.fillStyle = 'rgba(74,222,128,0.28)';
  for (let i = 0; i < 18; i++) {
    g.fillRect((i * 37) % w, 6 + (i % 4) * 5, 10, 4);
  }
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
  if (bloomComposer) bloomComposer.setSize(w, h);
  if (bloomPass) bloomPass.resolution.set(w, h);
}

// 3-Point Studio Lighting
const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 0.62);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.90);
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

const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.38);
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
    price: 2500,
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
    name: 'Icing Knight',
    price: 5500,
    emoji: '🧊',
    attackLabel: '🧊 หอกน้ำแข็ง',
    attackTitle: 'พุ่งหอกน้ำแข็ง (แรง + ทะลุศัตรู)',
    desc: 'อัศวินโล่คริสตัล วิ่งเร็วที่สุด พุ่งหอกน้ำแข็งทะลุศัตรูและเกราะบอสได้! (ปลดล็อกเมื่อชนะโหมด Normal ขึ้นไป)',
    dmg: 2.0,
    cooldown: 0.40,
    moveSpeed: 11.9,
    jumpMult: 1.04,
    gravMult: 1.0,
    dashMult: 1.16,
    statAtk: 78,
    statRate: 62,
    statSpd: 96,
    accent: '#38bdf8',
    unlockReq: 'NORMAL',
    avatarSvg: '<svg viewBox="0 0 64 64" class="w-12 h-12"><polygon points="22,22 18,8 30,18" fill="#38bdf8" stroke="#0284c7" stroke-width="1.5"/><polygon points="27,19 29,6 37,19" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.5"/><circle cx="29" cy="36" r="17" fill="#cbd5e1" stroke="#334155" stroke-width="2.2"/><path d="M12 38 Q29 49 46 37 L44 43 Q29 54 12 43 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/><path d="M13 38 L4 34 L7 40 L2 44 L13 43 Z" fill="#ef4444"/><ellipse cx="25" cy="33" rx="2.4" ry="3.2" fill="#0f172a"/><ellipse cx="35" cy="33" rx="2.4" ry="3.2" fill="#0f172a"/><circle cx="24" cy="32" r="0.9" fill="#fff"/><circle cx="34" cy="32" r="0.9" fill="#fff"/><path d="M26 39 Q30 37 34 39" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/><polygon points="49,17 59,28 56,49 49,56 42,49 39,28" fill="#7dd3fc" stroke="#0284c7" stroke-width="2"/><polygon points="49,21 55,29 53,46 49,51 45,46 43,29" fill="#e0f2fe" opacity="0.7"/></svg>'
  },
  bomby: {
    id: 'bomby',
    name: 'Bomby',
    price: 9500,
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

const SKILL_UPGRADES = [
  { id: 'atk',    icon: '⚔️', name: 'พลังโจมตี',          maxLv: 5, costs: [1500, 4000, 8500, 16000, 28000],  desc: 'เพิ่มดาเมจโจมตีปกติ +1 ต่อเลเวล' },
  { id: 'skill',  icon: '🔥', name: 'ความแรงสกิล & ไม้ตาย', maxLv: 5, costs: [2000, 5000, 10500, 19000, 32000], desc: 'เพิ่มดาเมจสกิลและท่าไม้ตาย +2 ต่อเลเวล' },
  { id: 'hp',     icon: '❤️', name: 'หัวใจสูงสุด',         maxLv: 4, costs: [2500, 6500, 14000, 26000],        desc: 'เพิ่มพลังชีวิตสูงสุด +1 หัวใจต่อเลเวล' },
  { id: 'summon', icon: '🐉', name: 'พลังมนต์อสูร',        maxLv: 4, costs: [2200, 5500, 11500, 21000],        desc: 'มนต์อสูรแรงขึ้น +3 และชาร์จเกจไวขึ้น +15%/เลเวล' },
  { id: 'guard',  icon: '🛡️', name: 'ประสาทสัมผัสกัน',     maxLv: 4, costs: [1800, 4800, 10000, 20000],        desc: 'ขยายโซน Perfect Guard +12% และสวนกลับแรงขึ้น +1/เลเวล' }
];
const SHOP_STORAGE_KEY = 'fire_star_shop_v1';
let shopData = {
  coins: 0, owned: ['fire'], selected: 'fire',
  shopUnlocked: false, iceingUnlocked: false, hardcoreUnlocked: false, selectedDiff: 'NORMAL',
  upgrades: { atk: 0, skill: 0, hp: 0, summon: 0, guard: 0 },
  summons: { nature: 0, water: 0, fire: 0, thunder: 0, ice: 0, cosmos: 0 },
  perfMode: 'HIGH_FPS'
};
try {
  const saved = JSON.parse(localStorage.getItem(SHOP_STORAGE_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    shopData.coins = Math.max(0, Number(saved.coins) || 0);
    shopData.owned = Array.isArray(saved.owned) ? Array.from(new Set(['fire', ...saved.owned])) : ['fire'];
    shopData.selected = CHARACTERS[saved.selected] && shopData.owned.includes(saved.selected) ? saved.selected : 'fire';
    shopData.shopUnlocked = Boolean(saved.shopUnlocked);
    shopData.iceingUnlocked = Boolean(saved.iceingUnlocked);
    shopData.hardcoreUnlocked = Boolean(saved.hardcoreUnlocked);
    if (saved.selectedDiff && DIFFICULTIES[saved.selectedDiff]) {
      shopData.selectedDiff = (saved.selectedDiff === 'HARDCORE' && !shopData.hardcoreUnlocked) ? 'NORMAL' : saved.selectedDiff;
    }
    if (saved.upgrades && typeof saved.upgrades === 'object') {
      SKILL_UPGRADES.forEach((u) => {
        const lv = Math.max(0, Math.min(u.maxLv, Math.floor(Number(saved.upgrades[u.id]) || 0)));
        shopData.upgrades[u.id] = lv;
      });
    }
    if (saved.summons && typeof saved.summons === 'object') {
      ['nature', 'water', 'fire', 'thunder', 'ice', 'cosmos'].forEach((sid) => {
        shopData.summons[sid] = Math.max(0, Math.min(4, Math.floor(Number(saved.summons[sid]) || 0)));
      });
    }
    if (saved.perfMode === 'HIGH_RES' || saved.perfMode === 'HIGH_FPS') {
      shopData.perfMode = saved.perfMode;
    }
  }
} catch (_) {}

function resetAllGameProgress() {
  const ok = window.confirm('ต้องการรีเซ็ตข้อมูลเกมทั้งหมดใช่ไหม?\n• ล้างเหรียญดาว (★) เป็น 0\n• ล้างอัปเกรดสกิลทั้งหมดเป็น Lv.0\n• ล้างมนต์อสูร 6 ธาตุ และตัวละครที่ปลดล็อกทั้งหมด');
  if (!ok) return;
  try { localStorage.removeItem(SHOP_STORAGE_KEY); } catch (_) {}
  const keepPerf = shopData.perfMode || 'HIGH_FPS';
  shopData.coins = 0;
  shopData.owned = ['fire'];
  shopData.selected = 'fire';
  shopData.shopUnlocked = false;
  shopData.iceingUnlocked = false;
  shopData.hardcoreUnlocked = false;
  shopData.selectedDiff = 'NORMAL';
  shopData.upgrades = { atk: 0, skill: 0, hp: 0, summon: 0, guard: 0 };
  shopData.summons = { nature: 0, water: 0, fire: 0, thunder: 0, ice: 0, cosmos: 0 };
  shopData.perfMode = keepPerf;
  saveShopData();

  if (typeof STATE !== 'undefined' && STATE) {
    STATE.score = 0;
    STATE.starEnergy = 35;
    STATE.difficulty = 'NORMAL';
  }
  if (typeof player !== 'undefined' && player) {
    player.maxHp = getEffectiveMaxHp();
    player.hp = player.maxHp;
  }
  if (typeof equipHeroMesh === 'function') equipHeroMesh('fire');
  if (typeof renderDifficultyUI === 'function') renderDifficultyUI();
  if (typeof renderShop === 'function') renderShop();
  if (typeof updateHUD === 'function') updateHUD();
  if (typeof returnToTitleMenu === 'function') returnToTitleMenu();
  if (AudioFX && AudioFX.hurt) AudioFX.hurt();
  if (typeof showTip === 'function') showTip('🗑️ รีเซ็ตเกมเรียบร้อย! ล้างดาว สกิล และมนต์อสูรทั้งหมดแล้ว', 2.8);
}

const BOSS_TO_SUMMON = {
  MUSHROOM: 'nature',
  WATER:    'water',
  FIRE:     'fire',
  THUNDER:  'thunder',
  ICE:      'ice',
  SPACE:    'cosmos'
};
const SUMMON_ORDER = ['nature', 'water', 'fire', 'thunder', 'ice', 'cosmos'];
const SUMMON_MAX_LV = 4;

function getUpgradeLevel(id) {
  return (shopData && shopData.upgrades && Number(shopData.upgrades[id])) || 0;
}
function getEffectiveMaxHp() {
  const diff = getCurrentDiff();
  return diff.maxHp + getUpgradeLevel('hp');
}
function getSummonLevel(elId) {
  return (shopData && shopData.summons && Number(shopData.summons[elId])) || 0;
}
function getUnlockedSummons() {
  return SUMMON_ORDER.filter((sid) => getSummonLevel(sid) >= 1);
}
function rewardBossSummon(bossTheme) {
  const elId = BOSS_TO_SUMMON[bossTheme];
  if (!elId) return null;
  if (!shopData.summons) shopData.summons = { nature: 0, water: 0, fire: 0, thunder: 0, ice: 0, cosmos: 0 };
  const prevLv = Math.max(0, Math.min(SUMMON_MAX_LV, Number(shopData.summons[elId]) || 0));
  const newLv = Math.min(SUMMON_MAX_LV, prevLv + 1);
  shopData.summons[elId] = newLv;
  saveShopData();
  return {
    elId,
    prevLv,
    newLv,
    isNew: prevLv === 0,
    upgraded: newLv > prevLv && prevLv > 0,
    alreadyMax: prevLv >= SUMMON_MAX_LV
  };
}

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
  const scoreAmt = Math.round(pts * mult);
  const coinAmt = Math.max(1, Math.round(pts * 0.20 * mult));
  STATE.score += scoreAmt;
  shopData.coins += coinAmt;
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
  const cid = (charId === 'bomby' || charId === 'leafy' || charId === 'needle') ? charId : 'fire';
  const auraMap = { fire: 0xff8a00, leafy: 0x22c55e, needle: 0x38bdf8, bomby: 0xfacc15 };
  const auraCol = auraMap[cid] || 0xff8a00;
  const g = new THREE.Group();

  const set = heroSpriteTextures[cid] || {};
  const initTex = set.idle || vfxTextures.glow;
  const heroShaderMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: initTex },
      uTime: { value: 0.0 },
      uFlipX: { value: 1.0 },
      uBurst: { value: 0.0 },
      uGlowCol: { value: new THREE.Color(auraCol) }
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        // Soft animated flame/tuft flicker along top of head
        float topMask = smoothstep(0.62, 1.0, uv.y);
        pos.x += sin(uTime * 7.5 + uv.y * 5.0) * 0.045 * topMask;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uFlipX;
      uniform float uBurst;
      uniform vec3 uGlowCol;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        if (uFlipX < 0.0) uv.x = 1.0 - uv.x;
        vec4 tex = texture2D(uMap, uv);
        if (tex.a < 0.06) discard;
        vec3 col = tex.rgb;
        if (uBurst > 0.01) {
          col = mix(col, col * 1.18 + uGlowCol * 0.25, uBurst * 0.7);
        }
        gl_FragColor = vec4(col, tex.a);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const bodyPivot = new THREE.Group();
  const heroSize = 2.35;
  const spriteMesh = new THREE.Mesh(new THREE.PlaneGeometry(heroSize, heroSize), heroShaderMat);
  spriteMesh.position.set(0, heroSize * 0.48, 0.35);
  spriteMesh.renderOrder = 8;
  bodyPivot.add(spriteMesh);
  g.add(bodyPivot);

  // Iconic Trailer Floating 3D Golden Star Companion above head!
  const starCompanion = new THREE.Group();
  const star3D = createStarMesh(0.28, 0xfde047, false);
  const starHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: vfxTextures.glow,
    color: 0xfef08a,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  starHalo.scale.set(1.15, 1.15, 1);
  starCompanion.add(star3D, starHalo);
  starCompanion.position.set(0.05, 2.38, 0.38);
  g.add(starCompanion);

  // Soft Ground Contact Shadow + Subtle Aura Ring
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 20),
    new THREE.MeshBasicMaterial({ color: 0x050714, transparent: true, opacity: 0.38, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  g.add(shadow);

  g.userData = {
    is25DHybridHero: true,
    charId: cid,
    activePose: 'idle',
    bodyPivot,
    spriteMesh,
    heroShaderMat,
    starCompanion,
    setHeroPose(poseName) {
      const pSet = heroSpriteTextures[cid] || {};
      let desired = 'idle';
      if (poseName === 'attack' && pSet.attack) desired = 'attack';
      else if (poseName === 'guard' && pSet.guard) desired = 'guard';
      else if (poseName === 'hurt') desired = pSet.hurt ? 'hurt' : (pSet.guard ? 'guard' : 'idle');
      else if (poseName === 'jump') desired = pSet.jump ? 'jump' : (pSet.run ? 'run' : 'idle');
      else if (poseName === 'run' && pSet.run) desired = 'run';
      const tex = pSet[desired] || pSet.idle || initTex;
      if (heroShaderMat.uniforms.uMap.value !== tex) {
        heroShaderMat.uniforms.uMap.value = tex;
      }
      this.activePose = desired;
    }
  };
  return g;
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

function createIceSpearProjectileMesh(facing = 1, scale = 1) {
  const g = new THREE.Group();
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.18 * scale, 0.95 * scale, 6),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 1.15, roughness: 0.08, metalness: 0.65 })
  );
  tip.rotation.z = facing >= 0 ? -Math.PI / 2 : Math.PI / 2;
  tip.position.x = facing * 0.34 * scale;
  addOutlineMesh(tip, 1.14, 0x0c4a6e);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065 * scale, 0.08 * scale, 0.95 * scale, 6),
    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.15, metalness: 0.55 })
  );
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = -facing * 0.25 * scale;

  const frostRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28 * scale, 0.045 * scale, 6, 16),
    new THREE.MeshBasicMaterial({ color: 0xbaf3ff, transparent: true, opacity: 0.9 })
  );
  frostRing.rotation.y = Math.PI / 2;
  frostRing.position.x = facing * 0.02 * scale;

  g.add(tip, shaft, frostRing);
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
  const vortexUniforms = { uTime: { value: 0 } };
  const vortexMat = new THREE.ShaderMaterial({
    uniforms: vortexUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      vec3 rainbow(float t) {
        return 0.55 + 0.45 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
      }
      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;
        float a = atan(vUv.y, vUv.x);
        float swirl = a * 2.0 + 7.5 * (1.0 - r) - uTime * 4.2;
        float arms = 0.5 + 0.5 * sin(swirl * 2.0);
        vec3 col = rainbow(r * 1.15 - uTime * 0.55 + a / 6.28318);
        col = mix(col, vec3(0.18, 0.92, 1.0), smoothstep(0.68, 0.96, r) * 0.72);
        col += vec3(0.95, 0.98, 1.0) * smoothstep(0.32, 0.0, r) * 1.15;
        col *= (0.72 + 0.42 * arms);
        // Crackling electric outer rim
        float rim = smoothstep(0.76, 0.90, r) * (1.0 - smoothstep(0.92, 1.0, r));
        float spark = 0.5 + 0.5 * sin(a * 12.0 + uTime * 10.0);
        col += vec3(0.55, 0.95, 1.0) * rim * (0.8 + 0.7 * spark);
        float alpha = smoothstep(1.0, 0.86, r);
        gl_FragColor = vec4(col, alpha * 0.96);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false
  });
  const vortexDisc = new THREE.Mesh(new THREE.CircleGeometry(2.15, 48), vortexMat);
  pg.add(vortexDisc);

  // Outer glowing energy halo
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: vfxTextures.glow,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  }));
  halo.scale.set(6.2, 6.2, 1);
  halo.position.z = -0.15;
  pg.add(halo);

  // 8 Orbiting Floating Stones around Portal Rim (like trailer.mp4 00:03!)
  const rockMat = makeToonMat(0x475569, { emissive: 0x1e293b, emissiveIntensity: 0.25 });
  const rings = [];
  for (let i = 0; i < 8; i++) {
    const pivot = new THREE.Group();
    const ang = (i / 8) * Math.PI * 2;
    const rad = 2.22 + (i % 2) * 0.28;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.06, 0), rockMat);
    rock.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, (i % 2 === 0 ? 0.18 : -0.18));
    addSmoothOutline(rock, 0.022, 0x0f172a);
    pivot.add(rock);
    pg.add(pivot);
    rings.push(pivot);
  }
  pg.add(new THREE.PointLight(0x38bdf8, 1.15, 11));
  pg.position.set(x, y, 0);
  worldGroup.add(pg);
  return { x, y, r: 1.9, group: pg, rings, vortexUniforms };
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

  const BOSS_CFG = {
    MUSHROOM: { size: 8.4, yOff: 4.15, glow: 0xc084fc, ring: 0xa855f7, rage: 0x84cc16, emissive: 0x3a2414 },
    WATER:    { size: 8.8, yOff: 4.30, glow: 0x00e5ff, ring: 0x38bdf8, rage: 0x22d3ee, emissive: 0x0a3b5c },
    FIRE:     { size: 8.9, yOff: 4.35, glow: 0xff6b00, ring: 0xf97316, rage: 0xef4444, emissive: 0x7c2d12 },
    THUNDER:  { size: 8.8, yOff: 4.30, glow: 0x38bdf8, ring: 0xfacc15, rage: 0x00e5ff, emissive: 0x262268 },
    ICE:      { size: 8.8, yOff: 4.30, glow: 0x7dd3fc, ring: 0xbae6fd, rage: 0x38bdf8, emissive: 0x075985 },
    SPACE:    { size: 9.4, yOff: 4.60, glow: 0xe879f9, ring: 0xf472b6, rage: 0x00f0ff, emissive: 0x3b0764 },
    STONE:    { size: 9.6, yOff: 4.70, glow: 0x34d399, ring: 0xfbbf24, rage: 0xf59e0b, emissive: 0x064e3b }
  };
  const cfg = BOSS_CFG[theme] || BOSS_CFG.MUSHROOM;

  // 3-Pose 2.5D Hybrid Hand-Painted Boss Shader (Idle / Attack / Rage with smooth crossfade!)
  const poseSet = bossSpriteTextures[theme] || {};
  const fallbackTex = vfxTextures.glow;
  const idleTex = poseSet.idle || fallbackTex;
  const bossShaderMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: idleTex },
      uPrevMap: { value: idleTex },
      uBlend: { value: 1.0 },
      uHasMap: { value: poseSet.idle ? 1.0 : 0.0 },
      uHitFlash: { value: 0.0 },
      uPhase2: { value: 0.0 },
      uActionGlow: { value: 0.0 },
      uTime: { value: 0.0 },
      uFlipX: { value: 1.0 },
      uRageColor: { value: new THREE.Color(cfg.rage) }
    },
    vertexShader: `
      uniform float uTime;
      uniform float uPhase2;
      uniform float uActionGlow;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float upper = smoothstep(0.15, 0.95, uv.y);
        float swayAmp = 0.055 + uActionGlow * 0.035;
        pos.x += sin(uTime * (2.6 + uPhase2 * 2.2) + uv.y * 3.5) * swayAmp * upper;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform sampler2D uPrevMap;
      uniform float uBlend;
      uniform float uHasMap;
      uniform float uHitFlash;
      uniform float uPhase2;
      uniform float uActionGlow;
      uniform float uTime;
      uniform float uFlipX;
      uniform vec3 uRageColor;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        if (uFlipX < 0.0) uv.x = 1.0 - uv.x;
        vec4 curTex = texture2D(uMap, uv);
        vec4 tex = curTex;
        if (uBlend < 0.999) {
          vec4 prevTex = texture2D(uPrevMap, uv);
          tex = mix(prevTex, curTex, smoothstep(0.0, 1.0, uBlend));
        }
        if (tex.a < 0.06) discard;
        vec3 col = tex.rgb;
        // Subtle attack/rage energy rim without washing out colors
        float energy = max(uPhase2, uActionGlow * 0.65);
        if (energy > 0.01) {
          float pulse = 0.5 + 0.5 * sin(uTime * 8.5);
          float edge = 1.0 - smoothstep(0.18, 0.62, tex.a);
          col = mix(col, col * 1.08 + uRageColor * (0.10 + 0.08 * pulse), energy * 0.45);
          col += uRageColor * edge * energy * 0.65;
        }
        // Crisp hit-flash when damaged
        col = mix(col, vec3(1.0, 0.96, 0.88), clamp(uHitFlash * 0.78, 0.0, 0.85));
        gl_FragColor = vec4(col, tex.a);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const spritePivot = new THREE.Group();
  const spriteMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.size, cfg.size), bossShaderMat);
  spriteMesh.position.set(0, cfg.yOff, 0.65);
  spriteMesh.renderOrder = 10;
  spritePivot.add(spriteMesh);
  g.add(spritePivot);

  // Soft 3D Back Aura Glow behind boss
  const backGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: vfxTextures.glow,
    color: cfg.glow,
    transparent: true,
    opacity: 0.30,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  backGlow.scale.set(cfg.size * 1.18, cfg.size * 1.1, 1);
  backGlow.position.set(0, cfg.yOff, 0.15);
  g.add(backGlow);

  // Ground Contact Shadow + Spinning 3D Magic Rune Circle
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.85, 28),
    new THREE.MeshBasicMaterial({ color: 0x050714, transparent: true, opacity: 0.48, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.065;
  g.add(shadowDisc);

  const runeRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.1, 0.085, 8, 42),
    new THREE.MeshBasicMaterial({ color: cfg.ring, transparent: true, opacity: 0.68 })
  );
  runeRing.rotation.x = Math.PI / 2;
  runeRing.position.y = 0.11;
  g.add(runeRing);

  // Orbiting 3D Elemental Shards / Galaxy Rings
  const spinPart = new THREE.Group();
  spinPart.position.set(0, cfg.yOff * 0.85, 0);
  if (theme === 'SPACE') {
    const gal1 = new THREE.Mesh(
      new THREE.TorusGeometry(4.0, 0.085, 8, 44),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.68 })
    );
    gal1.rotation.x = 1.25; gal1.rotation.y = 0.35;
    const gal2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.5, 0.07, 8, 44),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.62 })
    );
    gal2.rotation.x = 1.42; gal2.rotation.y = -0.38;
    spinPart.add(gal1, gal2);
  } else if (theme === 'STONE') {
    const runeHalo = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.09, 6, 32),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 })
    );
    runeHalo.rotation.x = 1.18; runeHalo.rotation.y = -0.25;
    spinPart.add(runeHalo);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x10b981, emissiveIntensity: 0.55, roughness: 0.7 });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.88, 0.24), rockMat);
      slab.position.set(Math.cos(a) * 4.2, Math.sin(a * 2) * 0.75, Math.sin(a) * 1.6);
      slab.rotation.set(0.25 * k, a, 0.3);
      spinPart.add(slab);
    }
  } else {
    const shardMat = new THREE.MeshBasicMaterial({ color: cfg.glow, transparent: true, opacity: 0.8 });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), shardMat);
      sh.position.set(Math.cos(a) * 3.85, Math.sin(a * 2) * 0.85, Math.sin(a) * 1.45);
      spinPart.add(sh);
    }
  }
  g.add(spinPart);

  const bossLight = new THREE.PointLight(cfg.glow, 0.95, 11);
  bossLight.position.set(0, cfg.yOff, 2.2);
  g.add(bossLight);

  const dummyCrown = new THREE.Group();
  const proxyBody = { material: { emissive: new THREE.Color(cfg.emissive) } };

  g.userData = {
    is25DHybrid: true,
    theme,
    activePose: 'idle',
    poseBlend: 1.0,
    setBossPose(nextPose, dtStep) {
      const set = bossSpriteTextures[theme] || {};
      const desired = (nextPose === 'attack' && set.attack) ? 'attack'
                    : (nextPose === 'rage' && set.rage) ? 'rage'
                    : 'idle';
      const targetTex = set[desired] || set.idle || fallbackTex;
      const u = bossShaderMat.uniforms;
      if (this.activePose !== desired) {
        u.uPrevMap.value = u.uMap.value || targetTex;
        u.uMap.value = targetTex;
        this.activePose = desired;
        this.poseBlend = 0.0;
      } else if (u.uMap.value !== targetTex) {
        u.uMap.value = targetTex;
      }
      if (this.poseBlend < 1.0) {
        this.poseBlend = Math.min(1.0, this.poseBlend + (dtStep || 0.016) * 8.5);
      }
      u.uBlend.value = this.poseBlend;
      const targetGlow = desired === 'rage' ? 1.0 : (desired === 'attack' ? 0.65 : 0.0);
      u.uActionGlow.value += (targetGlow - u.uActionGlow.value) * Math.min(1, (dtStep || 0.016) * 10);
    },
    spritePivot,
    spriteMesh,
    bossShaderMat,
    backGlow,
    runeRing,
    spinPart,
    crown: dummyCrown,
    body: proxyBody,
    baseEmissive: cfg.emissive
  };
  return g;
}

// --- Game State (2D Physics X-Y, Z = 0) ---