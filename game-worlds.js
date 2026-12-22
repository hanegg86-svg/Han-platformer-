// ============================================================
// Fire & Star Adventure Space — Module 2: Worlds, Stages & 5-Boss AI
// ============================================================
'use strict';

const STATE = {
  mode: 'TITLE', // TITLE | PLAY_STAGE1 | PLAY_STAGE2 | PLAY_STAGE3 | PLAY_STAGE4 | PORTAL_WARP | PLAY_BOSS | EXPLOSION_FINALE | GAMEOVER
  nextStage: 'BOSS_MUSHROOM',
  bossTheme: 'MUSHROOM',
  subStage: 1,
  difficulty: shopData.selectedDiff || 'NORMAL',
  lives: 3,
  maxLives: 3,
  crystalsCollected: 0,
  crystalsRequired: 0,
  keysCollected: 0,
  keysRequired: 0,
  portalLockTipCd: 0,
  spaceMeteorTimer: 1.2,
  checkpoint: { active: false, mode: 'PLAY_STAGE1', bossTheme: null, x: 0, y: 2.0 },
  bossClearTimer: 0,
  score: 0,
  starEnergy: 35,
  time: 0,
  warpTimer: 0,
  finaleTimer: 0,
  shakeTime: 0,
  shakeMag: 0,
  tipTimer: 0,
  geyserSfxCd: 0,
  lavaSpawnTimer: 0,
  lightningTimer: 0,
  lightningFlash: 0,
  worldMaxX: 112
};

const keys = { left: false, right: false };
let rafId = null;
let lastTime = 0;

let heroMesh = createHero3D(shopData.selected);
scene.add(heroMesh);

function equipHeroMesh(charId) {
  const prevPos = heroMesh.position.clone();
  const prevRotY = heroMesh.rotation.y;
  const prevVis = heroMesh.visible;
  scene.remove(heroMesh);
  heroMesh = createHero3D(charId);
  heroMesh.position.copy(prevPos);
  heroMesh.rotation.y = prevRotY;
  heroMesh.visible = prevVis;
  scene.add(heroMesh);
  updateAttackButtonLabel();
}

const player = {
  x: 0, y: 1.5, w: 1.1, h: 1.35,
  vx: 0, vy: 0, facing: 1,
  hp: 5, maxHp: 5,
  onGround: false, coyoteTimer: 0, jumpBufferTimer: 0, jumpsLeft: 2, airDashLeft: 1,
  dashTimer: 0, dashCooldown: 0, starCooldown: 0, invulnTimer: 0, burstTimer: 0,
  trappedBubble: 0, frozenHits: 0, shieldTipCd: 0,
  squashX: 1, squashY: 1
};

let platforms = [];
let springs = [];
let geysers = [];
let coins = [];
let enemies = [];
let portal = null;
let checkpoint = null;
let projectiles = [];
let particles = [];
let shockwaves = [];
let meteors = [];
let lavaRocks = [];
let icicles = [];
let snowFlakes = [];
let bounceMushrooms = [];
let poisonMushrooms = [];
let leapingFish = [];
let fireUpdrafts = [];
let teslaCoils = [];
let snowRollers = [];
let diagonalMeteors = [];
let meteorBlasts = [];
let crystals = [];
let bossBubbles = [];
let bossLavaMesh = null;
let bossPoisonMesh = null;
let bossShieldMesh = null;
let bossTeslaBeams = [];
let enemyProjectiles = [];
let impactRings = [];
let lightningStrikes = [];
let electricWaves = [];
let boss = null;

function clearWorld() {
  while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
  platforms = []; springs = []; geysers = []; coins = []; enemies = [];
  portal = null; checkpoint = null; projectiles = []; particles = []; shockwaves = [];
  meteors = []; lavaRocks = []; icicles = []; snowFlakes = []; lightningStrikes = []; electricWaves = [];
  bounceMushrooms = []; poisonMushrooms = []; leapingFish = []; fireUpdrafts = []; teslaCoils = []; snowRollers = [];
  diagonalMeteors = []; meteorBlasts = []; crystals = [];
  bossBubbles = []; bossLavaMesh = null; bossPoisonMesh = null; bossShieldMesh = null; bossTeslaBeams = [];
  enemyProjectiles = [];
  impactRings = [];
  boss = null;
  if (typeof exitRpgBossBattle === 'function') exitRpgBossBattle();
  lightningFlashEl.classList.add('hidden');
}

function showTip(text, dur = 4.5) {
  STATE.tipTimer = dur;
  tipBanner.textContent = text;
  tipBanner.classList.remove('hidden');
}

function addShake(t, m) {
  STATE.shakeTime = Math.max(STATE.shakeTime, t);
  STATE.shakeMag = Math.max(STATE.shakeMag, m);
}

function spawnParticles3D(x, y, count, colors, spdMin = 2.5, spdMax = 8.5, lifeMax = 0.65) {
  for (let i = 0; i < count; i++) {
    const col = colors[Math.floor(Math.random() * colors.length)];
    const useStar = (i % 2 === 0);
    const mat = new THREE.SpriteMaterial({
      map: useStar ? vfxTextures.star : vfxTextures.glow,
      color: col,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const mesh = new THREE.Sprite(mat);
    const baseScale = useStar ? (0.42 + Math.random() * 0.34) : (0.34 + Math.random() * 0.32);
    mesh.scale.set(baseScale, baseScale, 1);
    mesh.position.set(x, y, 0.25 + (Math.random() - 0.5) * 0.7);
    worldGroup.add(mesh);
    const a = Math.random() * Math.PI * 2;
    const spd = spdMin + Math.random() * (spdMax - spdMin);
    const life = 0.28 + Math.random() * Math.max(0.1, lifeMax - 0.28);
    particles.push({ mesh, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd + 1.6, vz: (Math.random() - 0.5) * 3.0, life, maxLife: life, baseScale });
  }
}

function addPlatform3D(x, y, w, h, kind) {
  const g = new THREE.Group();
  const isGround = kind.endsWith('ground') || kind === 'grass';
  const depth = isGround ? 4.6 : 2.6;
  if (kind === 'grass') {
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.45, depth), new THREE.MeshStandardMaterial({ map: texDirt, roughness: 0.82 }));
    dirt.position.set(x + w / 2, y - h / 2 - 0.22, 0); dirt.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.54, depth + 0.18), new THREE.MeshStandardMaterial({ map: texGrass, roughness: 0.48 }));
    top.position.set(x + w / 2, y - 0.24, 0); top.receiveShadow = true;
    g.add(dirt, top);
    const flowerCols = [0xfef08a, 0xf472b6, 0x38bdf8, 0xffffff];
    const grassSpMat = new THREE.SpriteMaterial({ map: vfxTextures.grass, transparent: true, depthWrite: false });
    for (let fx = x + 1.1; fx < x + w - 0.8; fx += 2.6) {
      const tuft = new THREE.Sprite(grassSpMat);
      tuft.scale.set(1.15, 0.92, 1);
      tuft.position.set(fx, y + 0.34, 1.95);
      g.add(tuft);
      const backTuft = new THREE.Sprite(grassSpMat);
      backTuft.scale.set(1.3, 1.05, 1);
      backTuft.position.set(fx + 0.9, y + 0.38, -1.75);
      g.add(backTuft);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshBasicMaterial({ color: flowerCols[Math.floor(Math.abs(fx)) % 4], toneMapped: false }));
      fl.position.set(fx + 0.45, y + 0.16, 2.05); g.add(fl);
    }
  } else if (kind === 'brick') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ map: texBrick, roughness: 0.35, metalness: 0.12 }));
    box.position.set(x + w / 2, y - h / 2, 0); box.castShadow = true; box.receiveShadow = true; g.add(box);
  } else if (kind === 'mushroom') {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ map: texMush, roughness: 0.28 }));
    cap.position.set(x + w / 2, y - h / 2, 0); cap.castShadow = true; cap.receiveShadow = true; g.add(cap);
  } else if (kind === 'coral-ground') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.45, depth), new THREE.MeshStandardMaterial({ color: 0x134e4a, roughness: 0.75 }));
    base.position.set(x + w / 2, y - h / 2 - 0.22, 0); base.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.5, depth + 0.16), new THREE.MeshStandardMaterial({ color: 0x14b8a6, emissive: 0x0d9488, emissiveIntensity: 0.25, roughness: 0.4 }));
    top.position.set(x + w / 2, y - 0.22, 0); top.receiveShadow = true;
    g.add(base, top);
  } else if (kind === 'aqua-stone') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ map: texAqua, emissive: 0x0369a1, emissiveIntensity: 0.3, roughness: 0.2, metalness: 0.2 }));
    box.position.set(x + w / 2, y - h / 2, 0); box.castShadow = true; box.receiveShadow = true; g.add(box);
  } else if (kind === 'obsidian-ground') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.4, depth), new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.8 }));
    base.position.set(x + w / 2, y - h / 2 - 0.2, 0); base.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.45, depth + 0.16), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xb91c1c, emissiveIntensity: 0.45, roughness: 0.4 }));
    top.position.set(x + w / 2, y - 0.2, 0); top.receiveShadow = true;
    g.add(base, top);
  } else if (kind === 'magma-bridge') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ map: texMagma, emissive: 0x9a3412, emissiveIntensity: 0.4, roughness: 0.35 }));
    box.position.set(x + w / 2, y - h / 2, 0); box.castShadow = true; box.receiveShadow = true; g.add(box);
  } else if (kind === 'storm-ground') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.4, depth), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.3 }));
    base.position.set(x + w / 2, y - h / 2 - 0.2, 0); base.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.45, depth + 0.16), new THREE.MeshStandardMaterial({ color: 0x334155, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.4 }));
    top.position.set(x + w / 2, y - 0.2, 0); top.receiveShadow = true;
    g.add(base, top);
  } else if (kind === 'volt-platform') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ map: texVolt, emissive: 0x0369a1, emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.35 }));
    box.position.set(x + w / 2, y - h / 2, 0); box.castShadow = true; box.receiveShadow = true; g.add(box);
  } else if (kind === 'ice-ground') {
    const deep = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.5, depth), new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.35, metalness: 0.15 }));
    deep.position.set(x + w / 2, y - h / 2 - 0.25, 0); deep.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.56, depth + 0.1), new THREE.MeshStandardMaterial({ map: texIce, emissive: 0x38bdf8, emissiveIntensity: 0.18, roughness: 0.08, metalness: 0.25 }));
    top.position.set(x + w / 2, y - 0.26, 0); top.receiveShadow = true;
    g.add(deep, top);
  } else if (kind === 'ice-platform') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ map: texIce, emissive: 0x7dd3fc, emissiveIntensity: 0.22, roughness: 0.08, metalness: 0.28 }));
    box.position.set(x + w / 2, y - h / 2, 0); box.castShadow = true; box.receiveShadow = true; g.add(box);
  } else if (kind === 'space-ground') {
    const deep = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.5, depth), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.5 }));
    deep.position.set(x + w / 2, y - h / 2 - 0.25, 0); deep.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.56, depth + 0.12), new THREE.MeshStandardMaterial({ map: texSpace, emissive: 0x9333ea, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.45 }));
    top.position.set(x + w / 2, y - 0.26, 0); top.receiveShadow = true;
    g.add(deep, top);
  } else if (kind === 'space-platform') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ map: texSpace, emissive: 0xc084fc, emissiveIntensity: 0.4, roughness: 0.18, metalness: 0.45 }));
    box.position.set(x + w / 2, y - h / 2, 0); box.castShadow = true; box.receiveShadow = true; g.add(box);
  } else if (kind === 'stone-ground') {
    const deep = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.5, depth), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.08 }));
    deep.position.set(x + w / 2, y - h / 2 - 0.25, 0); deep.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.52, depth + 0.12), new THREE.MeshStandardMaterial({ map: texStone, emissive: 0x064e3b, emissiveIntensity: 0.18, roughness: 0.8, metalness: 0.1 }));
    top.position.set(x + w / 2, y - 0.26, 0); top.receiveShadow = true;
    g.add(deep, top);
  } else if (kind === 'stone-platform') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ map: texStone, emissive: 0x065f46, emissiveIntensity: 0.18, roughness: 0.8, metalness: 0.1 }));
    box.position.set(x + w / 2, y - h / 2, 0); box.castShadow = true; box.receiveShadow = true; g.add(box);
  }
  worldGroup.add(g);
  platforms.push({ x, y, w, h, kind });
}

function addSpring3D(sx) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.7, 0.45, 14),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.3, roughness: 0.3 })
  );
  mesh.position.set(sx, 0.22, 0);
  worldGroup.add(mesh);
  springs.push({ x: sx - 0.65, y: 0.45, w: 1.3, h: 0.5, mesh, bounce: 0 });
}

function addGeyser3D(x, y, w, h, dir, power) {
  const g = new THREE.Group();
  const jet = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 1.3),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.55, transparent: true, opacity: 0.52, roughness: 0.15 })
  );
  jet.position.set(x + w / 2, y + h / 2, 0);
  g.add(jet);

  // Glowing nozzle + animated directional rings
  const nozMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.4, roughness: 0.35 });
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.55, 12), nozMat);
  if (dir === 'up') {
    noz.position.set(x + w / 2, y + 0.25, 0);
  } else if (dir === 'right') {
    noz.rotation.z = -Math.PI / 2;
    noz.position.set(x + 0.25, y + h / 2, 0);
  } else {
    noz.rotation.z = Math.PI / 2;
    noz.position.set(x + w - 0.25, y + h / 2, 0);
  }
  g.add(noz);

  const rings = [];
  const rMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 3; i++) {
    const rm = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 18), rMat);
    if (dir === 'up') rm.rotation.x = Math.PI / 2;
    else rm.rotation.y = Math.PI / 2;
    g.add(rm);
    rings.push(rm);
  }

  worldGroup.add(g);
  geysers.push({ x, y, w, h, dir, power, rings, phase: Math.random() * 4 });
}

function addCoins3D(spots, respawnable = false) {
  spots.forEach(([cx, cy]) => {
    const mesh = createStarMesh(0.42, 0xfde047);
    mesh.position.set(cx, cy, 0);
    worldGroup.add(mesh);
    coins.push({ x: cx, y: cy, r: 0.55, mesh, taken: false, respawn: respawnable ? 0 : undefined, phase: Math.random() * 6 });
  });
}

// ============================================================
// 7 Handcrafted Themed 3D Enemies & Enemy Projectile System
// ============================================================
function spawnImpactRing3D(x, y, colorHex = 0xfde047, startR = 0.25, endR = 2.4, dur = 0.36, tiltX = 0) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(startR, 0.085, 8, 24), mat);
  ring.position.set(x, y, 0.15);
  ring.rotation.x = tiltX;
  worldGroup.add(ring);
  impactRings.push({ mesh: ring, mat, age: 0, dur, startR, endR });
}

function enhanceEnemyVividness(group) {
  const meshes = [];
  group.traverse((obj) => {
    if (obj.isMesh && !obj.userData.isOutline) {
      meshes.push(obj);
      if (obj.material && obj.material.isMeshStandardMaterial) {
        const m = obj.material;
        const hsl = {};
        m.color.getHSL(hsl);
        m.color.setHSL(hsl.h, Math.min(1.0, hsl.s * 1.3), Math.max(0.08, Math.min(0.84, hsl.l * 0.94)));
        if (m.emissiveIntensity < 0.24 && hsl.s > 0.2) {
          m.emissive.copy(m.color);
          m.emissiveIntensity = 0.24;
        }
        m.roughness = Math.max(0.16, (m.roughness || 0.4) * 0.78);
      }
    }
  });
  meshes.forEach((m) => {
    if (m.geometry && m.geometry.attributes && m.geometry.attributes.position && (!m.material || !m.material.transparent)) {
      addSmoothOutline(m, 0.028, 0x160a1e);
    }
  });
}

function spawnEnemyProjectile3D(x, y, vx, vy, kind = 'fireball', gravity = 0) {
  const g = new THREE.Group();
  let r = 0.38;
  if (kind === 'fireball') {
    const outer = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xef4444, emissiveIntensity: 1.35, roughness: 0.12 })
    );
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    g.add(outer, core);
    r = 0.42;
  } else if (kind === 'solar_arc') {
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 1),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf97316, emissiveIntensity: 1.35, roughness: 0.12 })
    );
    g.add(orb);
    r = 0.36;
  } else if (kind === 'chill_breath') {
    const mist = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0xa855f7, emissiveIntensity: 1.3, transparent: true, opacity: 0.88 })
    );
    g.add(mist);
    r = 0.38;
  } else if (kind === 'spark_orb') {
    const sp = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0x38bdf8, emissiveIntensity: 1.45, roughness: 0.08 })
    );
    g.add(sp);
    r = 0.32;
  } else if (kind === 'web_orb') {
    const wb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.36, 0),
      new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 0.85, wireframe: false, roughness: 0.2 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.05, 6, 12),
      new THREE.MeshBasicMaterial({ color: 0xf5f3ff, transparent: true, opacity: 0.8 })
    );
    g.add(wb, ring);
    r = 0.38;
  }
  g.position.set(x, y, 0);
  worldGroup.add(g);
  enemyProjectiles.push({ x, y, vx, vy, r, kind, gravity, life: 3.4, mesh: g });
}

function createThemedEnemy3D(kind) {
  const g = new THREE.Group();
  const parts = {};

  if (kind === 'angry_shroom') {
    // 1. Angry Spotted Mushroom (Brown cap + cream spots + angry face + brown shoes)
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.50, 0.68, 14),
      new THREE.MeshStandardMaterial({ color: 0xfde2c4, roughness: 0.55 })
    );
    stem.position.y = 0.52; stem.castShadow = true;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      new THREE.MeshStandardMaterial({ color: 0x7c3416, roughness: 0.42 })
    );
    cap.position.y = 0.78; cap.castShadow = true;
    const spotMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 });
    [[0, 1.38, 0.36], [-0.46, 1.12, 0.48], [0.46, 1.12, 0.48], [-0.55, 1.05, -0.35], [0.55, 1.05, -0.35]].forEach(([sx, sy, sz]) => {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), spotMat);
      sp.scale.set(1, 0.75, 0.7); sp.position.set(sx, sy, sz); g.add(sp);
    });
    // Angry eyes & furrowed brows
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1c0a00 });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeMat);
    const e2 = e1.clone();
    e1.position.set(-0.18, 0.58, 0.44); e2.position.set(0.18, 0.58, 0.44);
    const browMat = new THREE.MeshBasicMaterial({ color: 0x3b1506 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), browMat);
    const b2 = b1.clone();
    b1.position.set(-0.18, 0.70, 0.48); b1.rotation.z = -0.35;
    b2.position.set(0.18, 0.70, 0.48); b2.rotation.z = 0.35;
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.05), browMat);
    mouth.position.set(0, 0.38, 0.47);
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x7c3416, roughness: 0.4 });
    const footL = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), shoeMat);
    const footR = footL.clone();
    footL.scale.set(1.2, 0.75, 1.35); footR.scale.set(1.2, 0.75, 1.35);
    footL.position.set(-0.24, 0.14, 0.05); footR.position.set(0.24, 0.14, 0.05);
    g.add(stem, cap, e1, e2, b1, b2, mouth, footL, footR);
    parts.footL = footL; parts.footR = footR; parts.cap = cap;

  } else if (kind === 'shell_turtle') {
    // 2. Green Shell Turtle (Upright turtle that retracts into spinning shell!)
    const shellGrp = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.3 })
    );
    shell.scale.set(0.95, 1.05, 0.92);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.10, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 })
    );
    rim.rotation.y = Math.PI / 2;
    const belly = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.45 })
    );
    belly.position.set(0.22, -0.02, 0); belly.scale.set(0.65, 0.95, 0.85);
    shellGrp.add(shell, rim, belly);
    shellGrp.position.y = 0.68; shellGrp.castShadow = true;

    const headGrp = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfcd59c, roughness: 0.5 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), skinMat);
    head.position.set(0.22, 1.34, 0);
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ color: 0x2c1104 }));
    const e2 = e1.clone();
    e1.position.set(0.46, 1.40, 0.16); e2.position.set(0.46, 1.40, -0.16);
    headGrp.add(head, e1, e2);

    const limbsGrp = new THREE.Group();
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.42, 8), skinMat);
    const legR = legL.clone();
    legL.position.set(0.08, 0.21, 0.22); legR.position.set(0.08, 0.21, -0.22);
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 0.36, 8), skinMat);
    const armR = armL.clone();
    armL.position.set(0.32, 0.72, 0.38); armL.rotation.z = 0.4;
    armR.position.set(0.32, 0.72, -0.38); armR.rotation.z = 0.4;
    limbsGrp.add(legL, legR, armL, armR);

    g.add(shellGrp, headGrp, limbsGrp);
    parts.shell = shellGrp; parts.head = headGrp; parts.limbs = limbsGrp;
    parts.legL = legL; parts.legR = legR;

  } else if (kind === 'fire_dragon') {
    // 3. Spiky Fire Koopa-Dragon (Orange body + dark-green spiky shell + horns + spiked collar)
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.42 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), bodyMat);
    body.scale.set(1.05, 1.0, 0.95); body.position.set(0.05, 0.78, 0); body.castShadow = true;
    const belly = new THREE.Mesh(
      new THREE.SphereGeometry(0.50, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 })
    );
    belly.position.set(0.36, 0.74, 0); belly.scale.set(0.65, 0.9, 0.82);

    // Spiky Green Shell
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.74, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.38 })
    );
    shell.position.set(-0.26, 0.92, 0); shell.scale.set(0.9, 1.05, 0.95);
    const shellRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.10, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
    );
    shellRim.position.set(-0.22, 0.92, 0); shellRim.rotation.y = Math.PI / 2;
    const spikeMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.25 });
    [[-0.65, 1.50, 0, 0.55], [-0.88, 1.12, 0.32, 1.15], [-0.88, 1.12, -0.32, 1.15], [-0.45, 1.66, 0.22, 0.25], [-0.45, 1.66, -0.22, 0.25]].forEach(([sx, sy, sz, rz]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 7), spikeMat);
      sp.position.set(sx, sy, sz); sp.rotation.z = rz; g.add(sp);
    });

    // Head + Horns + Spiked Collar
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), bodyMat);
    head.position.set(0.46, 1.44, 0);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.26, 0.42), new THREE.MeshStandardMaterial({ color: 0xfcd59c, roughness: 0.5 }));
    snout.position.set(0.76, 1.34, 0);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.38, 7), spikeMat);
    const hornR = hornL.clone();
    hornL.position.set(0.36, 1.88, 0.24); hornL.rotation.z = -0.3;
    hornR.position.set(0.36, 1.88, -0.24); hornR.rotation.z = -0.3;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 8, 14), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.35 }));
    collar.position.set(0.34, 1.16, 0); collar.rotation.x = Math.PI / 2;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    const eyeR = eyeL.clone();
    eyeL.position.set(0.76, 1.56, 0.20); eyeR.position.set(0.76, 1.56, -0.20);
    const mouthGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.0 })
    );
    mouthGlow.position.set(0.95, 1.30, 0);

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.48, 8), bodyMat);
    const legR = legL.clone();
    legL.position.set(0.12, 0.24, 0.30); legR.position.set(0.12, 0.24, -0.30);
    g.add(body, belly, shell, shellRim, head, snout, hornL, hornR, collar, eyeL, eyeR, mouthGlow, legL, legR);
    parts.mouthGlow = mouthGlow; parts.legL = legL; parts.legR = legR;

  } else if (kind === 'chill_ghost') {
    // 4. Spectral Chill Ghost / Boo (White spherical ghost + fangs + clawed hands)
    const ghostMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, emissive: 0x38bdf8, emissiveIntensity: 0.28, roughness: 0.2, transparent: true, opacity: 0.94 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 14), ghostMat);
    body.position.y = 0.72; body.castShadow = true;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 8), ghostMat);
    tail.position.set(-0.62, 0.42, 0); tail.rotation.z = 1.1;
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), ghostMat);
    const handR = handL.clone();
    handL.scale.set(1.3, 0.75, 0.8); handR.scale.set(1.3, 0.75, 0.8);
    handL.position.set(0.55, 0.82, 0.56); handR.position.set(0.55, 0.82, -0.56);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), eyeMat);
    const e2 = e1.clone();
    e1.position.set(0.58, 0.94, 0.22); e2.position.set(0.58, 0.94, -0.22);
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshBasicMaterial({ color: 0x1e1b4b }));
    mouth.scale.set(0.55, 0.9, 1.15); mouth.position.set(0.56, 0.56, 0);
    const fangMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 5), fangMat);
    const f2 = f1.clone();
    f1.position.set(0.70, 0.68, 0.16); f1.rotation.z = Math.PI;
    f2.position.set(0.70, 0.68, -0.16); f2.rotation.z = Math.PI;
    g.add(body, tail, handL, handR, e1, e2, mouth, f1, f2);
    parts.ghostMat = ghostMat; parts.handL = handL; parts.handR = handR;

  } else if (kind === 'sock_spider') {
    // 5. Striped Sock Jumping Spider (Orange face + Red/Blue striped abdomen + 6 socked legs)
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.4 })
    );
    head.position.set(0.28, 0.56, 0); head.castShadow = true;
    const abd = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
    );
    abd.position.set(-0.34, 0.68, 0); abd.castShadow = true;
    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.12, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
    );
    stripe.position.set(-0.34, 0.68, 0); stripe.rotation.y = Math.PI / 2;
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1c0a00 }));
    const e2 = e1.clone();
    e1.position.set(0.68, 0.64, 0.16); e2.position.set(0.68, 0.64, -0.16);
    const legsGrp = new THREE.Group();
    const legMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
    const sockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const toeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    [-0.25, 0.05, 0.35].forEach((lx) => {
      [-1, 1].forEach((side) => {
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.52, 6), legMat);
        lg.position.set(lx, 0.30, side * 0.52); lg.rotation.x = side * 0.42;
        const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.20, 6), sockMat);
        sock.position.set(lx, 0.14, side * 0.62);
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 6, 6), toeMat);
        toe.position.set(lx, 0.06, side * 0.66);
        legsGrp.add(lg, sock, toe);
      });
    });
    g.add(head, abd, stripe, e1, e2, legsGrp);
    parts.legs = legsGrp;

  } else if (kind === 'sun_flower') {
    // 6. Solar Fire Flower (Green stem & leaves + glowing orange face + yellow/red fire petals)
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.95, 10), greenMat);
    stem.position.y = 0.48;
    const leafL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), greenMat);
    const leafR = leafL.clone();
    leafL.scale.set(1.4, 0.35, 0.8); leafL.position.set(-0.38, 0.34, 0); leafL.rotation.z = 0.35;
    leafR.scale.set(1.4, 0.35, 0.8); leafR.position.set(0.38, 0.34, 0); leafR.rotation.z = -0.35;

    const headGrp = new THREE.Group();
    headGrp.position.y = 1.25;
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.4, roughness: 0.3 })
    );
    face.scale.set(1.0, 1.0, 0.58);
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1c0a00 }));
    const e2 = e1.clone();
    e1.position.set(-0.15, 0.08, 0.25); e2.position.set(0.15, 0.08, 0.25);
    const petalGrp = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xef4444, emissiveIntensity: 0.55, roughness: 0.25 });
    for (let p = 0; p < 10; p++) {
      const ang = (p / 10) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 6), petalMat);
      pet.position.set(Math.cos(ang) * 0.58, Math.sin(ang) * 0.58, -0.04);
      pet.rotation.z = ang - Math.PI / 2;
      petalGrp.add(pet);
    }
    headGrp.add(face, e1, e2, petalGrp);
    g.add(stem, leafL, leafR, headGrp);
    parts.head = headGrp; parts.petals = petalGrp;

  } else if (kind === 'web_spider') {
    // 7. Purple Hanging Spider (Purple spotted body + orange boots + vertical silk web thread)
    const purpMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, emissive: 0x581c87, emissiveIntensity: 0.25, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 12), purpMat);
    body.position.y = 0.56; body.castShadow = true;
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.35 }));
    face.position.set(0, 0.36, 0.36);
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    const e2 = e1.clone();
    e1.position.set(-0.14, 0.42, 0.68); e2.position.set(0.14, 0.42, 0.68);
    const bootMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    const legsGrp = new THREE.Group();
    [-1, 1].forEach((side) => {
      [0.25, 0.52, 0.78].forEach((ly, idx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.58, 6), purpMat);
        leg.position.set(side * 0.62, ly - 0.12, 0); leg.rotation.z = side * (0.65 + idx * 0.25);
        const boot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), bootMat);
        boot.position.set(side * 0.86, ly - 0.28, 0.05);
        legsGrp.add(leg, boot);
      });
    });
    // Vertical white silk web line stretching upward
    const webLine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 12, 6),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.82 })
    );
    webLine.position.set(0, 6.6, 0);
    g.add(body, face, e1, e2, legsGrp, webLine);
    parts.legs = legsGrp; parts.webLine = webLine;
  }

  enhanceEnemyVividness(g);
  return { group: g, parts };
}

function getStageEnemyRoster() {
  if (STATE.mode === 'PLAY_STAGE1') return ['angry_shroom', 'sun_flower'];
  if (STATE.mode === 'PLAY_STAGE2') return ['shell_turtle'];
  if (STATE.mode === 'PLAY_STAGE3') return ['fire_dragon', 'sun_flower'];
  if (STATE.mode === 'PLAY_STAGE4') return ['sock_spider', 'web_spider'];
  if (STATE.mode === 'PLAY_STAGE5') return ['chill_ghost'];
  if (STATE.mode === 'PLAY_STAGE6') return ['web_spider', 'chill_ghost'];
  return ['angry_shroom'];
}

function promoteEnemyToCaptain(e) {
  if (!e || e.isCaptain) return;
  e.isCaptain = true;
  e.hp = Math.max(e.hp + 2, 4);
  e.maxHp = e.hp;
  e.mesh.scale.set(1.26, 1.26, 1.26);

  // Golden spinning aura ring + floating crown diamond above captain
  const aura = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.07, 8, 22),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
  );
  aura.rotation.x = Math.PI / 2;
  aura.position.y = 0.25;
  const keyGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.45, roughness: 0.085, metalness: 0.4 })
  );
  keyGem.position.y = 2.15;
  e.mesh.add(aura, keyGem);
  e.captainAura = aura;
  e.captainKey = keyGem;
}

function addEnemies3D(specs, colorHex) {
  const roster = getStageEnemyRoster();
  specs.forEach(([ex, minX, maxX, vx, ey = 0], idx) => {
    const kind = roster[idx % roster.length];
    const { group: eg, parts } = createThemedEnemy3D(kind);
    let startY = ey;
    let baseVx = vx;
    let hp = 2;
    let spiky = false;

    if (kind === 'sun_flower') {
      baseVx = 0;
      hp = 2;
    } else if (kind === 'fire_dragon') {
      baseVx = vx * 0.65;
      hp = 3;
      spiky = true;
    } else if (kind === 'chill_ghost') {
      startY = Math.max(ey + 2.4, 2.6);
      baseVx = vx * 0.7;
      hp = 2;
    } else if (kind === 'web_spider') {
      startY = Math.max(ey + 5.2, 5.6);
      baseVx = 0;
      hp = 2;
    } else if (kind === 'sock_spider') {
      baseVx = vx * 0.75;
      hp = 2;
    }

    const diff = getCurrentDiff();
    const scaledHp = Math.max(1, Math.round(hp * diff.enemyHpMult));
    const scaledVx = baseVx * diff.speedMult;
    eg.position.set(ex, startY, 0);
    worldGroup.add(eg);
    enemies.push({
      x: ex, y: startY, baseY: startY, w: 1.2, h: 1.25,
      minX, maxX, vx: scaledVx, baseSpeed: Math.abs(scaledVx || (3.2 * diff.speedMult)), vy: 0,
      hp: scaledHp, maxHp: scaledHp, alive: true, spiky, kind, isCaptain: false,
      aiState: 'PATROL', aiTimer: 1.0 + (idx % 3) * 0.65,
      shootTimer: 1.5 + (idx % 3) * 0.7, facing: baseVx >= 0 ? 1 : -1,
      mesh: eg, parts
    });
  });
}

// --- 4 Extended Adventure World Builders ---

// ============================================================
// 5-World Signature Theme Mechanics (3D Builders & Update Loop)
// ============================================================

// World 1: Bouncy Mushroom (เห็ดเด้ง)
function addBounceMushroom3D(x, y = 0) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.54, 0.85, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
  );
  stem.position.y = 0.42;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.35, roughness: 0.25 })
  );
  cap.position.y = 0.72; cap.scale.y = 0.72; cap.castShadow = true;
  g.add(stem, cap);
  const spotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [[0.48, 1.18, 0.42], [-0.46, 1.15, 0.44], [0, 1.38, 0.2], [0.22, 1.24, -0.45]].forEach(([sx, sy, sz]) => {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), spotMat);
    sp.position.set(sx, sy, sz); g.add(sp);
  });
  g.position.set(x, y, 0);
  worldGroup.add(g);
  bounceMushrooms.push({ x, y, r: 1.05, bounceAnim: 0, mesh: g });
}

// World 1: Poison Mushroom (เห็ดพิษ)
function addPoisonMushroom3D(x, y = 0) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.42, 0.7, 10),
    new THREE.MeshStandardMaterial({ color: 0xd8b4fe, roughness: 0.65 })
  );
  stem.position.y = 0.35;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.82, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({ color: 0x6b21a8, emissive: 0x581c87, emissiveIntensity: 0.45, roughness: 0.3 })
  );
  cap.position.y = 0.6; cap.scale.y = 0.75; cap.castShadow = true;
  g.add(stem, cap);
  const toxicMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x84cc16, emissiveIntensity: 0.9 });
  [[0.36, 0.98, 0.35], [-0.36, 0.96, 0.35], [0, 1.14, 0.16]].forEach(([sx, sy, sz]) => {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), toxicMat);
    sp.position.set(sx, sy, sz); g.add(sp);
  });
  g.position.set(x, y, 0);
  worldGroup.add(g);
  poisonMushrooms.push({ x, y, r: 0.78, hp: 1, alive: true, mesh: g });
}

// World 2: Leaping Fish Enemy (ปลากระโดดไปมาในฉาก)
function addLeapingFish3D(x, minX, maxX, jumpH = 14.5) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.25, roughness: 0.3 })
  );
  body.scale.set(1.25, 0.92, 0.72); body.castShadow = true;
  // Golden crown dorsal fin
  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.55, 5),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.35, roughness: 0.3 })
  );
  crown.position.set(0, 0.72, 0);
  // White tail & side fins
  const finMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.65, 4), finMat);
  tail.rotation.z = -Math.PI / 2; tail.position.set(-0.88, 0, 0);
  const sideFin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.08), finMat);
  sideFin.position.set(-0.08, -0.08, 0.45); sideFin.rotation.z = 0.25;
  // Big expressive eyes & whiskers
  const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  eyeW.position.set(0.38, 0.16, 0.32);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  pupil.position.set(0.44, 0.16, 0.5);
  const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.55, 6), new THREE.MeshStandardMaterial({ color: 0xfde047 }));
  whisker.position.set(0.55, -0.22, 0.32); whisker.rotation.z = -0.35;
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 8, 12), new THREE.MeshStandardMaterial({ color: 0xfda4af }));
  mouth.position.set(0.75, -0.02, 0); mouth.rotation.y = Math.PI / 2;

  g.add(body, crown, tail, sideFin, eyeW, pupil, whisker, mouth);
  g.position.set(x, 0.6, 0);
  worldGroup.add(g);
  leapingFish.push({
    x, y: 0.6, minX, maxX,
    vx: 3.4, vy: jumpH * 0.7, jumpH,
    hp: 2, alive: true, mesh: g
  });
}

// World 3: Ground Fire Pit + Rising Thermal Updraft Wind (ไฟลุกบนพื้นเกิดลมดันตัวลอยขึ้น)
function addFireUpdraft3D(x, w = 2.4, h = 7.4) {
  const g = new THREE.Group();
  // Burning coal grate on floor
  const grate = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.28, 2.1),
    new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xdc2626, emissiveIntensity: 0.65, roughness: 0.5 })
  );
  grate.position.set(0, 0.14, 0);
  g.add(grate);
  // Flickering 3D fire tongues on the ground
  const flames = [];
  const fMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xfacc15, emissiveIntensity: 0.9, roughness: 0.2 });
  for (let i = -1; i <= 1; i++) {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.95, 8), fMat);
    fl.position.set(i * (w * 0.28), 0.55, 0);
    g.add(fl); flames.push(fl);
  }
  // Rising shimmering thermal wind rings
  const windRings = [];
  const rMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.38 });
  for (let r = 0; r < 5; r++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w * 0.42, 0.055, 6, 18), rMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.2 + r * ((h - 1.2) / 5);
    g.add(ring); windRings.push(ring);
  }
  g.position.set(x, 0, 0);
  worldGroup.add(g);
  fireUpdrafts.push({ x, w, h, flames, windRings, mesh: g });
}

// World 4: Tesla Coil Electric Barrier Beam (เสา Tesla ปล่อยสายฟ้าเป็นเส้นขวางทาง)
function addTeslaCoil3D(x1, y1, x2, y2, phaseOffset = 0) {
  const g = new THREE.Group();
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.25 });
  const coilMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.2 });
  const orbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0x38bdf8, emissiveIntensity: 0.9 });

  const orbs = [];
  [[x1, y1], [x2, y2]].forEach(([tx, ty]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.3, 10), towerMat);
    post.position.set(tx, ty - 0.65, 0);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 6, 14), coilMat);
    ring1.rotation.x = Math.PI / 2; ring1.position.set(tx, ty - 0.35, 0);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), orbMat.clone());
    orb.position.set(tx, ty, 0);
    g.add(post, ring1, orb);
    orbs.push(orb);
  });

  // Electric Beam connecting (x1,y1) -> (x2,y2)
  const dx = x2 - x1, dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, dist, 8),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.92 })
  );
  const coreBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, dist, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  beam.add(coreBeam);
  beam.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
  beam.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
  g.add(beam);
  worldGroup.add(g);

  teslaCoils.push({
    x1, y1, x2, y2, dist,
    phase: phaseOffset,
    active: false,
    beam, orbs, mesh: g
  });
}

// World 5: Rolling Snowball Roller (ลูกกลิ้งหิมะวิ่งไปมา)
function addSnowRoller3D(x, minX, maxX, speed = 4.6, radius = 0.85) {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x7dd3fc, emissiveIntensity: 0.25, roughness: 0.4 })
  );
  ball.castShadow = true;
  g.add(ball);
  // Icy crystalline bumps so rolling rotation is super clear!
  const bumpMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4, roughness: 0.15 });
  [[0.75, 0, 0], [-0.75, 0, 0], [0, 0.75, 0], [0, -0.75, 0], [0, 0, 0.75], [0, 0, -0.75]].forEach(([bx, by, bz]) => {
    const bp = new THREE.Mesh(new THREE.OctahedronGeometry(radius * 0.26, 0), bumpMat);
    bp.position.set(bx * radius, by * radius, bz * radius);
    g.add(bp);
  });
  g.position.set(x, radius, 0);
  worldGroup.add(g);
  snowRollers.push({ x, y: radius, minX, maxX, vx: speed, r: radius, hp: 3, alive: true, mesh: g });
}

function updateWorldMechanics(dt) {
  // 1. World 1: Bouncy Mushrooms
  for (const bm of bounceMushrooms) {
    if (bm.bounceAnim > 0) {
      bm.bounceAnim = Math.max(0, bm.bounceAnim - dt * 5);
      const s = 1 + Math.sin(bm.bounceAnim * Math.PI) * 0.35;
      bm.mesh.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
    } else {
      bm.mesh.scale.set(1, 1, 1);
    }
    if (Math.abs(player.x - bm.x) < bm.r + 0.35 && player.y >= bm.y + 0.45 && player.y <= bm.y + 1.55 && player.vy <= 2.0) {
      player.vy = 20.5;
      player.onGround = false;
      player.jumpsLeft = 2;
      player.squashX = 0.72; player.squashY = 1.38;
      bm.bounceAnim = 1.0;
      AudioFX.doubleJump();
      spawnParticles3D(bm.x, bm.y + 1.2, 14, [0xec4899, 0xfde047, 0xffffff], 2.5, 7, 0.45);
    }
  }

  // 2. World 1: Poison Mushrooms
  for (const pm of poisonMushrooms) {
    if (!pm.alive) continue;
    pm.mesh.scale.y = 1 + Math.sin(STATE.time * 5 + pm.x) * 0.06;
    if (Math.random() < 0.06) spawnParticles3D(pm.x + (Math.random() - 0.5) * 0.8, pm.y + 1.0, 1, [0x84cc16, 0xa855f7], 0.5, 2.0, 0.45);
    if (Math.abs(player.x - pm.x) < 0.85 && Math.abs((player.y + 0.55) - (pm.y + 0.65)) < 0.85) {
      if (player.burstTimer > 0) {
        pm.alive = false; pm.mesh.visible = false;
        addScoreAndCoins(100);
        spawnParticles3D(pm.x, pm.y + 0.7, 14, [0x84cc16, 0xa855f7], 2, 6, 0.45);
      } else {
        damagePlayer(1);
      }
    }
  }

  // 3. World 2: Leaping Fish Enemies
  for (const fish of leapingFish) {
    if (!fish.alive) continue;
    fish.vy -= 22.0 * dt;
    fish.x += fish.vx * dt;
    fish.y += fish.vy * dt;
    if (fish.x < fish.minX) { fish.x = fish.minX; fish.vx = Math.abs(fish.vx); }
    if (fish.x > fish.maxX) { fish.x = fish.maxX; fish.vx = -Math.abs(fish.vx); }
    if (fish.y <= 0.45) {
      fish.y = 0.45;
      fish.vy = fish.jumpH + (Math.random() - 0.5) * 2.2;
      spawnParticles3D(fish.x, 0.4, 8, [0x38bdf8, 0xe0f2fe, 0xffffff], 2, 5.5, 0.35);
    }
    fish.mesh.position.set(fish.x, fish.y, 0);
    fish.mesh.rotation.y = fish.vx >= 0 ? 0 : Math.PI;
    fish.mesh.rotation.z = Math.max(-0.7, Math.min(0.7, fish.vy * 0.045));

    if (Math.abs(player.x - fish.x) < 1.0 && Math.abs((player.y + 0.65) - fish.y) < 0.95) {
      if (player.dashTimer > 0 || player.burstTimer > 0 || (player.vy < -2 && player.y > fish.y + 0.25)) {
        fish.alive = false; fish.mesh.visible = false;
        player.vy = 12.0; player.jumpsLeft = 2;
        addScoreAndCoins(200); STATE.starEnergy = Math.min(100, STATE.starEnergy + 20);
        AudioFX.hit(); spawnParticles3D(fish.x, fish.y, 16, [0xf97316, 0xfacc15, 0x38bdf8], 3, 8, 0.5);
        updateHUD();
      } else {
        damagePlayer(1);
      }
    }
  }

  // 4. World 3: Fire Pit + Rising Thermal Updraft Wind
  for (const fu of fireUpdrafts) {
    fu.flames.forEach((fl, idx) => {
      fl.scale.y = 0.85 + Math.sin(STATE.time * 18 + idx * 2.1) * 0.35;
    });
    fu.windRings.forEach((ring) => {
      ring.position.y += dt * 4.8;
      if (ring.position.y > fu.h) ring.position.y = 1.0;
      const t = (ring.position.y - 1.0) / Math.max(1, fu.h - 1.0);
      ring.scale.setScalar(0.85 + t * 0.45);
    });
    if (Math.random() < 0.25) {
      spawnParticles3D(fu.x + (Math.random() - 0.5) * fu.w * 0.8, 0.8 + Math.random() * (fu.h - 1.5), 1, [0xf97316, 0xfde047], 0.6, 4.0, 0.35);
    }
    if (Math.abs(player.x - fu.x) < fu.w * 0.55) {
      if (player.y < 0.72) {
        // Touching the fire directly on the floor hurts!
        damagePlayer(1);
      } else if (player.y >= 0.72 && player.y <= fu.h) {
        // Thermal hot-air updraft lifts the player smoothly!
        player.vy = Math.min(14.5, Math.max(player.vy + 46 * dt, 9.5));
        player.onGround = false;
        player.jumpsLeft = 2;
        if (STATE.geyserSfxCd <= 0) { AudioFX.geyser(); STATE.geyserSfxCd = 0.38; }
      }
    }
  }

  // 5. World 4: Tesla Coil Electric Beams
  for (const tc of teslaCoils) {
    const cycle = (STATE.time + tc.phase) % 4.0;
    const charging = cycle >= 1.5 && cycle < 2.35;
    const active = cycle >= 2.35;
    tc.active = active;

    if (active) {
      tc.beam.visible = true;
      tc.beam.scale.x = 0.85 + Math.sin(STATE.time * 55) * 0.35;
      tc.beam.scale.z = tc.beam.scale.x;
      tc.orbs.forEach(o => o.material.emissive.setHex(0xfde047));
      if (Math.random() < 0.22) {
        const t = Math.random();
        spawnParticles3D(tc.x1 + (tc.x2 - tc.x1) * t, tc.y1 + (tc.y2 - tc.y1) * t, 1, [0x7dd3fc, 0xfde047], 1, 4, 0.2);
      }
      // Point-to-segment distance check against player center
      const px = player.x, py = player.y + 0.7;
      const vx = tc.x2 - tc.x1, vy = tc.y2 - tc.y1;
      const lenSq = Math.max(0.01, vx * vx + vy * vy);
      const proj = Math.max(0, Math.min(1, ((px - tc.x1) * vx + (py - tc.y1) * vy) / lenSq));
      const cx = tc.x1 + proj * vx, cy = tc.y1 + proj * vy;
      if (Math.hypot(px - cx, py - cy) < 0.68) {
        damagePlayer(1);
      }
    } else if (charging) {
      tc.beam.visible = Math.floor(STATE.time * 24) % 2 === 0;
      tc.beam.scale.set(0.35, 1, 0.35);
      tc.orbs.forEach(o => o.material.emissive.setHex(0xfacc15));
    } else {
      tc.beam.visible = false;
      tc.orbs.forEach(o => o.material.emissive.setHex(0x0284c7));
    }
  }

  // 6. World 5: Rolling Snowball Rollers
  for (const sr of snowRollers) {
    if (!sr.alive) continue;
    sr.x += sr.vx * dt;
    if (sr.x < sr.minX) { sr.x = sr.minX; sr.vx = Math.abs(sr.vx); }
    if (sr.x > sr.maxX) { sr.x = sr.maxX; sr.vx = -Math.abs(sr.vx); }
    sr.mesh.position.set(sr.x, sr.y, 0);
    sr.mesh.rotation.z -= (sr.vx * dt) / sr.r;
    if (Math.random() < 0.18) spawnParticles3D(sr.x, 0.15, 1, [0xe0f2fe, 0xffffff], 1, 3, 0.3);

    if (Math.hypot(player.x - sr.x, (player.y + 0.65) - sr.y) < sr.r + 0.55) {
      if (player.burstTimer > 0) {
        sr.alive = false; sr.mesh.visible = false;
        addScoreAndCoins(180);
        AudioFX.iceShatter();
        spawnParticles3D(sr.x, sr.y, 20, [0xe0f2fe, 0x38bdf8, 0xffffff], 3, 8, 0.55);
      } else {
        damagePlayer(1);
      }
    }
  }

  // 7. World 6 (SPACE): Diagonal Falling Meteors + Localized Explosion Zones!
  const isSpaceTheme = STATE.mode === 'PLAY_STAGE6' || (STATE.mode === 'PLAY_BOSS' && STATE.bossTheme === 'SPACE');
  if (STATE.mode === 'PLAY_STAGE6') {
    STATE.spaceMeteorTimer = (STATE.spaceMeteorTimer || 1.1) - dt;
    if (STATE.spaceMeteorTimer <= 0) {
      const rateScale = STATE.subStage === 3 ? 0.72 : (STATE.subStage === 2 ? 0.86 : 1.0);
      STATE.spaceMeteorTimer = (1.15 + Math.random() * 0.55) * rateScale;
      const targetX = Math.max(3, Math.min(STATE.worldMaxX - 3, player.x + 2.5 + (Math.random() - 0.3) * 12.0));
      spawnDiagonalMeteor3D(targetX);
    }
  }

  for (let i = diagonalMeteors.length - 1; i >= 0; i--) {
    const dm = diagonalMeteors[i];
    dm.x += dm.vx * dt;
    dm.y += dm.vy * dt;
    dm.mesh.position.set(dm.x, dm.y, 0);
    dm.mesh.rotation.x += dt * 6;
    dm.mesh.rotation.z += dt * 7;
    if (dm.warnRing) {
      dm.warnRing.scale.setScalar(0.85 + Math.sin(STATE.time * 24) * 0.25);
    }
    if (Math.random() < 0.45) {
      spawnParticles3D(dm.x, dm.y, 1, [0xf472b6, 0xf97316, 0xfde047], 1, 3.5, 0.25);
    }
    // Direct hit on player
    if (Math.hypot(player.x - dm.x, (player.y + 0.7) - dm.y) < dm.r + 0.65) {
      triggerMeteorBlast3D(dm.x, Math.max(0.4, dm.y), 2.5);
      if (dm.warnRing) worldGroup.remove(dm.warnRing);
      worldGroup.remove(dm.mesh); diagonalMeteors.splice(i, 1);
      continue;
    }
    // Impact ground -> localized explosion patch!
    if (dm.y <= 0.45) {
      triggerMeteorBlast3D(dm.x, 0.35, 2.7);
      if (dm.warnRing) worldGroup.remove(dm.warnRing);
      worldGroup.remove(dm.mesh); diagonalMeteors.splice(i, 1);
    }
  }

  // Active localized blast domes (exploding patches)
  for (let i = meteorBlasts.length - 1; i >= 0; i--) {
    const mb = meteorBlasts[i];
    mb.life -= dt;
    const p = 1 - Math.max(0, mb.life / mb.maxLife);
    const sc = 0.5 + Math.sin(p * Math.PI) * 0.75;
    mb.mesh.scale.setScalar(Math.max(0.1, sc));
    mb.mesh.material.opacity = Math.max(0, (1 - p) * 0.72);
    if (mb.life > 0.12 && Math.hypot(player.x - mb.x, (player.y + 0.6) - mb.y) < mb.radius * 0.82) {
      damagePlayer(1);
    }
    if (mb.life <= 0) {
      worldGroup.remove(mb.mesh);
      meteorBlasts.splice(i, 1);
    }
  }
}

function spawnDiagonalMeteor3D(targetX) {
  const startY = 14.5;
  const vx = -10.5 - Math.random() * 2.5;
  const vy = -13.0 - Math.random() * 2.0;
  const fallTime = (startY - 0.4) / Math.abs(vy);
  const startX = targetX - vx * fallTime;

  const g = new THREE.Group();
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.62, 0),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf97316, emissiveIntensity: 0.75, roughness: 0.35 })
  );
  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.9, 8),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.65 })
  );
  tail.position.set(0.65, 0.85, 0);
  tail.rotation.z = -0.68;
  g.add(rock, tail);
  g.position.set(startX, startY, 0);
  worldGroup.add(g);

  // Pulsing ground target warning ring
  const warnRing = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 1.15, 20),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  warnRing.rotation.x = -Math.PI / 2;
  warnRing.position.set(targetX, 0.08, 0);
  worldGroup.add(warnRing);

  diagonalMeteors.push({ x: startX, y: startY, vx, vy, r: 0.65, warnRing, mesh: g });
}

function triggerMeteorBlast3D(bx, by, radius = 2.6) {
  AudioFX.explode();
  addShake(0.24, 0.22);
  spawnParticles3D(bx, by + 0.3, 22, [0xf43f5e, 0xf97316, 0xfde047, 0xe879f9], 3.2, 9.5, 0.6);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  dome.position.set(bx, Math.max(0.05, by - 0.15), 0);
  worldGroup.add(dome);
  meteorBlasts.push({ x: bx, y: by, radius, life: 0.62, maxLife: 0.62, mesh: dome });
}

function createCheckpoint3D(x, y = 0) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.85, 0.35, 14),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.4, roughness: 0.25 })
  );
  base.position.y = 0.18;
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 3.8, 10),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.2 })
  );
  pole.position.y = 2.0;
  const flagMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.25 });
  const flag = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.12), flagMat);
  flag.position.set(0.75, 3.25, 0);
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.75, roughness: 0.2 });
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), beaconMat);
  beacon.position.y = 4.25;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.06, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.75 })
  );
  ring.position.y = 2.2;
  ring.rotation.x = Math.PI / 2;
  g.add(base, pole, flag, beacon, ring);
  g.position.set(x, y, 0);
  worldGroup.add(g);
  return { x, y, activated: false, mesh: g, flagMat, beaconMat, beacon, ring };
}

// Extends every Adventure Stage from x~116 to x~172 with vibrant extra islands, coins, enemies & midpoint checkpoint!
function extendStageSection(theme) {
  const cfg = {
    MUSHROOM: { ground: 'grass', plat: 'mushroom', enemyCol: 0xec4899, cpX: 84, portalX: 169.5 },
    WATER:    { ground: 'coral-ground', plat: 'aqua-stone', enemyCol: 0x06b6d4, cpX: 85, portalX: 169.5 },
    FIRE:     { ground: 'obsidian-ground', plat: 'magma-bridge', enemyCol: 0xf97316, cpX: 85, portalX: 169.5 },
    THUNDER:  { ground: 'storm-ground', plat: 'volt-platform', enemyCol: 0xeab308, cpX: 85, portalX: 169.5 },
    ICE:      { ground: 'ice-ground', plat: 'ice-platform', enemyCol: 0x38bdf8, cpX: 86, portalX: 169.5 },
    SPACE:    { ground: 'space-ground', plat: 'space-platform', enemyCol: 0xe879f9, cpX: 85, portalX: 169.5 }
  }[theme] || { ground: 'grass', plat: 'mushroom', enemyCol: 0xec4899, cpX: 84, portalX: 169.5 };

  STATE.worldMaxX = 172;
  // Mid-stage glowing Checkpoint Beacon
  checkpoint = createCheckpoint3D(cfg.cpX, 0);

  // Extra extended adventure platforms (x = 119 .. 174)
  addPlatform3D(119, 0, 17, 3.5, cfg.ground);
  addPlatform3D(123, 3.5, 5.2, 0.7, cfg.plat);
  addPlatform3D(131, 5.6, 4.8, 0.7, cfg.plat);
  addPlatform3D(139, 0, 16, 3.5, cfg.ground);
  addPlatform3D(144, 3.8, 5.4, 0.7, cfg.plat);
  addPlatform3D(158, 0, 17, 3.5, cfg.ground);
  addPlatform3D(161, 3.4, 4.8, 0.7, cfg.plat);

  if (theme === 'WATER') {
    addGeyser3D(136.2, 0, 1.8, 6.2, 'up', 19.5);
    addGeyser3D(155.2, 0, 1.8, 6.4, 'up', 20.0);
  } else {
    [115.0, 135.0, 154.0].forEach(addSpring3D);
  }

  addCoins3D([
    [124.5, 4.6], [126.5, 4.6], [132.5, 6.7], [134.5, 6.7],
    [145.5, 4.9], [147.5, 4.9], [162.5, 4.5], [164.5, 4.5]
  ]);
  addEnemies3D([
    [125, 120, 134, 3.6], [146, 140, 153, -3.9], [163, 159, 167, 3.8]
  ], cfg.enemyCol);

  // Colorful extended background scenery (x = 118 .. 178)
  for (let i = 0; i < 6; i++) {
    const bx = 120 + i * 10.5;
    if (theme === 'MUSHROOM') {
      worldGroup.add(createGiantMushroomBg(bx, -1.2, -6.5 - (i % 2) * 3, 1.05, [0xf43f5e, 0xa855f7, 0xfacc15, 0xec4899][i % 4]));
    } else if (theme === 'ICE') {
      const ic = new THREE.Mesh(
        new THREE.ConeGeometry(2.5, 8.5 + (i % 2) * 3, 5),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x67e8f9 : 0xf472b6, emissive: 0x0284c7, emissiveIntensity: 0.32, roughness: 0.12, transparent: true, opacity: 0.88 })
      );
      ic.position.set(bx, 3.2, -11); worldGroup.add(ic);
    } else {
      const col = theme === 'WATER' ? 0x2dd4bf : (theme === 'FIRE' ? 0xf97316 : 0xc084fc);
      const pil = new THREE.Mesh(
        new THREE.ConeGeometry(1.9, 8.2, 6),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.3 })
      );
      pil.position.set(bx, 3.0, -10.5 - (i % 2) * 3); worldGroup.add(pil);
    }
  }

  // Sub-stage 2 & 3 extra sky challenges & faster enemies!
  const sub = STATE.subStage || 1;
  if (sub >= 2) {
    addPlatform3D(50, 6.2, 5.0, 0.7, cfg.plat);
    addPlatform3D(108, 6.0, 5.2, 0.7, cfg.plat);
    addCoins3D([[51.5, 7.3], [53.5, 7.3], [109.5, 7.1], [111.5, 7.1]]);
    addEnemies3D([[52, 46, 62, 4.2], [110, 102, 118, -4.4]], cfg.enemyCol);
  }
  if (sub >= 3) {
    addPlatform3D(76, 6.4, 4.8, 0.7, cfg.plat);
    addPlatform3D(140, 6.4, 5.0, 0.7, cfg.plat);
    addCoins3D([[77.5, 7.5], [79.5, 7.5], [141.5, 7.5], [143.5, 7.5]]);
    enemies.forEach(e => { e.vx *= 1.25; });
  }
  // Elevated Platform Guards (Feature 4: Guard mandatory floating platforms so player can't just fly over!)
  addEnemies3D([
    [125.5, 123.3, 127.8, 2.4, 3.85],
    [133.4, 131.3, 135.5, -2.5, 5.95],
    [146.7, 144.3, 149.1, 2.5, 4.15]
  ], cfg.enemyCol);

  // Promote 2 Golden Key-Bearer Captains (Feature 2: One in first half, one guarding the second half!)
  const firstHalfCands = enemies.filter(e => e.x >= 35 && e.x <= 95);
  const secondHalfCands = enemies.filter(e => e.x >= 122 && e.x <= 165);
  const cap1 = firstHalfCands[Math.floor(firstHalfCands.length / 2)] || enemies[0];
  const cap2 = secondHalfCands[secondHalfCands.length - 1] || enemies[enemies.length - 1];
  let capCount = 0;
  if (cap1) { promoteEnemyToCaptain(cap1); capCount++; }
  if (cap2 && cap2 !== cap1) { promoteEnemyToCaptain(cap2); capCount++; }

  // Move portal to extended end of stage!
  portal = createPortal3D(cfg.portalX, 2.2);

  // Lock portal on ALL adventure stages until Golden Key-Bearer Captains (+ 3 Crystals on Stage X-3) are cleared!
  STATE.keysCollected = 0;
  STATE.keysRequired = capCount;
  STATE.crystalsCollected = 0;
  STATE.crystalsRequired = (sub === 3) ? 3 : 0;
  portal.locked = (STATE.keysRequired > 0 || STATE.crystalsRequired > 0);
  if (portal.locked) {
    const sealGroup = new THREE.Group();
    const sealCol = (sub === 3) ? 0xf43f5e : 0xfacc15;
    const sealEm = (sub === 3) ? 0xe11d48 : 0xd97706;
    const barMat = new THREE.MeshStandardMaterial({ color: sealCol, emissive: sealEm, emissiveIntensity: 0.85, roughness: 0.2 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.28), barMat); b1.rotation.z = Math.PI / 4;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.28), barMat); b2.rotation.z = -Math.PI / 4;
    sealGroup.add(b1, b2);
    sealGroup.position.set(cfg.portalX, 2.2, 0.55);
    worldGroup.add(sealGroup);
    portal.sealGroup = sealGroup;
  }

  if (sub === 3) {

    // Place 3 glowing Crystal Shards on elevated puzzle spots across the stage
    const crystalSpots = [
      [33.5, 8.2],
      [78.5, 8.0],
      [142.5, 8.0]
    ];
    crystalSpots.forEach(([cx, cy], idx) => {
      // Ensure a reachable floating puzzle platform beneath each crystal
      addPlatform3D(cx - 2.0, cy - 1.5, 4.0, 0.65, cfg.plat);
      const cg = new THREE.Group();
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.66, 0),
        new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xd946ef, emissiveIntensity: 0.9, roughness: 0.1, metalness: 0.3 })
      );
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.88, 0.06, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 })
      );
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.45, 7.5, 10, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
      );
      beam.position.y = 3.2;
      cg.add(gem, halo, beam);
      cg.position.set(cx, cy, 0);
      worldGroup.add(cg);
      crystals.push({ id: idx + 1, x: cx, y: cy, taken: false, gem, halo, mesh: cg });
    });
  }
}

function setupStage1(showBanner = true, subStage = 1) {
  STATE.subStage = subStage;
  clearWorld();
  STATE.mode = 'PLAY_STAGE1';
  STATE.worldMaxX = 112;
  scene.background = skyTextures.MUSHROOM;
  setupParallaxBackdrop('MUSHROOM');
  scene.fog = new THREE.FogExp2(0x93c5fd, 0.0052);
  hemiLight.color.setHex(0xf0f9ff); hemiLight.groundColor.setHex(0x14532d);

  player.x = 0; player.y = 2.0; player.vx = 0; player.vy = 0;
  player.facing = 1; player.jumpsLeft = 2; player.dashTimer = 0; player.burstTimer = 0;
  heroMesh.visible = true;

  addPlatform3D(-4, 0, 18, 3.5, 'grass');
  addPlatform3D(16.5, 0, 15, 3.5, 'grass');
  addPlatform3D(34, 0, 15, 3.5, 'grass');
  addPlatform3D(51.5, 0, 15, 3.5, 'grass');
  addPlatform3D(69, 0, 16, 3.5, 'grass');
  addPlatform3D(87.5, 0, 14, 3.5, 'grass');
  addPlatform3D(103.5, 0, 15, 3.5, 'grass');

  addPlatform3D(5.5, 2.7, 4.2, 0.75, 'brick');
  addPlatform3D(11.5, 4.8, 3.8, 0.75, 'mushroom');
  addPlatform3D(20.5, 3.2, 4.5, 0.75, 'mushroom');
  addPlatform3D(27.5, 5.2, 4.0, 0.75, 'brick');
  addPlatform3D(38, 3.3, 4.6, 0.75, 'mushroom');
  addPlatform3D(45, 5.3, 4.2, 0.75, 'brick');
  addPlatform3D(55, 3.4, 4.5, 0.75, 'mushroom');
  addPlatform3D(62, 5.2, 4.2, 0.75, 'brick');
  addPlatform3D(73, 3.3, 4.8, 0.75, 'mushroom');
  addPlatform3D(80.5, 5.3, 4.2, 0.75, 'brick');
  addPlatform3D(91, 3.4, 4.6, 0.75, 'mushroom');
  addPlatform3D(97.5, 5.2, 4.2, 0.75, 'brick');

  [12.5, 29.5, 47.5, 64.5, 83.0, 99.5].forEach(addSpring3D);
  addCoins3D([
    [6.5, 3.8], [7.8, 3.8], [9.1, 3.8], [12.6, 5.9], [14.0, 5.9],
    [21.6, 4.3], [22.9, 4.3], [24.2, 4.3], [28.8, 6.3], [30.2, 6.3],
    [39.2, 4.4], [40.5, 4.4], [41.8, 4.4], [46.5, 6.4], [47.9, 6.4],
    [56.2, 4.5], [57.5, 4.5], [58.8, 4.5], [63.4, 6.3], [64.8, 6.3],
    [74.5, 4.4], [76.0, 4.4], [82.0, 6.4], [92.5, 4.5], [94.0, 4.5], [106, 1.4], [107.5, 1.4]
  ]);
  addEnemies3D([
    [21, 17.5, 30, 3.2], [39, 35, 47, -3.5], [56, 52.5, 65, 3.6],
    [74, 70, 83, -3.7], [92, 88.5, 100, 3.8]
  ], 0x7e22ce);

  // Background 3D depth (hills, giant mushrooms, pine trees, clouds)
  for (let i = 0; i < 16; i++) {
    const hx = -8 + i * 9.5;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(5.5 + (i % 3) * 1.4, 18, 12), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x4ade80 : 0x22c55e, roughness: 0.8 }));
    hill.position.set(hx, -2.8, -11 - (i % 3) * 3); worldGroup.add(hill);
    worldGroup.add(createGiantMushroomBg(hx + 2.5, -1.2, -5.8 - (i % 2) * 3.5, 0.85 + (i % 3) * 0.22, i % 2 === 0 ? 0xef4444 : 0xa855f7));
    const tree = new THREE.Group();
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.4, 1.8, 8), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })); trk.position.y = 0.9;
    const lf1 = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.2, 10), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 })); lf1.position.y = 2.4;
    const lf2 = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.48 })); lf2.position.y = 3.5;
    tree.add(trk, lf1, lf2); tree.position.set(hx - 2.2, -1.1, -4.6 - (i % 3) * 2.2); worldGroup.add(tree);
    const cg = new THREE.Group();
    const cMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    [[0, 0, 1.2], [1.1, 0.25, 1.4], [2.2, 0, 1.1]].forEach(([cx, cy, cr]) => {
      const pf = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 8), cMat); pf.position.set(cx, cy, 0); cg.add(pf);
    });
    cg.position.set(hx, 8.5 + (i % 3) * 1.8, -9 - (i % 2) * 5); worldGroup.add(cg);
  }

  extendStageSection('MUSHROOM');
  // Stage 1 Mechanics: Bouncy Mushrooms & Poison Mushrooms
  [12.5, 36.5, 68.5, 102.5, 134.5, 152.0].forEach(bx => addBounceMushroom3D(bx, 0));
  [21.5, 45.0, 58.0, 77.5, 95.0, 126.5, 144.5].forEach(px => addPoisonMushroom3D(px, 0));
  STATE.checkpoint = { active: false, mode: 'PLAY_STAGE1', subStage, bossTheme: null, x: 0, y: 2.0 };
  bossHud.classList.add('hidden');
  hudStage.textContent = 'ด่าน 1-' + subStage + ': ทุ่งเห็ดแฟนตาซี 3D';
  if (showBanner) {
    AudioFX.playBGM('MUSHROOM', false);
    showStageIntro('WORLD 1 • STAGE 1-' + subStage + ' / 3', 'ด่าน 1-' + subStage + ': ทุ่งเห็ดแฟนตาซี 3D', 'Mushroom Fantasy Valley', 'border-emerald-400/75');
    showTip('เก็บดาวและตะลุยสู่ประตูมิติทางขวาเพื่อพบบอสทุ่งเห็ด!', 4.5);
  }
  updateHUD();
}

function setupStage2(subStage = 1) {
  STATE.subStage = subStage;
  clearWorld();
  STATE.mode = 'PLAY_STAGE2';
  STATE.worldMaxX = 114;
  scene.background = skyTextures.WATER;
  setupParallaxBackdrop('WATER');
  scene.fog = new THREE.FogExp2(0x0891b2, 0.0062);
  hemiLight.color.setHex(0xbae6fd); hemiLight.groundColor.setHex(0x134e4a);

  player.x = 0; player.y = 2.0; player.vx = 0; player.vy = 0;
  player.facing = 1; player.jumpsLeft = 2; player.dashTimer = 0; player.burstTimer = 0;
  heroMesh.visible = true;

  addPlatform3D(-4, 0, 15, 3.5, 'coral-ground');
  addPlatform3D(14, 3.8, 5.2, 0.75, 'aqua-stone');
  addPlatform3D(22, 0, 12, 3.5, 'coral-ground');
  addPlatform3D(25.5, 7.2, 4.8, 0.7, 'aqua-stone'); // secret left ledge
  addPlatform3D(33, 4.8, 5.5, 0.75, 'aqua-stone');
  addPlatform3D(46, 0, 13, 3.5, 'coral-ground');
  addPlatform3D(49, 3.8, 4.8, 0.7, 'aqua-stone');
  addPlatform3D(59.5, 6.2, 5.0, 0.75, 'aqua-stone');
  addPlatform3D(67, 0, 14, 3.5, 'coral-ground');
  addPlatform3D(82, 4.2, 5.2, 0.75, 'aqua-stone');
  addPlatform3D(85, 7.6, 4.8, 0.7, 'aqua-stone'); // second left ledge
  addPlatform3D(93, 0, 12, 3.5, 'coral-ground');
  addPlatform3D(105, 0, 14, 3.5, 'coral-ground');

  // 3D Directional Water Geysers (Up / Right / Left!)
  addGeyser3D(8.5, 0, 1.8, 6.2, 'up', 19.5);
  addGeyser3D(19.2, 3.9, 6.8, 1.5, 'right', 18.0);
  addGeyser3D(30.0, 0, 1.8, 6.4, 'up', 19.5);
  addGeyser3D(29.8, 6.4, 5.2, 1.4, 'left', 16.5);
  addGeyser3D(38.5, 4.6, 8.2, 1.5, 'right', 19.5);
  addGeyser3D(56.2, 0, 1.8, 6.8, 'up', 20.0);
  addGeyser3D(64.5, 5.9, 6.8, 1.5, 'right', 18.5);
  addGeyser3D(78.2, 0, 1.8, 6.5, 'up', 19.8);
  addGeyser3D(87.2, 4.2, 6.8, 1.5, 'right', 18.5);
  addGeyser3D(89.5, 6.9, 5.0, 1.4, 'left', 16.5);
  addGeyser3D(101.2, 0, 1.8, 6.0, 'up', 19.0);

  addCoins3D([
    [9.4, 3.2], [9.4, 5.2], [15.5, 4.9], [17.2, 4.9], [22.0, 4.7], [24.0, 4.7],
    [26.8, 8.3], [28.5, 8.3], [35.0, 5.9], [42.0, 5.4], [44.0, 5.4],
    [50.5, 4.9], [52.2, 4.9], [57.1, 4.8], [61.5, 7.3], [67.5, 6.7],
    [79.1, 4.5], [84.0, 5.3], [86.8, 8.7], [88.2, 8.7], [107, 1.4], [108.5, 1.4]
  ]);
  addEnemies3D([
    [25, 22.8, 32.5, 3.2], [50, 47, 57, -3.5], [72, 68, 79, 3.6], [96, 94, 103, -3.7]
  ], 0x0284c7);

  // Background 3D Coral Hills & Swaying Seaweed
  for (let i = 0; i < 16; i++) {
    const hx = -8 + i * 9.5;
    const coral = new THREE.Mesh(new THREE.SphereGeometry(5.0 + (i % 3), 16, 12), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x0e7490 : 0x155e75, roughness: 0.75 }));
    coral.position.set(hx, -2.5, -10 - (i % 3) * 3); worldGroup.add(coral);
    const weed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 4.5 + (i % 3), 8), new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.6 }));
    weed.position.set(hx + 2, 1.2, -5.2 - (i % 2) * 2.5); weed.rotation.z = Math.sin(i) * 0.22; worldGroup.add(weed);
  }

  extendStageSection('WATER');
  // Stage 2 Mechanic: Leaping Fish Enemies!
  [
    [15, 9, 22, 13.8], [39, 32, 47, 14.8], [64, 57, 73, 15.2],
    [92, 86, 102, 14.5], [128, 121, 136, 15.0], [150, 142, 160, 15.5]
  ].forEach(([fx, fmin, fmax, fh]) => addLeapingFish3D(fx, fmin, fmax, fh));
  STATE.checkpoint = { active: false, mode: 'PLAY_STAGE2', subStage, bossTheme: null, x: 0, y: 2.0 };
  bossHud.classList.add('hidden');
  hudStage.textContent = 'ด่าน 2-' + subStage + ': โลกแห่งน้ำ 3D';
  AudioFX.playBGM('WATER', false);
  showStageIntro('WORLD 2 • STAGE 2-' + subStage + ' / 3', 'ด่าน 2-' + subStage + ': โลกแห่งน้ำ 2.5D', 'Aqua Geyser Lagoon', 'border-cyan-400/75');
  showTip('ขี่สายน้ำพุ 3D เพื่อพุ่งขึ้นบน หรือพุ่งซ้าย-ขวาข้ามเหวสู่ประตูมิติ!', 5.0);
  updateHUD();
}

function setupStage3(subStage = 1) {
  STATE.subStage = subStage;
  clearWorld();
  STATE.mode = 'PLAY_STAGE3';
  STATE.worldMaxX = 113;
  STATE.lavaSpawnTimer = 0.75;
  scene.background = skyTextures.FIRE;
  setupParallaxBackdrop('FIRE');
  scene.fog = new THREE.FogExp2(0x7c1d18, 0.0062);
  hemiLight.color.setHex(0xfed7aa); hemiLight.groundColor.setHex(0x450a0a);

  player.x = 0; player.y = 2.0; player.vx = 0; player.vy = 0;
  player.facing = 1; player.jumpsLeft = 2; player.dashTimer = 0; player.burstTimer = 0;
  heroMesh.visible = true;

  addPlatform3D(-4, 0, 15, 3.5, 'obsidian-ground');
  addPlatform3D(13.5, 2.4, 4.8, 0.75, 'magma-bridge');
  addPlatform3D(20.8, 4.4, 4.8, 0.75, 'magma-bridge');
  addPlatform3D(28, 0, 14, 3.5, 'obsidian-ground');
  addPlatform3D(33, 4.2, 4.5, 0.75, 'magma-bridge');
  addPlatform3D(44.5, 2.8, 5.0, 0.75, 'magma-bridge');
  addPlatform3D(52, 4.9, 5.0, 0.75, 'magma-bridge');
  addPlatform3D(59.5, 0, 14, 3.5, 'obsidian-ground');
  addPlatform3D(64.5, 3.8, 4.6, 0.75, 'magma-bridge');
  addPlatform3D(76, 2.7, 5.0, 0.75, 'magma-bridge');
  addPlatform3D(83.5, 4.8, 5.0, 0.75, 'magma-bridge');
  addPlatform3D(91, 0, 12, 3.5, 'obsidian-ground');
  addPlatform3D(105, 0, 14, 3.5, 'obsidian-ground');

  [39.5, 71.0, 100.5].forEach(addSpring3D);
  addCoins3D([
    [15.0, 3.5], [16.8, 3.5], [22.2, 5.5], [24.0, 5.5], [34.5, 5.3], [36.2, 5.3],
    [46.2, 3.9], [48.0, 3.9], [53.8, 6.0], [55.5, 6.0], [66.0, 4.9], [67.8, 4.9],
    [77.8, 3.8], [79.5, 3.8], [85.2, 5.9], [87.0, 5.9], [107, 1.4], [108.5, 1.4]
  ]);
  addEnemies3D([
    [32, 29, 39, 3.4], [63, 60.5, 70, -3.6], [94, 92, 100, 3.7]
  ], 0xdc2626);

  // Background 3D Erupting Volcanoes + glowing lava lake floor below
  const lavaFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 30),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  lavaFloor.rotation.x = -Math.PI / 2;
  lavaFloor.position.set(55, -3.2, -2);
  worldGroup.add(lavaFloor);

  for (let i = 0; i < 14; i++) {
    const vx = -8 + i * 11;
    const volc = new THREE.Mesh(new THREE.ConeGeometry(6.5, 11 + (i % 3) * 2.5, 10), new THREE.MeshStandardMaterial({ color: 0x3b0712, roughness: 0.9 }));
    volc.position.set(vx, 2.2, -13 - (i % 2) * 5); worldGroup.add(volc);
    const crater = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfb923c }));
    crater.position.set(vx, 7.6 + (i % 3) * 1.2, -13 - (i % 2) * 5); worldGroup.add(crater);
  }

  extendStageSection('FIRE');
  // Stage 3 Mechanic: Ground Fire Pits with Thermal Updraft Wind!
  [
    [13.5, 2.5, 7.2], [35.0, 2.6, 7.8], [64.0, 2.6, 7.5],
    [94.5, 2.6, 7.6], [129.0, 2.6, 7.8], [151.0, 2.6, 8.0]
  ].forEach(([ux, uw, uh]) => addFireUpdraft3D(ux, uw, uh));
  STATE.checkpoint = { active: false, mode: 'PLAY_STAGE3', subStage, bossTheme: null, x: 0, y: 2.0 };
  bossHud.classList.add('hidden');
  hudStage.textContent = 'ด่าน 3-' + subStage + ': โลกแห่งไฟ 3D';
  AudioFX.playBGM('FIRE', false);
  showStageIntro('WORLD 3 • STAGE 3-' + subStage + ' / 3', 'ด่าน 3-' + subStage + ': โลกแห่งไฟ 2.5D', 'Volcanic Lava Peak', 'border-orange-400/75');
  showTip('ระวังหินลาวา 3D พุ่งตกลงมา! ดูลำแสงเตือนสีแดงแล้วหลบหรือยิงดาวทำลาย!', 5.0);
  updateHUD();
}

function spawnIcicle3D(x, warnDur = 0.72) {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.44, 1.85, 6),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.45, roughness: 0.08, metalness: 0.25 })
  );
  cone.rotation.z = Math.PI; // point sharp tip downward!
  cone.castShadow = true;
  const warnRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.07, 8, 18),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.9 })
  );
  warnRing.position.y = 0.2;
  g.add(cone, warnRing);
  g.position.set(x, 12.2, 0);
  worldGroup.add(g);
  AudioFX.iceWarn();
  icicles.push({ x, y: 12.2, vy: 0, r: 0.56, warnTimer: warnDur, warnRing, mesh: g });
}

function setupStage4(subStage = 1) {
  STATE.subStage = subStage;
  clearWorld();
  STATE.mode = 'PLAY_STAGE4';
  STATE.worldMaxX = 114;
  STATE.lightningTimer = 1.1;
  STATE.lightningFlash = 0;
  scene.background = skyTextures.THUNDER;
  setupParallaxBackdrop('THUNDER');
  scene.fog = new THREE.FogExp2(0x1e1b4b, 0.0058);
  hemiLight.color.setHex(0xc4b5fd); hemiLight.groundColor.setHex(0x0f172a);

  player.x = 0; player.y = 2.0; player.vx = 0; player.vy = 0;
  player.facing = 1; player.jumpsLeft = 2; player.dashTimer = 0; player.burstTimer = 0;
  heroMesh.visible = true;

  addPlatform3D(-4, 0, 18, 3.5, 'storm-ground');
  addPlatform3D(8, 3.4, 4.8, 0.7, 'volt-platform');
  addPlatform3D(17, 0, 16, 3.5, 'storm-ground');
  addPlatform3D(21, 3.8, 5.0, 0.7, 'volt-platform');
  addPlatform3D(29, 5.8, 4.8, 0.7, 'volt-platform');
  addPlatform3D(36, 0, 17, 3.5, 'storm-ground');
  addPlatform3D(41, 3.6, 5.0, 0.7, 'volt-platform');
  addPlatform3D(56, 0, 18, 3.5, 'storm-ground');
  addPlatform3D(60, 3.8, 5.0, 0.7, 'volt-platform');
  addPlatform3D(68, 5.6, 4.8, 0.7, 'volt-platform');
  addPlatform3D(77, 0, 17, 3.5, 'storm-ground');
  addPlatform3D(82, 3.7, 5.2, 0.7, 'volt-platform');
  addPlatform3D(97, 0, 21, 3.5, 'storm-ground');
  addPlatform3D(101, 3.8, 5.0, 0.7, 'volt-platform');

  [31.5, 51.0, 72.0, 92.0].forEach(addSpring3D);
  addCoins3D([
    [9.5, 4.5], [11.2, 4.5], [22.5, 4.9], [24.2, 4.9], [30.5, 6.9], [32.2, 6.9],
    [42.5, 4.7], [44.2, 4.7], [61.5, 4.9], [63.2, 4.9], [69.5, 6.7], [71.2, 6.7],
    [83.5, 4.8], [85.5, 4.8], [102.5, 4.9], [104.5, 4.9]
  ]);
  addEnemies3D([
    [22, 18, 31, 3.6], [42, 37, 51, -3.8], [62, 57, 71, 3.9], [83, 78, 92, -4.0], [102, 98, 109, 3.9]
  ], 0xeab308);

  // Background 3D Metallic Lightning Spires & Storm Clouds
  for (let i = 0; i < 15; i++) {
    const sx = -6 + i * 10;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.0, 9.5, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 }));
    spire.position.set(sx, 2.5, -10 - (i % 3) * 3); worldGroup.add(spire);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 }));
    orb.position.set(sx, 7.4, -10 - (i % 3) * 3); worldGroup.add(orb);
  }

  extendStageSection('THUNDER');
  // Stage 4 Mechanic: Tesla Coils firing Electric Beams across the path!
  [
    [13.5, 1.4, 18.5, 1.4, 0.0],
    [39.0, 2.6, 44.5, 2.6, 1.3],
    [64.5, 1.5, 70.0, 1.5, 2.4],
    [93.0, 2.4, 98.5, 2.4, 0.8],
    [127.0, 1.6, 132.5, 1.6, 1.9],
    [148.5, 2.5, 154.0, 2.5, 0.5]
  ].forEach(([x1, y1, x2, y2, ph]) => addTeslaCoil3D(x1, y1, x2, y2, ph));
  STATE.checkpoint = { active: false, mode: 'PLAY_STAGE4', subStage, bossTheme: null, x: 0, y: 2.0 };
  bossHud.classList.add('hidden');
  hudStage.textContent = 'ด่าน 4-' + subStage + ': โลกแห่งสายฟ้า 3D';
  AudioFX.playBGM('THUNDER', false);
  showStageIntro('WORLD 4 • STAGE 4-' + subStage + ' / 3', 'ด่าน 4-' + subStage + ': โลกแห่งสายฟ้า 3D', 'Thunderstorm Spire', 'border-yellow-300/80');
  showTip('ระวังฟ้าผ่า 3D ลงพื้น! กระโดดหลบคลื่นไฟฟ้าที่วิ่งกระจายซ้าย-ขวา!', 5.0);
  updateHUD();
}

function setupStage5(subStage = 1) {
  STATE.subStage = subStage;
  clearWorld();
  STATE.mode = 'PLAY_STAGE5';
  STATE.worldMaxX = 114;
  STATE.icicleTimer = 1.0;
  scene.background = skyTextures.ICE;
  setupParallaxBackdrop('ICE');
  scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0042);
  hemiLight.color.setHex(0xe0f2fe); hemiLight.groundColor.setHex(0x0c4a6e);

  player.x = 0; player.y = 2.0; player.vx = 0; player.vy = 0;
  player.facing = 1; player.jumpsLeft = 2; player.dashTimer = 0; player.burstTimer = 0;
  heroMesh.visible = true;

  addPlatform3D(-4, 0, 19, 3.5, 'ice-ground');
  addPlatform3D(8, 3.2, 5.2, 0.7, 'ice-platform');
  addPlatform3D(18, 0, 17, 3.5, 'ice-ground');
  addPlatform3D(22, 3.7, 5.2, 0.7, 'ice-platform');
  addPlatform3D(30, 5.6, 5.0, 0.7, 'ice-platform');
  addPlatform3D(38, 0, 18, 3.5, 'ice-ground');
  addPlatform3D(43, 3.5, 5.2, 0.7, 'ice-platform');
  addPlatform3D(59, 0, 18, 3.5, 'ice-ground');
  addPlatform3D(63, 3.8, 5.2, 0.7, 'ice-platform');
  addPlatform3D(71, 5.5, 5.0, 0.7, 'ice-platform');
  addPlatform3D(80, 0, 17, 3.5, 'ice-ground');
  addPlatform3D(85, 3.6, 5.4, 0.7, 'ice-platform');
  addPlatform3D(100, 0, 19, 3.5, 'ice-ground');
  addPlatform3D(104, 3.6, 4.8, 0.7, 'ice-platform');

  [33.0, 53.5, 74.5, 95.0].forEach(addSpring3D);
  addCoins3D([
    [9.5, 4.3], [11.5, 4.3], [23.5, 4.8], [25.5, 4.8], [31.5, 6.7], [33.5, 6.7],
    [44.5, 4.6], [46.5, 4.6], [64.5, 4.9], [66.5, 4.9], [72.5, 6.6], [74.5, 6.6],
    [86.5, 4.7], [88.5, 4.7], [105.5, 4.7], [107.2, 4.7]
  ]);
  addEnemies3D([
    [24, 19, 33, 3.4], [45, 39, 54, -3.5], [65, 60, 75, 3.7], [86, 81, 95, -3.8], [105, 101, 111, 3.7]
  ], 0x38bdf8);

  // Background 3D Glaciers & Floating Ice Crystals
  for (let i = 0; i < 16; i++) {
    const gx = -8 + i * 9.5;
    const hG = 7 + (i % 3) * 3.5;
    const glacier = new THREE.Mesh(
      new THREE.ConeGeometry(2.4 + (i % 2) * 1.1, hG, 5),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x0284c7, emissiveIntensity: 0.22, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.88 })
    );
    glacier.position.set(gx, hG * 0.35 - 1, -11 - (i % 3) * 3.5);
    worldGroup.add(glacier);
  }
  // Ambient Falling 3D Snowflakes
  for (let s = 0; s < 38; s++) {
    const sf = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const sx = -10 + Math.random() * 130;
    const sy = 1 + Math.random() * 14;
    const sz = -6 + Math.random() * 10;
    sf.position.set(sx, sy, sz);
    worldGroup.add(sf);
    snowFlakes.push({ mesh: sf, x: sx, y: sy, z: sz, spd: 1.4 + Math.random() * 1.6, drift: Math.random() * 6.28 });
  }

  extendStageSection('ICE');
  // Stage 5 Mechanic: Giant Rolling Snowballs!
  [
    [12, 2, 15, 4.4, 0.82],
    [28, 19, 34, -4.8, 0.88],
    [48, 39, 55, 5.1, 0.90],
    [70, 60, 76, -5.2, 0.88],
    [92, 81, 96, 5.4, 0.92],
    [128, 120, 135, -5.5, 0.92],
    [148, 140, 154, 5.6, 0.95]
  ].forEach(([rx, rmin, rmax, rspd, rrad]) => addSnowRoller3D(rx, rmin, rmax, rspd, rrad));
  STATE.checkpoint = { active: false, mode: 'PLAY_STAGE5', subStage, bossTheme: null, x: 0, y: 2.0 };
  bossHud.classList.add('hidden');
  hudStage.textContent = 'ด่าน 5-' + subStage + ': โลกแห่งน้ำแข็ง 3D';
  AudioFX.playBGM('ICE', false);
  showStageIntro('WORLD 5 • STAGE 5-' + subStage + ' / 3', 'ด่าน 5-' + subStage + ': โลกแห่งน้ำแข็ง 3D', 'Frozen Crystal Glacier', 'border-sky-200/85');
  showTip('ระวังพื้นน้ำแข็งลื่น! คุมจังหวะเบรกให้ดี และหลบหรือยิงทำลายน้ำแข็งที่หล่นลงมา!', 5.2);
  updateHUD();
}

function setupStage6(subStage = 1) {
  clearWorld();
  STATE.mode = 'PLAY_STAGE6';
  STATE.subStage = subStage;
  STATE.worldMaxX = 172;
  STATE.spaceMeteorTimer = 1.0;
  scene.background = skyTextures.SPACE;
  setupParallaxBackdrop('SPACE');
  scene.fog = new THREE.FogExp2(0x1e1b4b, 0.0040);
  hemiLight.color.setHex(0xe879f9); hemiLight.groundColor.setHex(0x0f172a);

  player.x = 0; player.y = 2.0; player.vx = 0; player.vy = 0;
  player.facing = 1; player.jumpsLeft = 2; player.dashTimer = 0; player.burstTimer = 0;
  heroMesh.visible = true;

  addPlatform3D(-4, 0, 17, 3.5, 'space-ground');
  addPlatform3D(10, 4.2, 5.2, 0.7, 'space-platform');
  addPlatform3D(18, 0, 16, 3.5, 'space-ground');
  addPlatform3D(23, 5.0, 5.0, 0.7, 'space-platform');
  addPlatform3D(32, 7.2, 5.0, 0.7, 'space-platform');
  addPlatform3D(39, 0, 17, 3.5, 'space-ground');
  addPlatform3D(45, 4.8, 5.2, 0.7, 'space-platform');
  addPlatform3D(60, 0, 17, 3.5, 'space-ground');
  addPlatform3D(65, 5.2, 5.2, 0.7, 'space-platform');
  addPlatform3D(74, 7.4, 4.8, 0.7, 'space-platform');
  addPlatform3D(81, 0, 17, 3.5, 'space-ground');
  addPlatform3D(87, 4.8, 5.2, 0.7, 'space-platform');
  addPlatform3D(101, 0, 17, 3.5, 'space-ground');

  [35.5, 56.5, 77.5, 97.5].forEach(addSpring3D);
  addCoins3D([
    [11.5, 5.5], [13.5, 5.5], [24.5, 6.2], [26.5, 6.2], [33.5, 8.5], [35.5, 8.5],
    [46.5, 6.0], [48.5, 6.0], [66.5, 6.4], [68.5, 6.4], [75.5, 8.6], [77.5, 8.6],
    [88.5, 6.0], [90.5, 6.0], [104.0, 3.5], [106.5, 3.5]
  ]);
  addEnemies3D([
    [24, 19, 32, 3.6], [46, 40, 54, -3.8], [67, 61, 75, 4.0], [88, 82, 96, -4.1], [107, 102, 116, 4.2]
  ], 0xe879f9);

  // Cosmic 3D Ringed Planets & Floating Neon Asteroids
  for (let i = 0; i < 14; i++) {
    const px = -5 + i * 14;
    const pCol = [0xe879f9, 0x38bdf8, 0xfacc15, 0xf43f5e][i % 4];
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(1.6 + (i % 3) * 0.7, 18, 14),
      new THREE.MeshStandardMaterial({ color: pCol, emissive: pCol, emissiveIntensity: 0.35, roughness: 0.35 })
    );
    planet.position.set(px, 7.5 + (i % 3) * 2.2, -13 - (i % 3) * 4);
    if (i % 2 === 0) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6 + (i % 2) * 0.6, 0.14, 8, 28), new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.6 }));
      ring.rotation.x = 1.25; ring.rotation.y = 0.35;
      planet.add(ring);
    }
    worldGroup.add(planet);
  }

  extendStageSection('SPACE');
  STATE.checkpoint = { active: false, mode: 'PLAY_STAGE6', subStage, bossTheme: null, x: 0, y: 2.0 };
  bossHud.classList.add('hidden');
  hudStage.textContent = 'ด่าน 6-' + subStage + ': โลกอวกาศ 3D';
  AudioFX.playBGM('SPACE', false);
  showStageIntro('FINAL WORLD 6 • STAGE 6-' + subStage + ' / 3', 'ด่าน 6-' + subStage + ': โลกอวกาศ 3D', 'Low-Gravity Cosmic Meteor Belt', 'border-fuchsia-300/90');
  showTip('🚀 แรงโน้มถ่วงต่ำกระโดดลอยไกล! ระวังอุกกาบาตตกแทยงลงมาระเบิดเป็นหย่อมๆ!', 5.2);
  updateHUD();
}

// --- 6 Themed 3D Boss Arenas ---
function setupBossStage(theme = 'MUSHROOM') {
  clearWorld();
  STATE.mode = 'PLAY_BOSS';
  STATE.bossTheme = theme;
  STATE.bossClearTimer = 0;
  STATE.crystalsRequired = 0; STATE.crystalsCollected = 0;
  STATE.keysRequired = 0; STATE.keysCollected = 0;
  STATE.checkpoint = { active: true, mode: 'PLAY_BOSS', bossTheme: theme, x: -7.5, y: 2.0 };
  STATE.lightningFlash = 0;

  const cfgMap = {
    MUSHROOM: { ground: 'grass', plat: 'mushroom', hp: 38, worldNum: 1, border: 'border-rose-400/80', title: '👑 MUSHROOM KING BOSS 3D', hud: 'บอสโลก 1: ราชาเห็ดแฟนตาซี', tip: 'บอสทุ่งเห็ด 3D! สู้แบบ Turn-Based RPG สะสมเกจเรียกมนต์อสูร 6 ธาตุ!' },
    WATER:    { ground: 'coral-ground', plat: 'aqua-stone', hp: 46, worldNum: 2, border: 'border-cyan-300/80', title: '🌊 TIDAL LEVIATHAN BOSS 3D', hud: 'บอสโลก 2: เจ้าสมุทรน้ำพุ', tip: 'บอสโลกน้ำ 3D! ระวังเกราะน้ำและท่าจู่โจมเร็ว กดกันจังหวะทองให้เป๊ะ!' },
    FIRE:     { ground: 'obsidian-ground', plat: 'magma-bridge', hp: 54, worldNum: 3, border: 'border-orange-400/80', title: '🌋 MAGMA TITAN BOSS 3D', hud: 'บอสโลก 3: ยักษ์ภูเขาไฟ', tip: 'บอสโลกไฟ 3D! ระวังท่าชาร์จดาเมจหนัก อัญเชิญมังกรน้ำหรือน้ำแข็งโต้กลับ!' },
    THUNDER:  { ground: 'storm-ground', plat: 'volt-platform', hp: 62, worldNum: 4, border: 'border-yellow-300/85', title: '⚡ THUNDER EMPEROR BOSS 3D', hud: 'บอสโลก 4: จักรพรรดิสายฟ้า', tip: 'บอสโลกสายฟ้า 3D! แถบป้องกันวิ่งเร็วเป็นพิเศษ ตั้งสติแล้วสวนกลับ!' },
    ICE:      { ground: 'ice-ground', plat: 'ice-platform', hp: 72, worldNum: 5, border: 'border-sky-200/90', title: '❄️ FROST EMPEROR BOSS 3D', hud: 'บอสโลก 5: จักรพรรดิน้ำแข็ง', tip: 'บอสโลกน้ำแข็ง 3D! ใช้ฟีนิกซ์สุริยันเผาทำลายพายุหิมะ!' },
    SPACE:    { ground: 'space-ground', plat: 'space-platform', hp: 86, worldNum: 6, border: 'border-fuchsia-300/90', title: '🌌 COSMIC OVERLORD BOSS 3D', hud: 'บอสใหญ่โลก 6: จักรพรรดิอวกาศ', tip: 'บอสใหญ่จักรพรรดิอวกาศ 3D! ศึกชี้ชะตา ปลดปล่อยพลังมนต์อสูรให้เต็มพิกัด!' },
    STONE:    { ground: 'stone-ground', plat: 'stone-platform', hp: 108, worldNum: '★ EX', border: 'border-emerald-300/95', title: '🪨 ANCIENT STONE COLOSSUS (SECRET)', hud: 'บอสลับ (HC): อสูรหินโบราณ', tip: '💀 บอสลับปรากฏตัวหลังจบเกมโหมด HARDCORE! อสูรหินมีเกราะศิลาและท่าทุบปฐพีสุดโหด — ใช้ไม้ตาย/มนต์อสูรเจาะเกราะ!' }
  };
  const cfg = cfgMap[theme] || cfgMap.MUSHROOM;

  scene.background = skyTextures[theme] || skyTextures.THUNDER;
  setupParallaxBackdrop(theme);
  scene.fog = new THREE.FogExp2(theme === 'MUSHROOM' ? 0x93c5fd : (theme === 'WATER' ? 0x0891b2 : (theme === 'FIRE' ? 0x7c1d18 : (theme === 'ICE' ? 0x7dd3fc : (theme === 'STONE' ? 0x0f2924 : 0x1e1b4b)))), 0.0055);

  player.x = -7.5; player.y = 2.0; player.vx = 0; player.vy = 0;
  player.facing = 1; player.jumpsLeft = 2; player.dashTimer = 0; player.burstTimer = 0;
  heroMesh.visible = true;

  // Wide, clean, unobstructed 2.5D RPG Battle Stage (no floating platforms clipping the boss!)
  addPlatform3D(-15, 0, 30, 3.6, cfg.ground);

  if (theme === 'MUSHROOM') {
    worldGroup.add(createGiantMushroomBg(-11.5, -1, -9, 1.35, 0xef4444));
    worldGroup.add(createGiantMushroomBg(11.0, -1, -10, 1.45, 0xa855f7));
  } else if (theme === 'WATER') {
    // Decorative distant coral/water stage without blocking geysers
  } else if (theme === 'ICE') {
    for (let g = -12; g <= 12; g += 6) {
      const ic = new THREE.Mesh(
        new THREE.ConeGeometry(1.9, 8.5, 5),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x0284c7, emissiveIntensity: 0.25, roughness: 0.12, transparent: true, opacity: 0.85 })
      );
      ic.position.set(g, 3.0, -10); worldGroup.add(ic);
    }
    for (let s = 0; s < 26; s++) {
      const sf = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      const sx = -14 + Math.random() * 28, sy = 1 + Math.random() * 13, sz = -5 + Math.random() * 8;
      sf.position.set(sx, sy, sz); worldGroup.add(sf);
      snowFlakes.push({ mesh: sf, x: sx, y: sy, z: sz, spd: 1.5 + Math.random() * 1.4, drift: Math.random() * 6.28 });
    }
  } else if (theme === 'THUNDER') {
    const planet = new THREE.Mesh(new THREE.SphereGeometry(2.5, 20, 16), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.4 }));
    planet.position.set(-9, 8.5, -16);
    const pr = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.2, 8, 32), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xeab308, emissiveIntensity: 0.4 }));
    pr.rotation.set(1.2, 0.35, 0); planet.add(pr); worldGroup.add(planet);
  } else if (theme === 'STONE') {
    // Keep the hand-painted ancient stone monolith temple backdrop clean and unobstructed
  }


  const bMesh = createBoss3D(theme);
  bMesh.position.set(6.5, 0, 0);
  worldGroup.add(bMesh);
  boss = {
    x: 6.5, y: 0, w: 2.6, h: 3.2, vx: 0, vy: 0,
    hp: Math.max(10, Math.round(cfg.hp * getCurrentDiff().bossHpMult)), maxHp: Math.max(10, Math.round(cfg.hp * getCurrentDiff().bossHpMult)), theme,
    phaseNum: 1, vulnerable: true,
    p2State: 'ATTACK', p2Timer: 4.0, p2SubTimer: 0, lavaY: -1.2,
    state: 'INTRO', timer: 1.2, hurtTimer: 0, facing: -1, mesh: bMesh
  };
  player.trappedBubble = 0;
  player.frozenHits = 0;

  // Translucent Boss Invulnerability Shield Sphere (visible during Phase-2 shielded phases)
  bossShieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, wireframe: true })
  );
  bossShieldMesh.visible = false;
  worldGroup.add(bossShieldMesh);

  // Theme-specific Phase-2 Arena Props
  if (theme === 'MUSHROOM') {
    bossPoisonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(4.6, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
    );
    bossPoisonMesh.visible = false;
    worldGroup.add(bossPoisonMesh);
  } else if (theme === 'FIRE') {
    bossLavaMesh = new THREE.Mesh(
      new THREE.BoxGeometry(28, 4.4, 5.2),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xdc2626, emissiveIntensity: 0.9, roughness: 0.25, transparent: true, opacity: 0.9 })
    );
    bossLavaMesh.position.set(0, -3.5, 0);
    bossLavaMesh.visible = false;
    worldGroup.add(bossLavaMesh);
  } else if (theme === 'THUNDER') {
    // 2 Arena-spanning Tesla Laser Beams for Phase 2!
    [
      { x1: -12.5, y1: 1.35, x2: 12.5, y2: 1.35 },
      { x1: -12.5, y1: 4.7,  x2: 12.5, y2: 2.3 }
    ].forEach((bDef) => {
      const dx = bDef.x2 - bDef.x1, dy = bDef.y2 - bDef.y1;
      const dist = Math.hypot(dx, dy);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, dist, 8),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 })
      );
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, dist, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      beam.add(core);
      beam.position.set((bDef.x1 + bDef.x2) / 2, (bDef.y1 + bDef.y2) / 2, 0);
      beam.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
      beam.visible = false;
      worldGroup.add(beam);
      bossTeslaBeams.push({ ...bDef, beam, active: false });
    });
  }

  bossNameEl.textContent = cfg.title;
  bossHud.classList.remove('hidden');
  hudStage.textContent = cfg.hud;
  AudioFX.playBGM(theme, true);
  showStageIntro(theme === 'STONE' ? '💀 SECRET EX STAGE • HARDCORE BOSS' : `2.5D WORLD ${cfg.worldNum} • BOSS BATTLE`, cfg.hud, cfg.title, cfg.border);
  showTip(cfg.tip, 5.2);
  updateHUD();
}

// --- Hazard Spawners for Stage 3 (Lava Rocks) & Stage 4 (Lightning + Electric Waves) ---
function spawnLavaRock3D(rx, warnTime = 0.6) {
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.32 })
  );
  beam.position.set(rx, 7.5, 0);
  worldGroup.add(beam);

  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.62, 0),
    new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xf97316, emissiveIntensity: 0.85, roughness: 0.4 })
  );
  rock.position.set(rx, 13.5, 0);
  rock.visible = false;
  worldGroup.add(rock);

  lavaRocks.push({ x: rx, y: 13.5, vy: -11.5 - Math.random() * 3.5, r: 0.65, warnTimer: warnTime, beam, mesh: rock });
}

function spawnLightning3D(sx, warnTime = 0.78) {
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
  );
  beam.position.set(sx, 8.0, 0);
  worldGroup.add(beam);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.08, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(sx, 0.12, 0);
  worldGroup.add(ring);

  // Jagged 3D lightning bolt group
  const boltGroup = new THREE.Group();
  const bMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  let px = sx, py = 14;
  for (let s = 0; s < 7; s++) {
    const nx = s === 6 ? sx : sx + (Math.random() - 0.5) * 1.1;
    const ny = 14 - (s + 1) * 2;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.3, 6), bMat);
    seg.position.set((px + nx) / 2, (py + ny) / 2, 0);
    seg.rotation.z = Math.atan2(nx - px, py - ny);
    boltGroup.add(seg);
    px = nx; py = ny;
  }
  boltGroup.visible = false;
  worldGroup.add(boltGroup);

  lightningStrikes.push({ x: sx, warnTimer: warnTime, strikeTimer: 0.28, triggered: false, beam, ring, boltGroup });
}

function spawnElectricWaves3D(cx) {
  [-1, 1].forEach((dir) => {
    const mesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.52, 1.05, 5),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0xfef08a, emissiveIntensity: 0.9 })
    );
    mesh.position.set(cx + dir * 0.8, 0.52, 0);
    worldGroup.add(mesh);
    electricWaves.push({ x: cx + dir * 0.8, y: 0.52, vx: dir * 9.5, life: 2.4, mesh });
  });
}

// ============================================================
// Upgraded 5-Boss AI: Distinct Movement Patterns & Themed Attacks
// ============================================================
function spawnBossOrb3D(x, y, vx, vy, color, gravity = 0, radius = 0.52) {
  if (boss) boss.attackPoseTimer = Math.max(boss.attackPoseTimer || 0, 0.72);
  const mm = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.72, roughness: 0.2 })
  );
  mm.position.set(x, y, 0);
  worldGroup.add(mm);
  meteors.push({ x, y, vx, vy, gravity, color, mesh: mm });
}

function spawnBossShockwavePair(cx, color, speed = 10.5, height = 0.78) {
  if (boss) boss.attackPoseTimer = Math.max(boss.attackPoseTimer || 0, 0.68);
  [-1, 1].forEach((dir) => {
    const swM = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, height, 1.45),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.85 })
    );
    swM.position.set(cx + dir * 1.25, height * 0.5, 0);
    worldGroup.add(swM);
    shockwaves.push({ x: cx + dir * 1.25, y: height * 0.5, vx: dir * speed, life: 2.6, mesh: swM });
  });
}


function enterBossPhase2() {
  if (!boss) return;
  boss.phaseNum = 2;
  boss.hp = boss.maxHp;
  boss.vulnerable = true;
  boss.p2State = 'ATTACK';
  boss.p2Timer = 4.5;
  boss.p2SubTimer = 0.5;
  boss.lavaY = -1.2;
  boss.mesh.scale.set(1.16, 1.16, 1.16);
  player.hp = Math.min(player.maxHp, player.hp + 1);
  player.invulnTimer = Math.max(player.invulnTimer, 1.5);
  AudioFX.portal();
  AudioFX.bossSlam();
  addShake(0.45, 0.45);
  vibrateGamepad(280, 0.7, 1.0);
  spawnParticles3D(boss.x, boss.y + 1.8, 56, [0xf43f5e, 0xfde047, 0xe879f9, 0x38bdf8, 0xffffff], 4.5, 14, 1.0);
  spawnImpactRing3D(boss.x, boss.y + 1.6, 0xf43f5e, 0.5, 6.2, 0.55, 0);
  spawnImpactRing3D(boss.x, boss.y + 1.6, 0xfde047, 0.3, 4.8, 0.45, Math.PI / 2);
  STATE.lightningFlash = Math.max(STATE.lightningFlash, 0.45);

  const p2Tips = {
    MUSHROOM: '☠️ ร่าง 2! ราชาเห็ดปล่อยควันพิษรอบตัว — หลบควันพิษ รอจังหวะบอสเหนื่อยแล้วค่อยโจมตี!',
    FIRE:     '🌋 ร่าง 2! ยักษ์ภูเขาไฟทุบพื้นเรียกทะเลลาวาสูงขึ้น — รีบโดดขึ้นแท่นสูง รอลาวาลดแล้วโจมตี!',
    WATER:    '🫧 ร่าง 2! เจ้าสมุทรยิงฟองสบู่กักขัง — ถ้าติดฟองสบู่ลอยขึ้น ให้กดโจมตี (X/Y) รัวๆ เพื่อแตกฟอง!',
    THUNDER:  '⚡ ร่าง 2! จักรพรรดิสายฟ้าเปิดเสา Tesla ยิงขวางลาน — หลบเส้นสายฟ้า รอไฟดับแล้วค่อยโจมตี!',
    ICE:      '🥶 ร่าง 2! จักรพรรดิน้ำแข็งปล่อยพายุหิมะแช่แข็ง — ถ้าโดนแข็งให้กดกระโดด (Space/B) รัวๆ!',
    SPACE:    '☄️ ร่าง 2! จักรพรรดิอวกาศเรียกฝนอุกกาบาตรัวๆ — หลบจนกว่าฝนอุกกาบาตจะหยุดแล้วค่อยโจมตี!',
    STONE:    '🪨🔥 ร่าง 2! อสูรหินโบราณปลุกพลังรูนทองคำ — ระวังเกราะศิลาและมหาอุกกาบาตหินถล่มปฐพี!'
  };
  showTip(p2Tips[boss.theme] || '🔥 บอสเข้าสู่ร่างที่ 2 แล้ว!', 5.2);
  updateHUD();
}

function spawnBossBubble3D(x, y) {
  const g = new THREE.Group();
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x06b6d4, emissiveIntensity: 0.45, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55 })
  );
  const shine = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
  );
  shine.position.set(-0.32, 0.35, 0.55);
  g.add(sphere, shine);
  g.position.set(x, y, 0);
  worldGroup.add(g);
  bossBubbles.push({ x, y, life: 5.5, mesh: g });
}

function updateBossPhase2(dt) {
  const theme = boss.theme;
  boss.p2Timer -= dt;
  boss.p2SubTimer -= dt;

  // Update invulnerability shield visual
  if (bossShieldMesh) {
    bossShieldMesh.visible = !boss.vulnerable;
    if (bossShieldMesh.visible) {
      bossShieldMesh.position.set(boss.x, boss.y + 1.6, 0);
      bossShieldMesh.rotation.y += dt * 3.0;
      bossShieldMesh.rotation.x += dt * 1.5;
    }
  }

  // 1. MUSHROOM PHASE 2: Poison Cloud Aura (invulnerable) <-> Exhausted (vulnerable!)
  if (theme === 'MUSHROOM') {
    if (boss.p2State === 'ATTACK') {
      boss.vulnerable = false;
      boss.x += boss.facing * 4.2 * dt;
      boss.x = Math.max(-9.5, Math.min(9.5, boss.x));
      boss.y = Math.abs(Math.sin(STATE.time * 5)) * 0.4;
      boss.mesh.scale.set(1.16, 1.16, 1.16);
      if (bossPoisonMesh) {
        bossPoisonMesh.visible = true;
        bossPoisonMesh.position.set(boss.x, boss.y + 1.5, 0);
        const s = 0.92 + Math.sin(STATE.time * 8) * 0.12;
        bossPoisonMesh.scale.setScalar(s);
      }
      if (Math.random() < 0.45) {
        spawnParticles3D(boss.x + (Math.random() - 0.5) * 6.5, boss.y + 0.5 + Math.random() * 3.2, 2, [0x84cc16, 0xa855f7], 1.2, 3.8, 0.5);
      }
      // Poison cloud hurts player inside radius 4.4
      if (Math.hypot(player.x - boss.x, (player.y + 0.7) - (boss.y + 1.5)) < 4.35) {
        damagePlayer(1);
      }
      if (boss.p2Timer <= 0) {
        boss.p2State = 'EXHAUSTED';
        boss.p2Timer = 3.5;
        boss.vulnerable = true;
        if (bossPoisonMesh) bossPoisonMesh.visible = false;
        showTip('💥 ราชาเห็ดเหนื่อยหยุดปล่อยพิษแล้ว! รีบโจมตีเลย!', 2.6);
      }
    } else {
      boss.vulnerable = true;
      boss.y = 0;
      boss.mesh.scale.set(1.24, 0.84 + Math.sin(STATE.time * 12) * 0.05, 1.16);
      if (boss.p2Timer <= 0) {
        boss.p2State = 'ATTACK';
        boss.p2Timer = 4.4;
        AudioFX.bossSlam();
        showTip('☠️ ราชาเห็ดปล่อยควันพิษรอบตัวอีกแล้ว! รีบกระโดดหลบ!', 2.4);
      }
    }
  }

  // 2. FIRE PHASE 2: Slam -> Rising Lava Floor (get to high platforms!) -> Lava Recedes (vulnerable!)
  else if (theme === 'FIRE') {
    if (boss.p2State === 'ATTACK') {
      boss.vulnerable = false;
      boss.x += (0 - boss.x) * Math.min(1, dt * 3);
      boss.y += (5.2 - boss.y) * Math.min(1, dt * 3);
      if (bossLavaMesh) {
        bossLavaMesh.visible = true;
        boss.lavaY = Math.min(3.55, boss.lavaY + dt * 1.45);
        bossLavaMesh.position.set(0, boss.lavaY - 2.2, 0);
        if (Math.random() < 0.4) spawnParticles3D((Math.random() - 0.5) * 22, boss.lavaY, 1, [0xf97316, 0xfde047], 1.5, 4.5, 0.45);
        if (player.y < boss.lavaY - 0.15) {
          damagePlayer(1);
          player.vy = 14.5; // bounce player upward out of lava
        }
      }
      if (boss.p2SubTimer <= 0) {
        boss.p2SubTimer = 1.4;
        spawnLavaRock3D(Math.max(-9.5, Math.min(9.5, player.x)), 0.72);
      }
      if (boss.p2Timer <= 0) {
        boss.p2State = 'VULNERABLE';
        boss.p2Timer = 3.8;
        boss.vulnerable = true;
        showTip('💥 ลาวากำลังลดระดับแล้ว! ลงมาโจมตีบอสเลย!', 2.6);
      }
    } else {
      boss.vulnerable = true;
      boss.y += (0 - boss.y) * Math.min(1, dt * 5);
      if (bossLavaMesh) {
        boss.lavaY = Math.max(-1.6, boss.lavaY - dt * 2.8);
        bossLavaMesh.position.set(0, boss.lavaY - 2.2, 0);
        if (boss.lavaY <= -1.4) bossLavaMesh.visible = false;
      }
      if (boss.p2Timer <= 0) {
        boss.p2State = 'ATTACK';
        boss.p2Timer = 5.0;
        boss.p2SubTimer = 1.1;
        AudioFX.explode(); addShake(0.4, 0.4);
        showTip('🌋 บอสทุบพื้น! ลาวากำลังลอยสูงขึ้น รีบกระโดดขึ้นแท่นสูง!', 2.8);
      }
    }
  }

  // 3. WATER PHASE 2: Fires homing Giant Bubbles that trap & float the player (shoot to pop!)
  else if (theme === 'WATER') {
    boss.vulnerable = true;
    boss.phase = (boss.phase || 0) + dt * 2.5;
    boss.x += (Math.sin(boss.phase * 0.8) * 8.5 - boss.x) * Math.min(1, dt * 3.5);
    boss.y += ((2.8 + Math.sin(boss.phase * 1.7) * 1.4) - boss.y) * Math.min(1, dt * 4.0);
    if (boss.p2SubTimer <= 0) {
      boss.p2SubTimer = 2.1;
      spawnBossBubble3D(boss.x, boss.y + 1.4);
      AudioFX.geyser();
    }
    if (boss.p2Timer <= 0) {
      boss.p2Timer = 3.6;
      spawnBossShockwavePair(boss.x, 0x06b6d4, 10.8, 1.25);
    }
  }

  // 4. THUNDER PHASE 2: Arena Tesla Laser Beams (invulnerable while firing) <-> Cooldown (vulnerable!)
  else if (theme === 'THUNDER') {
    if (boss.p2State === 'ATTACK') {
      boss.vulnerable = false;
      boss.y = 3.8 + Math.sin(STATE.time * 6) * 0.5;
      boss.x += (Math.sin(STATE.time * 1.8) * 7.5 - boss.x) * Math.min(1, dt * 3);
      const charging = boss.p2Timer > 3.55;
      bossTeslaBeams.forEach((tb, idx) => {
        if (charging) {
          tb.active = false;
          tb.beam.visible = Math.floor(STATE.time * 24) % 2 === 0;
          tb.beam.scale.set(0.35, 1, 0.35);
        } else {
          tb.active = true;
          tb.beam.visible = true;
          const sc = 0.9 + Math.sin(STATE.time * 50 + idx) * 0.35;
          tb.beam.scale.set(sc, 1, sc);
          // Point-to-segment collision with player
          const px = player.x, py = player.y + 0.7;
          const vx = tb.x2 - tb.x1, vy = tb.y2 - tb.y1;
          const lenSq = Math.max(0.01, vx * vx + vy * vy);
          const proj = Math.max(0, Math.min(1, ((px - tb.x1) * vx + (py - tb.y1) * vy) / lenSq));
          if (Math.hypot(px - (tb.x1 + proj * vx), py - (tb.y1 + proj * vy)) < 0.72) {
            damagePlayer(1);
          }
        }
      });
      if (boss.p2Timer <= 0) {
        boss.p2State = 'COOLDOWN';
        boss.p2Timer = 3.4;
        boss.vulnerable = true;
        bossTeslaBeams.forEach(tb => { tb.active = false; tb.beam.visible = false; });
        showTip('💥 เสา Tesla หยุดยิงแล้ว! รีบโจมตีจักรพรรดิสายฟ้าเลย!', 2.6);
      }
    } else {
      boss.vulnerable = true;
      boss.y += (0.5 - boss.y) * Math.min(1, dt * 5);
      if (boss.p2Timer <= 0) {
        boss.p2State = 'ATTACK';
        boss.p2Timer = 4.4;
        AudioFX.lightning();
        showTip('⚡ เสา Tesla กำลังชาร์จยิงขวางลาน! หาช่องหลบ!', 2.4);
      }
    }
  }

  // 5. ICE PHASE 2: Blizzard Freeze Gust (freezes player -> mash Jump to break out!) + Skating
  else if (theme === 'ICE') {
    boss.vulnerable = true;
    if (!boss.skateDir) boss.skateDir = -1;
    boss.x += boss.skateDir * 10.5 * dt;
    if (boss.x <= -9.5) { boss.x = -9.5; boss.skateDir = 1; }
    if (boss.x >= 9.5) { boss.x = 9.5; boss.skateDir = -1; }
    boss.y = 0;

    if (boss.p2State === 'ATTACK') {
      // Swirling blizzard particles across arena
      if (Math.random() < 0.6) spawnParticles3D((Math.random() - 0.5) * 22, 1 + Math.random() * 8, 2, [0xe0f2fe, 0x7dd3fc, 0xffffff], 2, 7, 0.45);
      if (boss.p2SubTimer <= 0) {
        boss.p2SubTimer = 2.8;
        if (player.frozenHits <= 0 && player.invulnTimer <= 0 && player.burstTimer <= 0) {
          player.frozenHits = 4;
          player.vx = 0;
          AudioFX.iceShatter();
          vibrateGamepad(160, 0.5, 0.7);
          showTip('🥶 พายุหิมะแช่แข็งตัวคุณ! กดปุ่มกระโดด (Space / B / A) รัวๆ ให้น้ำแข็งแตก!', 3.6);
        }
      }
      if (boss.p2Timer <= 0) {
        boss.p2State = 'ICICLES';
        boss.p2Timer = 2.4;
        for (let m = 0; m < 4; m++) spawnIcicle3D(-8.5 + m * 5.5, 0.65 + m * 0.14);
      }
    } else {
      if (boss.p2Timer <= 0) {
        boss.p2State = 'ATTACK';
        boss.p2Timer = 4.2;
        boss.p2SubTimer = 1.2;
        AudioFX.iceWarn();
        showTip('❄️ พายุหิมะกำลังพัดมา ระวังถูกแช่แข็ง!', 2.2);
      }
    }
  }

  // 6. SPACE PHASE 2: Rapid Diagonal Meteor Storm (shielded) <-> Storm Clears (vulnerable window!)
  else if (theme === 'SPACE') {
    if (boss.p2State === 'ATTACK') {
      boss.vulnerable = false;
      boss.phase = (boss.phase || 0) + dt * 2.4;
      boss.x += (Math.sin(boss.phase) * 8.5 - boss.x) * Math.min(1, dt * 3.5);
      boss.y += (6.2 - boss.y) * Math.min(1, dt * 4.0);
      if (boss.p2SubTimer <= 0) {
        boss.p2SubTimer = 0.46;
        spawnDiagonalMeteor3D(-9.5 + Math.random() * 19.0);
      }
      if (boss.p2Timer <= 0) {
        boss.p2State = 'VULNERABLE';
        boss.p2Timer = 3.8;
        boss.vulnerable = true;
        showTip('💥 อุกกาบาตหยุดตกแล้ว! โจมตีจักรพรรดิอวกาศเลย!', 2.8);
      }
    } else {
      boss.vulnerable = true;
      boss.y += (2.4 - boss.y) * Math.min(1, dt * 4.5);
      boss.x += (Math.sin(STATE.time * 1.5) * 4.0 - boss.x) * Math.min(1, dt * 2.5);
      if (boss.p2Timer <= 0) {
        boss.p2State = 'ATTACK';
        boss.p2Timer = 4.8;
        boss.p2SubTimer = 0.35;
        AudioFX.lavaDrop();
        showTip('☄️ ฝนอุกกาบาตถล่มรัวๆ! รีบหลบและรอจังหวะหยุดตก!', 2.6);
      }
    }
  }

  // Update Homing Bubbles (Water Phase 2)
  for (let i = bossBubbles.length - 1; i >= 0; i--) {
    const bb = bossBubbles[i];
    bb.life -= dt;
    const dx = player.x - bb.x, dy = (player.y + 0.8) - bb.y;
    const dist = Math.max(0.5, Math.hypot(dx, dy));
    bb.x += (dx / dist) * 5.2 * dt;
    bb.y += (dy / dist) * 5.2 * dt;
    bb.mesh.position.set(bb.x, bb.y, 0);
    bb.mesh.scale.setScalar(1 + Math.sin(STATE.time * 9 + i) * 0.08);
    if (dist < 1.15 && player.trappedBubble <= 0 && player.invulnTimer <= 0 && player.burstTimer <= 0) {
      player.trappedBubble = 3;
      AudioFX.geyser();
      vibrateGamepad(140, 0.4, 0.6);
      showTip('🫧 ติดอยู่ในฟองสบู่! กดปุ่มโจมตี (X / Y) รัวๆ เพื่อยิงให้ฟองสบู่แตก!', 3.8);
      worldGroup.remove(bb.mesh); bossBubbles.splice(i, 1);
      continue;
    }
    if (bb.life <= 0) { worldGroup.remove(bb.mesh); bossBubbles.splice(i, 1); }
  }

  boss.mesh.position.set(boss.x, boss.y, 0.45);
}

function updateBossAI(dt) {
  if (!boss || STATE.mode !== 'PLAY_BOSS') return;

  if (boss.state === 'DEFEATED') {
    STATE.bossClearTimer -= dt;
    if (STATE.bossClearTimer <= 0) {
      if (boss.theme === 'MUSHROOM') { STATE.nextStage = 'STAGE2'; warpText.textContent = '🌊 ทะลุมิติสู่โลกแห่งน้ำ 3D! 🌊'; }
      else if (boss.theme === 'WATER') { STATE.nextStage = 'STAGE3'; warpText.textContent = '🌋 ทะลุมิติสู่โลกแห่งไฟ 3D! 🌋'; }
      else if (boss.theme === 'FIRE') { STATE.nextStage = 'STAGE4'; warpText.textContent = '⚡ ทะลุมิติสู่โลกแห่งสายฟ้า 3D! ⚡'; }
      else if (boss.theme === 'THUNDER') { STATE.nextStage = 'STAGE5'; STATE.nextSubStage = 1; warpText.textContent = '❄️ ทะลุมิติสู่โลกแห่งน้ำแข็ง 5-1! ❄️'; }
      else if (boss.theme === 'SPACE') { STATE.nextStage = 'BOSS_STONE'; warpText.textContent = '💀🪨 บอสลับปรากฏตัว! วิหารอสูรหินโบราณ! 🪨💀'; }
      else { STATE.nextStage = 'STAGE6'; STATE.nextSubStage = 1; warpText.textContent = '🚀 ทะลุมิติสู่โลกอวกาศ 6-1! 🚀'; }
      STATE.mode = 'PORTAL_WARP'; STATE.warpTimer = 0;
      bossHud.classList.add('hidden'); warpOverlay.classList.remove('hidden');
    }
    return;
  }

  boss.facing = player.x < boss.x ? -1 : 1;
  if (boss.hurtTimer > 0) {
    boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);
  }
  if (boss.attackPoseTimer > 0) {
    boss.attackPoseTimer = Math.max(0, boss.attackPoseTimer - dt);
  }
  const bud = boss.mesh.userData || {};
  if (bud.is25DHybrid && bud.bossShaderMat) {
    const u = bud.bossShaderMat.uniforms;
    u.uTime.value = STATE.time;
    u.uHitFlash.value = boss.hurtTimer > 0 ? Math.min(1.0, boss.hurtTimer / 0.14) : 0.0;
    u.uPhase2.value = boss.phaseNum === 2 ? 1.0 : 0.0;
    u.uFlipX.value = boss.facing < 0 ? 1.0 : -1.0;

    // 3-Pose Action State Machine: idle | attack | rage
    const st = boss.state || '';
    const isAttackState = (
      st === 'SPECIAL' || st === 'HYDRO_DASH' || st === 'NOVA_BURST' ||
      st === 'DASH' || st === 'BEAM' || st === 'BARRAGE' || (boss.attackPoseTimer || 0) > 0
    );
    const isRageState = (
      st === 'JUMP_SLAM' || st === 'BLIZZARD_HOVER' || st === 'INTRO' ||
      st === 'PHASE2_INTRO' || boss.hurtTimer > 0 || (boss.vy || 0) > 4.0 ||
      (boss.phaseNum === 2 && Math.sin(STATE.time * 2.2) > 0.68 && !isAttackState)
    );
    const desiredPose = isAttackState ? 'attack' : (isRageState ? 'rage' : 'idle');
    if (typeof bud.setBossPose === 'function') {
      bud.setBossPose(desiredPose, dt);
    }

    if (bud.spritePivot) {
      const breath = Math.sin(STATE.time * (boss.phaseNum === 2 ? 5.6 : 3.4));
      const poseScaleBoost = desiredPose === 'rage' ? 0.055 : (desiredPose === 'attack' ? 0.04 : 0.0);
      const sx = 1.0 + poseScaleBoost + breath * 0.032 + (boss.hurtTimer > 0 ? 0.07 : 0);
      const sy = 1.0 + poseScaleBoost - breath * 0.036 - (boss.hurtTimer > 0 ? 0.05 : 0);
      bud.spritePivot.scale.set(sx, sy, 1.0);
      const targetLean = desiredPose === 'attack'
        ? -boss.facing * 0.09
        : (st === 'HYDRO_DASH' ? -boss.facing * 0.14 : Math.sin(STATE.time * 2.3) * 0.035);
      bud.spritePivot.rotation.z += (targetLean - bud.spritePivot.rotation.z) * Math.min(1, dt * 11);
      const targetBobY = desiredPose === 'rage' ? 0.22 : (desiredPose === 'attack' ? -0.06 : Math.sin(STATE.time * 3.0) * 0.08);
      bud.spritePivot.position.y += (targetBobY - bud.spritePivot.position.y) * Math.min(1, dt * 10);
    }
    if (bud.runeRing) bud.runeRing.rotation.z += dt * (desiredPose === 'rage' ? 4.2 : (boss.phaseNum === 2 ? 3.2 : 1.5));
    if (bud.backGlow) {
      const gs = (desiredPose === 'rage' ? 1.15 : (boss.phaseNum === 2 ? 1.08 : 0.96)) + Math.sin(STATE.time * 4.5) * 0.06;
      bud.backGlow.material.opacity = desiredPose === 'rage' ? 0.44 : (boss.phaseNum === 2 ? 0.38 : 0.26);
      bud.backGlow.scale.setScalar(9.2 * gs);
    }
  } else if (bud.body && bud.body.material && bud.body.material.emissive) {
    bud.body.material.emissive.setHex(boss.hurtTimer > 0 ? 0xffffff : bud.baseEmissive);
  }
  if (bud.crown) bud.crown.rotation.y += dt * 2.1;
  if (bud.spinPart) {
    bud.spinPart.rotation.y += dt * (boss.phaseNum === 2 ? 3.2 : 1.8);
  }

  // Player vs Boss body collision (skip while Thunder Emperor is blinked out)
  if (boss.mesh.visible && Math.abs(player.x - boss.x) < 1.65 && player.y < boss.y + boss.h && player.y + player.h > boss.y) {
    if (player.dashTimer > 0 || player.burstTimer > 0) {
      damageBoss(2, player.x, player.y + 0.8);
      player.dashTimer = 0; player.vx = -boss.facing * 9.5; player.vy = 9.0;
      player.invulnTimer = Math.max(player.invulnTimer, 0.45);
    } else {
      damagePlayer(1);
    }
  }

  if (boss.phaseNum === 2) {
    updateBossPhase2(dt);
    return;
  }
  boss.timer -= dt;
  boss.stepTimer = (boss.stepTimer || 0) - dt;
  const theme = boss.theme;

  if (boss.state === 'INTRO') {
    if (boss.timer <= 0) {
      boss.state = 'MOVE_PATTERN';
      boss.timer = 2.0;
      boss.hopCount = 0;
      boss.phase = 0;
    }
    boss.mesh.position.set(boss.x, boss.y, 0.45);
    return;
  }

  // --- THEME 1: MUSHROOM KING (Triple Elastic Hops + High Leap Slam + Spore Arc Volley) ---
  if (theme === 'MUSHROOM') {
    if (boss.state === 'MOVE_PATTERN') {
      boss.vy -= 28 * dt;
      boss.x += (boss.vx || 0) * dt;
      boss.y += boss.vy * dt;
      boss.x = Math.max(-10, Math.min(10, boss.x));
      if (boss.y <= 0) {
        boss.y = 0;
        if ((boss.hopCount || 0) < 3) {
          boss.hopCount = (boss.hopCount || 0) + 1;
          boss.vy = 11.2;
          boss.vx = boss.facing * 5.2;
          AudioFX.jump();
          spawnParticles3D(boss.x, 0.2, 8, [0xec4899, 0xfde047], 2, 5, 0.35);
        } else {
          boss.vx = 0; boss.vy = 0;
          if (Math.random() < 0.5) {
            boss.state = 'JUMP_SLAM';
            boss.vy = 17.5;
            boss.vx = Math.max(-8, Math.min(8, (player.x - boss.x) * 1.15));
          } else {
            boss.state = 'SPECIAL';
            boss.timer = 1.45;
            // Arcing Spore Rain Volley
            for (let m = -2; m <= 2; m++) {
              spawnBossOrb3D(boss.x, boss.y + 2.4, m * 3.6 + boss.facing * 1.5, 9.5 + Math.abs(m) * 0.8, 0xec4899, 16.5, 0.52);
            }
            AudioFX.bossSlam();
          }
        }
      }
    } else if (boss.state === 'JUMP_SLAM') {
      boss.vy -= 32 * dt; boss.x += boss.vx * dt; boss.y += boss.vy * dt;
      boss.x = Math.max(-10, Math.min(10, boss.x));
      if (boss.y <= 0) {
        boss.y = 0; boss.vy = 0; boss.vx = 0;
        AudioFX.bossSlam(); addShake(0.32, 0.35);
        spawnBossShockwavePair(boss.x, 0xf43f5e, 10.5, 0.78);
        spawnParticles3D(boss.x, 0.2, 20, [0xec4899, 0xfde047, 0xffffff], 3, 8, 0.5);
        boss.state = 'RECOVER'; boss.timer = 0.95;
      }
    } else {
      boss.y += (0 - boss.y) * Math.min(1, dt * 8);
      if (boss.timer <= 0) { boss.state = 'MOVE_PATTERN'; boss.hopCount = 0; boss.timer = 2.0; }
    }
  }

  // --- THEME 2: TIDAL LEVIATHAN (Sine-Wave Swim Glide + Low Hydro-Dash Sweep + Twin Tsunami & Orb Fan) ---
  else if (theme === 'WATER') {
    if (boss.state === 'MOVE_PATTERN') {
      boss.phase = (boss.phase || 0) + dt * 2.4;
      const targetX = Math.sin(boss.phase * 0.75) * 8.5;
      const targetY = 2.8 + Math.sin(boss.phase * 1.9) * 1.5;
      boss.x += (targetX - boss.x) * Math.min(1, dt * 3.5);
      boss.y += (targetY - boss.y) * Math.min(1, dt * 4.0);
      if (Math.random() < 0.25) spawnParticles3D(boss.x, boss.y + 0.6, 2, [0x38bdf8, 0x67e8f9], 1, 3, 0.3);
      if (boss.timer <= 0) {
        if (Math.random() < 0.5) {
          boss.state = 'HYDRO_DASH';
          boss.dashDir = boss.x > 0 ? -1 : 1;
          boss.timer = 1.35;
          AudioFX.geyser();
        } else {
          boss.state = 'SPECIAL';
          boss.timer = 1.55;
          // Twin Tsunami Waves + Triple Hydro-Orb Fan
          spawnBossShockwavePair(boss.x, 0x06b6d4, 10.2, 1.3);
          const dx = player.x - boss.x, dy = (player.y + 0.8) - (boss.y + 1.2);
          const len = Math.max(1, Math.hypot(dx, dy));
          [-0.26, 0, 0.26].forEach((ang) => {
            const c = Math.cos(ang), s = Math.sin(ang);
            const nx = (dx / len) * c - (dy / len) * s;
            const ny = (dx / len) * s + (dy / len) * c;
            spawnBossOrb3D(boss.x, boss.y + 1.2, nx * 10.5, ny * 10.5, 0x22d3ee, 0, 0.5);
          });
          AudioFX.geyser();
        }
      }
    } else if (boss.state === 'HYDRO_DASH') {
      boss.y += (0.35 - boss.y) * Math.min(1, dt * 10);
      boss.x += (boss.dashDir || -1) * 14.5 * dt;
      if (Math.random() < 0.55) spawnParticles3D(boss.x, boss.y + 0.5, 3, [0x38bdf8, 0xa5f3fc, 0xffffff], 2, 5, 0.35);
      if (Math.abs(boss.x) >= 10.2 || boss.timer <= 0) {
        boss.x = Math.max(-10, Math.min(10, boss.x));
        boss.state = 'RECOVER'; boss.timer = 0.85;
      }
    } else {
      boss.y += (2.4 - boss.y) * Math.min(1, dt * 4);
      if (boss.timer <= 0) { boss.state = 'MOVE_PATTERN'; boss.timer = 2.2; }
    }
  }

  // --- THEME 3: MAGMA TITAN (Heavy Shaking March + Volcano Leap Slam + Lava Rock Barrage & Fireballs) ---
  else if (theme === 'FIRE') {
    if (boss.state === 'MOVE_PATTERN') {
      boss.y = Math.abs(Math.sin(STATE.time * 5.2)) * 0.35;
      boss.x += boss.facing * 3.8 * dt;
      boss.x = Math.max(-10, Math.min(10, boss.x));
      if (boss.stepTimer <= 0) {
        boss.stepTimer = 0.55;
        addShake(0.08, 0.12);
        spawnParticles3D(boss.x, 0.2, 6, [0xf97316, 0xfacc15], 1.5, 4.5, 0.35);
      }
      if (boss.timer <= 0) {
        if (Math.random() < 0.48) {
          boss.state = 'JUMP_SLAM';
          boss.vy = 16.5;
          boss.vx = boss.facing * 6.0;
        } else {
          boss.state = 'SPECIAL';
          boss.timer = 1.75;
          // 5 Falling Lava Rocks + Aimed Fireball Arc
          for (let m = 0; m < 5; m++) spawnLavaRock3D(-9.5 + m * 4.5 + (Math.random() - 0.5) * 1.5, 0.52 + m * 0.14);
          spawnBossOrb3D(boss.x, boss.y + 2.2, boss.facing * 8.5, 7.5, 0xf97316, 15.0, 0.58);
          AudioFX.lavaDrop();
        }
      }
    } else if (boss.state === 'JUMP_SLAM') {
      boss.vy -= 30 * dt; boss.x += boss.vx * dt; boss.y += boss.vy * dt;
      boss.x = Math.max(-10, Math.min(10, boss.x));
      if (boss.y <= 0) {
        boss.y = 0; boss.vy = 0; boss.vx = 0;
        AudioFX.explode(); addShake(0.38, 0.38);
        spawnBossShockwavePair(boss.x, 0xf97316, 11.2, 0.9);
        spawnBossOrb3D(boss.x, 1.5, -5.5, 10.5, 0xfacc15, 18.0, 0.5);
        spawnBossOrb3D(boss.x, 1.5, 5.5, 10.5, 0xfacc15, 18.0, 0.5);
        spawnParticles3D(boss.x, 0.3, 24, [0xf97316, 0xef4444, 0xfde047], 3.5, 9.5, 0.6);
        boss.state = 'RECOVER'; boss.timer = 1.05;
      }
    } else {
      boss.y += (0 - boss.y) * Math.min(1, dt * 8);
      if (boss.timer <= 0) { boss.state = 'MOVE_PATTERN'; boss.timer = 2.0; }
    }
  }

  // --- THEME 4: THUNDER EMPEROR (Lightning Blink-Teleport + Sky Bolt Lock + Electric Wave Dive) ---
  else if (theme === 'THUNDER') {
    if (boss.state === 'MOVE_PATTERN') {
      boss.y = 1.8 + Math.sin(STATE.time * 5.0) * 0.55;
      if (boss.timer <= 0) {
        boss.state = 'BLINK_OUT';
        boss.timer = 0.38;
        boss.mesh.visible = false;
        AudioFX.lightning();
        spawnParticles3D(boss.x, boss.y + 1.4, 20, [0x38bdf8, 0xfde047, 0xc084fc], 3, 9, 0.45);
      }
    } else if (boss.state === 'BLINK_OUT') {
      if (boss.timer <= 0) {
        // Teleport to opposite side or center-high!
        const spots = [-8.5, 0, 8.5].filter(sx => Math.abs(sx - boss.x) > 3.5);
        boss.x = spots[Math.floor(Math.random() * spots.length)];
        boss.mesh.visible = true;
        AudioFX.lightning();
        spawnParticles3D(boss.x, boss.y + 1.4, 20, [0xfde047, 0x38bdf8, 0xffffff], 3, 9, 0.45);
        if (Math.random() < 0.45) {
          boss.state = 'JUMP_SLAM';
          boss.y = 7.2; boss.vy = -2.0; boss.vx = 0;
        } else {
          boss.state = 'SPECIAL';
          boss.timer = 1.5;
          spawnLightning3D(Math.max(-9, Math.min(9, player.x)), 0.68);
          spawnLightning3D(Math.max(-9, Math.min(9, -player.x * 0.6)), 0.92);
          [-0.22, 0, 0.22].forEach((vyOff) => {
            spawnBossOrb3D(boss.x, boss.y + 1.3, boss.facing * 12.5, vyOff * 12, 0xfacc15, 0, 0.46);
          });
        }
      }
    } else if (boss.state === 'JUMP_SLAM') {
      boss.vy -= 36 * dt; boss.y += boss.vy * dt;
      if (boss.y <= 0) {
        boss.y = 0; boss.vy = 0;
        AudioFX.bossSlam(); addShake(0.35, 0.35);
        spawnElectricWaves3D(boss.x);
        boss.state = 'RECOVER'; boss.timer = 0.95;
      }
    } else {
      boss.y += (1.8 - boss.y) * Math.min(1, dt * 5);
      if (boss.timer <= 0) { boss.state = 'MOVE_PATTERN'; boss.timer = 1.45; }
    }
  }

  // --- THEME 5: FROST EMPEROR (High-Speed Ice Skate Glide + Hover Blizzard Icicle Curtain + Cryo Fan) ---
  else if (theme === 'ICE') {
    if (boss.state === 'MOVE_PATTERN') {
      // High-speed ice skating across the slippery arena!
      boss.y += (0 - boss.y) * Math.min(1, dt * 10);
      if (!boss.skateDir) boss.skateDir = -1;
      boss.x += boss.skateDir * 12.2 * dt;
      if (boss.x <= -9.8) { boss.x = -9.8; boss.skateDir = 1; AudioFX.iceShatter(); }
      if (boss.x >= 9.8) { boss.x = 9.8; boss.skateDir = -1; AudioFX.iceShatter(); }
      if (Math.random() < 0.45) spawnParticles3D(boss.x, 0.2, 2, [0xe0f2fe, 0x7dd3fc, 0xffffff], 1.5, 4, 0.35);
      if (boss.timer <= 0) {
        if (Math.random() < 0.55) {
          boss.state = 'BLIZZARD_HOVER';
          boss.timer = 1.9;
          boss.curtainFired = false;
          AudioFX.iceWarn();
        } else {
          boss.state = 'SPECIAL';
          boss.timer = 1.5;
          // Twin Cryo Waves + 4-Shard Frost Fan
          spawnBossShockwavePair(boss.x, 0x7dd3fc, 11.4, 0.85);
          for (let f = -1.5; f <= 1.5; f += 1) {
            spawnBossOrb3D(boss.x, boss.y + 1.6, boss.facing * 10.5, f * 2.6 + 1.5, 0x7dd3fc, 4.0, 0.46);
          }
          AudioFX.iceShatter();
        }
      }
    } else if (boss.state === 'BLIZZARD_HOVER') {
      boss.y += (4.8 - boss.y) * Math.min(1, dt * 5.5);
      boss.x += (0 - boss.x) * Math.min(1, dt * 3.0);
      if (!boss.curtainFired && boss.y > 3.6) {
        boss.curtainFired = true;
        // Sweeping 5-Icicle Glacier Curtain!
        for (let m = 0; m < 5; m++) {
          spawnIcicle3D(-9.0 + m * 4.5 + (Math.random() - 0.5) * 1.2, 0.58 + m * 0.15);
        }
      }
      if (boss.timer <= 0) {
        boss.state = 'JUMP_SLAM';
        boss.vy = -3.0; boss.vx = 0;
      }
    } else if (boss.state === 'JUMP_SLAM') {
      boss.vy -= 34 * dt; boss.y += boss.vy * dt;
      if (boss.y <= 0) {
        boss.y = 0; boss.vy = 0;
        AudioFX.bossSlam(); AudioFX.iceShatter(); addShake(0.36, 0.35);
        spawnBossShockwavePair(boss.x, 0x38bdf8, 11.8, 0.85);
        spawnParticles3D(boss.x, 0.3, 24, [0xe0f2fe, 0x38bdf8, 0xffffff], 3.5, 9, 0.6);
        boss.state = 'RECOVER'; boss.timer = 0.95;
      }
    } else {
      boss.y += (0 - boss.y) * Math.min(1, dt * 8);
      if (boss.timer <= 0) { boss.state = 'MOVE_PATTERN'; boss.timer = 2.2; }
    }
  }

  // --- THEME 6: COSMIC OVERLORD (Orbital Figure-8 Flight + Diagonal Meteor Shower + Nova Burst) ---
  else if (theme === 'SPACE') {
    if (boss.state === 'MOVE_PATTERN') {
      boss.phase = (boss.phase || 0) + dt * 2.1;
      const tx = Math.sin(boss.phase * 0.85) * 9.0;
      const ty = 4.2 + Math.cos(boss.phase * 1.7) * 2.2;
      boss.x += (tx - boss.x) * Math.min(1, dt * 3.8);
      boss.y += (ty - boss.y) * Math.min(1, dt * 3.8);
      if (Math.random() < 0.3) spawnParticles3D(boss.x, boss.y + 1.0, 2, [0xe879f9, 0x38bdf8, 0xfde047], 1.5, 4, 0.35);
      if (boss.timer <= 0) {
        if (Math.random() < 0.55) {
          boss.state = 'SPECIAL';
          boss.timer = 1.85;
          // Diagonal Exploding Meteor Shower across arena!
          for (let m = 0; m < 4; m++) {
            spawnDiagonalMeteor3D(-8.5 + m * 5.5 + (Math.random() - 0.5) * 1.8);
          }
          AudioFX.lavaDrop();
        } else {
          boss.state = 'NOVA_BURST';
          boss.timer = 1.5;
          // 6-Way Cosmic Nova Orbs + Twin Plasma Shockwaves
          for (let a = 0; a < 6; a++) {
            const ang = (a / 6) * Math.PI * 2 + STATE.time;
            spawnBossOrb3D(boss.x, boss.y + 1.4, Math.cos(ang) * 9.5, Math.sin(ang) * 9.5, 0xe879f9, 0, 0.5);
          }
          spawnBossShockwavePair(boss.x, 0xe879f9, 11.5, 0.9);
          AudioFX.lightning();
        }
      }
    } else {
      boss.y += (3.8 - boss.y) * Math.min(1, dt * 3.5);
      if (boss.timer <= 0) { boss.state = 'MOVE_PATTERN'; boss.timer = 2.1; }
    }
  }

  boss.mesh.position.set(boss.x, boss.y, 0.45);
}

// ============================================================
// Turn-Based RPG Boss Battle System with Active Timing Bar
// ============================================================
const RPG_HERO_SKILLS = {
  fire:   { name: '🔥 Flame Slash',  cost: 30, desc: 'ใช้ 30★ • ดาเมจไฟ+เผา',   baseDmg: 5, effect: 'burn',  col: 0xf97316 },
  leafy:  { name: '🌿 Nature Bloom', cost: 30, desc: 'ใช้ 30★ • ตี+ฮีล 2♥',     baseDmg: 4, effect: 'heal',  col: 0x22c55e },
  needle: { name: '🧊 Glacial Spear',cost: 30, desc: 'ใช้ 30★ • เจาะเกราะ+หยุดชาร์จ', baseDmg: 6, effect: 'ice_pierce', col: 0x38bdf8 },
  bomby:  { name: '💣 Mega Blast',   cost: 30, desc: 'ใช้ 30★ • ตีหนัก+สตั๊น',   baseDmg: 6, effect: 'stun',  col: 0xfacc15 }
};

const RPG_BOSS_SPECS = {
  MUSHROOM: { atkName: 'พ่นสปอร์พิษ',     ultName: 'กระโดดทับคลื่นสปอร์ยักษ์!', col: 0xc084fc, gimmick: 'poison' },
  WATER:    { atkName: 'ลำน้ำแรงดันสูง',   ultName: 'คลื่นสึนามิถล่มอารีนา!',   col: 0x22d3ee, gimmick: 'shield' },
  FIRE:     { atkName: 'ลูกไฟลาวาเพลิง',   ultName: 'ระเบิดภูเขาไฟพิโรธ!',      col: 0xf97316, gimmick: 'heavy'  },
  THUNDER:  { atkName: 'สายฟ้าฟาดคู่',     ultName: 'พายุอัสนีบาตทลายฟ้า!',     col: 0xfacc15, gimmick: 'fast'   },
  ICE:      { atkName: 'หอกน้ำแข็งเยือกแข็ง', ultName: 'พายุหิมะแช่แข็ง!',       col: 0x7dd3fc, gimmick: 'chill'  },
  SPACE:    { atkName: 'ลำแสงคอสมิกโนวา',  ultName: 'หลุมดำกลืนกินดวงดาว!',     col: 0xe879f9, gimmick: 'drain'  },
  STONE:    { atkName: 'กำปั้นศิลาถล่มปฐพี', ultName: 'มหาอุกกาบาตหินบรรพกาล!', col: 0x34d399, gimmick: 'stone_armor' }
};

const RPG_SUMMONS = {
  nature:  { id: 'nature',  worldNum: 1, icon: '🌿', name: '🌿 กวางเทพพงไพร',      short: 'ป่า',    col: 0x22c55e, baseDmg: 13, effect: 'bless',  desc: 'พลังพนา + ฟื้นพลัง & +เกจดาว' },
  water:   { id: 'water',   worldNum: 2, icon: '🌊', name: '🌊 มังกรสมุทรลิเวียธาน', short: 'น้ำ',    col: 0x38bdf8, baseDmg: 14, effect: 'heal',   desc: 'คลื่นยักษ์ + ฟื้นพลัง & ล้างพิษ' },
  fire:    { id: 'fire',    worldNum: 3, icon: '🔥', name: '🔥 ฟีนิกซ์สุริยัน',    short: 'ไฟ',     col: 0xf97316, baseDmg: 16, effect: 'burn',   desc: 'เพลิงสุริยัน + เผาไหม้ต่อเนื่อง' },
  thunder: { id: 'thunder', worldNum: 4, icon: '⚡', name: '⚡ หมาป่าสายฟ้าไรจู',   short: 'ฟ้า',    col: 0xfacc15, baseDmg: 15, effect: 'stun',   desc: 'อัสนีพิโรธ + บอสติดสตั๊น!' },
  ice:     { id: 'ice',     worldNum: 5, icon: '❄️', name: '❄️ กริฟฟินน้ำแข็ง',    short: 'แข็ง',   col: 0x7dd3fc, baseDmg: 15, effect: 'freeze', desc: 'พายุเหมันต์ + หยุดชาร์จ + ตั้งการ์ด' },
  cosmos:  { id: 'cosmos',  worldNum: 6, icon: '🌌', name: '🌌 มังกรจักรวาลบาฮามุท', short: 'ดาว',    col: 0xe879f9, baseDmg: 19, effect: 'cosmos', desc: 'คอสมิกโนวา + ทะลุเกราะ + +เกจดาว' }
};

const RPG = {
  active: false,
  phase: 'INTRO', // INTRO | PLAYER_MENU | TIMING_ATK | HERO_ANIM | SUMMON_ANIM | BOSS_WINDUP | TIMING_DEF | BOSS_ANIM | PHASE2_CUTSCENE | VICTORY
  timer: 0,
  turnCount: 0,
  pendingAction: null, // attack | skill | burst | summon
  guarding: false,
  playerPoison: 0,
  bossBurn: 0,
  bossStunned: false,
  bossShield: false,
  bossCharging: false,
  bossAttackTier: 'normal', // normal | fierce | ultimate
  heroHurtTimer: 0,
  summonGauge: 0,           // 0..100
  selectedSummon: 'fire',
  summonMesh: null,
  bossIntentText: '',
  heroBaseX: -5.8,
  bossBaseX: 5.0,
  camFocusX: 0.0,
  camFocusZ: 18.6,
  selectedIdx: 0,
  gpPrev: { left: false, right: false, a: false, b: false, x: false, y: false, l: false, r: false },
  // Active Timing Bar state
  timing: {
    active: false,
    mode: 'attack', // attack | defense
    pos: 0,         // 0..1
    dir: 1,
    speed: 1.45,
    goodStart: 0.28,
    goodEnd: 0.72,
    perfStart: 0.43,
    perfEnd: 0.57,
    resolved: false,
    bounces: 0,
    maxBounces: 99,
    result: 'miss' // perfect | good | miss
  },
  // Animation state
  anim: {
    t: 0,
    dur: 0.6,
    result: 'good',
    dmg: 0,
    hitDone: false,
    projMesh: null
  }
};

function getRpgEls() {
  return {
    platFooter: document.getElementById('platform-controls'),
    rpgFooter: document.getElementById('rpg-controls'),
    statusBar: document.getElementById('rpg-status-bar'),
    turnPill: document.getElementById('rpg-turn-pill'),
    intentEl: document.getElementById('rpg-boss-intent'),
    badgesEl: document.getElementById('rpg-badges'),
    floatLayer: document.getElementById('rpg-float-layer'),
    timingWrap: document.getElementById('rpg-timing-wrap'),
    timingLabel: document.getElementById('rpg-timing-label'),
    timingGood: document.getElementById('rpg-timing-good'),
    timingPerf: document.getElementById('rpg-timing-perfect'),
    timingCursor: document.getElementById('rpg-timing-cursor'),
    timingTap: document.getElementById('rpg-timing-tap'),
    btnAtk: document.getElementById('rpg-btn-attack'),
    btnSkill: document.getElementById('rpg-btn-skill'),
    btnGuard: document.getElementById('rpg-btn-guard'),
    btnBurst: document.getElementById('rpg-btn-burst'),
    skillName: document.getElementById('rpg-skill-name'),
    skillCost: document.getElementById('rpg-skill-cost'),
    burstName: document.getElementById('rpg-burst-name'),
    burstCost: document.getElementById('rpg-burst-cost'),
    summonFill: document.getElementById('rpg-summon-bar-fill'),
    summonPct: document.getElementById('rpg-summon-pct'),
    btnSummon: document.getElementById('rpg-btn-summon'),
    summonBtnTxt: document.getElementById('rpg-summon-btn-txt'),
    summonElWrap: document.getElementById('rpg-summon-elements')
  };
}

function addRpgSummonGauge(baseAmt) {
  if (typeof getUnlockedSummons === 'function' && getUnlockedSummons().length === 0) return;
  const mult = 1 + ((typeof getUpgradeLevel === 'function') ? getUpgradeLevel('summon') * 0.15 : 0);
  const gain = Math.round(baseAmt * mult);
  RPG.summonGauge = Math.min(100, (RPG.summonGauge || 0) + gain);
}

function setRpgUIVisible(show) {
  const el = getRpgEls();
  if (el.platFooter) el.platFooter.classList.toggle('hidden', show);
  if (el.rpgFooter) el.rpgFooter.classList.toggle('hidden', !show);
  if (el.statusBar) el.statusBar.classList.toggle('hidden', !show);
  if (el.floatLayer) el.floatLayer.classList.toggle('hidden', !show);
  if (!show && el.timingWrap) el.timingWrap.classList.add('hidden');
}

function spawnRpgPopup(text, side, colorClass) {
  const el = getRpgEls();
  if (!el.floatLayer) return;
  const div = document.createElement('div');
  div.className = 'rpg-float-pop text-lg sm:text-2xl ' + (colorClass || 'text-amber-300');
  div.textContent = text;
  const xPct = side === 'boss' ? (66 + (Math.random() - 0.5) * 8) : (side === 'center' ? 50 : (30 + (Math.random() - 0.5) * 8));
  const yPct = side === 'center' ? 38 : (42 + (Math.random() - 0.5) * 8);
  div.style.left = xPct + '%';
  div.style.top = yPct + '%';
  el.floatLayer.appendChild(div);
  setTimeout(() => { if (div.parentNode) div.parentNode.removeChild(div); }, 1080);
}

function updateRpgButtonsAndBadges() {
  const el = getRpgEls();
  const charId = (shopData && shopData.selected) || 'fire';
  const sk = RPG_HERO_SKILLS[charId] || RPG_HERO_SKILLS.fire;
  const canAct = RPG.active && RPG.phase === 'PLAYER_MENU';
  const star = STATE.starEnergy || 0;

  if (el.skillName) el.skillName.textContent = sk.name;
  if (el.skillCost) el.skillCost.textContent = sk.desc;

  const isBurstReady = star >= 100;
  if (el.burstName) el.burstName.textContent = isBurstReady ? '💥 Star Burst!' : '💚 ฟื้นพลัง';
  if (el.burstCost) el.burstCost.textContent = isBurstReady ? 'ใช้ 100★ • อัลติเมต!' : 'ใช้ 40★ • +2 ♥';

  if (el.btnAtk) el.btnAtk.disabled = !canAct;
  if (el.btnGuard) el.btnGuard.disabled = !canAct;
  if (el.btnSkill) el.btnSkill.disabled = !canAct || star < sk.cost;
  if (el.btnBurst) {
    const canHeal = !isBurstReady && star >= 40 && player.hp < player.maxHp;
    el.btnBurst.disabled = !canAct || (!isBurstReady && !canHeal);
    el.btnBurst.className = 'game-btn rpg-cmd-btn relative py-2.5 px-2.5 rounded-2xl border-2 font-extrabold flex flex-col items-center justify-center shadow-lg cursor-pointer transition-all ' + (
      isBurstReady
        ? 'bg-gradient-to-b from-yellow-300 via-fuchsia-400 to-purple-600 border-yellow-200 text-slate-950 animate-pulse'
        : 'bg-gradient-to-b from-fuchsia-500 to-purple-700 border-fuchsia-300/70 text-white'
    );
  }
  const cmdBtns = [el.btnAtk, el.btnSkill, el.btnGuard, el.btnBurst];
  cmdBtns.forEach((b, idx) => {
    if (!b) return;
    b.classList.toggle('rpg-cmd-selected', canAct && idx === RPG.selectedIdx);
  });

  // Update 6-Element Summon Gauge & Boss-Unlocked Selector
  const unlockedList = (typeof getUnlockedSummons === 'function') ? getUnlockedSummons() : [];
  const hasAnySummon = unlockedList.length > 0;
  if (hasAnySummon && (!RPG.selectedSummon || getSummonLevel(RPG.selectedSummon) <= 0)) {
    RPG.selectedSummon = unlockedList[0];
  }
  const selLv = hasAnySummon ? getSummonLevel(RPG.selectedSummon) : 0;
  const sg = hasAnySummon ? Math.max(0, Math.min(100, Math.round(RPG.summonGauge || 0))) : 0;
  const summonReady = hasAnySummon && selLv > 0 && sg >= 100;

  if (el.summonFill) el.summonFill.style.width = sg + '%';
  if (el.summonPct) el.summonPct.textContent = hasAnySummon ? (sg + '%') : '🔒';
  if (el.btnSummon) {
    el.btnSummon.disabled = !canAct || !summonReady;
    el.btnSummon.className = 'game-btn px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer whitespace-nowrap flex items-center gap-1 transition-all ' + (
      summonReady
        ? 'bg-gradient-to-r from-amber-300 via-fuchsia-400 to-cyan-300 border-yellow-200 text-slate-950 shadow-lg animate-pulse'
        : 'bg-slate-800 border-white/15 text-slate-400 opacity-70'
    );
  }
  if (el.summonBtnTxt) {
    if (!hasAnySummon) {
      el.summonBtnTxt.textContent = '🔒 ชนะบอสเพื่อปลดล็อก';
    } else {
      const sm = RPG_SUMMONS[RPG.selectedSummon] || RPG_SUMMONS.nature;
      el.summonBtnTxt.textContent = summonReady
        ? ('🐉 อัญเชิญ ' + sm.short + ' Lv.' + selLv + '!')
        : ('🐉 ' + sm.short + ' Lv.' + selLv);
    }
  }
  if (el.summonElWrap) {
    el.summonElWrap.querySelectorAll('button[data-summon-el]').forEach((b) => {
      const elId = b.getAttribute('data-summon-el');
      const sm = RPG_SUMMONS[elId];
      const lv = (typeof getSummonLevel === 'function') ? getSummonLevel(elId) : 0;
      const sel = hasAnySummon && elId === RPG.selectedSummon;
      if (lv > 0 && sm) {
        b.textContent = sm.icon + sm.short + ' Lv.' + lv;
        b.title = sm.name + ' Lv.' + lv + ' — ' + sm.desc;
        b.className = 'game-btn px-1.5 py-0.5 rounded-lg text-[10px] font-extrabold border cursor-pointer transition-all ' + (
          sel
            ? 'border-amber-300 bg-amber-400/30 text-amber-100 shadow'
            : 'border-indigo-300/40 bg-slate-800/90 text-slate-200 hover:border-amber-300/60'
        );
      } else if (sm) {
        b.textContent = '🔒' + sm.icon + sm.short;
        b.title = 'ชนะบอสโลก ' + sm.worldNum + ' เพื่อปลดล็อก ' + sm.name;
        b.className = 'game-btn px-1.5 py-0.5 rounded-lg text-[10px] font-bold border border-white/10 bg-slate-900/70 text-slate-500 opacity-65 cursor-pointer';
      }
    });
  }

  if (el.intentEl) {
    if (RPG.bossCharging) {
      const spec = RPG_BOSS_SPECS[boss ? boss.theme : 'MUSHROOM'] || RPG_BOSS_SPECS.MUSHROOM;
      el.intentEl.textContent = '⚠️ บอสกำลังชาร์จ: ' + spec.ultName + ' (แนะนำกดป้องกัน!)';
      el.intentEl.classList.remove('hidden');
    } else {
      el.intentEl.classList.add('hidden');
    }
  }

  if (el.badgesEl) {
    const badges = [];
    if (RPG.guarding) badges.push('<span class="px-2 py-0.5 rounded-full bg-emerald-900/90 border border-emerald-400/70 text-emerald-200 text-[10px] font-bold">🛡️ ตั้งการ์ดอยู่</span>');
    if (RPG.playerPoison > 0) badges.push('<span class="px-2 py-0.5 rounded-full bg-purple-900/90 border border-purple-400/70 text-purple-200 text-[10px] font-bold">☠️ พิษ (' + RPG.playerPoison + ')</span>');
    if (RPG.bossBurn > 0) badges.push('<span class="px-2 py-0.5 rounded-full bg-orange-900/90 border border-orange-400/70 text-orange-200 text-[10px] font-bold">🔥 บอสติดเผา (' + RPG.bossBurn + ')</span>');
    if (RPG.bossShield) badges.push(boss && boss.theme === 'STONE'
      ? '<span class="px-2 py-0.5 rounded-full bg-emerald-900/90 border border-emerald-300/70 text-emerald-200 text-[10px] font-bold">🪨 เกราะศิลาบอส</span>'
      : '<span class="px-2 py-0.5 rounded-full bg-cyan-900/90 border border-cyan-300/70 text-cyan-200 text-[10px] font-bold">💧 เกราะน้ำบอส</span>');
    if (RPG.bossStunned) badges.push('<span class="px-2 py-0.5 rounded-full bg-amber-900/90 border border-amber-300/70 text-amber-200 text-[10px] font-bold">💫 บอสมึนงง!</span>');
    el.badgesEl.innerHTML = badges.join('');
  }
}

function setRpgTurnText(msg, tone) {
  const el = getRpgEls();
  if (!el.turnPill) return;
  el.turnPill.textContent = msg;
  const cls = tone === 'boss'
    ? 'bg-rose-950/90 border-rose-400/70 text-rose-200'
    : (tone === 'win'
        ? 'bg-emerald-950/90 border-emerald-300/80 text-emerald-200'
        : 'bg-slate-950/88 border-amber-300/65 text-amber-200');
  el.turnPill.className = 'px-3.5 py-1 rounded-full border text-xs sm:text-sm font-extrabold shadow-lg backdrop-blur-sm text-center ' + cls;
}

function initRpgBossBattle() {
  RPG.active = true;
  RPG.phase = 'INTRO';
  RPG.timer = 1.05;
  RPG.turnCount = 0;
  RPG.pendingAction = null;
  RPG.guarding = false;
  RPG.playerPoison = 0;
  RPG.bossBurn = 0;
  RPG.bossStunned = false;
  RPG.bossShield = false;
  RPG.bossCharging = false;
  RPG.bossAttackTier = 'normal';
  RPG.heroHurtTimer = 0;
  const _un = (typeof getUnlockedSummons === 'function') ? getUnlockedSummons() : [];
  RPG.selectedSummon = _un.length > 0 ? (_un.includes(RPG.selectedSummon) ? RPG.selectedSummon : _un[0]) : null;
  RPG.summonGauge = _un.length > 0 ? 25 : 0;
  if (RPG.summonMesh) { worldGroup.remove(RPG.summonMesh); RPG.summonMesh = null; }
  RPG.timing.active = false;
  RPG.camFocusX = 0.1;
  RPG.camFocusZ = 16.5;

  // Place hero & boss in classic 2.5D RPG duel positions
  player.x = RPG.heroBaseX;
  player.y = 0;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.invulnTimer = 0;
  player.trappedBubble = 0;
  player.frozenHits = 0;
  heroMesh.visible = true;
  heroMesh.position.set(player.x, 0.0, 0.2);
  heroMesh.rotation.set(0, 0, 0);

  if (boss) {
    boss.x = RPG.bossBaseX;
    boss.y = 0;
    boss.vx = 0;
    boss.vy = 0;
    boss.facing = -1;
    boss.vulnerable = true;
    boss.state = 'INTRO';
    boss.mesh.position.set(boss.x, 0, 0.45);
    boss.mesh.visible = true;
    if (bossShieldMesh) bossShieldMesh.visible = false;
    if (bossLavaMesh) bossLavaMesh.visible = false;
    if (bossPoisonMesh) bossPoisonMesh.visible = false;
  }

  // Ensure player starts with at least 35 Star Energy so Skill is reachable fast
  STATE.starEnergy = Math.max(STATE.starEnergy || 0, 35);
  setRpgUIVisible(true);
  setRpgTurnText('⚔️ เข้าสู่ศึกบอส Turn-Based RPG!', 'player');
  updateRpgButtonsAndBadges();
  updateHUD();
}

function exitRpgBossBattle() {
  RPG.active = false;
  RPG.timing.active = false;
  if (RPG.anim.projMesh) {
    worldGroup.remove(RPG.anim.projMesh);
    RPG.anim.projMesh = null;
  }
  if (RPG.summonMesh) {
    worldGroup.remove(RPG.summonMesh);
    RPG.summonMesh = null;
  }
  setRpgUIVisible(false);
}

function startRpgTimingBar(mode, opts) {
  const el = getRpgEls();
  const t = RPG.timing;
  t.active = true;
  t.mode = mode;
  t.pos = 0.02;
  t.dir = 1;
  t.resolved = false;
  t.bounces = 0;
  t.maxBounces = (mode === 'defense') ? 2 : 99;
  t.result = 'miss';
  t.speed = (opts && opts.speed) || 1.45;
  t.goodStart = (opts && opts.goodStart != null) ? opts.goodStart : 0.28;
  t.goodEnd = (opts && opts.goodEnd != null) ? opts.goodEnd : 0.72;
  t.perfStart = (opts && opts.perfStart != null) ? opts.perfStart : 0.43;
  t.perfEnd = (opts && opts.perfEnd != null) ? opts.perfEnd : 0.57;

  if (el.timingGood) {
    el.timingGood.style.left = (t.goodStart * 100) + '%';
    el.timingGood.style.width = ((t.goodEnd - t.goodStart) * 100) + '%';
  }
  if (el.timingPerf) {
    el.timingPerf.style.left = (t.perfStart * 100) + '%';
    el.timingPerf.style.width = ((t.perfEnd - t.perfStart) * 100) + '%';
  }
  if (el.timingCursor) el.timingCursor.style.left = '2%';
  if (el.timingLabel) {
    el.timingLabel.textContent = mode === 'defense'
      ? (RPG.guarding ? '🛡️ กดตรงโซนทองเพื่อ PERFECT GUARD + สวนกลับ!' : '🛡️ กดจังหวะหลบ/บล็อกการโจมตีบอส!')
      : '⚡ กดตรงโซนสีทองเพื่อติด CRITICAL!';
  }
  if (el.timingTap) {
    el.timingTap.textContent = mode === 'defense' ? '🛡️ กดป้องกันเดี๋ยวนี้! (A/B/X/Y • TAP)' : '⚔️ ฟาดจังหวะทอง! (A/B/X/Y • TAP)';
    el.timingTap.className = 'game-btn w-full py-2.5 rounded-xl font-black text-sm sm:text-base shadow-lg cursor-pointer ' + (
      mode === 'defense'
        ? 'bg-gradient-to-r from-emerald-300 via-cyan-300 to-sky-400 text-slate-950'
        : 'bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 text-slate-950'
    );
  }
  if (el.timingWrap) el.timingWrap.classList.remove('hidden');
}

function stopRpgTimingBar() {
  const el = getRpgEls();
  RPG.timing.active = false;
  if (el.timingWrap) el.timingWrap.classList.add('hidden');
}

function triggerRpgTimingTap() {
  if (!RPG.active || !RPG.timing.active || RPG.timing.resolved) return;
  const t = RPG.timing;
  t.resolved = true;
  const mode = t.mode;
  if (t.pos >= t.perfStart && t.pos <= t.perfEnd) {
    t.result = 'perfect';
  } else if (t.pos >= t.goodStart && t.pos <= t.goodEnd) {
    t.result = 'good';
  } else {
    t.result = 'miss';
  }
  // Always hide timing bar FIRST so UI can never stay stuck!
  stopRpgTimingBar();

  try {
    if (t.result === 'perfect') {
      if (AudioFX.starThrow) AudioFX.starThrow(); else if (AudioFX.coin) AudioFX.coin();
      if (typeof vibrateGamepad === 'function') vibrateGamepad(140, 0.7, 0.9);
    } else if (t.result === 'good') {
      if (AudioFX.hit) AudioFX.hit();
      if (typeof vibrateGamepad === 'function') vibrateGamepad(70, 0.3, 0.45);
    } else {
      if (AudioFX.hurt) AudioFX.hurt();
    }
  } catch (_) {}

  if (mode === 'attack') {
    beginHeroAttackAnim(t.result);
  } else {
    beginBossAttackAnim(t.result);
  }
}

function onRpgCommand(cmd) {
  if (!RPG.active || RPG.phase !== 'PLAYER_MENU' || !boss) return;
  const charId = (shopData && shopData.selected) || 'fire';
  const sk = RPG_HERO_SKILLS[charId] || RPG_HERO_SKILLS.fire;
  RPG.guarding = false;

  if (cmd === 'summon') {
    triggerRpgSummon();
    return;
  }

  if (cmd === 'guard') {
    RPG.guarding = true;
    STATE.starEnergy = Math.min(100, (STATE.starEnergy || 0) + 25);
    addRpgSummonGauge(18);
    (AudioFX.starThrow ? AudioFX.starThrow() : AudioFX.coin());
    spawnParticles3D(player.x, 1.1, 16, [0x34d399, 0x38bdf8, 0xffffff], 2, 6, 0.45);
    spawnRpgPopup('🛡️ GUARD! +25★', 'hero', 'text-emerald-300');
    updateHUD();
    startBossTurnPhase();
    return;
  }

  if (cmd === 'burst') {
    if ((STATE.starEnergy || 0) >= 100) {
      STATE.starEnergy = 0;
      RPG.pendingAction = 'burst';
      RPG.phase = 'TIMING_ATK';
      updateRpgButtonsAndBadges();
      setRpgTurnText('💥 STARLIGHT BURST! กดจังหวะทองให้เป๊ะ!', 'player');
      startRpgTimingBar('attack', { speed: 1.55, goodStart: 0.24, goodEnd: 0.76, perfStart: 0.41, perfEnd: 0.59 });
      updateHUD();
    } else if ((STATE.starEnergy || 0) >= 40 && player.hp < player.maxHp) {
      STATE.starEnergy = Math.max(0, STATE.starEnergy - 40);
      player.hp = Math.min(player.maxHp, player.hp + 2);
      RPG.playerPoison = 0;
      AudioFX.coin();
      spawnParticles3D(player.x, 1.2, 22, [0x4ade80, 0xfde047, 0xffffff], 2, 7, 0.6);
      spawnRpgPopup('💚 +2 HP!', 'hero', 'text-emerald-300');
      updateHUD();
      startBossTurnPhase();
    }
    return;
  }

  if (cmd === 'skill') {
    if ((STATE.starEnergy || 0) < sk.cost) return;
    STATE.starEnergy = Math.max(0, STATE.starEnergy - sk.cost);
    RPG.pendingAction = 'skill';
    RPG.phase = 'TIMING_ATK';
    updateRpgButtonsAndBadges();
    setRpgTurnText(sk.name + '! กดจังหวะทอง!', 'player');
    startRpgTimingBar('attack', { speed: 1.5, goodStart: 0.26, goodEnd: 0.74, perfStart: 0.42, perfEnd: 0.58 });
    updateHUD();
    return;
  }

  // Default: Attack
  RPG.pendingAction = 'attack';
  RPG.phase = 'TIMING_ATK';
  updateRpgButtonsAndBadges();
  setRpgTurnText('⚔️ กดจังหวะเพื่อฟาดโจมตี!', 'player');
  startRpgTimingBar('attack', { speed: 1.38, goodStart: 0.25, goodEnd: 0.75, perfStart: 0.42, perfEnd: 0.58 });
}

function grantBossDefeatSummon(bossTheme) {
  if (typeof rewardBossSummon !== 'function') return '';
  const rew = rewardBossSummon(bossTheme);
  if (!rew) return '';
  const sm = RPG_SUMMONS[rew.elId];
  const sName = sm ? sm.name : rew.elId;
  if (rew.isNew) {
    return '🐉 ปลดล็อกมนต์อสูรใหม่! ' + sName + ' (Lv.1) พร้อมเรียกใช้ในศึกบอสถัดไป!';
  }
  if (rew.upgraded) {
    return '✨ อัปเกรดมนต์อสูร! ' + sName + ' เลื่อนขั้นเป็น Lv.' + rew.newLv + '!';
  }
  if (rew.alreadyMax) {
    addScoreAndCoins(150);
    return '⭐ ' + sName + ' เต็ม Lv.' + SUMMON_MAX_LV + ' MAX แล้ว! (+โบนัสดาว)';
  }
  return '';
}

function triggerRpgSummon() {
  if (!RPG.active || RPG.phase !== 'PLAYER_MENU' || !boss) return;
  const slv = (typeof getSummonLevel === 'function' && RPG.selectedSummon) ? getSummonLevel(RPG.selectedSummon) : 0;
  if (slv <= 0 || (RPG.summonGauge || 0) < 100) return;
  const sm = RPG_SUMMONS[RPG.selectedSummon] || RPG_SUMMONS.nature;
  RPG.summonGauge = 0;
  RPG.pendingAction = 'summon';
  RPG.phase = 'SUMMON_ANIM';
  RPG.anim.t = 0;
  RPG.anim.dur = 2.05;
  RPG.anim.hitDone = false;

  if (RPG.summonMesh) { worldGroup.remove(RPG.summonMesh); RPG.summonMesh = null; }
  const sg = new THREE.Group();
  const sTex = (typeof summonSpriteTextures !== 'undefined' && summonSpriteTextures[sm.id]) || vfxTextures.glow;
  const sMat = new THREE.MeshBasicMaterial({ map: sTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), sMat);
  plane.renderOrder = 12;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: vfxTextures.glow,
    color: sm.col,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  halo.scale.set(9.2, 9.2, 1);
  sg.add(halo, plane);
  sg.position.set(RPG.heroBaseX - 1.5, 4.4, 1.3);
  worldGroup.add(sg);
  RPG.summonMesh = sg;

  AudioFX.portal();
  addShake(0.35, 0.45);
  if (typeof vibrateGamepad === 'function') vibrateGamepad(260, 0.85, 1.0);
  spawnParticles3D(RPG.heroBaseX, 2.5, 36, [sm.col, 0xfde047, 0xffffff], 3, 10, 0.9);
  spawnRpgPopup('🐉 อัญเชิญ ' + sm.name + ' Lv.' + slv + '!', 'center', 'text-amber-300');
  setRpgTurnText('🐉 มนต์อสูร ' + sm.name + ' (Lv.' + slv + ') ปลดปล่อยพลัง!', 'player');
  updateRpgButtonsAndBadges();
}

function applyRpgSummonImpact() {
  if (!boss) return;
  const sm = RPG_SUMMONS[RPG.selectedSummon] || RPG_SUMMONS.nature;
  const slv = Math.max(1, (typeof getSummonLevel === 'function') ? getSummonLevel(sm.id) : 1);
  const upgBonus = (typeof getUpgradeLevel === 'function') ? getUpgradeLevel('summon') * 3 : 0;
  const lvBonus = (slv - 1) * 4;
  let dmg = sm.baseDmg + upgBonus + lvBonus;

  // Elemental advantage bonus
  if ((sm.id === 'fire' && (boss.theme === 'ICE' || boss.theme === 'MUSHROOM')) ||
      (sm.id === 'water' && boss.theme === 'FIRE') ||
      (sm.id === 'thunder' && boss.theme === 'WATER') ||
      (sm.id === 'nature' && boss.theme === 'THUNDER') ||
      (sm.id === 'cosmos' && boss.theme === 'SPACE')) {
    dmg += 4;
    spawnRpgPopup('✨ ชนะธาตุ +4!', 'boss', 'text-yellow-300');
  }

  // Always break boss shield
  if (RPG.bossShield) {
    RPG.bossShield = false;
    if (bossShieldMesh) bossShieldMesh.visible = false;
    spawnRpgPopup('💥 ทำลายเกราะ!', 'boss', 'text-sky-200');
  }

  if (sm.effect === 'burn') {
    const bTurns = 2 + Math.min(3, slv);
    RPG.bossBurn = bTurns;
    spawnRpgPopup('🔥 เผาไหม้ ' + bTurns + ' เทิร์น!', 'boss', 'text-orange-300');
  } else if (sm.effect === 'heal') {
    const hAmt = 2 + Math.floor((slv - 1) / 2);
    player.hp = Math.min(player.maxHp, player.hp + hAmt);
    RPG.playerPoison = 0;
    spawnRpgPopup('🌊 ฟื้น +' + hAmt + ' ♥!', 'hero', 'text-cyan-300');
  } else if (sm.effect === 'bless') {
    const hAmt = 2 + Math.min(3, slv);
    const eAmt = 25 + slv * 5;
    player.hp = Math.min(player.maxHp, player.hp + hAmt);
    STATE.starEnergy = Math.min(100, (STATE.starEnergy || 0) + eAmt);
    spawnRpgPopup('🌿 +' + hAmt + ' ♥ & +' + eAmt + '★!', 'hero', 'text-emerald-300');
  } else if (sm.effect === 'stun') {
    RPG.bossStunned = true;
    RPG.bossCharging = false;
    spawnRpgPopup('⚡ บอสติดสตั๊น!', 'boss', 'text-yellow-300');
  } else if (sm.effect === 'freeze') {
    RPG.bossCharging = false;
    RPG.guarding = true;
    if (slv > 1) STATE.starEnergy = Math.min(100, (STATE.starEnergy || 0) + (slv - 1) * 10);
    spawnRpgPopup('❄️ หยุดชาร์จ + เกราะน้ำแข็ง!', 'hero', 'text-sky-200');
  } else if (sm.effect === 'cosmos') {
    const eAmt = 20 + slv * 5;
    RPG.bossCharging = false;
    STATE.starEnergy = Math.min(100, (STATE.starEnergy || 0) + eAmt);
    spawnRpgPopup('🌌 คอสมิกเบรก +' + eAmt + '★!', 'hero', 'text-fuchsia-300');
  }

  boss.hp = Math.max(0, boss.hp - dmg);
  boss.hurtTimer = 0.55;
  addScoreAndCoins(dmg * 5);
  AudioFX.explode ? AudioFX.explode() : AudioFX.bossSlam();
  addShake(0.65, 0.55);
  if (typeof vibrateGamepad === 'function') vibrateGamepad(300, 1.0, 1.0);
  spawnParticles3D(boss.x, 2.6, 65, [sm.col, 0xfde047, 0xffffff], 4, 15, 0.95);
  spawnRpgPopup('🐉 -' + dmg + ' มนต์อสูร!', 'boss', 'text-amber-300');
  updateHUD();
  updateRpgButtonsAndBadges();

  if (boss.hp <= 0) {
    if (RPG.summonMesh) { worldGroup.remove(RPG.summonMesh); RPG.summonMesh = null; }
    if (boss.phaseNum === 1) {
      boss.phaseNum = 2;
      boss.maxHp = Math.max(20, Math.round(boss.maxHp * 1.35));
      boss.hp = boss.maxHp;
      RPG.bossCharging = true;
      RPG.bossStunned = false;
      RPG.phase = 'PHASE2_CUTSCENE';
      RPG.timer = 1.45;
      AudioFX.bossSlam();
      addShake(0.45, 0.42);
      spawnParticles3D(boss.x, 2.5, 48, [0xf97316, 0xef4444, 0xfde047, 0xffffff], 4, 12, 0.85);
      spawnRpgPopup('🔥 PHASE 2: ENRAGED!', 'center', 'text-rose-400');
      setRpgTurnText('🔥 บอสเข้าสู่ร่าง 2 พิโรธ! ระวังท่าไม้ตาย!', 'boss');
      updateHUD();
      updateRpgButtonsAndBadges();
      return;
    }
    const _rewMsg = grantBossDefeatSummon(boss.theme);
    exitRpgBossBattle();
    if (boss.theme === 'STONE') {
      if (_rewMsg) showTip(_rewMsg, 3.6);
      triggerFinale();
    } else if (boss.theme === 'SPACE' && STATE.difficulty === 'HARDCORE') {
      boss.state = 'DEFEATED';
      boss.mesh.visible = false;
      STATE.bossClearTimer = 2.0;
      addScoreAndCoins(1000);
      player.hp = player.maxHp;
      AudioFX.portal();
      addShake(0.55, 0.5);
      spawnParticles3D(boss.x, 2.0, 68, [0x34d399, 0xfbbf24, 0xe879f9, 0xffffff], 4.5, 14, 1.25);
      showTip('💀🪨 ชนะจักรพรรดิอวกาศในโหมด HC! พลังศิลาโบราณกำลังปลุกบอสลับ "อสูรหิน"... (ฟื้น HP เต็ม 100%)', 4.5);
      updateHUD();
    } else if (boss.theme === 'SPACE') {
      if (_rewMsg) showTip(_rewMsg, 3.6);
      triggerFinale();
    } else {
      boss.state = 'DEFEATED';
      boss.mesh.visible = false;
      STATE.bossClearTimer = 1.65;
      addScoreAndCoins(250);
      player.hp = Math.min(player.maxHp, player.hp + 1);
      AudioFX.portal();
      addShake(0.4, 0.4);
      spawnParticles3D(boss.x, 2.0, 55, [0xfde047, 0xf97316, 0x38bdf8, 0xf472b6, 0xffffff], 4, 13, 1.1);
      showTip(_rewMsg || '🎉 ชนะบอสแล้ว! กำลังเปิดประตูมิติสู่โลกถัดไป...', 3.2);
      updateHUD();
    }
  }
}

function beginHeroAttackAnim(timingResult) {
  RPG.phase = 'HERO_ANIM';
  RPG.anim.t = 0;
  RPG.anim.dur = RPG.pendingAction === 'burst' ? 0.95 : 0.72;
  RPG.anim.result = timingResult;
  RPG.anim.hitDone = false;
  updateRpgButtonsAndBadges();
}

function applyHeroAttackImpact() {
  if (!boss) return;
  const charId = (shopData && shopData.selected) || 'fire';
  const sk = RPG_HERO_SKILLS[charId] || RPG_HERO_SKILLS.fire;
  const res = RPG.anim.result;
  const mult = res === 'perfect' ? 1.65 : (res === 'good' ? 1.15 : 0.75);

  const atkUpg = (typeof getUpgradeLevel === 'function') ? getUpgradeLevel('atk') : 0;
  const skillUpg = (typeof getUpgradeLevel === 'function') ? getUpgradeLevel('skill') * 2 : 0;
  let base = 3;
  let col = 0xfde047;
  if (RPG.pendingAction === 'attack') {
    base = 3 + atkUpg;
    STATE.starEnergy = Math.min(100, (STATE.starEnergy || 0) + (res === 'perfect' ? 24 : 18));
    addRpgSummonGauge(res === 'perfect' ? 26 : 18);
  } else if (RPG.pendingAction === 'skill') {
    base = sk.baseDmg + skillUpg;
    col = sk.col;
    addRpgSummonGauge(res === 'perfect' ? 28 : 22);
  } else if (RPG.pendingAction === 'burst') {
    base = 9 + skillUpg;
    col = 0xe879f9;
    addRpgSummonGauge(30);
  }

  let dmg = Math.max(1, Math.round(base * mult));
  // Fire melts Ice shield / Needle & Iceing pierce shields
  const pierced = (RPG.pendingAction === 'skill' && (sk.effect === 'pierce' || sk.effect === 'ice_pierce')) || RPG.pendingAction === 'burst' || res === 'perfect';
  if (RPG.bossShield && !pierced) {
    dmg = Math.max(1, Math.round(dmg * 0.5));
    spawnRpgPopup(boss.theme === 'STONE' ? '🪨 เกราะศิลาลดดาเมจ!' : '💧 เกราะน้ำลดดาเมจ!', 'boss', boss.theme === 'STONE' ? 'text-emerald-300' : 'text-cyan-300');
  } else if (RPG.bossShield && pierced) {
    RPG.bossShield = false;
    if (bossShieldMesh) bossShieldMesh.visible = false;
    spawnRpgPopup(boss.theme === 'STONE' ? '💥 ทำลายเกราะศิลา!' : '💥 ทำลายเกราะน้ำ!', 'boss', boss.theme === 'STONE' ? 'text-amber-200' : 'text-sky-200');
  }

  // Hero Skill bonus effects
  if (RPG.pendingAction === 'skill') {
    if (sk.effect === 'burn') {
      RPG.bossBurn = 2;
      spawnRpgPopup('🔥 ติดเผาไหม้!', 'boss', 'text-orange-300');
    } else if (sk.effect === 'heal') {
      player.hp = Math.min(player.maxHp, player.hp + 2);
      RPG.playerPoison = 0;
      spawnRpgPopup('💚 +2 HP!', 'hero', 'text-emerald-300');
    } else if ((sk.effect === 'stun' || sk.effect === 'ice_pierce') && (res === 'perfect' || RPG.bossCharging)) {
      RPG.bossStunned = true;
      RPG.bossCharging = false;
      spawnRpgPopup(sk.effect === 'ice_pierce' ? '❄️ แช่แข็งหยุดชาร์จ!' : '💫 บอสติดสตั๊น!', 'boss', sk.effect === 'ice_pierce' ? 'text-sky-200' : 'text-yellow-300');
    }
  }
  if (RPG.pendingAction === 'burst' && RPG.bossCharging) {
    RPG.bossCharging = false;
    spawnRpgPopup('💥 ขัดจังหวะท่าใหญ่!', 'boss', 'text-fuchsia-300');
  }

  // Bonus elemental damage: Fire vs Ice Boss
  if (charId === 'fire' && boss.theme === 'ICE') dmg += 1;

  // Apply damage directly to boss
  boss.hp = Math.max(0, boss.hp - dmg);
  boss.hurtTimer = 0.28;
  addScoreAndCoins(dmg * 4);
  AudioFX.hit();
  addShake(RPG.pendingAction === 'burst' ? 0.42 : 0.22, RPG.pendingAction === 'burst' ? 0.42 : 0.26);
  spawnParticles3D(boss.x, 2.2, RPG.pendingAction === 'burst' ? 42 : 24, [col, 0xfde047, 0xffffff], 3, 11, 0.65);

  const label = res === 'perfect'
    ? `⚡ -${dmg} CRIT!`
    : (res === 'good' ? `⚔️ -${dmg} GOOD!` : `-${dmg}`);
  spawnRpgPopup(label, 'boss', res === 'perfect' ? 'text-yellow-300' : (res === 'good' ? 'text-amber-200' : 'text-slate-200'));
  updateHUD();
  updateRpgButtonsAndBadges();

  // Check Phase 2 or Victory
  if (boss.hp <= 0) {
    if (boss.phaseNum === 1) {
      boss.phaseNum = 2;
      boss.maxHp = Math.max(20, Math.round(boss.maxHp * 1.35));
      boss.hp = boss.maxHp;
      RPG.bossCharging = true;
      RPG.bossStunned = false;
      RPG.phase = 'PHASE2_CUTSCENE';
      RPG.timer = 1.45;
      AudioFX.bossSlam();
      addShake(0.45, 0.42);
      spawnParticles3D(boss.x, 2.5, 48, [0xf97316, 0xef4444, 0xfde047, 0xffffff], 4, 12, 0.85);
      spawnRpgPopup('🔥 PHASE 2: ENRAGED!', 'center', 'text-rose-400');
      setRpgTurnText('🔥 บอสเข้าสู่ร่าง 2 พิโรธ! ระวังท่าไม้ตาย!', 'boss');
      updateHUD();
      updateRpgButtonsAndBadges();
      return;
    }
    // Boss Defeated!
    const _rewMsg = grantBossDefeatSummon(boss.theme);
    exitRpgBossBattle();
    if (boss.theme === 'STONE') {
      if (_rewMsg) showTip(_rewMsg, 3.6);
      triggerFinale();
    } else if (boss.theme === 'SPACE' && STATE.difficulty === 'HARDCORE') {
      boss.state = 'DEFEATED';
      boss.mesh.visible = false;
      STATE.bossClearTimer = 2.0;
      addScoreAndCoins(1000);
      player.hp = player.maxHp;
      AudioFX.portal();
      addShake(0.55, 0.5);
      spawnParticles3D(boss.x, 2.0, 68, [0x34d399, 0xfbbf24, 0xe879f9, 0xffffff], 4.5, 14, 1.25);
      showTip('💀🪨 ชนะจักรพรรดิอวกาศในโหมด HC! พลังศิลาโบราณกำลังปลุกบอสลับ "อสูรหิน"... (ฟื้น HP เต็ม 100%)', 4.5);
      updateHUD();
    } else if (boss.theme === 'SPACE') {
      if (_rewMsg) showTip(_rewMsg, 3.6);
      triggerFinale();
    } else {
      boss.state = 'DEFEATED';
      boss.mesh.visible = false;
      STATE.bossClearTimer = 1.65;
      addScoreAndCoins(250);
      player.hp = Math.min(player.maxHp, player.hp + 1);
      AudioFX.portal();
      addShake(0.4, 0.4);
      spawnParticles3D(boss.x, 2.0, 55, [0xfde047, 0xf97316, 0x38bdf8, 0xf472b6, 0xffffff], 4, 13, 1.1);
      showTip(_rewMsg || '🎉 ชนะบอสแล้ว! กำลังเปิดประตูมิติสู่โลกถัดไป...', 3.2);
      updateHUD();
    }
  }
}

function startBossTurnPhase() {
  if (!boss || boss.state === 'DEFEATED') return;
  RPG.phase = 'BOSS_WINDUP';
  RPG.timer = 0.72;
  updateRpgButtonsAndBadges();

  // Apply Burn tick on boss first
  if (RPG.bossBurn > 0) {
    RPG.bossBurn--;
    boss.hp = Math.max(1, boss.hp - 2);
    boss.hurtTimer = 0.2;
    spawnParticles3D(boss.x, 2.2, 14, [0xf97316, 0xfde047], 2, 6, 0.45);
    spawnRpgPopup('🔥 -2 เผาไหม้', 'boss', 'text-orange-400');
    updateHUD();
  }

  if (RPG.bossStunned) {
    RPG.bossStunned = false;
    setRpgTurnText('💫 บอสมึนงง! ข้ามเทิร์นบอส!', 'player');
    spawnRpgPopup('💫 STUNNED!', 'boss', 'text-yellow-300');
    RPG.timer = 0.95;
    RPG.bossSkipped = true;
    updateRpgButtonsAndBadges();
    return;
  }
  RPG.bossSkipped = false;

  const spec = RPG_BOSS_SPECS[boss.theme] || RPG_BOSS_SPECS.MUSHROOM;
  RPG.turnCount++;

  // Decide if boss charges this turn (telegraphing rage pose!)
  if (!RPG.bossCharging && (RPG.turnCount % 3 === 0 || (boss.phaseNum === 2 && RPG.turnCount % 2 === 0 && Math.random() < 0.6))) {
    RPG.bossCharging = true;
    if (spec.gimmick === 'shield' || spec.gimmick === 'stone_armor') {
      RPG.bossShield = true;
      if (bossShieldMesh) {
        if (bossShieldMesh.material && bossShieldMesh.material.color) {
          bossShieldMesh.material.color.setHex(spec.gimmick === 'stone_armor' ? 0x34d399 : 0x38bdf8);
        }
        bossShieldMesh.visible = true;
        bossShieldMesh.position.set(boss.x, 2.4, 0);
      }
    }
    boss.state = 'BLIZZARD_HOVER'; // triggers rage pose!
    AudioFX.bossSlam();
    addShake(0.22, 0.2);
    spawnParticles3D(boss.x, 2.3, 28, [spec.col, 0xffffff, 0xfde047], 3, 8, 0.6);
    setRpgTurnText('⚠️ บอสชาร์จพลัง: ' + spec.ultName, 'boss');
    spawnRpgPopup('⚠️ CHARGING!', 'boss', 'text-rose-300');
    RPG.bossChargedOnly = true;
    RPG.timer = 1.15;
    updateRpgButtonsAndBadges();
    return;
  }

  RPG.bossChargedOnly = false;
  if (RPG.bossCharging) {
    RPG.bossAttackTier = 'ultimate';
    setRpgTurnText('💥 ท่าไม้ตายบอส (กันยากมาก!): ' + spec.ultName, 'boss');
  } else if (RPG.turnCount % 2 === 0 || (boss.phaseNum === 2 && Math.random() < 0.65)) {
    RPG.bossAttackTier = 'fierce';
    setRpgTurnText('⚡ ท่าจู่โจมเร็วบอส (โซนกันแคบ!): ' + spec.atkName, 'boss');
  } else {
    RPG.bossAttackTier = 'normal';
    setRpgTurnText('👹 บอสโจมตี: ' + spec.atkName, 'boss');
  }
}

function beginBossDefenseTiming() {
  if (!boss) return;
  const spec = RPG_BOSS_SPECS[boss.theme] || RPG_BOSS_SPECS.MUSHROOM;
  RPG.phase = 'TIMING_DEF';
  boss.attackPoseTimer = 1.3;
  const tier = RPG.bossAttackTier || 'normal';
  const phaseSpd = (boss.phaseNum === 2 ? 0.22 : 0) + (spec.gimmick === 'fast' ? 0.22 : (spec.gimmick === 'stone_armor' ? 0.14 : 0));
  const guardUpg = (typeof getUpgradeLevel === 'function') ? getUpgradeLevel('guard') : 0;
  const guardBoost = 1 + guardUpg * 0.12;

  let baseSpd = 1.62 + phaseSpd;
  let perfHalf = 0.044;
  let goodHalf = 0.145;
  if (tier === 'fierce') {
    baseSpd = 2.02 + phaseSpd;
    perfHalf = 0.032;
    goodHalf = 0.115;
  } else if (tier === 'ultimate') {
    baseSpd = 2.22 + phaseSpd;
    perfHalf = 0.028;
    goodHalf = 0.105;
  }
  if (RPG.guarding) {
    perfHalf *= 1.45;
    goodHalf *= 1.35;
  }
  perfHalf = Math.min(0.11, perfHalf * guardBoost);
  goodHalf = Math.min(0.27, goodHalf * (1 + guardUpg * 0.06));

  startRpgTimingBar('defense', {
    speed: baseSpd,
    goodStart: 0.5 - goodHalf,
    goodEnd: 0.5 + goodHalf,
    perfStart: 0.5 - perfHalf,
    perfEnd: 0.5 + perfHalf
  });
  const el = getRpgEls();
  if (el.timingLabel) {
    el.timingLabel.textContent = tier === 'ultimate'
      ? '🔥 ท่าไม้ตายบอส! กดตรงจุดทองแคบๆ เพื่อ PERFECT GUARD!'
      : (tier === 'fierce'
          ? '⚡ ท่าจู่โจมเร็ว! โซนกันสมบูรณ์แคบลง!'
          : (RPG.guarding ? '🛡️ กดตรงโซนทองเพื่อ PERFECT GUARD + สวนกลับ!' : '🛡️ กดจังหวะหลบ/บล็อกการโจมตีบอส!'));
  }
}

function beginBossAttackAnim(defResult) {
  RPG.phase = 'BOSS_ANIM';
  RPG.anim.t = 0;
  RPG.anim.dur = 0.78;
  RPG.anim.result = defResult;
  RPG.anim.hitDone = false;
  boss.attackPoseTimer = 0.9;
  const spec = RPG_BOSS_SPECS[boss.theme] || RPG_BOSS_SPECS.MUSHROOM;
  // Spawn a glowing 3D energy orb flying from boss to hero
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(RPG.bossCharging ? 0.78 : 0.52, 16, 12),
    new THREE.MeshBasicMaterial({ color: spec.col })
  );
  orb.position.set(boss.x - 1.2, 2.2, 0.3);
  worldGroup.add(orb);
  RPG.anim.projMesh = orb;
  AudioFX.bossSlam();
}

function applyBossAttackImpact() {
  if (!boss) return;
  const spec = RPG_BOSS_SPECS[boss.theme] || RPG_BOSS_SPECS.MUSHROOM;
  const defRes = RPG.anim.result;
  const isUlt = RPG.bossCharging;
  RPG.bossCharging = false;

  let rawDmg = isUlt ? 2 : (RPG.bossAttackTier === 'fierce' ? 2 : 1);
  if ((spec.gimmick === 'heavy' || spec.gimmick === 'stone_armor' || boss.phaseNum === 2) && isUlt) rawDmg = 3;

  let finalDmg = rawDmg;
  if (defRes === 'perfect') {
    finalDmg = 0;
    addRpgSummonGauge(26);
    (AudioFX.starThrow ? AudioFX.starThrow() : AudioFX.coin());
    spawnParticles3D(player.x, 1.2, 26, [0x34d399, 0xfde047, 0xffffff], 3, 9, 0.55);
    spawnRpgPopup('✨ PERFECT GUARD! สวนกลับ!', 'hero', 'text-emerald-300');
    // Counter-attack boss!
    const counterDmg = 2 + ((typeof getUpgradeLevel === 'function') ? getUpgradeLevel('guard') : 0);
    boss.hp = Math.max(1, boss.hp - counterDmg);
    boss.hurtTimer = 0.24;
    spawnParticles3D(boss.x, 2.0, 16, [0xfde047, 0x38bdf8], 2, 7, 0.45);
    spawnRpgPopup(`⚡ COUNTER -${counterDmg}!`, 'boss', 'text-cyan-300');
  } else if (defRes === 'good' || RPG.guarding) {
    finalDmg = Math.max(0, rawDmg - 1);
    if (finalDmg === 0) {
      (AudioFX.starThrow ? AudioFX.starThrow() : AudioFX.coin());
      spawnRpgPopup('🛡️ BLOCKED!', 'hero', 'text-sky-300');
    } else {
      AudioFX.hurt();
      spawnRpgPopup(`🛡️ -${finalDmg} HP (ลดดาเมจ)`, 'hero', 'text-amber-300');
    }
  } else {
    AudioFX.hurt();
    spawnRpgPopup(`💥 -${finalDmg} HP!`, 'hero', 'text-rose-400');
    // Boss gimmicks on unguarded hit
    if (spec.gimmick === 'poison') RPG.playerPoison = 2;
    if (spec.gimmick === 'drain') {
      STATE.starEnergy = Math.max(0, (STATE.starEnergy || 0) - 20);
      spawnRpgPopup('🌌 ดูดเกจ -20★', 'hero', 'text-fuchsia-300');
    }
  }

  if (finalDmg > 0) {
    player.hp = Math.max(0, player.hp - finalDmg);
    RPG.heroHurtTimer = 0.65;
    addRpgSummonGauge(15);
    addShake(0.28, 0.3);
    spawnParticles3D(player.x, 1.0, 18, [0xf43f5e, 0xf97316, 0xffffff], 2, 7, 0.5);
  }
  RPG.guarding = false;
  updateHUD();
  updateRpgButtonsAndBadges();

  if (player.hp <= 0) {
    exitRpgBossBattle();
    triggerGameOver();
  }
}

function beginPlayerTurnPhase() {
  if (!boss || boss.state === 'DEFEATED') return;
  if (RPG.playerPoison > 0) {
    RPG.playerPoison--;
    if (player.hp > 1) {
      player.hp -= 1;
      spawnRpgPopup('☠️ -1 พิษ', 'hero', 'text-purple-300');
      updateHUD();
    }
  }
  RPG.phase = 'PLAYER_MENU';
  boss.state = RPG.bossCharging ? 'BLIZZARD_HOVER' : 'MOVE_PATTERN';
  setRpgTurnText('⚔️ เทิร์นของคุณ — เลือกคำสั่ง!', 'player');
  updateRpgButtonsAndBadges();
}

function updateRpgBossBattle(dt) {
  if (!RPG.active || !boss) return;

  // Keep Boss 3-Pose Hybrid Animation alive every frame!
  if (boss.hurtTimer > 0) boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);
  if (boss.attackPoseTimer > 0) boss.attackPoseTimer = Math.max(0, boss.attackPoseTimer - dt);
  const bud = boss.mesh.userData || {};
  if (bud.is25DHybrid && bud.bossShaderMat) {
    const u = bud.bossShaderMat.uniforms;
    u.uTime.value = STATE.time;
    u.uHitFlash.value = boss.hurtTimer > 0 ? Math.min(1.0, boss.hurtTimer / 0.16) : 0.0;
    u.uPhase2.value = boss.phaseNum === 2 ? 1.0 : 0.0;
    u.uFlipX.value = 1.0; // Facing left toward hero

    const desiredPose = (RPG.phase === 'BOSS_ANIM' || (boss.attackPoseTimer || 0) > 0)
      ? 'attack'
      : ((RPG.bossCharging || RPG.phase === 'PHASE2_CUTSCENE' || boss.hurtTimer > 0 || RPG.phase === 'INTRO')
          ? 'rage'
          : 'idle');
    if (typeof bud.setBossPose === 'function') bud.setBossPose(desiredPose, dt);

    if (bud.spritePivot) {
      const breath = Math.sin(STATE.time * (boss.phaseNum === 2 ? 5.2 : 3.2));
      const boost = desiredPose === 'rage' ? 0.06 : (desiredPose === 'attack' ? 0.05 : 0);
      bud.spritePivot.scale.set(1.0 + boost + breath * 0.03, 1.0 + boost - breath * 0.032, 1.0);
      const lean = desiredPose === 'attack' ? 0.10 : Math.sin(STATE.time * 2.0) * 0.03;
      bud.spritePivot.rotation.z += (lean - bud.spritePivot.rotation.z) * Math.min(1, dt * 10);
      bud.spritePivot.position.y = desiredPose === 'rage' ? (0.24 + Math.sin(STATE.time * 6) * 0.08) : Math.sin(STATE.time * 2.8) * 0.08;
    }
    if (bud.runeRing) bud.runeRing.rotation.z += dt * (RPG.bossCharging ? 4.4 : 1.6);
    if (bud.spinPart) bud.spinPart.rotation.y += dt * (boss.phaseNum === 2 ? 3.2 : 1.8);
    if (bud.backGlow) {
      const gs = (RPG.bossCharging ? 1.18 : 0.96) + Math.sin(STATE.time * 4.5) * 0.06;
      bud.backGlow.material.opacity = RPG.bossCharging ? 0.45 : 0.26;
      bud.backGlow.scale.setScalar(6.2 * gs);
    }
  }
  if (bossShieldMesh && bossShieldMesh.visible) {
    bossShieldMesh.position.set(boss.x, 2.5, 0);
    bossShieldMesh.rotation.y += dt * 1.4;
  }

  // Hero idle breathing / lunge motion
  let targetHeroX = RPG.heroBaseX;
  let targetHeroY = 0.0;
  let targetCamX = 0.0;
  let targetCamZ = 18.6;

  // Phase machine
  if (RPG.phase === 'INTRO') {
    RPG.timer -= dt;
    if (RPG.timer <= 0) beginPlayerTurnPhase();
  } else if (RPG.phase === 'PHASE2_CUTSCENE') {
    RPG.timer -= dt;
    targetCamX = 2.4; targetCamZ = 13.5;
    if (RPG.timer <= 0) beginPlayerTurnPhase();
  } else if (RPG.phase === 'TIMING_ATK' || RPG.phase === 'TIMING_DEF') {
    const t = RPG.timing;
    if (t.active && !t.resolved) {
      t.pos += t.dir * t.speed * dt;
      if (t.pos >= 0.98) {
        t.pos = 0.98;
        t.dir = -1;
        t.bounces++;
      } else if (t.pos <= 0.02) {
        t.pos = 0.02;
        t.dir = 1;
        t.bounces++;
      }
      if (t.bounces >= t.maxBounces) {
        t.resolved = true;
        t.result = 'miss';
        stopRpgTimingBar();
        if (t.mode === 'attack') beginHeroAttackAnim('miss');
        else beginBossAttackAnim('miss');
      } else {
        const el = getRpgEls();
        if (el.timingCursor) el.timingCursor.style.left = (t.pos * 100) + '%';
      }
    }
  } else if (RPG.phase === 'HERO_ANIM') {
    RPG.anim.t += dt;
    const p = Math.min(1, RPG.anim.t / RPG.anim.dur);
    if (p < 0.45) {
      const k = p / 0.45;
      targetHeroX = RPG.heroBaseX + (boss.x - 2.3 - RPG.heroBaseX) * k;
      targetHeroY = Math.sin(k * Math.PI) * 1.85;
      targetCamX = 1.8 * k;
      targetCamZ = RPG.pendingAction === 'burst' ? (16.5 - 3.6 * k) : (16.5 - 1.8 * k);
    } else {
      if (!RPG.anim.hitDone) {
        RPG.anim.hitDone = true;
        applyHeroAttackImpact();
        if (!RPG.active || RPG.phase !== 'HERO_ANIM') return;
      }
      const k = (p - 0.45) / 0.55;
      targetHeroX = (boss.x - 2.3) + (RPG.heroBaseX - (boss.x - 2.3)) * k;
      targetHeroY = Math.sin(k * Math.PI) * 1.0;
    }
    if (p >= 1) {
      startBossTurnPhase();
    }
  } else if (RPG.phase === 'SUMMON_ANIM') {
    RPG.anim.t += dt;
    const p = Math.min(1, RPG.anim.t / RPG.anim.dur);
    targetCamX = 0.8 * Math.sin(p * Math.PI);
    targetCamZ = 18.6 - 4.2 * Math.sin(p * Math.PI);
    if (RPG.summonMesh) {
      const swoopX = (RPG.heroBaseX - 1.5) + (boss.x - (RPG.heroBaseX - 1.5)) * Math.min(1, p * 1.45);
      const swoopY = 4.6 + Math.sin(p * Math.PI * 2) * 0.65 - (p > 0.5 ? (p - 0.5) * 1.4 : 0);
      const sc = p < 0.2 ? (0.4 + p * 3.5) : (p > 0.8 ? Math.max(0.05, (1 - p) * 5.5) : (1.1 + Math.sin(STATE.time * 12) * 0.05));
      RPG.summonMesh.position.set(swoopX, swoopY, 1.3);
      RPG.summonMesh.scale.setScalar(sc);
      RPG.summonMesh.rotation.z = Math.sin(p * Math.PI * 3) * 0.08;
    }
    if (p >= 0.56 && !RPG.anim.hitDone) {
      RPG.anim.hitDone = true;
      applyRpgSummonImpact();
      if (!RPG.active || RPG.phase !== 'SUMMON_ANIM') return;
    }
    if (p >= 1) {
      if (RPG.summonMesh) { worldGroup.remove(RPG.summonMesh); RPG.summonMesh = null; }
      startBossTurnPhase();
    }
  } else if (RPG.phase === 'BOSS_WINDUP') {
    RPG.timer -= dt;
    targetCamX = 1.6; targetCamZ = 15.2;
    if (RPG.timer <= 0) {
      if (RPG.bossSkipped || RPG.bossChargedOnly) {
        beginPlayerTurnPhase();
      } else {
        beginBossDefenseTiming();
      }
    }
  } else if (RPG.phase === 'BOSS_ANIM') {
    RPG.anim.t += dt;
    const p = Math.min(1, RPG.anim.t / RPG.anim.dur);
    if (RPG.anim.projMesh) {
      const k = Math.min(1, p / 0.55);
      RPG.anim.projMesh.position.x = (boss.x - 1.2) + (RPG.heroBaseX - (boss.x - 1.2)) * k;
      RPG.anim.projMesh.position.y = 2.2 + (1.0 - 2.2) * k + Math.sin(k * Math.PI) * 0.8;
      RPG.anim.projMesh.rotation.z += dt * 10;
    }
    if (p >= 0.55 && !RPG.anim.hitDone) {
      RPG.anim.hitDone = true;
      if (RPG.anim.projMesh) { worldGroup.remove(RPG.anim.projMesh); RPG.anim.projMesh = null; }
      applyBossAttackImpact();
      if (!RPG.active || RPG.phase !== 'BOSS_ANIM') return;
    }
    if (p >= 1) {
      beginPlayerTurnPhase();
    }
  }

  // Apply Hero & Boss positions smoothly
  player.x += (targetHeroX - player.x) * Math.min(1, dt * 16);
  player.y = Math.max(0, targetHeroY);
  heroMesh.position.set(player.x, targetHeroY, 0.2);
  heroMesh.rotation.y = 0;
  const hud = heroMesh.userData || {};
  if (hud.is25DHybridHero && hud.heroShaderMat) {
    hud.heroShaderMat.uniforms.uTime.value = STATE.time;
    hud.heroShaderMat.uniforms.uFlipX.value = 1.0;
    hud.heroShaderMat.uniforms.uBurst.value = (RPG.phase === 'HERO_ANIM' && RPG.pendingAction === 'burst') ? 1.0 : 0.0;
    if (RPG.heroHurtTimer > 0) RPG.heroHurtTimer = Math.max(0, RPG.heroHurtTimer - dt);
    const hPose = RPG.heroHurtTimer > 0
      ? 'hurt'
      : ((RPG.phase === 'HERO_ANIM' || RPG.phase === 'SUMMON_ANIM')
          ? 'attack'
          : ((RPG.guarding || RPG.phase === 'TIMING_DEF') ? 'guard' : 'idle'));
    if (typeof hud.setHeroPose === 'function') hud.setHeroPose(hPose);
    if (hud.bodyPivot) {
      hud.bodyPivot.position.y = Math.sin(STATE.time * 4.2) * 0.06;
      hud.bodyPivot.rotation.z = RPG.phase === 'HERO_ANIM' ? -0.14 : Math.sin(STATE.time * 2.4) * 0.03;
    }
    if (hud.starCompanion) {
      hud.starCompanion.position.y = 2.38 + Math.sin(STATE.time * 4.6) * 0.14;
      hud.starCompanion.rotation.y += dt * 2.5;
    }
  }
  boss.mesh.position.set(boss.x, boss.y, 0.45);

  // Update Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.vy -= 14 * dt;
    pt.mesh.position.x += pt.vx * dt;
    pt.mesh.position.y += pt.vy * dt;
    pt.mesh.position.z += pt.vz * dt;
    pt.life -= dt;
    const sc = Math.max(0.01, (pt.life / pt.maxLife) * (pt.baseScale || 0.45));
    pt.mesh.scale.set(sc, sc, 1);
    if (pt.mesh.material) pt.mesh.material.opacity = Math.max(0, pt.life / pt.maxLife);
    if (pt.life <= 0) { worldGroup.remove(pt.mesh); particles.splice(i, 1); }
  }

  // Cinematic RPG Camera
  const portraitZoom = (window.innerHeight > window.innerWidth) ? 1.48 : 1.0;
  const portraitYOff = (window.innerHeight > window.innerWidth) ? 1.4 : 0;
  camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 6);
  camera.position.y += ((4.8 + portraitYOff) - camera.position.y) * Math.min(1, dt * 5);
  camera.position.z += ((targetCamZ * portraitZoom) - camera.position.z) * Math.min(1, dt * 5);
  let sx = 0, sy = 0;
  if (STATE.shakeTime > 0) {
    STATE.shakeTime = Math.max(0, STATE.shakeTime - dt);
    sx = (Math.random() - 0.5) * STATE.shakeMag * 2;
    sy = (Math.random() - 0.5) * STATE.shakeMag * 2;
  }
  camera.lookAt(camera.position.x + sx, 3.1 + sy, 0);
  HeroTrail3D.update(dt, player, RPG.phase === 'HERO_ANIM');
  updateParallaxBackdrop(dt, camera.position.x, camera.position.y, STATE.time);
  dirLight.position.set(camera.position.x + 12, 22, 16);
  dirLight.target.position.set(camera.position.x, 0, 0);
}

// Bind RPG Command Buttons & Timing Bar Tap (pointerdown for zero-latency mobile response!)
(function bindRpgControls() {
  const el = getRpgEls();
  if (el.btnAtk) el.btnAtk.addEventListener('click', () => onRpgCommand('attack'));
  if (el.btnSkill) el.btnSkill.addEventListener('click', () => onRpgCommand('skill'));
  if (el.btnGuard) el.btnGuard.addEventListener('click', () => onRpgCommand('guard'));
  if (el.btnBurst) el.btnBurst.addEventListener('click', () => onRpgCommand('burst'));
  if (el.btnSummon) el.btnSummon.addEventListener('click', () => triggerRpgSummon());
  if (el.summonElWrap) {
    el.summonElWrap.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-summon-el]');
      if (!b) return;
      const elId = b.getAttribute('data-summon-el');
      const sm = RPG_SUMMONS[elId];
      if (!sm) return;
      const lv = (typeof getSummonLevel === 'function') ? getSummonLevel(elId) : 0;
      if (lv <= 0) {
        AudioFX.hurt();
        showTip('🔒 ชนะบอสโลก ' + sm.worldNum + ' เพื่อปลดล็อก ' + sm.name + '!', 2.2);
        return;
      }
      RPG.selectedSummon = elId;
      AudioFX.coin();
      updateRpgButtonsAndBadges();
    });
  }
  if (el.timingTap) {
    el.timingTap.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      triggerRpgTimingTap();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (!RPG.active) return;
    if (RPG.timing.active && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ' || e.code === 'KeyX')) {
      e.preventDefault();
      triggerRpgTimingTap();
      return;
    }
    if (RPG.phase === 'PLAYER_MENU') {
      if (e.key === '1') onRpgCommand('attack');
      else if (e.key === '2') onRpgCommand('skill');
      else if (e.key === '3') onRpgCommand('guard');
      else if (e.key === '4') onRpgCommand('burst');
      else if (e.key === '5' || e.code === 'KeyR') triggerRpgSummon();
    }
  });
})();


function handleRpgGamepad(btn, wantLeft, wantRight) {
  if (!RPG.active) return false;
  const p = RPG.gpPrev;
  const bNow = btn(0); // B (bottom) -> Guard
  const aNow = btn(1); // A (right)  -> Confirm selected
  const yNow = btn(2); // Y (left)   -> Attack
  const xNow = btn(3); // X (top)    -> Skill
  const lNow = btn(4) || btn(6); // L/ZL -> Burst / Heal
  const rNow = btn(5) || btn(7); // R/ZR -> Confirm / Tap

  const aEdge = aNow && !p.a;
  const bEdge = bNow && !p.b;
  const xEdge = xNow && !p.x;
  const yEdge = yNow && !p.y;
  const lEdge = lNow && !p.l;
  const rEdge = rNow && !p.r;
  const leftEdge = wantLeft && !p.left;
  const rightEdge = wantRight && !p.right;

  if (RPG.timing.active) {
    if (aEdge || bEdge || xEdge || yEdge || lEdge || rEdge) {
      triggerRpgTimingTap();
    }
  } else if (RPG.phase === 'PLAYER_MENU') {
    const cmds = ['attack', 'skill', 'guard', 'burst'];
    if (leftEdge) {
      RPG.selectedIdx = (RPG.selectedIdx + 3) % 4;
      AudioFX.coin();
      updateRpgButtonsAndBadges();
    } else if (rightEdge) {
      RPG.selectedIdx = (RPG.selectedIdx + 1) % 4;
      AudioFX.coin();
      updateRpgButtonsAndBadges();
    } else if (yEdge) {
      RPG.selectedIdx = 0;
      onRpgCommand('attack');
    } else if (xEdge) {
      RPG.selectedIdx = 1;
      onRpgCommand('skill');
    } else if (bEdge) {
      RPG.selectedIdx = 2;
      onRpgCommand('guard');
    } else if (lEdge) {
      RPG.selectedIdx = 3;
      onRpgCommand('burst');
    } else if (rEdge && (RPG.summonGauge || 0) >= 100) {
      triggerRpgSummon();
    } else if (aEdge || rEdge) {
      onRpgCommand(cmds[RPG.selectedIdx] || 'attack');
    }
  }

  p.left = wantLeft; p.right = wantRight;
  p.a = aNow; p.b = bNow; p.x = xNow; p.y = yNow; p.l = lNow; p.r = rNow;
  return true;
}