// ============================================================
// Fire & Star Adventure Space — Module 3: Core Loop, Combat, Shop & UI
// Upgraded: Articulated Limb Animation (Run/Jump/Dash/Attack/Blink)
// ============================================================
'use strict';

// --- Flow Helpers ---
function renderDifficultyUI() {
  const btns = document.querySelectorAll('#diff-selector button[data-diff]');
  const descEl = document.getElementById('diff-desc');
  const curId = shopData.selectedDiff || 'NORMAL';
  btns.forEach((btn) => {
    const did = btn.getAttribute('data-diff');
    const isHC = did === 'HARDCORE';
    const locked = isHC && !shopData.hardcoreUnlocked;
    const active = curId === did && !locked;
    if (isHC) {
      btn.textContent = locked ? '🔒 HC' : '💀 HC';
    }
    if (locked) {
      btn.className = 'game-btn py-1.5 px-1 rounded-xl border text-[11px] font-bold bg-slate-900/80 border-white/10 text-slate-500 cursor-not-allowed';
    } else if (active) {
      const activeCls = did === 'EASY'
        ? 'bg-emerald-500/35 border-emerald-300 text-emerald-100 shadow shadow-emerald-500/30'
        : (did === 'NORMAL'
            ? 'bg-amber-400/35 border-amber-300 text-amber-100 shadow shadow-amber-400/30'
            : (did === 'HARD'
                ? 'bg-rose-500/35 border-rose-300 text-rose-100 shadow shadow-rose-500/30'
                : 'bg-fuchsia-600/45 border-fuchsia-300 text-white shadow shadow-fuchsia-500/40'));
      btn.className = 'game-btn py-1.5 px-1 rounded-xl border-2 text-[11px] font-extrabold cursor-pointer ' + activeCls;
    } else {
      btn.className = 'game-btn py-1.5 px-1 rounded-xl border text-[11px] font-bold bg-slate-800/75 hover:bg-slate-700/80 border-white/15 text-slate-300 cursor-pointer';
    }
  });
  if (descEl) {
    const d = DIFFICULTIES[curId] || DIFFICULTIES.NORMAL;
    descEl.textContent = d.desc;
  }
}

document.querySelectorAll('#diff-selector button[data-diff]').forEach((btn) => {
  btn.addEventListener('click', () => {
    AudioFX.init();
    const did = btn.getAttribute('data-diff');
    if (did === 'HARDCORE' && !shopData.hardcoreUnlocked) {
      AudioFX.hurt();
      const descEl = document.getElementById('diff-desc');
      if (descEl) descEl.textContent = '🔒 จบเกมระดับ "🔴 ยาก" ก่อนเพื่อปลดล็อกโหมด 💀 HARDCORE (1 ชีวิต)!';
      return;
    }
    shopData.selectedDiff = did;
    STATE.difficulty = did;
    saveShopData();
    AudioFX.coin();
    renderDifficultyUI();
  });
});

function startNewGame(startAt = 'STAGE1') {
  AudioFX.init();
  const diff = DIFFICULTIES[shopData.selectedDiff] || DIFFICULTIES.NORMAL;
  STATE.difficulty = diff.id;
  STATE.lives = diff.lives;
  STATE.maxLives = diff.lives;
  STATE.score = 0;
  STATE.starEnergy = 35;
  player.maxHp = (typeof getEffectiveMaxHp === "function") ? getEffectiveMaxHp() : diff.maxHp;
  player.hp = player.maxHp;
  player.invulnTimer = 0; player.trappedBubble = 0; player.frozenHits = 0;
  HeroTrail3D.reset(0, 2.0);
  player.atkAnimTimer = 0; player.runCycle = 0;
  overlayTitle.classList.add('hidden');
  overlayGameOver.classList.add('hidden');
  overlayVictory.classList.add('hidden');
  warpOverlay.classList.add('hidden');
  if (startAt === 'STAGE2') setupStage2(1);
  else if (startAt === 'STAGE3') setupStage3(1);
  else if (startAt === 'STAGE4') setupStage4(1);
  else if (startAt === 'STAGE5') setupStage5(1);
  else if (startAt === 'STAGE6') setupStage6(1);
  else if (startAt === 'BOSS') setupBossStage('SPACE');
  else if (startAt === 'BOSS_STONE') setupBossStage('STONE');
  else setupStage1(true, 1);
}


function returnToTitleMenu() {
  if (typeof exitRpgBossBattle === 'function') exitRpgBossBattle();
  if (typeof overlayEnding !== 'undefined' && overlayEnding && !overlayEnding.classList.contains('hidden')) {
    try { endingVideo.pause(); } catch (_) {}
    overlayEnding.classList.add('hidden');
  }
  if (typeof bossHud !== 'undefined' && bossHud) bossHud.classList.add('hidden');
  if (typeof overlayGameOver !== 'undefined' && overlayGameOver) overlayGameOver.classList.add('hidden');
  if (typeof overlayVictory !== 'undefined' && overlayVictory) overlayVictory.classList.add('hidden');
  if (typeof overlayShop !== 'undefined' && overlayShop) overlayShop.classList.add('hidden');
  if (typeof warpOverlay !== 'undefined' && warpOverlay) warpOverlay.classList.add('hidden');
  if (typeof tipBanner !== 'undefined' && tipBanner) tipBanner.classList.add('hidden');
  if (typeof stageIntroBanner !== 'undefined' && stageIntroBanner) stageIntroBanner.classList.add('hidden');
  STATE.mode = 'TITLE';
  if (typeof overlayTitle !== 'undefined' && overlayTitle) overlayTitle.classList.remove('hidden');
  if (typeof updateHUD === 'function') updateHUD();
  if (typeof renderDifficultySelector === 'function') renderDifficultySelector();
}

function triggerGameOver() {
  STATE.mode = 'GAMEOVER';
  STATE.lives = Math.max(0, (STATE.lives || 1) - 1);
  AudioFX.stopBGM();
  keys.left = false; keys.right = false;
  gameoverScore.textContent = STATE.score;
  const cpNote = document.getElementById('gameover-cp-note');
  const btnRetryEl = document.getElementById('btn-retry');
  const btnRetryS1 = document.getElementById('btn-retry-stage1');

  if (STATE.lives <= 0) {
    // Out of all lives -> go straight back to the Start Title Menu!
    returnToTitleMenu();
    showTip('💥 ชีวิตหมดแล้ว! กลับสู่หน้าเมนูหลัก', 3.5);
    return;
    if (btnRetryEl) btnRetryEl.classList.add('hidden');
    if (cpNote) {
      cpNote.className = 'text-rose-300 text-xs font-extrabold mb-4';
      cpNote.textContent = (STATE.difficulty === 'HARDCORE')
        ? '💀 โหมด HARDCORE (1 ชีวิต) จบลงแล้ว! ต้องเริ่มผจญภัยใหม่ตั้งแต่โลก 1-1'
        : '💀 ชีวิตหมดทั้ง ' + STATE.maxLives + ' ชีวิตแล้ว! ต้องเริ่มเกมใหม่ตั้งแต่โลก 1-1';
    }
    if (btnRetryS1) {
      btnRetryS1.className = 'game-btn w-full py-3 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-400 text-slate-950 font-extrabold text-base cursor-pointer shadow-lg shadow-rose-500/30';
      btnRetryS1.textContent = '↻ เริ่มเกมใหม่ตั้งแต่โลก 1-1';
    }
  } else {
    if (btnRetryEl) btnRetryEl.classList.remove('hidden');
    if (cpNote) cpNote.className = 'text-emerald-300 text-xs font-bold mb-4';
    if (btnRetryS1) {
      btnRetryS1.className = 'game-btn w-full py-2 rounded-xl bg-slate-800/85 hover:bg-slate-700 border border-white/15 text-slate-300 text-xs font-bold cursor-pointer';
      btnRetryS1.textContent = '↻ เริ่มใหม่ตั้งแต่ด่าน 1';
    }
    const lifeTag = ' (เหลือ ' + STATE.lives + '/' + STATE.maxLives + ' ชีวิต)';
    if (STATE.checkpoint && STATE.checkpoint.mode === 'PLAY_BOSS') {
      if (cpNote) cpNote.textContent = '👑 พร้อมสู้บอสประจำด่านใหม่อีกครั้ง!' + lifeTag;
      if (btnRetryEl) btnRetryEl.textContent = '👑 สู้บอสใหม่อีกครั้ง' + lifeTag;
    } else if (STATE.checkpoint && STATE.checkpoint.active) {
      if (cpNote) cpNote.textContent = '🚩 พร้อมเกิดใหม่ที่จุดเซฟกลางด่าน' + lifeTag;
      if (btnRetryEl) btnRetryEl.textContent = '🚩 เกิดใหม่ที่จุดเซฟกลางด่าน' + lifeTag;
    } else {
      if (cpNote) cpNote.textContent = '⚡ พร้อมเกิดใหม่ที่ต้นด่านนี้ทันที' + lifeTag;
      if (btnRetryEl) btnRetryEl.textContent = '↻ เกิดใหม่ที่ต้นด่านนี้' + lifeTag;
    }
  }
  updateHUD();
  overlayGameOver.classList.remove('hidden');
  bossHud.classList.add('hidden');
}

function respawnFromCheckpoint() {
  if ((STATE.lives || 0) <= 0) { startNewGame('STAGE1'); return; }
  AudioFX.init();
  const cp = STATE.checkpoint || { active: false, mode: 'PLAY_STAGE1', bossTheme: null, x: 0, y: 2.0 };
  overlayGameOver.classList.add('hidden');
  overlayTitle.classList.add('hidden');
  overlayVictory.classList.add('hidden');
  player.hp = player.maxHp;
  player.invulnTimer = 2.0; player.trappedBubble = 0; player.frozenHits = 0;
  player.vx = 0; player.vy = 0;
  player.jumpsLeft = 2; player.airDashLeft = 1; player.dashTimer = 0; player.burstTimer = 0;
  STATE.starEnergy = Math.max(STATE.starEnergy, 35);

  if (cp.mode === 'PLAY_BOSS' && cp.bossTheme) {
    setupBossStage(cp.bossTheme);
    return;
  }
  STATE.mode = cp.mode || 'PLAY_STAGE1';
  player.x = cp.active ? cp.x : 0;
  player.y = cp.active ? cp.y : 2.0;
  heroMesh.visible = true;
  [lavaRocks, icicles, shockwaves, electricWaves, diagonalMeteors, meteorBlasts, enemyProjectiles].forEach(arr => {
    while (arr.length) {
      const it = arr.pop();
      if (it && it.mesh) worldGroup.remove(it.mesh);
    }
  });
  const themeMap = { PLAY_STAGE1: 'MUSHROOM', PLAY_STAGE2: 'WATER', PLAY_STAGE3: 'FIRE', PLAY_STAGE4: 'THUNDER', PLAY_STAGE5: 'ICE', PLAY_STAGE6: 'SPACE' };
  AudioFX.bgmKey = null;
  AudioFX.playBGM(themeMap[STATE.mode] || 'MUSHROOM', false);
  spawnParticles3D(player.x, player.y + 0.8, 22, [0x34d399, 0xfde047, 0x38bdf8, 0xffffff], 2.5, 8, 0.6);
  showTip(cp.active ? '🚩 เกิดใหม่ที่จุดเซฟกลางด่านแล้ว ลุยต่อเลย!' : '✨ เกิดใหม่ที่ต้นด่านนี้แล้ว ลุยเลย!', 2.5);
  updateHUD();
}

function triggerFinale() {
  STATE.mode = 'EXPLOSION_FINALE';
  STATE.finaleTimer = 0;
  STATE.endingTriggered = false;
  addScoreAndCoins(1000);
  AudioFX.stopBGM();
  AudioFX.finale();
  keys.left = false; keys.right = false;
  bossHud.classList.add('hidden');
  tipBanner.classList.add('hidden');
  addShake(1.0, 0.55);
  if (boss) {
    boss.mesh.visible = false;
    spawnParticles3D(boss.x, boss.y + 1.6, 85, [0xfde047, 0xf97316, 0xf43f5e, 0x38bdf8, 0xe879f9, 0xffffff], 4, 15, 1.4);
  }
  const unlockMsgs = [];
  if (!shopData.shopUnlocked) {
    shopData.shopUnlocked = true;
    unlockMsgs.push('🛒 ปลดล็อกร้านค้าซื้อตัวละคร (Leafy, Bomby) แล้ว!');
  }
  if ((STATE.difficulty === 'NORMAL' || STATE.difficulty === 'HARD' || STATE.difficulty === 'HARDCORE') && !shopData.iceingUnlocked) {
    shopData.iceingUnlocked = true;
    unlockMsgs.push('🧊🛡️ ปลดล็อกตัวละคร "Icing Knight" ในร้านค้าแล้ว! (ซื้อได้)');
  }
  if ((STATE.difficulty === 'HARD' || STATE.difficulty === 'HARDCORE') && !shopData.hardcoreUnlocked) {
    shopData.hardcoreUnlocked = true;
    unlockMsgs.push('💀 ปลดล็อกระดับความยากลับ HARDCORE (1 ชีวิต) แล้ว!');
  }
  if (boss && boss.theme === 'STONE') {
    shopData.secretBossDefeated = true;
    addScoreAndCoins(2500);
    unlockMsgs.push('🪨🏆 พิชิตบอสลับ "อสูรหินโบราณ" ในโหมด HARDCORE สำเร็จ! (+2500 ★)');
  } else if (STATE.difficulty !== 'HARDCORE') {
    unlockMsgs.push('💡 เคล็ดลับ: พิชิตเกมในโหมด 💀 HC เพื่อปลดล็อกบอสลับหลังจบเกม 1 รอบ!');
  }
  saveShopData();
  renderDifficultyUI();
  const unlockEl = document.getElementById('victory-unlock-note');
  if (unlockEl) {
    if (unlockMsgs.length > 0) {
      unlockEl.textContent = unlockMsgs.join(' • ');
      unlockEl.classList.remove('hidden');
    } else {
      unlockEl.classList.add('hidden');
    }
  }
  victoryScore.textContent = STATE.score;
  updateHUD();
}

// --- Agile Jump & Combat Actions ---
function isPlayableMode() {
  return ['PLAY_STAGE1', 'PLAY_STAGE2', 'PLAY_STAGE3', 'PLAY_STAGE4', 'PLAY_STAGE5', 'PLAY_STAGE6', 'PLAY_BOSS'].includes(STATE.mode);
}

function executeJump(isFirst) {
  const isSpace = STATE.mode === 'PLAY_BOSS';
  const jv = (isSpace ? 15.8 : 15.2) * (getCurrentChar().jumpMult || 1.0);
  player.vy = isFirst ? jv : jv * 0.92;
  player.onGround = false; player.coyoteTimer = 0; player.jumpBufferTimer = 0;
  player.squashX = 0.78; player.squashY = 1.28;
  if (isFirst) {
    player.jumpsLeft = 1;
    AudioFX.jump();
    spawnParticles3D(player.x, player.y, 7, [0xfde047, 0xf97316, 0xffffff], 1.5, 4.5, 0.4);
  } else {
    player.jumpsLeft = 0;
    AudioFX.doubleJump();
    spawnParticles3D(player.x, player.y, 12, [0xfde047, 0xfb923c, 0xffffff], 2.5, 6.0, 0.5);
  }
}

function doJump() {
  if (!isPlayableMode()) return;
  AudioFX.init();
  if (player.frozenHits > 0) {
    player.frozenHits -= 1;
    AudioFX.iceShatter();
    spawnParticles3D(player.x, player.y + 0.9, 10, [0xe0f2fe, 0x38bdf8, 0xffffff], 2, 6, 0.4);
    heroIceMesh.scale.set(1.18, 0.86, 1.18);
    if (player.frozenHits <= 0) {
      player.invulnTimer = Math.max(player.invulnTimer, 0.8);
      showTip('💥 น้ำแข็งแตกแล้ว! ขยับตัวได้ตามปกติ!', 1.8);
    }
    return;
  }
  if (player.trappedBubble > 0) return;
  if (player.onGround || player.coyoteTimer > 0) executeJump(true);
  else if (player.jumpsLeft > 0) executeJump(false);
  else player.jumpBufferTimer = 0.14;
}

function releaseJump() {
  if (player.vy > 6.0) player.vy *= 0.56;
}

function doDash() {
  if (!isPlayableMode() || player.dashCooldown > 0 || player.frozenHits > 0 || player.trappedBubble > 0) return;
  const inAir = !player.onGround;
  if (inAir && (player.airDashLeft || 0) <= 0) return;
  AudioFX.init();
  if (inAir) {
    player.airDashLeft = 0;
    player.dashTimer = 0.16;
    player.dashCooldown = 0.42;
    player.vx = player.facing * 14.8 * (getCurrentChar().dashMult || 1.0);
    player.vy = 0.6;
  } else {
    player.dashTimer = 0.20;
    player.dashCooldown = 0.45;
    player.vx = player.facing * 19.5 * (getCurrentChar().dashMult || 1.0);
    player.vy = 1.0;
  }
  player.squashX = 1.32; player.squashY = 0.78;
  AudioFX.dash();
  spawnParticles3D(player.x, player.y + 0.6, 20, inAir ? [0x38bdf8, 0xfde047, 0xffffff] : [0xff5500, 0xfde047, 0xffffff], 2.5, 8.5, 0.5);
  spawnImpactRing3D(player.x, player.y + 0.65, inAir ? 0x38bdf8 : 0xff6b00, 0.25, 1.9, 0.26, 0);
}

function handleEnemyDefeated(e) {
  e.alive = false;
  e.mesh.visible = false;
  player.airDashLeft = 1;
  if (e.isCaptain) {
    STATE.keysCollected += 1;
    addScoreAndCoins(350);
    STATE.starEnergy = Math.min(100, STATE.starEnergy + 30);
    if (player.hp < player.maxHp) player.hp += 1;
    AudioFX.portal();
    vibrateGamepad(150, 0.5, 0.7);
    spawnParticles3D(e.x, e.y + 1.0, 44, [0xfde047, 0xff9100, 0xffffff, 0x00e5ff], 4.2, 12, 0.85);
    spawnImpactRing3D(e.x, e.y + 0.9, 0xfde047, 0.35, 3.8, 0.44, 0);
    spawnImpactRing3D(e.x, e.y + 0.9, 0xffffff, 0.25, 2.9, 0.34, Math.PI / 2);
    STATE.lightningFlash = Math.max(STATE.lightningFlash, 0.26);
    if (STATE.keysCollected >= STATE.keysRequired && STATE.crystalsCollected >= STATE.crystalsRequired) {
      if (portal && portal.locked) {
        portal.locked = false;
        if (portal.sealGroup) portal.sealGroup.visible = false;
      }
      showTip('🗝️ ปราบจ่าฝูงออร่าทองครบแล้ว! ประตูมิติปลดล็อกเปิดออกแล้ว!', 4.2);
    } else if (STATE.keysCollected >= STATE.keysRequired && STATE.crystalsCollected < STATE.crystalsRequired) {
      showTip('🗝️ ปราบจ่าฝูงครบแล้ว! เหลือเก็บ Crystal อีก ' + (STATE.crystalsRequired - STATE.crystalsCollected) + ' ชิ้น', 3.4);
    } else {
      showTip('🗝️ ปราบจ่าฝูงออร่าทองได้ ' + STATE.keysCollected + '/' + STATE.keysRequired + ' ตัวแล้ว! (+1 ♥)', 3.2);
    }
  } else {
    addScoreAndCoins(220);
    STATE.starEnergy = Math.min(100, STATE.starEnergy + 20);
    spawnImpactRing3D(e.x, e.y + 0.7, 0xfde047, 0.22, 1.9, 0.28, 0);
  }
  updateHUD();
}

function doStarThrow() {
  if (!isPlayableMode() || player.starCooldown > 0) return;
  AudioFX.init();
  player.atkAnimTimer = 0.22;
  if (player.trappedBubble > 0) {
    player.starCooldown = 0.16;
    player.trappedBubble -= 1;
    AudioFX.hit();
    spawnParticles3D(player.x, player.y + 0.9, 12, [0x67e8f9, 0xfde047, 0xffffff], 2, 6.5, 0.4);
    heroBubbleMesh.scale.set(1.22, 0.85, 1.22);
    if (player.trappedBubble <= 0) {
      player.invulnTimer = Math.max(player.invulnTimer, 0.8);
      showTip('🫧 ฟองสบู่แตกแล้ว! อิสระแล้ว!', 1.8);
    }
    return;
  }
  if (player.frozenHits > 0) return;
  const ch = getCurrentChar();
  player.starCooldown = ch.cooldown;
  AudioFX.starThrow();

  if (ch.id === 'bomby') {
    const mesh = createBombProjectileMesh(1.0);
    mesh.position.set(player.x + player.facing * 0.75, player.y + 1.1, 0);
    worldGroup.add(mesh);
    projectiles.push({
      kind: 'bomb', x: mesh.position.x, y: mesh.position.y,
      vx: player.facing * 12.8, vy: 8.8, gravity: 24.0,
      r: 0.52, splashRadius: 3.1, dmg: ch.dmg, life: 1.85,
      superStar: false, pierce: false, mesh
    });
  } else if (ch.id === 'leafy') {
    [-0.9, 0.9].forEach((vyOff, idx) => {
      const mesh = createLeafProjectileMesh(1.0);
      mesh.position.set(player.x + player.facing * 0.7, player.y + 0.88 + idx * 0.12, 0);
      worldGroup.add(mesh);
      projectiles.push({
        kind: 'leaf', x: mesh.position.x, y: mesh.position.y,
        vx: player.facing * 17.2, vy: vyOff, wavePhase: idx * Math.PI,
        r: 0.42, dmg: ch.dmg, life: 0.95,
        superStar: false, pierce: false, mesh
      });
    });
  } else if (ch.id === 'needle') {
    const mesh = createIceSpearProjectileMesh(player.facing, 1.05);
    mesh.position.set(player.x + player.facing * 0.95, player.y + 0.88, 0);
    worldGroup.add(mesh);
    projectiles.push({
      kind: 'icespear', x: mesh.position.x, y: mesh.position.y,
      vx: player.facing * 26.5, vy: 0,
      r: 0.45, dmg: ch.dmg, life: 1.0,
      superStar: false, pierce: true, hitIds: new Set(), mesh
    });
  } else {
    const mesh = createStarMesh(0.36, 0xfde047, true);
    mesh.position.set(player.x + player.facing * 0.8, player.y + 0.85, 0);
    worldGroup.add(mesh);
    projectiles.push({
      kind: 'star', x: mesh.position.x, y: mesh.position.y,
      vx: player.facing * 18.5, vy: 0,
      r: 0.45, dmg: ch.dmg, life: 1.1,
      superStar: false, pierce: false, mesh
    });
  }
}

function detonateBomb3D(bx, by, radius, dmg) {
  AudioFX.explode();
  addShake(0.28, 0.25); vibrateGamepad(140, 0.45, 0.7);
  spawnParticles3D(bx, by, 38, [0xff5500, 0xfde047, 0xff1744, 0xffffff], 4.2, 12.5, 0.72);
  spawnImpactRing3D(bx, by, 0xff6b00, 0.35, radius * 1.15, 0.38, 0);
  spawnImpactRing3D(bx, by, 0xfef08a, 0.25, radius * 0.9, 0.30, Math.PI / 2);
  STATE.lightningFlash = Math.max(STATE.lightningFlash, 0.22);
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.x - bx, dy = (e.y + 0.55) - by;
    if (dx * dx + dy * dy <= (radius + 0.6) * (radius + 0.6)) {
      e.hp -= dmg;
      player.airDashLeft = 1;
      if (e.hp <= 0) {
        handleEnemyDefeated(e);
      }
    }
  }
  for (let k = lavaRocks.length - 1; k >= 0; k--) {
    const lr = lavaRocks[k];
    if (lr.warnTimer > 0) continue;
    const dx = lr.x - bx, dy = lr.y - by;
    if (dx * dx + dy * dy <= (radius + lr.r) * (radius + lr.r)) {
      worldGroup.remove(lr.mesh); lavaRocks.splice(k, 1);
      addScoreAndCoins(50); STATE.starEnergy = Math.min(100, STATE.starEnergy + 8);
    }
  }
  for (const pm of poisonMushrooms) {
    if (!pm.alive) continue;
    if (Math.hypot(pm.x - bx, (pm.y + 0.6) - by) <= radius + pm.r) {
      pm.alive = false; pm.mesh.visible = false;
      addScoreAndCoins(100); STATE.starEnergy = Math.min(100, STATE.starEnergy + 12);
    }
  }
  for (const fish of leapingFish) {
    if (!fish.alive) continue;
    if (Math.hypot(fish.x - bx, fish.y - by) <= radius + 0.8) {
      fish.hp -= dmg;
      if (fish.hp <= 0) { fish.alive = false; fish.mesh.visible = false; addScoreAndCoins(200); STATE.starEnergy = Math.min(100, STATE.starEnergy + 20); }
    }
  }
  for (const sr of snowRollers) {
    if (!sr.alive) continue;
    if (Math.hypot(sr.x - bx, sr.y - by) <= radius + sr.r) {
      sr.hp -= dmg;
      if (sr.hp <= 0) { sr.alive = false; sr.mesh.visible = false; AudioFX.iceShatter(); addScoreAndCoins(180); STATE.starEnergy = Math.min(100, STATE.starEnergy + 18); }
    }
  }
  for (let k = icicles.length - 1; k >= 0; k--) {
    const ic = icicles[k];
    if (ic.warnTimer > 0) continue;
    const dx = ic.x - bx, dy = ic.y - by;
    if (dx * dx + dy * dy <= (radius + ic.r) * (radius + ic.r)) {
      worldGroup.remove(ic.mesh); icicles.splice(k, 1);
      AudioFX.iceShatter();
      addScoreAndCoins(50); STATE.starEnergy = Math.min(100, STATE.starEnergy + 8);
    }
  }
  if (boss && STATE.mode === 'PLAY_BOSS' && boss.state !== 'DEFEATED') {
    const dx = boss.x - bx, dy = (boss.y + boss.h * 0.5) - by;
    if (dx * dx + dy * dy <= (radius + 1.8) * (radius + 1.8)) {
      damageBoss(dmg, bx, by);
    }
  }
  updateHUD();
}

function doStarlightBurst() {
  if (!isPlayableMode()) return;
  if (STATE.starEnergy < 100) {
    showTip('เก็บดาวให้เกจ ★ BURST เต็ม 100% ก่อนใช้ท่าไม้ตาย!', 2.0);
    return;
  }
  AudioFX.init();
  const ch = getCurrentChar();
  STATE.starEnergy = 0;
  player.burstTimer = 0.7;
  player.atkAnimTimer = 0.35;
  player.invulnTimer = Math.max(player.invulnTimer, 1.0);
  AudioFX.burst();
  addShake(0.35, 0.35); vibrateGamepad(220, 0.6, 0.9);
  spawnParticles3D(player.x, player.y + 0.8, 30, [0xfde047, 0xf472b6, 0x38bdf8, 0xffffff], 4, 11, 0.75);

  if (ch.id === 'bomby') {
    [9.5, 13.5, 17.5].forEach((vxMag, idx) => {
      const mesh = createBombProjectileMesh(1.45);
      mesh.position.set(player.x, player.y + 1.2, 0);
      worldGroup.add(mesh);
      projectiles.push({
        kind: 'bomb', x: player.x, y: player.y + 1.2,
        vx: player.facing * vxMag, vy: 8.5 + idx * 2.0, gravity: 22.0,
        r: 0.7, splashRadius: 4.2, dmg: 5.5, life: 2.0,
        superStar: true, pierce: false, mesh
      });
    });
  } else if (ch.id === 'leafy') {
    for (let i = -3; i <= 3; i++) {
      const mesh = createLeafProjectileMesh(1.45);
      mesh.position.set(player.x, player.y + 0.9, 0);
      worldGroup.add(mesh);
      projectiles.push({
        kind: 'leaf', x: player.x, y: player.y + 0.9,
        vx: player.facing * 20.5, vy: i * 2.1, wavePhase: i,
        r: 0.65, dmg: 2.4, life: 1.35,
        superStar: true, pierce: true, hitIds: new Set(), mesh
      });
    }
  } else if (ch.id === 'needle') {
    for (let i = -2; i <= 2; i++) {
      const mesh = createIceSpearProjectileMesh(player.facing, 1.35);
      mesh.position.set(player.x + player.facing * 0.65, player.y + 0.9 + i * 0.26, 0);
      worldGroup.add(mesh);
      projectiles.push({
        kind: 'icespear', x: mesh.position.x, y: mesh.position.y,
        vx: player.facing * 30.0, vy: i * 1.15,
        r: 0.62, dmg: 3.5, life: 1.25,
        superStar: true, pierce: true, hitIds: new Set(), mesh
      });
    }
  } else {
    for (let i = -1; i <= 1; i++) {
      const mesh = createStarMesh(0.65, 0xf472b6, true);
      mesh.position.set(player.x, player.y + 0.85, 0);
      worldGroup.add(mesh);
      projectiles.push({ kind: 'star', x: player.x, y: player.y + 0.85, vx: player.facing * 20, vy: i * 3.0, r: 0.75, dmg: 4, life: 1.35, superStar: true, pierce: false, mesh });
    }
  }
  updateHUD();
}

function damagePlayer(amt = 1, bypassInvuln = false) {
  if (!isPlayableMode()) return;
  if (!bypassInvuln && (player.invulnTimer > 0 || player.burstTimer > 0)) return;
  player.hp = Math.max(0, Math.min(player.maxHp, Math.round(player.hp - amt)));
  player.invulnTimer = 1.35;
  player.vy = 9.0; player.vx = -player.facing * 6.5;
  AudioFX.hurt(); addShake(0.25, 0.3); vibrateGamepad(180, 0.55, 0.85);
  spawnParticles3D(player.x, player.y + 0.7, 15, [0xf43f5e, 0xf97316, 0xffffff], 2, 7, 0.5);
  updateHUD();
  if (player.hp <= 0) triggerGameOver();
}

function damageBoss(dmg, hx, hy) {
  if (!boss || STATE.mode !== 'PLAY_BOSS' || boss.state === 'DEFEATED') return;
  if (boss.vulnerable === false) {
    AudioFX.iceWarn();
    spawnParticles3D(hx, hy, 8, [0x38bdf8, 0xffffff], 2, 5, 0.3);
    if ((player.shieldTipCd || 0) <= 0) {
      showTip('🛡️ บอสกำลังใช้ท่าป้องกันอยู่! หลบและรอจังหวะเปิดช่องแล้วค่อยโจมตี!', 2.0);
      player.shieldTipCd = 1.6;
    }
    return;
  }
  boss.hp = Math.max(0, boss.hp - dmg);
  boss.hurtTimer = 0.16;
  addScoreAndCoins(dmg * 50);
  STATE.starEnergy = Math.min(100, STATE.starEnergy + dmg * 6);
  AudioFX.hit(); addShake(0.18, 0.25);
  spawnParticles3D(hx, hy, 16, [0xfde047, 0xe879f9, 0xf97316, 0xffffff], 3, 9, 0.55);
  updateHUD();
  if (boss.hp <= 0) {
    if (boss.phaseNum === 1) {
      enterBossPhase2();
      return;
    }
    if (boss.theme === 'STONE') {
      triggerFinale();
    } else if (boss.theme === 'SPACE' && STATE.difficulty === 'HARDCORE') {
      boss.state = 'DEFEATED';
      boss.mesh.visible = false;
      STATE.bossClearTimer = 2.0;
      addScoreAndCoins(1000);
      player.hp = player.maxHp;
      AudioFX.portal(); addShake(0.55, 0.5);
      spawnParticles3D(boss.x, boss.y + 1.6, 68, [0x34d399, 0xfbbf24, 0xe879f9, 0xffffff], 4.5, 14, 1.25);
      showTip('💀🪨 ชนะจักรพรรดิอวกาศในโหมด HC! พลังศิลาโบราณกำลังปลุกบอสลับ "อสูรหิน"... (ฟื้น HP เต็ม 100%)', 4.5);
      updateHUD();
    } else if (boss.theme === 'SPACE') {
      triggerFinale();
    } else {
      boss.state = 'DEFEATED';
      boss.mesh.visible = false;
      STATE.bossClearTimer = 1.25;
      addScoreAndCoins(500);
      player.hp = Math.min(player.maxHp, player.hp + 1);
      AudioFX.portal(); addShake(0.4, 0.4);
      spawnParticles3D(boss.x, boss.y + 1.6, 55, [0xfde047, 0xf97316, 0x38bdf8, 0xf472b6, 0xffffff], 4, 13, 1.1);
      showTip('🎉 ชนะบอสแล้ว! กำลังเปิดประตูมิติสู่โลกถัดไป...', 2.0);
      updateHUD();
    }
  }
}

const HEART_FULL_SVG = '<svg viewBox="0 0 24 24" class="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 drop-shadow-[0_1px_4px_rgba(244,63,94,0.65)]" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
const HEART_EMPTY_SVG = '<svg viewBox="0 0 24 24" class="w-4 h-4 sm:w-5 sm:h-5 text-slate-600/80" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20.4l-1.35-1.23C5.8 14.78 2.8 11.98 2.8 8.5 2.8 5.88 4.86 3.8 7.5 3.8c1.54 0 3.02.72 3.98 1.85L12 6.26l.52-.61C13.48 4.52 14.96 3.8 16.5 3.8c2.64 0 4.7 2.08 4.7 4.7 0 3.48-3 6.28-7.85 10.67L12 20.4z"/></svg>';

function updateHUD() {
  const curHp = Math.max(0, Math.min(player.maxHp, Math.round(player.hp)));
  player.hp = curHp;
  let html = '';
  for (let i = 0; i < player.maxHp; i++) {
    html += i < curHp ? HEART_FULL_SVG : HEART_EMPTY_SVG;
  }
  hudHearts.innerHTML = html;
  hudScore.textContent = STATE.score;
  const hudLivesEl = document.getElementById('hud-lives');
  if (hudLivesEl) {
    const diff = getCurrentDiff();
    const isHC = diff.id === 'HARDCORE';
    hudLivesEl.textContent = (isHC ? '💀×' : '🔥×') + STATE.lives + ' ' + diff.short;
    hudLivesEl.className = 'flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] sm:text-xs font-extrabold whitespace-nowrap shrink-0 border ' + (
      isHC
        ? 'bg-fuchsia-600/35 border-fuchsia-300/80 text-fuchsia-100'
        : (STATE.lives <= 1
            ? 'bg-rose-600/40 border-rose-300 text-rose-100 animate-pulse'
            : 'bg-rose-500/20 border-rose-400/50 text-rose-200')
    );
  }
  if (titleWalletEl) titleWalletEl.textContent = shopData.coins;
  if (shopWalletEl) shopWalletEl.textContent = shopData.coins;
  const pct = Math.round(STATE.starEnergy);
  hudStarBar.style.width = pct + '%';
  if (hudStarBarMobile) hudStarBarMobile.style.width = pct + '%';
  btnBurst.classList.toggle('burst-ready', pct >= 100);

  const hudCrys = document.getElementById('hud-crystals');
  const hudCrysTxt = document.getElementById('hud-crystals-text');
  if (hudCrys && hudCrysTxt) {
    const hasGoal = (STATE.keysRequired > 0 || STATE.crystalsRequired > 0) && STATE.mode !== 'PLAY_BOSS';
    if (hasGoal) {
      hudCrys.classList.remove('hidden');
      const keysDone = STATE.keysCollected >= STATE.keysRequired;
      const crysDone = STATE.crystalsCollected >= STATE.crystalsRequired;
      const allDone = keysDone && crysDone;
      if (allDone) {
        hudCrysTxt.textContent = (STATE.crystalsRequired > 0)
          ? '✓ ครบแล้ว! เปิดประตูบอสแล้ว!'
          : '🗝️ จ่าฝูง ' + STATE.keysCollected + '/' + STATE.keysRequired + ' ✓ เปิดประตูแล้ว!';
      } else if (STATE.crystalsRequired > 0) {
        hudCrysTxt.textContent = '🗝️ ' + STATE.keysCollected + '/' + STATE.keysRequired + ' • 💎 ' + STATE.crystalsCollected + '/' + STATE.crystalsRequired;
      } else {
        hudCrysTxt.textContent = '🗝️ จ่าฝูง ' + STATE.keysCollected + '/' + STATE.keysRequired;
      }
      hudCrys.className = 'absolute top-2 left-2 z-15 flex items-center gap-1.5 rounded-full px-3 py-1 shadow-lg backdrop-blur-xs pointer-events-none border ' + (
        allDone
          ? 'bg-emerald-950/90 border-emerald-400/80 text-emerald-200'
          : (STATE.crystalsRequired > 0
              ? 'bg-slate-950/85 border-fuchsia-400/65 text-fuchsia-200'
              : 'bg-slate-950/85 border-amber-400/75 text-amber-200')
      );
    } else {
      hudCrys.classList.add('hidden');
    }
  }

  if (boss && STATE.mode === 'PLAY_BOSS') {
    const bp = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
    bossHpFill.style.width = bp + '%';
    bossHpText.textContent = (boss.phaseNum === 2 ? '🔥 ร่าง 2 • ' : '❤️❤️ ร่าง 1 • ') + bp + '%';
    bossHpFill.className = 'h-full transition-all duration-150 ' + (
      boss.phaseNum === 2
        ? 'bg-gradient-to-r from-rose-600 via-orange-500 to-yellow-300'
        : 'bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-400'
    );
  }
}

const heroBubbleMesh = new THREE.Mesh(
  new THREE.SphereGeometry(1.15, 20, 16),
  new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x06b6d4, emissiveIntensity: 0.45, roughness: 0.05, transparent: true, opacity: 0.48 })
);
heroBubbleMesh.visible = false;
scene.add(heroBubbleMesh);

const heroIceMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.65, 2.05, 1.55),
  new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.4, roughness: 0.08, transparent: true, opacity: 0.62 })
);
heroIceMesh.visible = false;
scene.add(heroIceMesh);

// --- Articulated Hero Animation Controller (Trailer-Faithful Expressive Motion) ---
function animateHero3D(dt) {
  const ud = heroMesh.userData || {};
  const t = STATE.time;
  const spd = Math.abs(player.vx || 0);
  const running = player.onGround && spd > 0.65 && isPlayableMode();
  const airborne = !player.onGround && isPlayableMode();
  const dashing = (player.dashTimer || 0) > 0;
  const attacking = (player.atkAnimTimer || 0) > 0;

  if (ud.is25DHybridHero && ud.heroShaderMat) {
    if (attacking) player.atkAnimTimer = Math.max(0, player.atkAnimTimer - dt);
    const u = ud.heroShaderMat.uniforms;
    u.uTime.value = t;
    u.uFlipX.value = (player.facing < 0) ? -1.0 : 1.0;
    u.uBurst.value = (player.burstTimer || 0) > 0 ? 1.0 : 0.0;

    // Select expressive pose: hurt | attack | jump | run | idle
    const hurtAnim = (player.invulnTimer || 0) > 0.65;
    const pose = hurtAnim ? 'hurt' : (attacking ? 'attack' : ((airborne || dashing) ? 'jump' : (running ? 'run' : 'idle')));
    if (typeof ud.setHeroPose === 'function') ud.setHeroPose(pose);

    if (ud.bodyPivot) {
      const fDir = player.facing || 1;
      const bob = running ? Math.abs(Math.sin(t * 15.0)) * 0.14 : Math.sin(t * 4.2) * 0.05;
      const lean = dashing ? -fDir * 0.16 : (running ? -fDir * 0.08 : Math.sin(t * 2.5) * 0.025);
      ud.bodyPivot.position.y += (bob - ud.bodyPivot.position.y) * Math.min(1, dt * 16);
      ud.bodyPivot.rotation.z += (lean - ud.bodyPivot.rotation.z) * Math.min(1, dt * 14);
    }
    if (ud.starCompanion) {
      ud.starCompanion.position.y = 2.38 + Math.sin(t * 4.6) * 0.13;
      ud.starCompanion.position.x = (player.facing < 0 ? -0.1 : 0.1) + Math.cos(t * 3.0) * 0.08;
      ud.starCompanion.rotation.y += dt * 2.4;
    }
    return;
  }

  if (attacking) player.atkAnimTimer = Math.max(0, player.atkAnimTimer - dt);
  if (running) player.runCycle = (player.runCycle || 0) + dt * Math.min(20, 9 + spd * 1.15);

  // Natural periodic eye blink (~every 3.2s)
  if (ud.eyes && ud.eyes.length) {
    const blinkCycle = t % 3.2;
    const blinkScaleY = (blinkCycle > 3.08) ? 0.14 : 1.0;
    ud.eyes.forEach(e => { e.scale.y += (blinkScaleY - e.scale.y) * Math.min(1, dt * 28); });
  }

  // Expressive Mouth State: cheerful open 'D' mouth when jumping up, dashing, or attacking!
  if (ud.mouthSmile && ud.mouthOpen) {
    const excited = dashing || attacking || (airborne && player.vy > 1.5);
    ud.mouthOpen.visible = excited;
    ud.mouthSmile.visible = !excited;
  }

  // Body Pivot: lively idle breath, bouncy run, directional lean
  if (ud.bodyPivot) {
    const fDir = player.facing || 1;
    let targetBob = Math.sin(t * 4.5) * 0.04;
    let targetLean = 0;
    if (dashing) {
      targetBob = 0.06;
      targetLean = -fDir * 0.28;
    } else if (running) {
      targetBob = Math.abs(Math.sin(player.runCycle)) * 0.12;
      targetLean = -fDir * Math.min(0.16, spd * 0.013);
    } else if (airborne) {
      targetBob = 0.04;
      targetLean = -fDir * Math.max(-0.14, Math.min(0.16, player.vy * 0.012));
    }
    if (attacking) targetLean -= fDir * 0.12;
    ud.bodyPivot.position.y += (targetBob - ud.bodyPivot.position.y) * Math.min(1, dt * 16);
    ud.bodyPivot.rotation.z += (targetLean - ud.bodyPivot.rotation.z) * Math.min(1, dt * 14);
  }

  // Subtle organic flame breath on Fire's seamless body
  if (ud.flameBody) {
    const pulse = Math.sin(t * 9.5) * 0.03;
    ud.flameBody.scale.set(1.0 - pulse * 0.5, 1.0 + pulse, 1.0);
  }

  // Articulated Cute Arms & Legs (Mascot Idle / Bouncy Run / Cheerful Jump / Dash / Attack)
  if (ud.armL && ud.armR && ud.legL && ud.legR) {
    let lArmX = 0, rArmX = 0, lArmZ = 0.42, rArmZ = -0.42;
    let lLegX = 0, rLegX = 0;

    if (dashing) {
      lArmX = 0.85; rArmX = 0.85; lArmZ = 0.65; rArmZ = -0.65;
      lLegX = 0.58; rLegX = -0.35;
    } else if (airborne) {
      const upFactor = player.vy > 0 ? -0.85 : -0.45;
      lArmX = upFactor; rArmX = upFactor;
      lArmZ = 1.15; rArmZ = -1.15;
      lLegX = player.vy > 0 ? -0.42 : 0.32;
      rLegX = player.vy > 0 ? 0.38 : -0.24;
    } else if (running) {
      const sw = Math.sin(player.runCycle);
      lLegX = sw * 0.72;
      rLegX = -sw * 0.72;
      lArmX = -sw * 0.62;
      rArmX = sw * 0.62;
      lArmZ = 0.50; rArmZ = -0.50;
    } else {
      lArmZ = 0.42 + Math.sin(t * 4.5) * 0.06;
      rArmZ = -0.42 - Math.sin(t * 4.5) * 0.06;
    }

    if (attacking) {
      if ((player.facing || 1) >= 0) {
        rArmX = -1.15; rArmZ = -0.35;
      } else {
        lArmX = -1.15; lArmZ = 0.35;
      }
    }

    const lerpRate = Math.min(1, dt * 18);
    ud.armL.rotation.x += (lArmX - ud.armL.rotation.x) * lerpRate;
    ud.armR.rotation.x += (rArmX - ud.armR.rotation.x) * lerpRate;
    ud.armL.rotation.z += (lArmZ - ud.armL.rotation.z) * lerpRate;
    ud.armR.rotation.z += (rArmZ - ud.armR.rotation.z) * lerpRate;
    ud.legL.rotation.x += (lLegX - ud.legL.rotation.x) * lerpRate;
    ud.legR.rotation.x += (rLegX - ud.legR.rotation.x) * lerpRate;
  }

  // Secondary Character-Specific Animations
  if (ud.star) {
    const baseY = ud.starBaseY || 2.20;
    ud.star.position.y = baseY + Math.sin(t * 5.2) * 0.12;
    ud.star.position.x = Math.sin(t * 2.6) * 0.07;
    ud.star.rotation.y = Math.sin(t * 2.2) * 0.42;
    ud.star.rotation.z = Math.sin(t * 3.8) * 0.14;
  }
  if (ud.spark) {
    const spScale = 0.85 + Math.sin(t * 22) * 0.25;
    ud.spark.scale.setScalar(spScale);
    ud.spark.rotation.z += dt * 7.5;
  }
  if (ud.leafBody) {
    ud.leafBody.rotation.z = Math.sin(t * 5) * 0.055;
  }
  if (ud.sprout) {
    ud.sprout.rotation.z = Math.sin(t * 6.5) * 0.18 - (player.vx || 0) * 0.018;
  }
  if (ud.spike) {
    ud.spike.scale.y = 1 + Math.sin(t * 10) * 0.04;
  }
  if (ud.glint) {
    const gScale = 0.72 + Math.sin(t * 14) * 0.35;
    ud.glint.scale.setScalar(gScale);
    ud.glint.rotation.z += dt * 6;
  }
  if (ud.auraRing) {
    ud.auraRing.rotation.z += dt * 1.4;
  }
}

// --- Main Update Loop ---
function update(dt) {
  STATE.time += dt;
  if (STATE.shakeTime > 0) STATE.shakeTime = Math.max(0, STATE.shakeTime - dt);
  if (STATE.tipTimer > 0) { STATE.tipTimer -= dt; if (STATE.tipTimer <= 0) tipBanner.classList.add('hidden'); }
  if (STATE.lightningFlash > 0) {
    STATE.lightningFlash = Math.max(0, STATE.lightningFlash - dt * 4);
    if (STATE.lightningFlash <= 0) lightningFlashEl.classList.add('hidden');
  }

  // Soft Glowing Sprite Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.vy -= 12 * dt;
    p.life -= dt;
    const ratio = Math.max(0.01, p.life / p.maxLife);
    const sc = (p.baseScale || 0.45) * (0.35 + ratio * 0.85);
    p.mesh.scale.set(sc, sc, 1);
    if (p.mesh.material) {
      p.mesh.material.opacity = ratio;
      if (typeof p.mesh.material.rotation === 'number') p.mesh.material.rotation += 4.5 * dt;
    }
    if (p.life <= 0) { worldGroup.remove(p.mesh); particles.splice(i, 1); }
  }

  // Pause game simulation while Shop modal is open
  if (!overlayShop.classList.contains('hidden')) return;

  // Articulated 3D Hero Animation (Run, Jump, Dash, Attack, Blink & Secondary Motion)
  animateHero3D(dt);

  // Portal Warp
  if (STATE.mode === 'PORTAL_WARP') {
    STATE.warpTimer += dt;
    heroMesh.rotation.y += dt * 14;
    heroMesh.position.y += dt * 1.4;
    const focusX = portal ? portal.x : 0;
    const focusY = portal ? portal.y : 2;
    camera.position.x += (focusX - camera.position.x) * Math.min(1, dt * 6);
    camera.position.z = (16.5 * portraitZoom) - Math.sin(Math.min(1, STATE.warpTimer / 1.4) * Math.PI) * 8.5;
    camera.lookAt(focusX, focusY, 0);
    if (STATE.warpTimer >= 1.45) {
      warpOverlay.classList.add('hidden');
      heroMesh.rotation.y = 0;
      const nextSub = STATE.nextSubStage || 1;
      if (STATE.nextStage === 'STAGE1') setupStage1(true, nextSub);
      else if (STATE.nextStage === 'BOSS_MUSHROOM') setupBossStage('MUSHROOM');
      else if (STATE.nextStage === 'STAGE2') setupStage2(nextSub);
      else if (STATE.nextStage === 'BOSS_WATER') setupBossStage('WATER');
      else if (STATE.nextStage === 'STAGE3') setupStage3(nextSub);
      else if (STATE.nextStage === 'BOSS_FIRE') setupBossStage('FIRE');
      else if (STATE.nextStage === 'STAGE4') setupStage4(nextSub);
      else if (STATE.nextStage === 'BOSS_THUNDER') setupBossStage('THUNDER');
      else if (STATE.nextStage === 'STAGE5') setupStage5(nextSub);
      else if (STATE.nextStage === 'BOSS_ICE') setupBossStage('ICE');
      else if (STATE.nextStage === 'STAGE6') setupStage6(nextSub);
      else if (STATE.nextStage === 'BOSS_STONE') setupBossStage('STONE');
      else setupBossStage('SPACE');
    }
    return;
  }

  // Victory Finale
  if (STATE.mode === 'EXPLOSION_FINALE') {
    STATE.finaleTimer += dt;
    if (STATE.finaleTimer < 1.0 && Math.random() < 0.5 && boss) {
      spawnParticles3D(boss.x + (Math.random() - 0.5) * 3, boss.y + 1.5 + (Math.random() - 0.5) * 2, 8, [0xfde047, 0xf97316, 0xf472b6, 0x38bdf8], 3, 11, 1.0);
    }
    if (STATE.finaleTimer >= 1.1 && !STATE.endingTriggered) {
      STATE.endingTriggered = true;
      openEndingVideo(false);
    }
    camera.position.x += (0 - camera.position.x) * dt * 2;
    camera.position.y += (6.5 - camera.position.y) * dt * 1.5;
    camera.lookAt(0, 3.5, 0);
    return;
  }

  if (!isPlayableMode()) {
    HeroTrail3D.update(dt, player, false);
    camera.position.set(2 + Math.sin(STATE.time * 0.5) * 1.8, 4.4 + portraitYOffset, 15.8 * portraitZoom);
    camera.lookAt(3.5, 2.0 + portraitYOffset * 0.6, 0);
    updateParallaxBackdrop(dt, camera.position.x, camera.position.y, STATE.time);
    return;
  }

  // Turn-Based RPG Boss Battle Mode
  if (STATE.mode === 'PLAY_BOSS' && boss) {
    if (boss.state === 'DEFEATED') {
      updateBossAI(dt);
      updateParallaxBackdrop(dt, camera.position.x, camera.position.y, STATE.time);
      return;
    }
    if (!RPG.active) initRpgBossBattle();
    updateRpgBossBattle(dt);
    return;
  } else if (typeof RPG !== 'undefined' && RPG.active) {
    exitRpgBossBattle();
  }

  // Player timers
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.starCooldown > 0) player.starCooldown -= dt;
  if (player.invulnTimer > 0) player.invulnTimer -= dt;
  if (player.burstTimer > 0) player.burstTimer -= dt;
  if (player.coyoteTimer > 0) player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  if (player.jumpBufferTimer > 0) player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  if (STATE.geyserSfxCd > 0) STATE.geyserSfxCd -= dt;
  player.squashX += (1 - player.squashX) * Math.min(1, dt * 12);
  player.squashY += (1 - player.squashY) * Math.min(1, dt * 12);

  const isSpace = STATE.mode === 'PLAY_BOSS';
  const isWater = STATE.mode === 'PLAY_STAGE2' || (isSpace && STATE.bossTheme === 'WATER');
  const isFire = STATE.mode === 'PLAY_STAGE3' || (isSpace && STATE.bossTheme === 'FIRE');
  const isThunder = STATE.mode === 'PLAY_STAGE4' || (isSpace && STATE.bossTheme === 'THUNDER');
  const isIce = STATE.mode === 'PLAY_STAGE5' || (isSpace && STATE.bossTheme === 'ICE');
  const isSpaceWorld = STATE.mode === 'PLAY_STAGE6' || (isSpace && STATE.bossTheme === 'SPACE');

  const curChar = getCurrentChar();
  const baseGravity = isSpaceWorld ? 16.5 : (isSpace ? 27.5 : (isWater ? 32.0 : 37.0));
  const gravity = baseGravity * (curChar.gravMult || 1.0);
  const moveSpeed = curChar.moveSpeed || 10.6;

  if (player.shieldTipCd > 0) player.shieldTipCd -= dt;
  if (player.trappedBubble > 0) {
    player.vx *= Math.pow(0.05, dt);
    player.vy = 2.1 + Math.sin(STATE.time * 5) * 0.4;
    if (player.y > 7.5) player.vy = -0.5;
  } else if (player.frozenHits > 0) {
    player.vx = 0;
    player.vy -= gravity * dt;
  } else if (player.dashTimer > 0) {
    player.dashTimer -= dt;
    spawnParticles3D(player.x, player.y + 0.6, 2, [0xf97316, 0xfde047], 1, 3, 0.28);
  } else {
    const dir = ((keys.right || gpState.right) ? 1 : 0) - ((keys.left || gpState.left) ? 1 : 0);
    const accel = (isIce && player.onGround) ? 5.0 : (player.onGround ? 22 : 16);
    if (dir !== 0) {
      player.facing = dir;
      if (isIce && player.onGround && Math.sign(player.vx) !== 0 && Math.sign(player.vx) !== dir && Math.abs(player.vx) > 3.2 && Math.random() < 0.45) {
        spawnParticles3D(player.x, player.y + 0.1, 2, [0xe0f2fe, 0x7dd3fc, 0xffffff], 1, 3.2, 0.25);
      }
      player.vx += (dir * moveSpeed - player.vx) * Math.min(1, dt * accel);
    } else {
      const friction = (isIce && player.onGround) ? 0.18 : (player.onGround ? 0.0002 : 0.004);
      player.vx *= Math.pow(friction, dt);
    }
    player.vy -= gravity * dt;
  }

  // Horizontal movement
  player.x += player.vx * dt;
  const minX = isSpace ? -12.0 : -2.5;
  const maxX = isSpace ? 12.0 : STATE.worldMaxX;
  if (player.x < minX) player.x = minX;
  if (player.x > maxX) player.x = maxX;

  // Vertical landing
  const prevY = player.y;
  player.y += player.vy * dt;
  player.onGround = false;

  for (const p of platforms) {
    if (player.x + 0.48 > p.x && player.x - 0.48 < p.x + p.w) {
      if (player.vy <= 0 && prevY >= p.y - 0.3 && player.y <= p.y) {
        player.y = p.y;
        if (player.vy < -6) { player.squashX = 1.22; player.squashY = 0.8; }
        player.vy = 0; player.onGround = true; player.coyoteTimer = 0.13; player.jumpsLeft = 2; player.airDashLeft = 1;
        player.lastSafeX = player.x; player.lastSafeY = player.y + 0.5;
        if (player.jumpBufferTimer > 0) executeJump(true);
      }
    }
  }

  // Fall into pit -> deduct 1 HP cleanly & return to last safe grounded spot
  if (player.y < -8) {
    damagePlayer(1, true);
    if (player.hp > 0) {
      player.x = (typeof player.lastSafeX === 'number') ? player.lastSafeX : Math.max(0, player.x - 4.0);
      player.y = (typeof player.lastSafeY === 'number') ? Math.max(2.5, player.lastSafeY + 2.0) : 5.5;
      player.vx = 0; player.vy = 0;
    }
  }

  // Sync 3D Hero Mesh
  heroMesh.position.set(player.x, player.y, 0);
  const targetRotY = (heroMesh.userData && heroMesh.userData.is25DHybridHero) ? 0 : (player.facing === 1 ? 0.32 : -0.32);
  heroMesh.rotation.y += (targetRotY - heroMesh.rotation.y) * Math.min(1, dt * 16);
  heroMesh.scale.set(player.squashX, player.squashY, player.squashX);
  heroMesh.visible = !(player.invulnTimer > 0 && Math.floor(STATE.time * 16) % 2 === 0);
  heroBubbleMesh.visible = player.trappedBubble > 0;
  if (heroBubbleMesh.visible) {
    heroBubbleMesh.position.set(player.x, player.y + 0.9, 0);
    heroBubbleMesh.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 10));
  }
  heroIceMesh.visible = player.frozenHits > 0;
  if (heroIceMesh.visible) {
    heroIceMesh.position.set(player.x, player.y + 0.95, 0);
    heroIceMesh.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 10));
  }

  // Springs
  for (const sp of springs) {
    if (sp.bounce > 0) sp.bounce = Math.max(0, sp.bounce - dt * 5);
    sp.mesh.scale.y = 1 + sp.bounce * 0.7;
    if (Math.abs(player.x - (sp.x + sp.w / 2)) < 0.95 && player.y <= sp.y + 0.3 && player.y >= sp.y - 0.6 && player.vy <= 0) {
      player.vy = 20.5; player.jumpsLeft = 1; sp.bounce = 1;
      AudioFX.spring();
      spawnParticles3D(sp.x + sp.w / 2, sp.y, 10, [0xfde047, 0x38bdf8, 0xffffff], 2, 6, 0.45);
    }
  }

  // 3D Directional Water Geysers (Stage 2 & Water Boss)
  if (isWater) {
    for (const g of geysers) {
      g.rings.forEach((rm, idx) => {
        const prog = ((STATE.time * 1.8 + idx * 0.33 + g.phase) % 1);
        if (g.dir === 'up') rm.position.set(g.x + g.w / 2, g.y + prog * g.h, 0);
        else if (g.dir === 'right') rm.position.set(g.x + prog * g.w, g.y + g.h / 2, 0);
        else rm.position.set(g.x + (1 - prog) * g.w, g.y + g.h / 2, 0);
      });
      if (player.x + 0.5 > g.x && player.x - 0.5 < g.x + g.w && player.y + 1.1 > g.y && player.y < g.y + g.h) {
        if (g.dir === 'up') {
          player.vy = Math.max(player.vy, g.power);
          player.jumpsLeft = 2; player.airDashLeft = 1; player.squashX = 0.82; player.squashY = 1.24;
        } else if (g.dir === 'right') {
          player.vx = Math.max(player.vx, g.power);
          player.vy = Math.max(player.vy, 4.2);
          player.facing = 1; player.jumpsLeft = 2;
        } else {
          player.vx = Math.min(player.vx, -g.power);
          player.vy = Math.max(player.vy, 4.6);
          player.facing = -1; player.jumpsLeft = 2;
        }
        if (STATE.geyserSfxCd <= 0) { AudioFX.geyser(); STATE.geyserSfxCd = 0.28; }
        if (Math.random() < 0.5) spawnParticles3D(player.x, player.y + 0.5, 2, [0x67e8f9, 0x38bdf8, 0xffffff], 2, 6, 0.35);
      }
    }
  }

  // 3D Falling Lava Rocks (Stage 3 & Fire Boss)
  if (isFire) {
    if (STATE.mode === 'PLAY_STAGE3') {
      STATE.lavaSpawnTimer -= dt;
      if (STATE.lavaSpawnTimer <= 0) {
        STATE.lavaSpawnTimer = 0.85 + Math.random() * 0.45;
        const rx = Math.max(3, Math.min(108, player.x + (Math.random() * 18 - 5)));
        spawnLavaRock3D(rx, 0.58);
      }
    }
    for (let i = lavaRocks.length - 1; i >= 0; i--) {
      const lr = lavaRocks[i];
      if (lr.warnTimer > 0) {
        lr.warnTimer -= dt;
        lr.beam.material.opacity = 0.22 + 0.22 * Math.sin(STATE.time * 24);
        if (lr.warnTimer <= 0) {
          worldGroup.remove(lr.beam);
          lr.mesh.visible = true;
        }
        continue;
      }
      lr.y += lr.vy * dt;
      lr.mesh.position.y = lr.y;
      lr.mesh.rotation.x += dt * 4; lr.mesh.rotation.z += dt * 4;

      if (Math.abs(player.x - lr.x) < 1.05 && Math.abs((player.y + 0.7) - lr.y) < 1.05) {
        damagePlayer(1);
        spawnParticles3D(lr.x, lr.y, 14, [0xef4444, 0xf97316, 0xfde047], 3, 8, 0.5);
        worldGroup.remove(lr.mesh); lavaRocks.splice(i, 1);
        continue;
      }
      let hitGround = lr.y <= 0.1;
      if (!hitGround) {
        for (const p of platforms) {
          if (lr.x > p.x && lr.x < p.x + p.w && lr.y - lr.r <= p.y && lr.y > p.y - 0.8) { hitGround = true; break; }
        }
      }
      if (hitGround) {
        AudioFX.lavaDrop(); addShake(0.1, 0.15);
        spawnParticles3D(lr.x, lr.y, 12, [0xef4444, 0xf97316, 0xfde047], 2, 7, 0.45);
        worldGroup.remove(lr.mesh); lavaRocks.splice(i, 1);
      }
    }
  }

  // 3D Lightning Strikes & Ground Electric Waves (Stage 4 & Thunder Boss)
  if (isThunder) {
    if (STATE.mode === 'PLAY_STAGE4') {
      STATE.lightningTimer -= dt;
      if (STATE.lightningTimer <= 0) {
        STATE.lightningTimer = 1.65 + Math.random() * 0.65;
        const sx = Math.max(4, Math.min(108, player.x + (Math.random() * 14 - 4)));
        spawnLightning3D(sx, 0.78);
      }
    }
    for (let i = lightningStrikes.length - 1; i >= 0; i--) {
      const ls = lightningStrikes[i];
      if (ls.warnTimer > 0) {
        ls.warnTimer -= dt;
        ls.beam.material.opacity = 0.2 + 0.25 * Math.sin(STATE.time * 28);
        ls.ring.scale.setScalar(1 + Math.sin(STATE.time * 20) * 0.15);
        continue;
      }
      if (!ls.triggered) {
        ls.triggered = true;
        worldGroup.remove(ls.beam); worldGroup.remove(ls.ring);
        ls.boltGroup.visible = true;
        STATE.lightningFlash = 0.8;
        lightningFlashEl.classList.remove('hidden');
        AudioFX.thunder(); addShake(0.24, 0.3);
        spawnParticles3D(ls.x, 0.3, 18, [0x38bdf8, 0xfde047, 0xffffff], 3, 9, 0.55);
        if (Math.abs(player.x - ls.x) < 1.1) damagePlayer(1);
        spawnElectricWaves3D(ls.x);
      }
      ls.strikeTimer -= dt;
      if (ls.strikeTimer <= 0) {
        worldGroup.remove(ls.boltGroup);
        lightningStrikes.splice(i, 1);
      }
    }
    for (let i = electricWaves.length - 1; i >= 0; i--) {
      const ew = electricWaves[i];
      ew.x += ew.vx * dt;
      ew.life -= dt;
      ew.mesh.position.x = ew.x;
      ew.mesh.rotation.y += dt * 12;
      if (Math.abs(player.x - ew.x) < 0.9 && player.y < 0.95) damagePlayer(1);
      if (ew.life <= 0 || ew.x < -16 || ew.x > 125) {
        worldGroup.remove(ew.mesh); electricWaves.splice(i, 1);
      }
    }
  }

  // Coins
  for (const c of coins) {
    if (c.taken) {
      if (c.respawn !== undefined) {
        c.respawn -= dt;
        if (c.respawn <= 0) { c.taken = false; c.mesh.visible = true; }
      }
      continue;
    }
    c.mesh.rotation.y += dt * 3.0;
    c.mesh.position.y = c.y + Math.sin(STATE.time * 4 + c.phase) * 0.18;
    const dx = player.x - c.x, dy = (player.y + 0.7) - c.y;
    if (dx * dx + dy * dy < 1.25 * 1.25) {
      c.taken = true; c.mesh.visible = false;
      if (c.respawn !== undefined) c.respawn = 6.5;
      addScoreAndCoins(100); STATE.starEnergy = Math.min(100, STATE.starEnergy + 15);
      AudioFX.coin();
      spawnParticles3D(c.x, c.y, 8, [0xfde047, 0xfbbf24, 0xffffff], 2, 5.5, 0.4);
      updateHUD();
    }
  }

  // Projectiles (Star, Bomb AOE, Razor Leaf, Piercing Needle)
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    if (pr.kind === 'bomb') {
      pr.vy -= (pr.gravity || 24.0) * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.mesh.rotation.z -= dt * 8;
    } else if (pr.kind === 'leaf') {
      pr.x += pr.vx * dt;
      pr.y += (pr.vy + Math.sin(STATE.time * 16 + (pr.wavePhase || 0)) * 2.8) * dt;
      pr.mesh.rotation.z -= dt * 18;
      pr.mesh.rotation.x += dt * 10;
    } else if (pr.kind === 'needle' || pr.kind === 'icespear') {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
    } else {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.mesh.rotation.z -= dt * 12;
    }
    pr.life -= dt;
    pr.mesh.position.set(pr.x, pr.y, 0);
    if (Math.random() < 0.75) {
      const tCols = pr.kind === 'bomb'
        ? [0xff6b00, 0xfef08a, 0xff1744]
        : (pr.kind === 'leaf'
            ? [0x00ff66, 0xbef264, 0xffffff]
            : (pr.kind === 'needle'
                ? [0x00e5ff, 0xffffff, 0xff2a5f]
                : (pr.kind === 'icespear'
                    ? [0xe0f2fe, 0x38bdf8, 0x0284c7]
                    : [0xfde047, 0xff6b00, 0xffffff])));
      spawnParticles3D(pr.x, pr.y, 1, tCols, 0.4, 2.2, 0.24);
    }

    let hit = false;
    if (pr.kind === 'bomb' && pr.y <= 0.35) {
      detonateBomb3D(pr.x, 0.45, pr.splashRadius || 3.1, pr.dmg);
      hit = true;
    }

    if (!hit) {
      for (let ei = 0; ei < enemies.length; ei++) {
        const e = enemies[ei];
        if (!e.alive) continue;
        if (pr.hitIds && pr.hitIds.has(ei)) continue;
        if (Math.abs(pr.x - e.x) < 0.9 + pr.r && Math.abs(pr.y - (e.y + 0.55)) < 0.8 + pr.r) {
          if (pr.kind === 'bomb') {
            detonateBomb3D(pr.x, pr.y, pr.splashRadius || 3.1, pr.dmg);
            hit = true;
            break;
          }
          e.hp -= pr.dmg; AudioFX.hit();
          spawnParticles3D(pr.x, pr.y, 8, pr.kind === 'leaf' ? [0x4ade80, 0xbef264] : ((pr.kind === 'needle' || pr.kind === 'icespear') ? [0xe0f2fe, 0x38bdf8] : [0xfde047, 0xa855f7]), 2, 6, 0.4);
          if (e.kind === 'shell_turtle' && e.hp > 0 && e.aiState !== 'SHELL_SPIN') {
            e.aiState = 'SHELL_SPIN';
            e.vx = (pr.vx >= 0 ? 1 : -1) * 9.5;
            if (e.parts && e.parts.head) e.parts.head.visible = false;
            if (e.parts && e.parts.limbs) e.parts.limbs.visible = false;
          }
          player.airDashLeft = 1;
          if (e.hp <= 0) {
            handleEnemyDefeated(e);
          }
          if (pr.pierce && pr.hitIds) {
            pr.hitIds.add(ei);
          } else if (!pr.superStar) {
            hit = true;
            break;
          }
        }
      }
    }
    if (!hit) {
      for (const pm of poisonMushrooms) {
        if (!pm.alive) continue;
        if (Math.abs(pr.x - pm.x) < pm.r + pr.r && Math.abs(pr.y - (pm.y + 0.65)) < 0.85 + pr.r) {
          if (pr.kind === 'bomb') { detonateBomb3D(pr.x, pr.y, pr.splashRadius || 3.1, pr.dmg); hit = true; break; }
          pm.alive = false; pm.mesh.visible = false;
          addScoreAndCoins(100); STATE.starEnergy = Math.min(100, STATE.starEnergy + 12);
          AudioFX.hit(); spawnParticles3D(pm.x, pm.y + 0.7, 12, [0x84cc16, 0xa855f7], 2, 6, 0.4);
          updateHUD();
          if (!pr.superStar && !pr.pierce) { hit = true; break; }
        }
      }
    }
    if (!hit) {
      for (const fish of leapingFish) {
        if (!fish.alive) continue;
        if (Math.abs(pr.x - fish.x) < 0.85 + pr.r && Math.abs(pr.y - fish.y) < 0.85 + pr.r) {
          if (pr.kind === 'bomb') { detonateBomb3D(pr.x, pr.y, pr.splashRadius || 3.1, pr.dmg); hit = true; break; }
          fish.hp -= pr.dmg; AudioFX.hit();
          spawnParticles3D(fish.x, fish.y, 10, [0xf97316, 0x38bdf8], 2, 6, 0.4);
          if (fish.hp <= 0) {
            fish.alive = false; fish.mesh.visible = false;
            addScoreAndCoins(200); STATE.starEnergy = Math.min(100, STATE.starEnergy + 20);
            updateHUD();
          }
          if (!pr.superStar && !pr.pierce) { hit = true; break; }
        }
      }
    }
    if (!hit) {
      for (const sr of snowRollers) {
        if (!sr.alive) continue;
        if (Math.hypot(pr.x - sr.x, pr.y - sr.y) < sr.r + pr.r + 0.2) {
          if (pr.kind === 'bomb') { detonateBomb3D(pr.x, pr.y, pr.splashRadius || 3.1, pr.dmg); hit = true; break; }
          sr.hp -= pr.dmg; AudioFX.iceShatter();
          spawnParticles3D(sr.x, sr.y, 10, [0xe0f2fe, 0x38bdf8], 2, 6, 0.4);
          if (sr.hp <= 0) {
            sr.alive = false; sr.mesh.visible = false;
            addScoreAndCoins(180); STATE.starEnergy = Math.min(100, STATE.starEnergy + 18);
            updateHUD();
          }
          if (!pr.superStar && !pr.pierce) { hit = true; break; }
        }
      }
    }
    if (!hit && isSpaceWorld) {
      for (let k = diagonalMeteors.length - 1; k >= 0; k--) {
        const dm = diagonalMeteors[k];
        if (Math.hypot(pr.x - dm.x, pr.y - dm.y) < dm.r + pr.r + 0.35) {
          if (dm.warnRing) worldGroup.remove(dm.warnRing);
          worldGroup.remove(dm.mesh); diagonalMeteors.splice(k, 1);
          addScoreAndCoins(80); STATE.starEnergy = Math.min(100, STATE.starEnergy + 10);
          AudioFX.hit(); spawnParticles3D(dm.x, dm.y, 14, [0xe879f9, 0xfde047, 0xf97316], 2.5, 8, 0.45);
          updateHUD();
          if (!pr.superStar && !pr.pierce) { hit = true; break; }
        }
      }
    }
    if (!hit && isIce) {
      for (let k = icicles.length - 1; k >= 0; k--) {
        const ic = icicles[k];
        if (ic.warnTimer > 0) continue;
        if (Math.abs(pr.x - ic.x) < ic.r + pr.r + 0.3 && Math.abs(pr.y - ic.y) < ic.r + pr.r + 0.45) {
          if (pr.kind === 'bomb') {
            detonateBomb3D(pr.x, pr.y, pr.splashRadius || 3.1, pr.dmg);
            hit = true;
            break;
          }
          worldGroup.remove(ic.mesh); icicles.splice(k, 1);
          addScoreAndCoins(50); STATE.starEnergy = Math.min(100, STATE.starEnergy + 8);
          AudioFX.iceShatter(); spawnParticles3D(ic.x, ic.y, 12, [0xe0f2fe, 0x38bdf8, 0xffffff], 2, 7.5, 0.45);
          updateHUD();
          if (!pr.superStar && !pr.pierce) { hit = true; break; }
        }
      }
    }
    if (!hit && isFire) {
      for (let k = lavaRocks.length - 1; k >= 0; k--) {
        const lr = lavaRocks[k];
        if (lr.warnTimer > 0) continue;
        if (Math.abs(pr.x - lr.x) < lr.r + pr.r + 0.3 && Math.abs(pr.y - lr.y) < lr.r + pr.r + 0.3) {
          if (pr.kind === 'bomb') {
            detonateBomb3D(pr.x, pr.y, pr.splashRadius || 3.1, pr.dmg);
            hit = true;
            break;
          }
          worldGroup.remove(lr.mesh); lavaRocks.splice(k, 1);
          addScoreAndCoins(50); STATE.starEnergy = Math.min(100, STATE.starEnergy + 8);
          AudioFX.hit(); spawnParticles3D(lr.x, lr.y, 12, [0xfde047, 0xf97316], 2, 7, 0.4);
          updateHUD();
          if (!pr.superStar && !pr.pierce) { hit = true; break; }
        }
      }
    }
    if (!hit && boss && STATE.mode === 'PLAY_BOSS' && boss.state !== 'DEFEATED') {
      if (Math.abs(pr.x - boss.x) < 1.5 + pr.r && pr.y > boss.y && pr.y < boss.y + boss.h + pr.r) {
        if (pr.kind === 'bomb') {
          detonateBomb3D(pr.x, pr.y, pr.splashRadius || 3.1, pr.dmg);
        } else {
          damageBoss(pr.dmg, pr.x, pr.y);
        }
        hit = true;
      }
    }
    if (!hit && pr.life <= 0 && pr.kind === 'bomb') {
      detonateBomb3D(pr.x, pr.y, pr.splashRadius || 3.1, pr.dmg);
      hit = true;
    }
    if (hit || pr.life <= 0) { worldGroup.remove(pr.mesh); projectiles.splice(i, 1); }
  }

  // 7 Themed Enemies AI, Animation & Attacks
  for (const e of enemies) {
    if (!e.alive) continue;
    const dxP = player.x - e.x;
    const distP = Math.abs(dxP);
    const p = e.parts || {};
    const bY = e.baseY || 0;
    if (e.isCaptain && e.captainAura && e.captainKey) {
      e.captainAura.rotation.z += dt * 3.8;
      e.captainKey.rotation.y += dt * 4.5;
      e.captainKey.position.y = 2.15 + Math.sin(STATE.time * 5 + e.x) * 0.16;
    }

    if (e.kind === 'angry_shroom') {
      const charging = distP < 8.0 && Math.abs(player.y - e.y) < 3.2;
      if (charging) {
        e.facing = dxP >= 0 ? 1 : -1;
        e.vx = e.facing * Math.max(6.8, e.baseSpeed * 2.05);
      } else {
        e.vx = (e.vx >= 0 ? 1 : -1) * e.baseSpeed;
      }
      e.x += e.vx * dt;
      if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
      if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
      e.facing = e.vx >= 0 ? 1 : -1;
      const stepFreq = charging ? 16 : 9;
      if (p.footL && p.footR) {
        p.footL.position.z = Math.sin(STATE.time * stepFreq + e.x) * 0.22;
        p.footR.position.z = -Math.sin(STATE.time * stepFreq + e.x) * 0.22;
      }
      e.mesh.rotation.z = charging ? -e.facing * 0.18 : 0;
      e.y = bY; e.mesh.position.set(e.x, bY + Math.abs(Math.sin(STATE.time * stepFreq + e.x)) * (charging ? 0.22 : 0.12), 0);

    } else if (e.kind === 'shell_turtle') {
      if (e.aiState !== 'SHELL_SPIN' && distP < 6.0 && Math.abs(player.y - e.y) < 2.8) {
        e.aiState = 'SHELL_SPIN';
        e.vx = (dxP >= 0 ? 1 : -1) * 9.2;
        if (p.head) p.head.visible = false;
        if (p.limbs) p.limbs.visible = false;
      }
      e.x += e.vx * dt;
      if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
      if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
      e.facing = e.vx >= 0 ? 1 : -1;
      if (e.aiState === 'SHELL_SPIN') {
        if (p.shell) p.shell.rotation.y += dt * 16;
        e.y = bY; e.mesh.position.set(e.x, bY + 0.08, 0);
      } else {
        e.mesh.rotation.y = e.facing > 0 ? 0 : Math.PI;
        if (p.legL && p.legR) {
          p.legL.rotation.z = Math.sin(STATE.time * 8 + e.x) * 0.35;
          p.legR.rotation.z = -Math.sin(STATE.time * 8 + e.x) * 0.35;
        }
        e.y = bY; e.mesh.position.set(e.x, bY + Math.abs(Math.sin(STATE.time * 8 + e.x)) * 0.10, 0);
      }

    } else if (e.kind === 'fire_dragon') {
      e.shootTimer -= dt;
      if (e.shootTimer <= 0.45 && distP < 13.5) {
        e.facing = dxP >= 0 ? 1 : -1;
        e.mesh.rotation.y = e.facing > 0 ? 0 : Math.PI;
        if (p.mouthGlow) p.mouthGlow.material.opacity = 0.9;
        if (e.shootTimer <= 0) {
          e.shootTimer = 2.75;
          spawnEnemyProjectile3D(e.x + e.facing * 0.95, e.y + 1.25, e.facing * 9.8, 0, 'fireball', 0);
          AudioFX.lavaDrop();
          if (p.mouthGlow) p.mouthGlow.material.opacity = 0.0;
        }
      } else {
        if (p.mouthGlow) p.mouthGlow.material.opacity = 0.0;
        e.x += e.vx * dt;
        if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
        if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
        e.facing = e.vx >= 0 ? 1 : -1;
        e.mesh.rotation.y = e.facing > 0 ? 0 : Math.PI;
        if (p.legL && p.legR) {
          p.legL.rotation.z = Math.sin(STATE.time * 6 + e.x) * 0.28;
          p.legR.rotation.z = -Math.sin(STATE.time * 6 + e.x) * 0.28;
        }
      }
      e.y = bY; e.mesh.position.set(e.x, bY + Math.abs(Math.sin(STATE.time * 5 + e.x)) * 0.08, 0);

    } else if (e.kind === 'chill_ghost') {
      const playerLookingAtGhost = (player.facing > 0 && e.x > player.x) || (player.facing < 0 && e.x < player.x);
      e.facing = dxP >= 0 ? 1 : -1;
      e.mesh.rotation.y = e.facing > 0 ? 0 : Math.PI;
      if (playerLookingAtGhost && distP < 12) {
        if (p.ghostMat) p.ghostMat.opacity = 0.42;
      } else {
        if (p.ghostMat) p.ghostMat.opacity = 0.94;
        if (distP < 14) {
          e.x += Math.sign(dxP) * 3.1 * dt;
          e.y += Math.sign((player.y + 1.1) - e.y) * 1.4 * dt;
        } else {
          e.x += e.vx * dt;
          if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
        }
      }
      e.shootTimer -= dt;
      if (e.shootTimer <= 0 && distP < 11.5 && !playerLookingAtGhost) {
        e.shootTimer = 3.2;
        spawnEnemyProjectile3D(e.x + e.facing * 0.75, e.y + 0.55, e.facing * 7.8, 0.4, 'chill_breath', 0);
        spawnEnemyProjectile3D(e.x + e.facing * 0.75, e.y + 0.55, e.facing * 7.4, -1.1, 'chill_breath', 0);
        AudioFX.iceWarn();
      }
      const hoverY = e.y + Math.sin(STATE.time * 4.2 + e.x) * 0.28;
      e.mesh.position.set(e.x, hoverY, 0);

    } else if (e.kind === 'sock_spider') {
      e.aiTimer -= dt;
      if (e.y <= bY + 0.01 && e.aiTimer <= 0 && distP < 13) {
        e.vy = 11.2;
        e.facing = dxP >= 0 ? 1 : -1;
        e.vx = e.facing * 5.6;
        e.aiTimer = 1.65;
        AudioFX.jump();
      }
      const wasAirborne = e.y > bY + 0.05;
      e.vy -= 26 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
      if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
      if (e.y <= bY) {
        e.y = bY; e.vy = 0;
        if (wasAirborne && distP < 14) {
          e.vx *= 0.2;
          spawnEnemyProjectile3D(e.x - 0.5, bY + 0.42, -7.2, 0, 'spark_orb', 0);
          spawnEnemyProjectile3D(e.x + 0.5, bY + 0.42, 7.2, 0, 'spark_orb', 0);
          spawnParticles3D(e.x, bY + 0.3, 10, [0xfef08a, 0x38bdf8, 0xef4444], 2, 6, 0.35);
        }
      }
      e.mesh.rotation.y = e.facing > 0 ? 0 : Math.PI;
      if (p.legs) p.legs.rotation.z = e.y > 0.1 ? Math.sin(STATE.time * 24) * 0.25 : 0;
      e.mesh.position.set(e.x, e.y, 0);

    } else if (e.kind === 'sun_flower') {
      if (p.petals) p.petals.rotation.z += dt * 2.2;
      if (p.head) p.head.rotation.z = Math.sin(STATE.time * 3.5 + e.x) * 0.12;
      e.shootTimer -= dt;
      if (e.shootTimer <= 0 && distP < 14.5) {
        e.shootTimer = 2.65;
        const dir = dxP >= 0 ? 1 : -1;
        spawnEnemyProjectile3D(e.x, e.y + 1.45, dir * 5.2, 11.2, 'solar_arc', 20);
        spawnEnemyProjectile3D(e.x, e.y + 1.45, dir * 8.2, 12.2, 'solar_arc', 20);
        AudioFX.lavaDrop();
        spawnParticles3D(e.x, e.y + 1.45, 10, [0xfacc15, 0xf97316, 0xef4444], 2, 6, 0.4);
      }
      e.y = bY; e.mesh.position.set(e.x, bY, 0);

    } else if (e.kind === 'web_spider') {
      if (e.aiState === 'PATROL') {
        e.y = e.baseY + Math.sin(STATE.time * 3 + e.x) * 0.22;
        if (distP < 6.8) {
          e.aiState = 'DROP';
          e.aiTimer = 0.85;
        }
      } else if (e.aiState === 'DROP') {
        e.y -= 11.5 * dt;
        if (e.y <= 1.05) {
          e.y = 1.05;
          e.aiState = 'WAIT';
          e.aiTimer = 0.9;
          const dir = dxP >= 0 ? 1 : -1;
          spawnEnemyProjectile3D(e.x + dir * 0.6, e.y + 0.45, dir * 8.4, 0, 'web_orb', 0);
          AudioFX.hit();
        }
      } else if (e.aiState === 'WAIT') {
        e.aiTimer -= dt;
        if (e.aiTimer <= 0) e.aiState = 'REEL';
      } else if (e.aiState === 'REEL') {
        e.y += 4.8 * dt;
        if (e.y >= e.baseY) {
          e.y = e.baseY;
          e.aiState = 'PATROL';
        }
      }
      if (p.legs) p.legs.rotation.z = Math.sin(STATE.time * 12 + e.x) * 0.14;
      e.mesh.position.set(e.x, e.y, 0);

    } else {
      e.x += e.vx * dt;
      if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
      if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
      e.mesh.position.set(e.x, Math.abs(Math.sin(STATE.time * 6 + e.x)) * 0.14, 0);
    }

    // Player vs Themed Enemy collision
    if (Math.abs(player.x - e.x) < 1.05 && Math.abs((player.y + 0.65) - (e.y + 0.65)) < 1.0) {
      const isStomp = (player.vy < -1.8 && player.y > e.y + 0.45);
      if (player.dashTimer > 0 || player.burstTimer > 0) {
        player.vy = 10.5; player.jumpsLeft = 2; player.airDashLeft = 1;
        AudioFX.hit(); spawnParticles3D(e.x, e.y + 0.6, 16, [0xa855f7, 0xfde047, 0xf97316], 3, 7.5, 0.5);
        handleEnemyDefeated(e);
      } else if (isStomp) {
        if (e.spiky) {
          player.vy = 9.5;
          damagePlayer(1);
          showTip('⚠️ มังกรเต่าหนามมีหนามบนหลัง! ห้ามเหยียบ ให้ยิงโจมตีหรือพุ่งไฟใส่แทน', 2.8);
        } else if (e.kind === 'shell_turtle' && e.aiState !== 'SHELL_SPIN') {
          e.aiState = 'SHELL_SPIN';
          e.vx = (player.x < e.x ? 1 : -1) * 9.5;
          if (p.head) p.head.visible = false;
          if (p.limbs) p.limbs.visible = false;
          player.vy = 11.5; player.jumpsLeft = 2;
          AudioFX.hit();
        } else {
          player.vy = 11.5; player.jumpsLeft = 2; player.airDashLeft = 1;
          AudioFX.hit(); spawnParticles3D(e.x, e.y + 0.6, 16, [0xa855f7, 0xfde047, 0xf97316], 3, 7.5, 0.5);
          handleEnemyDefeated(e);
        }
      } else {
        damagePlayer(1);
      }
    }
  }

  // Enemy Projectiles update & collision
  for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
    const ep = enemyProjectiles[i];
    ep.vy -= (ep.gravity || 0) * dt;
    ep.x += ep.vx * dt;
    ep.y += ep.vy * dt;
    ep.life -= dt;
    ep.mesh.position.set(ep.x, ep.y, 0);
    ep.mesh.rotation.z += dt * 8;
    ep.mesh.rotation.y += dt * 6;

    let remove = ep.life <= 0 || ep.y < -1.5;
    if (!remove && Math.hypot(ep.x - player.x, ep.y - (player.y + 0.72)) < ep.r + 0.55) {
      if (player.dashTimer > 0 || player.burstTimer > 0) {
        spawnParticles3D(ep.x, ep.y, 8, [0xfde047, 0xffffff], 2, 6, 0.35);
      } else {
        damagePlayer(1);
      }
      remove = true;
    }
    if (!remove && Math.random() < 0.55) {
      const eCols = ep.kind === 'fireball' ? [0xff5500, 0xfef08a]
        : (ep.kind === 'solar_arc' ? [0xfacc15, 0xff6b00]
        : (ep.kind === 'chill_breath' ? [0x67e8f9, 0xc084fc]
        : (ep.kind === 'spark_orb' ? [0xfef08a, 0x00e5ff]
        : [0xc084fc, 0xf5f3ff])));
      spawnParticles3D(ep.x, ep.y, 1, eCols, 0.3, 1.8, 0.22);
    }
    if (remove) {
      worldGroup.remove(ep.mesh);
      enemyProjectiles.splice(i, 1);
    }
  }

  // Dash / Burst continuous vivid speed-trail behind hero
  if ((player.dashTimer > 0 || player.burstTimer > 0) && Math.random() < 0.85) {
    const dCols = player.burstTimer > 0 ? [0xfde047, 0xff2a85, 0x00e5ff, 0xffffff] : [0xff6b00, 0xfde047, 0x38bdf8];
    spawnParticles3D(player.x - player.facing * 0.4, player.y + 0.65, 2, dCols, 0.8, 3.5, 0.28);
  }

  // Expanding 3D Impact Shockwave Rings update
  for (let i = impactRings.length - 1; i >= 0; i--) {
    const ir = impactRings[i];
    ir.age += dt;
    const t = Math.min(1, ir.age / ir.dur);
    const curScale = (ir.startR + (ir.endR - ir.startR) * (1 - Math.pow(1 - t, 2))) / Math.max(0.05, ir.startR);
    ir.mesh.scale.set(curScale, curScale, curScale);
    ir.mat.opacity = Math.max(0, 0.92 * (1 - t));
    if (ir.age >= ir.dur) {
      worldGroup.remove(ir.mesh);
      impactRings.splice(i, 1);
    }
  }

  // Mid-Stage Checkpoint Beacon check & animation
  if (checkpoint && !isSpace) {
    checkpoint.beacon.rotation.y += dt * (checkpoint.activated ? 4.5 : 2.0);
    checkpoint.ring.rotation.z += dt * (checkpoint.activated ? 3.5 : 1.4);
    checkpoint.beacon.position.y = 4.25 + Math.sin(STATE.time * 4.5) * 0.16;
    if (!checkpoint.activated && Math.abs(player.x - checkpoint.x) < 1.65 && Math.abs(player.y - checkpoint.y) < 3.5) {
      checkpoint.activated = true;
      checkpoint.flagMat.color.setHex(0x10b981);
      checkpoint.flagMat.emissive.setHex(0x34d399);
      checkpoint.beaconMat.color.setHex(0xfde047);
      checkpoint.beaconMat.emissive.setHex(0xf59e0b);
      checkpoint.ring.material.color.setHex(0xfde047);
      STATE.checkpoint = { active: true, mode: STATE.mode, bossTheme: null, x: checkpoint.x, y: checkpoint.y + 1.8 };
      player.hp = Math.min(player.maxHp, player.hp + 1);
      AudioFX.portal();
      spawnParticles3D(checkpoint.x, checkpoint.y + 2.6, 32, [0xfde047, 0x34d399, 0xf472b6, 0x38bdf8, 0xffffff], 3.5, 10, 0.85);
      showTip('🚩 บันทึกจุดเซฟกลางด่านแล้ว! (+1 ♥) ตายแล้วเกิดใหม่ที่นี่ได้เลย', 3.6);
      updateHUD();
    }
  }

  // Stage X-3 Crystal Shard Collection Puzzle
  if (STATE.portalLockTipCd > 0) STATE.portalLockTipCd -= dt;
  for (const cr of crystals) {
    if (cr.taken) continue;
    cr.gem.rotation.y += dt * 3.2;
    cr.halo.rotation.x += dt * 2.4;
    cr.halo.rotation.y -= dt * 2.0;
    cr.mesh.position.y = cr.y + Math.sin(STATE.time * 4 + cr.id) * 0.25;
    if (Math.hypot(player.x - cr.x, (player.y + 0.7) - cr.y) < 1.35) {
      cr.taken = true;
      cr.mesh.visible = false;
      STATE.crystalsCollected += 1;
      addScoreAndCoins(250);
      STATE.starEnergy = Math.min(100, STATE.starEnergy + 25);
      AudioFX.portal();
      vibrateGamepad(120, 0.4, 0.6);
      spawnParticles3D(cr.x, cr.y, 26, [0xe879f9, 0x67e8f9, 0xfde047, 0xffffff], 3, 9.5, 0.75);
      if (STATE.crystalsCollected >= STATE.crystalsRequired) {
        if (STATE.keysCollected >= STATE.keysRequired) {
          if (portal && portal.locked) {
            portal.locked = false;
            if (portal.sealGroup) portal.sealGroup.visible = false;
          }
          showTip('💎 เก็บ Crystal ครบ 3/3 และปราบจ่าฝูงครบแล้ว! ประตูบอสเปิดออกแล้ว!', 4.2);
        } else {
          showTip('💎 เก็บ Crystal ครบ 3/3 แล้ว! เหลือปราบจ่าฝูงออร่าทองอีก ' + (STATE.keysRequired - STATE.keysCollected) + ' ตัว', 3.6);
        }
      } else {
        showTip('💎 เก็บ Crystal ชิ้นที่ ' + STATE.crystalsCollected + '/3 แล้ว! (เหลืออีก ' + (STATE.crystalsRequired - STATE.crystalsCollected) + ' ชิ้น)', 3.0);
      }
      updateHUD();
    }
  }

  // Portal check -> Every Adventure Stage warps to its Themed 3D Boss!
  if (portal && !isSpace) {
    if (portal.vortexUniforms) portal.vortexUniforms.uTime.value = STATE.time;
    portal.rings.forEach((r, idx) => {
      r.rotation.z += dt * (1.2 + (idx % 3) * 0.35) * (idx % 2 === 0 ? 1 : -1);
      r.rotation.x = Math.sin(STATE.time * 1.8 + idx) * 0.25;
    });
    if (portal.sealGroup && portal.locked) {
      portal.sealGroup.rotation.z = Math.sin(STATE.time * 3.5) * 0.12;
    }
    const dx = player.x - portal.x, dy = (player.y + 0.7) - portal.y;
    if (dx * dx + dy * dy < 2.2 * 2.2) {
      const needKeys = STATE.keysCollected < STATE.keysRequired;
      const needCrys = STATE.crystalsCollected < STATE.crystalsRequired;
      if (portal.locked && (needKeys || needCrys)) {
        if (STATE.portalLockTipCd <= 0) {
          const msgs = [];
          if (needKeys) msgs.push('ปราบจ่าฝูงออร่าทอง ' + STATE.keysCollected + '/' + STATE.keysRequired);
          if (needCrys) msgs.push('เก็บ Crystal ' + STATE.crystalsCollected + '/' + STATE.crystalsRequired);
          const missingCap = needKeys ? enemies.find(e => e.alive && e.isCaptain) : null;
          const missingCry = needCrys ? crystals.find(c => !c.taken) : null;
          const target = missingCap || missingCry;
          const dirHint = target ? (target.x < player.x ? ' ← ย้อนกลับไปทางซ้าย' : '') : '';
          showTip('🔒 ประตูมิติยังล็อกอยู่! ต้อง ' + msgs.join(' และ ') + dirHint, 3.4);
          AudioFX.hurt();
          STATE.portalLockTipCd = 1.6;
        }
        player.vx = -6.5;
        return;
      }
      const stageMeta = {
        PLAY_STAGE1: { next: 'STAGE1', boss: 'BOSS_MUSHROOM', wNum: 1, name: 'ทุ่งเห็ด', icon: '🍄', bossTxt: '👑 ทะลุมิติสู่บอสโลกทุ่งเห็ด 3D! 👑' },
        PLAY_STAGE2: { next: 'STAGE2', boss: 'BOSS_WATER', wNum: 2, name: 'โลกแห่งน้ำ', icon: '🌊', bossTxt: '🌊 ทะลุมิติสู่บอสโลกแห่งน้ำ 3D! 🌊' },
        PLAY_STAGE3: { next: 'STAGE3', boss: 'BOSS_FIRE', wNum: 3, name: 'โลกแห่งไฟ', icon: '🌋', bossTxt: '🌋 ทะลุมิติสู่บอสโลกแห่งไฟ 3D! 🌋' },
        PLAY_STAGE4: { next: 'STAGE4', boss: 'BOSS_THUNDER', wNum: 4, name: 'โลกสายฟ้า', icon: '⚡', bossTxt: '⚡ ทะลุมิติสู่บอสโลกสายฟ้า 3D! ⚡' },
        PLAY_STAGE5: { next: 'STAGE5', boss: 'BOSS_ICE', wNum: 5, name: 'โลกน้ำแข็ง', icon: '❄️', bossTxt: '❄️ ทะลุมิติสู่บอสโลกน้ำแข็ง 3D! ❄️' },
        PLAY_STAGE6: { next: 'STAGE6', boss: 'BOSS_SPACE', wNum: 6, name: 'โลกอวกาศ', icon: '🚀', bossTxt: '🌌 ทะลุมิติสู่บอสใหญ่จักรพรรดิอวกาศ 3D! 🌌' }
      }[STATE.mode];
      if (stageMeta && (STATE.subStage || 1) < 3) {
        STATE.nextStage = stageMeta.next;
        STATE.nextSubStage = (STATE.subStage || 1) + 1;
        warpText.textContent = stageMeta.icon + ' ผ่านด่าน! เข้าสู่ด่าน ' + stageMeta.wNum + '-' + STATE.nextSubStage + ' (' + stageMeta.name + ') ' + stageMeta.icon;
      } else if (stageMeta) {
        STATE.nextStage = stageMeta.boss;
        STATE.nextSubStage = 1;
        warpText.textContent = stageMeta.bossTxt;
      }
      STATE.mode = 'PORTAL_WARP'; STATE.warpTimer = 0; addScoreAndCoins(300);
      AudioFX.portal(); warpOverlay.classList.remove('hidden'); updateHUD();
      return;
    }
  }

  // Ice World: Ambient Snowflakes & Falling Icicles!
  if (isIce) {
    for (const sf of snowFlakes) {
      sf.y -= sf.spd * dt;
      sf.mesh.position.x = sf.x + Math.sin(STATE.time * 2.2 + sf.drift) * 0.6;
      sf.mesh.position.y = sf.y;
      sf.mesh.rotation.y += dt * 2.5;
      if (sf.y < -1) sf.y = 14;
    }
    if (STATE.mode === 'PLAY_STAGE5') {
      STATE.icicleTimer = (STATE.icicleTimer || 1.0) - dt;
      if (STATE.icicleTimer <= 0) {
        STATE.icicleTimer = 1.05 + Math.random() * 0.55;
        const ix = Math.max(2, Math.min(STATE.worldMaxX - 3, player.x + 2.0 + (Math.random() - 0.35) * 11.0));
        spawnIcicle3D(ix, 0.72);
      }
    }
  }
  for (let i = icicles.length - 1; i >= 0; i--) {
    const ic = icicles[i];
    if (ic.warnTimer > 0) {
      ic.warnTimer -= dt;
      ic.mesh.position.x = ic.x + Math.sin(STATE.time * 48) * 0.08;
      ic.warnRing.scale.setScalar(1 + Math.sin(STATE.time * 22) * 0.25);
      if (ic.warnTimer <= 0) {
        ic.warnRing.visible = false;
        ic.vy = -21.5;
      }
    } else {
      ic.vy -= 14.0 * dt;
      ic.y += ic.vy * dt;
      ic.mesh.position.set(ic.x, ic.y, 0);
      ic.mesh.rotation.y += dt * 5;
      if (Math.abs(player.x - ic.x) < 0.75 && Math.abs((player.y + 0.7) - ic.y) < 1.05) {
        damagePlayer(1);
        AudioFX.iceShatter();
        spawnParticles3D(ic.x, ic.y, 16, [0xe0f2fe, 0x38bdf8, 0xffffff], 2.5, 8, 0.5);
        worldGroup.remove(ic.mesh); icicles.splice(i, 1);
        continue;
      }
      if (ic.y <= 0.6) {
        AudioFX.iceShatter();
        spawnParticles3D(ic.x, 0.4, 14, [0xe0f2fe, 0x7dd3fc, 0xffffff], 2, 7.2, 0.45);
        worldGroup.remove(ic.mesh); icicles.splice(i, 1);
      }
    }
  }

  // 5-World Signature Mechanics (delegated to game-worlds.js)
  updateWorldMechanics(dt);

  // Themed 3D Boss AI (delegated to game-worlds.js)
  updateBossAI(dt);

  // Boss Shockwaves
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.x += sw.vx * dt; sw.life -= dt; sw.mesh.position.x = sw.x;
    if (Math.abs(player.x - sw.x) < 1.0 && player.y < 1.0) damagePlayer(1);
    if (sw.life <= 0 || Math.abs(sw.x) > 15) { worldGroup.remove(sw.mesh); shockwaves.splice(i, 1); }
  }

  // Boss Spores / Hydro Orbs / Fireballs / Plasma / Frost Shards
  for (let i = meteors.length - 1; i >= 0; i--) {
    const mt = meteors[i];
    if (mt.vx) mt.x += mt.vx * dt;
    if (mt.gravity) mt.vy -= mt.gravity * dt;
    mt.y += mt.vy * dt;
    mt.mesh.position.set(mt.x, mt.y, 0);
    mt.mesh.rotation.z += dt * 6;
    const dx = player.x - mt.x, dy = (player.y + 0.7) - mt.y;
    if (dx * dx + dy * dy < 1.08 * 1.08) { damagePlayer(1); worldGroup.remove(mt.mesh); meteors.splice(i, 1); continue; }
    if (mt.y <= 0.2 || Math.abs(mt.x) > 15.5) {
      spawnParticles3D(mt.x, Math.max(0.2, mt.y), 8, [mt.color || 0xef4444, 0xfde047], 2, 5, 0.4);
      worldGroup.remove(mt.mesh); meteors.splice(i, 1);
    }
  }

  // Smooth 2.5D Side-Scroll Camera Tracking (auto-widens on portrait mobile)
  const targetCamX = isSpace ? player.x * (portraitZoom > 1.1 ? 0.12 : 0.22) : Math.max(4, Math.min(STATE.worldMaxX - 6, player.x + (portraitZoom > 1.1 ? 2.2 : 2.8)));
  const targetCamY = (isSpace ? 4.8 : Math.max(3.8, player.y * 0.42 + 3.6)) + portraitYOffset;
  const targetCamZ = (isSpace ? 18.8 : 16.0) * portraitZoom;
  camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 6.5);
  camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 5.0);
  camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * 4.0);

  let sx = 0, sy = 0;
  if (STATE.shakeTime > 0) { sx = (Math.random() - 0.5) * STATE.shakeMag * 2; sy = (Math.random() - 0.5) * STATE.shakeMag * 2; }
  camera.lookAt(camera.position.x + sx, camera.position.y - 1.3 - portraitYOffset * 0.25 + sy, 0);

  HeroTrail3D.update(dt, player, heroMesh.visible && isPlayableMode());
  updateParallaxBackdrop(dt, camera.position.x, camera.position.y, STATE.time);

  dirLight.position.set(camera.position.x + 12, 22, 16);
  dirLight.target.position.set(camera.position.x, 0, 0);
}

let _fpsFrames = 0;
let _fpsLast = 0;
const _hudFpsEl = document.getElementById('hud-fps');

function animate(ts) {
  rafId = requestAnimationFrame(animate);
  if (!lastTime) { lastTime = ts; _fpsLast = ts; }
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTime) / 1000));
  lastTime = ts;
  _fpsFrames++;
  if (ts - _fpsLast >= 500) {
    const fps = Math.round((_fpsFrames * 1000) / (ts - _fpsLast));
    if (_hudFpsEl) _hudFpsEl.textContent = fps + ' FPS';
    _fpsFrames = 0;
    _fpsLast = ts;
  }
  try {
    pollGamepad();
    update(dt);
    renderGameFrame();
  } catch (err) {
    console.error('[GameLoop Error]', err);
  }
}

// --- Controls & Events ---
const elLeft = document.getElementById('ctrl-left');
const elRight = document.getElementById('ctrl-right');
const elJump = document.getElementById('ctrl-jump');
const elDash = document.getElementById('ctrl-dash');
const elStar = document.getElementById('ctrl-star');

function flashBtn(el, on) {
  if (!el) return;
  if (on) el.classList.add('is-pressed'); else el.classList.remove('is-pressed');
}

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.left = true; flashBtn(elLeft, true); }
  if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.right = true; flashBtn(elRight, true); }
  if ((e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') && !e.repeat) { flashBtn(elJump, true); doJump(); }
  if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyZ') && !e.repeat) { flashBtn(elDash, true); doDash(); }
  if ((e.code === 'KeyX' || e.code === 'KeyJ') && !e.repeat) { flashBtn(elStar, true); doStarThrow(); }
  if ((e.code === 'KeyE' || e.code === 'KeyK') && !e.repeat) { flashBtn(btnBurst, true); doStarlightBurst(); }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.left = false; flashBtn(elLeft, false); }
  if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.right = false; flashBtn(elRight, false); }
  if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') { flashBtn(elJump, false); releaseJump(); }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyZ') flashBtn(elDash, false);
  if (e.code === 'KeyX' || e.code === 'KeyJ') flashBtn(elStar, false);
  if (e.code === 'KeyE' || e.code === 'KeyK') flashBtn(btnBurst, false);
});

function bindHold(el, prop) {
  const down = (e) => { e.preventDefault(); AudioFX.init(); keys[prop] = true; flashBtn(el, true); };
  const up = (e) => { e.preventDefault(); keys[prop] = false; flashBtn(el, false); };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointerleave', up);
  el.addEventListener('pointercancel', up);
}

bindHold(elLeft, 'left');
bindHold(elRight, 'right');

elJump.addEventListener('pointerdown', (e) => { e.preventDefault(); flashBtn(elJump, true); doJump(); });
const jumpUp = (e) => { e.preventDefault(); flashBtn(elJump, false); releaseJump(); };
elJump.addEventListener('pointerup', jumpUp);
elJump.addEventListener('pointerleave', jumpUp);
elJump.addEventListener('pointercancel', jumpUp);

elDash.addEventListener('pointerdown', (e) => { e.preventDefault(); flashBtn(elDash, true); doDash(); });
elDash.addEventListener('pointerup', () => flashBtn(elDash, false));
elDash.addEventListener('pointerleave', () => flashBtn(elDash, false));

elStar.addEventListener('pointerdown', (e) => { e.preventDefault(); flashBtn(elStar, true); doStarThrow(); });
elStar.addEventListener('pointerup', () => flashBtn(elStar, false));
elStar.addEventListener('pointerleave', () => flashBtn(elStar, false));

btnBurst.addEventListener('pointerdown', (e) => { e.preventDefault(); flashBtn(btnBurst, true); doStarlightBurst(); });
btnBurst.addEventListener('pointerup', () => flashBtn(btnBurst, false));
btnBurst.addEventListener('pointerleave', () => flashBtn(btnBurst, false));

document.getElementById('btn-start').addEventListener('click', () => startNewGame('STAGE1'));
document.getElementById('btn-start-stage2').addEventListener('click', () => startNewGame('STAGE2'));
document.getElementById('btn-start-stage3').addEventListener('click', () => startNewGame('STAGE3'));
document.getElementById('btn-start-stage4').addEventListener('click', () => startNewGame('STAGE4'));
document.getElementById('btn-start-stage5').addEventListener('click', () => startNewGame('STAGE5'));
document.getElementById('btn-start-stage6').addEventListener('click', () => startNewGame('STAGE6'));
document.getElementById('btn-start-boss').addEventListener('click', () => startNewGame('BOSS'));
document.getElementById('btn-retry').addEventListener('click', respawnFromCheckpoint);
document.getElementById('btn-retry-stage1').addEventListener('click', () => startNewGame('STAGE1'));
document.getElementById('btn-play-again').addEventListener('click', () => {
  overlayVictory.classList.add('hidden');
  renderDifficultyUI();
  overlayTitle.classList.remove('hidden');
  STATE.mode = 'TITLE';
});
document.getElementById('btn-restart-top').addEventListener('click', () => startNewGame('STAGE1'));
const btnMenuTop = document.getElementById('btn-menu-top');
if (btnMenuTop) btnMenuTop.addEventListener('click', returnToTitleMenu);
const btnGameOverMenu = document.getElementById('btn-gameover-menu');
if (btnGameOverMenu) btnGameOverMenu.addEventListener('click', returnToTitleMenu);

btnMute.addEventListener('click', () => {
  AudioFX.init();
  AudioFX.muted = !AudioFX.muted;
  btnMute.innerHTML = AudioFX.muted ? '🔇<span class="hidden sm:inline"> ปิดเสียง</span>' : '🔊<span class="hidden sm:inline"> เสียง</span>';
  if (AudioFX.muted) AudioFX.stopBGM();
  else if (isPlayableMode()) {
    const isBoss = STATE.mode === 'PLAY_BOSS';
    const curTheme = isBoss ? STATE.bossTheme : (STATE.mode === 'PLAY_STAGE2' ? 'WATER' : (STATE.mode === 'PLAY_STAGE3' ? 'FIRE' : (STATE.mode === 'PLAY_STAGE4' ? 'THUNDER' : (STATE.mode === 'PLAY_STAGE5' ? 'ICE' : (STATE.mode === 'PLAY_STAGE6' ? 'SPACE' : 'MUSHROOM')))));
    AudioFX.bgmKey = null;
    AudioFX.playBGM(curTheme, isBoss);
  }
});

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));

// --- Intro Video Trailer Controller (./trailer.mp4) ---
const overlayIntro = document.getElementById('overlay-intro');
const introVideo = document.getElementById('intro-video');
const btnIntroSound = document.getElementById('btn-intro-sound');
const btnIntroSkip = document.getElementById('btn-intro-skip');
const btnIntroPlay = document.getElementById('btn-intro-play');
const introProgressBar = document.getElementById('intro-progress-bar');
const btnWatchTrailer = document.getElementById('btn-watch-trailer');
const trailerFileInput = document.getElementById('trailer-file-input');

const TRAILER_URL = './trailer.mp4';
let trailerAvailable = false;
let trailerManualMode = false;
let introDismissed = false;
let introSafetyTimer = null;
let localTrailerObjectUrl = null;

function updateIntroSoundLabel() {
  btnIntroSound.textContent = introVideo.muted ? '🔊 แตะเพื่อเปิดเสียง' : '🔊 เปิดเสียงแล้ว';
}

function closeIntroTrailer(immediate = false) {
  if (introDismissed && overlayIntro.classList.contains('hidden')) return;
  introDismissed = true;
  trailerManualMode = false;
  if (introSafetyTimer) {
    clearTimeout(introSafetyTimer);
    introSafetyTimer = null;
  }
  try { introVideo.pause(); } catch (_) {}
  if (immediate) {
    overlayIntro.classList.add('hidden');
    overlayIntro.style.opacity = '1';
    return;
  }
  overlayIntro.style.opacity = '0';
  setTimeout(() => {
    overlayIntro.classList.add('hidden');
    overlayIntro.style.opacity = '1';
  }, 420);
}

function openIntroTrailer(startMuted = true, isManual = false) {
  introDismissed = false;
  trailerManualMode = isManual;
  btnIntroPlay.classList.add('hidden');
  introProgressBar.style.width = '0%';

  const targetSrc = localTrailerObjectUrl || TRAILER_URL;
  if (!introVideo.getAttribute('src') || introVideo.error) {
    introVideo.src = targetSrc;
    try { introVideo.load(); } catch (_) {}
  } else if (introVideo.readyState === 0) {
    try { introVideo.load(); } catch (_) {}
  }

  try {
    if (introVideo.readyState >= 1) introVideo.currentTime = 0;
  } catch (_) {}

  introVideo.muted = startMuted;
  updateIntroSoundLabel();
  overlayIntro.style.opacity = '1';
  overlayIntro.classList.remove('hidden');

  const playPromise = introVideo.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      if (!introDismissed) btnIntroPlay.classList.remove('hidden');
    });
  }
}

introVideo.addEventListener('loadeddata', () => {
  trailerAvailable = true;
  if (introSafetyTimer) {
    clearTimeout(introSafetyTimer);
    introSafetyTimer = null;
  }
});

introVideo.addEventListener('timeupdate', () => {
  if (introVideo.duration && isFinite(introVideo.duration)) {
    const pct = Math.min(100, (introVideo.currentTime / introVideo.duration) * 100);
    introProgressBar.style.width = pct.toFixed(1) + '%';
  }
});

introVideo.addEventListener('ended', () => closeIntroTrailer(false));

introVideo.addEventListener('error', () => {
  const wasManual = trailerManualMode;
  trailerAvailable = false;
  closeIntroTrailer(true);
  if (wasManual && !localTrailerObjectUrl && trailerFileInput) {
    trailerFileInput.click();
  }
});

btnIntroSound.addEventListener('click', () => {
  introVideo.muted = !introVideo.muted;
  updateIntroSoundLabel();
  if (introVideo.paused) {
    introVideo.play().catch(() => {});
  }
});

btnIntroPlay.addEventListener('click', () => {
  btnIntroPlay.classList.add('hidden');
  introVideo.muted = false;
  updateIntroSoundLabel();
  introVideo.play().catch(() => {});
});

btnIntroSkip.addEventListener('click', () => closeIntroTrailer(false));

window.addEventListener('keydown', (e) => {
  if (!overlayIntro.classList.contains('hidden')) {
    if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      closeIntroTrailer(false);
    }
  }
});

btnWatchTrailer.addEventListener('click', () => {
  if (introSafetyTimer) {
    clearTimeout(introSafetyTimer);
    introSafetyTimer = null;
  }
  openIntroTrailer(false, true);
});

trailerFileInput.addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  if (localTrailerObjectUrl) URL.revokeObjectURL(localTrailerObjectUrl);
  localTrailerObjectUrl = URL.createObjectURL(file);
  introVideo.src = localTrailerObjectUrl;
  trailerAvailable = true;
  openIntroTrailer(false, true);
});

function initIntroTrailer() {
  introVideo.src = TRAILER_URL;
  openIntroTrailer(true, false);
  introSafetyTimer = setTimeout(() => {
    if (!trailerAvailable && !trailerManualMode && introVideo.readyState < 2) {
      closeIntroTrailer(true);
    }
  }, 6000);
}

// --- Ending Cutscene Video Controller (./ending.mp4) ---
const overlayEnding = document.getElementById('overlay-ending');
const endingVideo = document.getElementById('ending-video');
const btnEndingSound = document.getElementById('btn-ending-sound');
const btnEndingSkip = document.getElementById('btn-ending-skip');
const btnEndingPlay = document.getElementById('btn-ending-play');
const endingProgressBar = document.getElementById('ending-progress-bar');
const btnWatchEnding = document.getElementById('btn-watch-ending');
const endingFileInput = document.getElementById('ending-file-input');

const ENDING_URL = './ending.mp4';
let endingAvailable = false;
let endingManualMode = false;
let endingDismissed = false;
let endingSafetyTimer = null;
let localEndingObjectUrl = null;

function showVictoryOverlay() {
  overlayVictory.classList.remove('hidden');
  victoryTitleBox.classList.remove('float-title-anim');
  void victoryTitleBox.offsetWidth;
  victoryTitleBox.classList.add('float-title-anim');
}

function updateEndingSoundLabel() {
  if (!btnEndingSound) return;
  btnEndingSound.textContent = endingVideo.muted ? '🔇 แตะเพื่อเปิดเสียง' : '🔊 เปิดเสียงแล้ว';
}

function closeEndingVideo(immediate = false) {
  if (endingDismissed && overlayEnding.classList.contains('hidden')) return;
  endingDismissed = true;
  endingManualMode = false;
  if (endingSafetyTimer) {
    clearTimeout(endingSafetyTimer);
    endingSafetyTimer = null;
  }
  try { endingVideo.pause(); } catch (_) {}
  const finish = () => {
    overlayEnding.classList.add('hidden');
    overlayEnding.style.opacity = '1';
    showVictoryOverlay();
  };
  if (immediate) {
    finish();
    return;
  }
  overlayEnding.style.opacity = '0';
  setTimeout(finish, 420);
}

function openEndingVideo(startMuted = false, isManual = false) {
  if (!overlayEnding || !endingVideo) {
    showVictoryOverlay();
    return;
  }
  endingDismissed = false;
  endingManualMode = isManual;
  btnEndingPlay.classList.add('hidden');
  endingProgressBar.style.width = '0%';

  const targetSrc = localEndingObjectUrl || ENDING_URL;
  if (!endingVideo.getAttribute('src') || endingVideo.error) {
    endingVideo.src = targetSrc;
    try { endingVideo.load(); } catch (_) {}
  } else if (endingVideo.readyState === 0) {
    try { endingVideo.load(); } catch (_) {}
  }

  try {
    if (endingVideo.readyState >= 1) endingVideo.currentTime = 0;
  } catch (_) {}

  endingVideo.muted = startMuted || AudioFX.muted;
  updateEndingSoundLabel();
  overlayVictory.classList.add('hidden');
  overlayEnding.style.opacity = '1';
  overlayEnding.classList.remove('hidden');

  if (endingSafetyTimer) clearTimeout(endingSafetyTimer);
  if (!isManual) {
    endingSafetyTimer = setTimeout(() => {
      if (!endingAvailable && !endingManualMode && endingVideo.readyState < 2) {
        closeEndingVideo(true);
      }
    }, 6000);
  }

  const playPromise = endingVideo.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      if (!endingDismissed) {
        endingVideo.muted = true;
        updateEndingSoundLabel();
        endingVideo.play().catch(() => {
          if (!endingDismissed) btnEndingPlay.classList.remove('hidden');
        });
      }
    });
  }
}

if (endingVideo) {
  endingVideo.addEventListener('loadeddata', () => {
    endingAvailable = true;
    if (endingSafetyTimer) {
      clearTimeout(endingSafetyTimer);
      endingSafetyTimer = null;
    }
  });

  endingVideo.addEventListener('timeupdate', () => {
    if (endingVideo.duration && isFinite(endingVideo.duration)) {
      const pct = Math.min(100, (endingVideo.currentTime / endingVideo.duration) * 100);
      endingProgressBar.style.width = pct.toFixed(1) + '%';
    }
  });

  endingVideo.addEventListener('ended', () => closeEndingVideo(false));

  endingVideo.addEventListener('error', () => {
    const wasManual = endingManualMode;
    endingAvailable = false;
    closeEndingVideo(true);
    if (wasManual && !localEndingObjectUrl && endingFileInput) {
      endingFileInput.click();
    }
  });
}

if (btnEndingSound) {
  btnEndingSound.addEventListener('click', () => {
    endingVideo.muted = !endingVideo.muted;
    updateEndingSoundLabel();
    if (endingVideo.paused) endingVideo.play().catch(() => {});
  });
}

if (btnEndingPlay) {
  btnEndingPlay.addEventListener('click', () => {
    btnEndingPlay.classList.add('hidden');
    endingVideo.muted = false;
    updateEndingSoundLabel();
    endingVideo.play().catch(() => {});
  });
}

if (btnEndingSkip) {
  btnEndingSkip.addEventListener('click', () => closeEndingVideo(false));
}

window.addEventListener('keydown', (e) => {
  if (overlayEnding && !overlayEnding.classList.contains('hidden')) {
    if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      closeEndingVideo(false);
    }
  }
});

if (btnWatchEnding) {
  btnWatchEnding.addEventListener('click', () => {
    if (endingSafetyTimer) {
      clearTimeout(endingSafetyTimer);
      endingSafetyTimer = null;
    }
    openEndingVideo(false, true);
  });
}

if (endingFileInput) {
  endingFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (localEndingObjectUrl) URL.revokeObjectURL(localEndingObjectUrl);
    localEndingObjectUrl = URL.createObjectURL(file);
    endingVideo.src = localEndingObjectUrl;
    endingAvailable = true;
    openEndingVideo(false, true);
  });
}

// ============================================================
// Nintendo Switch Pro Controller (Bluetooth) — HTML5 Gamepad API
// ============================================================
const hudGamepad = document.getElementById('hud-gamepad');
const gpState = {
  connected: false,
  index: null,
  left: false,
  right: false,
  prevJump: false,
  prevDash: false,
  prevBurst: false,
  prevPlus: false,
  prevMinus: false
};

function getActiveGamepad() {
  if (!navigator.getGamepads) return null;
  const pads = navigator.getGamepads();
  if (!pads) return null;
  if (gpState.index !== null && pads[gpState.index] && pads[gpState.index].connected) {
    return pads[gpState.index];
  }
  for (let i = 0; i < pads.length; i++) {
    if (pads[i] && pads[i].connected) {
      gpState.index = i;
      return pads[i];
    }
  }
  return null;
}

function vibrateGamepad(duration = 140, weak = 0.4, strong = 0.7) {
  const gp = getActiveGamepad();
  if (!gp) return;
  try {
    if (gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
      gp.vibrationActuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration,
        weakMagnitude: weak,
        strongMagnitude: strong
      }).catch(() => {});
    }
  } catch (_) {}
}

function updateGamepadBadge(connected, idText = '') {
  gpState.connected = connected;
  if (!hudGamepad) return;
  if (connected) {
    const isNintendo = /nintendo|pro controller|joy-con|057e/i.test(idText);
    hudGamepad.textContent = isNintendo ? '🎮 Pro Controller' : '🎮 Gamepad';
    hudGamepad.classList.remove('hidden');
  } else {
    hudGamepad.classList.add('hidden');
  }
}

window.addEventListener('gamepadconnected', (e) => {
  gpState.index = e.gamepad.index;
  updateGamepadBadge(true, e.gamepad.id || '');
  vibrateGamepad(120, 0.35, 0.5);
  showTip('🎮 เชื่อมต่อจอย Bluetooth แล้ว! (B/A โดด • Y/X โจมตี • R/ZR พุ่ง • L/ZL ท่าไม้ตาย • + เริ่ม • - ร้านค้า)', 4.5);
});

window.addEventListener('gamepaddisconnected', (e) => {
  if (gpState.index === e.gamepad.index) {
    gpState.index = null;
    gpState.left = false;
    gpState.right = false;
    updateGamepadBadge(false);
    showTip('🎮 ยกเลิกการเชื่อมต่อจอยแล้ว', 2.2);
  }
});

function pollGamepad() {
  const gp = getActiveGamepad();
  if (!gp) {
    if (gpState.connected) {
      gpState.left = false;
      gpState.right = false;
      updateGamepadBadge(false);
    }
    return;
  }
  if (!gpState.connected) updateGamepadBadge(true, gp.id || '');

  const btn = (idx) => !!(gp.buttons && gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.45));
  const ax0 = (gp.axes && gp.axes.length > 0) ? gp.axes[0] : 0;

  const wantLeft = ax0 < -0.26 || btn(14);
  const wantRight = ax0 > 0.26 || btn(15);
  gpState.left = wantLeft;
  gpState.right = wantRight;
  if (elLeft) flashBtn(elLeft, keys.left || gpState.left);
  if (elRight) flashBtn(elRight, keys.right || gpState.right);

  const jumpNow = btn(0) || btn(1);
  const atkNow = btn(2) || btn(3);
  const dashNow = btn(5) || btn(7);
  const burstNow = btn(4) || btn(6);
  const plusNow = btn(9);
  const minusNow = btn(8);

  if (overlayIntro && !overlayIntro.classList.contains('hidden')) {
    if ((plusNow && !gpState.prevPlus) || (jumpNow && !gpState.prevJump)) {
      closeIntroTrailer(false);
    }
    gpState.prevJump = jumpNow;
    gpState.prevPlus = plusNow;
    gpState.prevMinus = minusNow;
    return;
  }

  if (overlayEnding && !overlayEnding.classList.contains('hidden')) {
    if ((plusNow && !gpState.prevPlus) || (jumpNow && !gpState.prevJump)) {
      closeEndingVideo(false);
    }
    gpState.prevJump = jumpNow;
    gpState.prevPlus = plusNow;
    gpState.prevMinus = minusNow;
    return;
  }

  if (minusNow && !gpState.prevMinus) {
    if (overlayShop.classList.contains('hidden')) openShop();
    else closeShop();
  }

  if (plusNow && !gpState.prevPlus) {
    if (!overlayShop.classList.contains('hidden')) {
      closeShop();
    } else if (!overlayTitle.classList.contains('hidden')) {
      startNewGame('STAGE1');
    } else if (!overlayGameOver.classList.contains('hidden')) {
      respawnFromCheckpoint();
    } else if (!overlayVictory.classList.contains('hidden')) {
      startNewGame('STAGE1');
    }
  }

  if (typeof RPG !== 'undefined' && RPG.active && overlayShop.classList.contains('hidden')) {
    handleRpgGamepad(btn, wantLeft, wantRight);
    gpState.prevJump = jumpNow;
    gpState.prevDash = dashNow;
    gpState.prevBurst = burstNow;
    gpState.prevPlus = plusNow;
    gpState.prevMinus = minusNow;
    return;
  }

  if (isPlayableMode() && overlayShop.classList.contains('hidden')) {
    if (jumpNow && !gpState.prevJump) {
      if (elJump) flashBtn(elJump, true);
      doJump();
    } else if (!jumpNow && gpState.prevJump) {
      if (elJump) flashBtn(elJump, false);
      releaseJump();
    }

    if (atkNow) {
      if (elStar) flashBtn(elStar, true);
      doStarThrow();
    } else if (elStar) {
      flashBtn(elStar, false);
    }

    if (dashNow && !gpState.prevDash) {
      if (elDash) flashBtn(elDash, true);
      doDash();
    } else if (!dashNow && gpState.prevDash && elDash) {
      flashBtn(elDash, false);
    }

    if (burstNow && !gpState.prevBurst) {
      if (btnBurst) flashBtn(btnBurst, true);
      doStarlightBurst();
    } else if (!burstNow && gpState.prevBurst && btnBurst) {
      flashBtn(btnBurst, false);
    }
  }

  gpState.prevJump = jumpNow;
  gpState.prevDash = dashNow;
  gpState.prevBurst = burstNow;
  gpState.prevPlus = plusNow;
  gpState.prevMinus = minusNow;
}

window.onload = () => {
  if (typeof applyPerformanceProfile === 'function') {
    applyPerformanceProfile((shopData && shopData.perfMode) || 'HIGH_FPS');
  }
  const btnPerfMode = document.getElementById('btn-perf-mode');
  if (btnPerfMode) {
    btnPerfMode.addEventListener('click', () => {
      AudioFX.init();
      AudioFX.coin();
      shopData.perfMode = (shopData.perfMode === 'HIGH_RES') ? 'HIGH_FPS' : 'HIGH_RES';
      saveShopData();
      applyPerformanceProfile(shopData.perfMode);
      showTip(shopData.perfMode === 'HIGH_FPS' ? '⚡ เปิดโหมดลื่นมาก (High FPS) แล้ว!' : '✨ เปิดโหมดภาพคมชัด (HD) แล้ว!', 2.0);
    });
  }
  const btnResetSave = document.getElementById('btn-reset-save');
  if (btnResetSave) {
    btnResetSave.addEventListener('click', () => {
      AudioFX.init();
      if (typeof resetAllGameProgress === 'function') resetAllGameProgress();
    });
  }
  handleResize();
  renderDifficultyUI();
  setupStage1(false);
  STATE.mode = 'TITLE';
  updateAttackButtonLabel();
  updateHUD();
  if (rafId) cancelAnimationFrame(rafId);
  lastTime = 0;
  rafId = requestAnimationFrame(animate);
  const previewStage = new URLSearchParams(window.location.search).get('stage');
  if (previewStage === 'BOSS_STONE') {
    const introOv = document.getElementById('overlay-intro');
    if (introOv) introOv.classList.add('hidden');
    startNewGame('BOSS_STONE');
    STATE.difficulty = 'HARDCORE';
    STATE.lives = 1;
    STATE.maxLives = 1;
    updateHUD();
  } else {
    initIntroTrailer();
  }
};