// ============================================================
// Fire & Star Adventure Space — Module 2: Worlds, Stages & 5-Boss AI
// ============================================================
'use strict';

const STATE = {
  mode: 'TITLE', // TITLE | PLAY_STAGE1 | PLAY_STAGE2 | PLAY_STAGE3 | PLAY_STAGE4 | PORTAL_WARP | PLAY_BOSS | EXPLOSION_FINALE | GAMEOVER
  nextStage: 'BOSS_MUSHROOM',
  bossTheme: 'MUSHROOM',
  subStage: 1,
  crystalsCollected: 0,
  crystalsRequired: 0,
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
  onGround: false, coyoteTimer: 0, jumpBufferTimer: 0, jumpsLeft: 2,
  dashTimer: 0, dashCooldown: 0, starCooldown: 0, invulnTimer: 0, burstTimer: 0,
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
  boss = null;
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

const partGeo = new THREE.OctahedronGeometry(0.18, 0);
function spawnParticles3D(x, y, count, colors, spdMin = 2.5, spdMax = 8.5, lifeMax = 0.65) {
  for (let i = 0; i < count; i++) {
    const col = colors[Math.floor(Math.random() * colors.length)];
    const mesh = new THREE.Mesh(partGeo, new THREE.MeshBasicMaterial({ color: col }));
    mesh.position.set(x, y, (Math.random() - 0.5) * 0.9);
    worldGroup.add(mesh);
    const a = Math.random() * Math.PI * 2;
    const spd = spdMin + Math.random() * (spdMax - spdMin);
    particles.push({ mesh, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd + 1.5, vz: (Math.random() - 0.5) * 4, life: 0.25 + Math.random() * (lifeMax - 0.25), maxLife: lifeMax });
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
    for (let fx = x + 1.5; fx < x + w - 1.2; fx += 3.8) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 5), new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.5 }));
      tuft.position.set(fx, y + 0.2, -1.65); g.add(tuft);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshStandardMaterial({ color: flowerCols[Math.floor(Math.abs(fx)) % 4], roughness: 0.3 }));
      fl.position.set(fx + 0.45, y + 0.14, 1.85); g.add(fl);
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

function addEnemies3D(specs, colorHex) {
  specs.forEach(([ex, minX, maxX, vx]) => {
    const eg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.05), new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3 }));
    body.position.y = 0.52; body.castShadow = true;
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    const e2 = e1.clone();
    e1.position.set(-0.24, 0.62, 0.54); e2.position.set(0.24, 0.62, 0.54);
    eg.add(body, e1, e2);
    eg.position.set(ex, 0, 0);
    worldGroup.add(eg);
    enemies.push({ x: ex, y: 0, w: 1.15, h: 1.05, minX, maxX, vx, hp: 2, alive: true, mesh: eg });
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
  // Move portal to extended end of stage!
  portal = createPortal3D(cfg.portalX, 2.2);

  // Stage X-3 Boss-Key Puzzle: Collect 3 Crystal Shards to unseal the Boss Portal!
  STATE.crystalsCollected = 0;
  STATE.crystalsRequired = (sub === 3) ? 3 : 0;
  if (sub === 3) {
    portal.locked = true;
    // Add glowing lock-seal X-bars in front of portal until 3/3 crystals are collected
    const sealGroup = new THREE.Group();
    const barMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.85, roughness: 0.2 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.28), barMat); b1.rotation.z = Math.PI / 4;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.28), barMat); b2.rotation.z = -Math.PI / 4;
    sealGroup.add(b1, b2);
    sealGroup.position.set(cfg.portalX, 2.2, 0.55);
    worldGroup.add(sealGroup);
    portal.sealGroup = sealGroup;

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
  scene.fog = new THREE.FogExp2(0x93c5fd, 0.011);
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
  scene.fog = new THREE.FogExp2(0x0891b2, 0.013);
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
  showStageIntro('2.5D WORLD 2 • ADVENTURE', 'ด่าน 2: โลกแห่งน้ำ 3D', 'Aqua Geyser Lagoon', 'border-cyan-400/75');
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
  scene.fog = new THREE.FogExp2(0x7c1d18, 0.013);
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
  showStageIntro('2.5D WORLD 3 • ADVENTURE', 'ด่าน 3: โลกแห่งไฟ 3D', 'Volcanic Lava Peak', 'border-orange-400/75');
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
  scene.fog = new THREE.FogExp2(0x1e1b4b, 0.012);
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
  scene.fog = new THREE.FogExp2(0x7dd3fc, 0.009);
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
  scene.fog = new THREE.FogExp2(0x1e1b4b, 0.008);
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
  STATE.checkpoint = { active: true, mode: 'PLAY_BOSS', bossTheme: theme, x: -7.5, y: 2.0 };
  STATE.lightningFlash = 0;

  const cfgMap = {
    MUSHROOM: { ground: 'grass', plat: 'mushroom', hp: 16, worldNum: 1, border: 'border-rose-400/80', title: '👑 MUSHROOM KING BOSS 3D', hud: 'บอสโลก 1: ราชาเห็ดแฟนตาซี', tip: 'บอสทุ่งเห็ด 3D! หลบสปอร์เห็ดและคลื่นกระแทก แล้วพุ่งไฟโต้กลับ!' },
    WATER:    { ground: 'coral-ground', plat: 'aqua-stone', hp: 20, worldNum: 2, border: 'border-cyan-300/80', title: '🌊 TIDAL LEVIATHAN BOSS 3D', hud: 'บอสโลก 2: เจ้าสมุทรน้ำพุ', tip: 'บอสโลกน้ำ 3D! ขี่น้ำพุสองข้างหลบคลื่นยักษ์แล้วยิงดาวกลางอากาศ!' },
    FIRE:     { ground: 'obsidian-ground', plat: 'magma-bridge', hp: 22, worldNum: 3, border: 'border-orange-400/80', title: '🌋 MAGMA TITAN BOSS 3D', hud: 'บอสโลก 3: ยักษ์ภูเขาไฟ', tip: 'บอสโลกไฟ 3D! หลบฝนหินลาวา (⚠) และคลื่นเพลิง แล้วซัดท่าไม้ตาย!' },
    THUNDER:  { ground: 'storm-ground', plat: 'volt-platform', hp: 26, worldNum: 4, border: 'border-yellow-300/85', title: '⚡ THUNDER EMPEROR BOSS 3D', hud: 'บอสโลก 4: จักรพรรดิสายฟ้า', tip: 'บอสโลกสายฟ้า 3D! กระโดดหลบคลื่นไฟฟ้าหลังฟ้าผ่าแล้วไปต่อสู่โลกน้ำแข็ง!' },
    ICE:      { ground: 'ice-ground', plat: 'ice-platform', hp: 28, worldNum: 5, border: 'border-sky-200/90', title: '❄️ FROST EMPEROR BOSS 3D', hud: 'บอสโลก 5: จักรพรรดิน้ำแข็ง', tip: 'บอสโลกน้ำแข็ง 3D! คุมตัวบนพื้นลื่น หลบแท่งน้ำแข็งยักษ์แล้วทะยานสู่อวกาศ!' },
    SPACE:    { ground: 'space-ground', plat: 'space-platform', hp: 32, worldNum: 6, border: 'border-fuchsia-300/90', title: '🌌 COSMIC OVERLORD BOSS 3D', hud: 'บอสใหญ่โลก 6: จักรพรรดิอวกาศ', tip: 'บอสใหญ่จักรพรรดิอวกาศ 3D! ลอยตัวในแรงโน้มถ่วงต่ำ หลบฝนอุกกาบาตแทยงแล้วปิดฉากเกม!' }
  };
  const cfg = cfgMap[theme] || cfgMap.MUSHROOM;

  scene.background = skyTextures[theme] || skyTextures.THUNDER;
  scene.fog = new THREE.FogExp2(theme === 'MUSHROOM' ? 0x93c5fd : (theme === 'WATER' ? 0x0891b2 : (theme === 'FIRE' ? 0x7c1d18 : (theme === 'ICE' ? 0x7dd3fc : 0x1e1b4b))), 0.010);

  player.x = -7.5; player.y = 2.0; player.vx = 0; player.vy = 0;
  player.facing = 1; player.jumpsLeft = 2; player.dashTimer = 0; player.burstTimer = 0;
  heroMesh.visible = true;

  addPlatform3D(-13, 0, 26, 3.5, cfg.ground);
  addPlatform3D(-9.5, 3.3, 4.4, 0.7, cfg.plat);
  addPlatform3D(-2.2, 5.5, 4.4, 0.7, cfg.plat);
  addPlatform3D(5.1, 3.3, 4.4, 0.7, cfg.plat);

  if (theme === 'MUSHROOM') {
    addSpring3D(-11.2); addSpring3D(11.2);
    worldGroup.add(createGiantMushroomBg(-10, -1, -8, 1.3, 0xef4444));
    worldGroup.add(createGiantMushroomBg(9, -1, -9, 1.4, 0xa855f7));
  } else if (theme === 'WATER') {
    addGeyser3D(-12.2, 0, 1.7, 6.2, 'up', 19.5);
    addGeyser3D(10.5, 0, 1.7, 6.2, 'up', 19.5);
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
  }

  addCoins3D([[-7.3, 4.4], [0, 6.6], [7.3, 4.4]], true);

  const bMesh = createBoss3D(theme);
  bMesh.position.set(6.5, 0, 0);
  worldGroup.add(bMesh);
  boss = {
    x: 6.5, y: 0, w: 2.6, h: 3.2, vx: 0, vy: 0,
    hp: cfg.hp, maxHp: cfg.hp, theme,
    state: 'INTRO', timer: 1.2, hurtTimer: 0, facing: -1, mesh: bMesh
  };

  bossNameEl.textContent = cfg.title;
  bossHud.classList.remove('hidden');
  hudStage.textContent = cfg.hud;
  AudioFX.playBGM(theme, true);
  showStageIntro(`2.5D WORLD ${cfg.worldNum} • BOSS BATTLE`, cfg.hud, cfg.title, cfg.border);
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
  const mm = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.72, roughness: 0.2 })
  );
  mm.position.set(x, y, 0);
  worldGroup.add(mm);
  meteors.push({ x, y, vx, vy, gravity, color, mesh: mm });
}

function spawnBossShockwavePair(cx, color, speed = 10.5, height = 0.78) {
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

function updateBossAI(dt) {
  if (!boss || STATE.mode !== 'PLAY_BOSS') return;

  if (boss.state === 'DEFEATED') {
    STATE.bossClearTimer -= dt;
    if (STATE.bossClearTimer <= 0) {
      if (boss.theme === 'MUSHROOM') { STATE.nextStage = 'STAGE2'; warpText.textContent = '🌊 ทะลุมิติสู่โลกแห่งน้ำ 3D! 🌊'; }
      else if (boss.theme === 'WATER') { STATE.nextStage = 'STAGE3'; warpText.textContent = '🌋 ทะลุมิติสู่โลกแห่งไฟ 3D! 🌋'; }
      else if (boss.theme === 'FIRE') { STATE.nextStage = 'STAGE4'; warpText.textContent = '⚡ ทะลุมิติสู่โลกแห่งสายฟ้า 3D! ⚡'; }
      else if (boss.theme === 'THUNDER') { STATE.nextStage = 'STAGE5'; STATE.nextSubStage = 1; warpText.textContent = '❄️ ทะลุมิติสู่โลกแห่งน้ำแข็ง 5-1! ❄️'; }
      else { STATE.nextStage = 'STAGE6'; STATE.nextSubStage = 1; warpText.textContent = '🚀 ทะลุมิติสู่โลกอวกาศ 6-1! 🚀'; }
      STATE.mode = 'PORTAL_WARP'; STATE.warpTimer = 0;
      bossHud.classList.add('hidden'); warpOverlay.classList.remove('hidden');
    }
    return;
  }

  if (boss.hurtTimer > 0) {
    boss.hurtTimer -= dt;
    boss.mesh.userData.body.material.emissive.setHex(boss.hurtTimer > 0 ? 0xffffff : boss.mesh.userData.baseEmissive);
  }
  boss.mesh.userData.crown.rotation.y += dt * 2.1;
  boss.facing = player.x < boss.x ? -1 : 1;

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
    boss.mesh.position.set(boss.x, boss.y, 0);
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

  boss.mesh.position.set(boss.x, boss.y, 0);
}