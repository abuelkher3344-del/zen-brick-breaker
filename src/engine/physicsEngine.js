import { generateStageSpec } from '../data/gameCatalog';
import { soundEngine } from '../services/soundEngine';

// Sharp Hollow-Interior Neon Frame Palette (Cyan, Gold, Purple, Pink, Green, Orange — Zero shadowBlur!)
const BRICK_TIERS = [
  { max: 12, stroke: '#5CE1E6', inner: '#9DF0F3', top: '#5CE1E6', fill: '#0C1826', text: '#FFFFFF' },   // Electric Cyan
  { max: 35, stroke: '#F7C948', inner: '#FBE08A', top: '#F7C948', fill: '#1C170B', text: '#FFFFFF' },   // Bright Gold
  { max: 80, stroke: '#B56BFF', inner: '#D8B0FF', top: '#B56BFF', fill: '#1A0E29', text: '#FFFFFF' },   // Neon Purple
  { max: 160, stroke: '#FF4D8D', inner: '#FFA3C4', top: '#FF4D8D', fill: '#240E1B', text: '#FFFFFF' },  // Hot Neon Pink
  { max: 320, stroke: '#4DFF91', inner: '#A9FFCB', top: '#4DFF91', fill: '#0B2016', text: '#FFFFFF' },  // Neon Emerald
  { max: Infinity, stroke: '#FF8A00', inner: '#FFD08A', top: '#FF8A00', fill: '#23140A', text: '#FFFFFF' }, // Fiery Orange
];

function getBrickPalette(hp, isBoss = false) {
  if (isBoss) {
    return { stroke: '#FF3B8D', inner: '#FFE033', top: '#FF3B8D', fill: '#230D24', text: '#FFFFFF' };
  }
  for (const t of BRICK_TIERS) {
    if (hp <= t.max) return t;
  }
  return BRICK_TIERS[BRICK_TIERS.length - 1];
}

// Fast distance from point (px, py) to infinite diagonal line through (lx, ly) with slope +1 or -1
function distPointToDiag(px, py, lx, ly, slopeSign) {
  // Line: (y - ly) - slopeSign * (x - lx) = 0 -> normalized by sqrt(2)
  return Math.abs((py - ly) - slopeSign * (px - lx)) * 0.70710678;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawStyledBall(ctx, x, y, r, skin) {
  ctx.save();
  const isNeonGreen = skin.style === 'neon_green';
  const grad = ctx.createRadialGradient(x - r * 0.34, y - r * 0.34, r * 0.08, x, y, r);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(isNeonGreen ? 0.32 : 0.45, isNeonGreen ? '#B8FFD6' : skin.core);
  if (isNeonGreen) grad.addColorStop(0.68, '#2BFF88');
  grad.addColorStop(1, skin.edge);

  // Vibrant radial glow halo for glowing Neon Green Hero Ball & all skins
  const haloR = isNeonGreen ? r * 2.15 : r * 1.45;
  const halo = ctx.createRadialGradient(x, y, r * 0.3, x, y, haloR);
  halo.addColorStop(0, isNeonGreen ? 'rgba(57, 255, 136, 0.72)' : skin.trail);
  halo.addColorStop(1, 'rgba(57, 255, 136, 0)');
  ctx.beginPath();
  ctx.arc(x, y, haloR, 0, Math.PI * 2);
  ctx.fillStyle = halo;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Crisp glowing edge ring
  ctx.strokeStyle = isNeonGreen ? 'rgba(220, 255, 235, 0.92)' : 'rgba(255,255,255,0.48)';
  ctx.lineWidth = isNeonGreen ? 1.25 : 0.9;
  ctx.stroke();

  if (skin.style === 'basketball') {
    // Classic orange basketball curved dark seams
    ctx.strokeStyle = 'rgba(45, 16, 4, 0.85)';
    ctx.lineWidth = Math.max(1.2, r * 0.14);
    ctx.beginPath();
    ctx.moveTo(x - r * 0.92, y);
    ctx.lineTo(x + r * 0.92, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.92);
    ctx.lineTo(x, y + r * 0.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - r * 0.78, y, r * 0.62, -0.95, 0.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + r * 0.78, y, r * 0.62, Math.PI - 0.95, Math.PI + 0.95);
    ctx.stroke();
  } else if (skin.style === 'fireball') {
    // Blazing molten orange/gold flame ring
    ctx.strokeStyle = 'rgba(255, 240, 120, 0.95)';
    ctx.lineWidth = Math.max(1.4, r * 0.18);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 220, 0.95)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.style === 'starball') {
    // Crisp 5-point golden star centered inside the ball
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 0.7 : r * 0.32;
      const sx = x + Math.cos(ang) * rad;
      const sy = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (skin.style === 'neon_pro') {
    // Dual electric cyan + hot pink hyper-neon rings
    ctx.strokeStyle = '#38F9FF';
    ctx.lineWidth = Math.max(1.5, r * 0.16);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
  } else if (skin.style === 'plasma_bolt') {
    // Bright electric lightning bolt inside orb
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(x + r * 0.1, y - r * 0.65);
    ctx.lineTo(x - r * 0.35, y + r * 0.06);
    ctx.lineTo(x + r * 0.02, y + r * 0.06);
    ctx.lineTo(x - r * 0.12, y + r * 0.65);
    ctx.lineTo(x + r * 0.36, y - r * 0.08);
    ctx.lineTo(x - r * 0.02, y - r * 0.08);
    ctx.closePath();
    ctx.fill();
  } else if (skin.style === 'wood') {
    ctx.strokeStyle = 'rgba(110, 68, 36, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x + r * 0.15, y, r * 0.55, 0.3, Math.PI * 1.4);
    ctx.stroke();
  } else if (skin.style === 'crystal' || skin.style === 'prism') {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.72);
    ctx.lineTo(x + r * 0.62, y);
    ctx.lineTo(x, y + r * 0.72);
    ctx.lineTo(x - r * 0.62, y);
    ctx.closePath();
    ctx.stroke();
  } else if (skin.style === 'planet') {
    ctx.strokeStyle = 'rgba(255, 245, 214, 0.92)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.58, r * 0.46, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  } else if (skin.style === 'moon') {
    ctx.fillStyle = 'rgba(110, 95, 175, 0.32)';
    ctx.beginPath();
    ctx.arc(x + r * 0.28, y + r * 0.15, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.style === 'royal' || skin.style === 'aurora' || skin.style === 'gold') {
    ctx.strokeStyle = 'rgba(255, 250, 220, 0.78)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export class ZenPhysicsEngine {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.config = config;

    this.cols = 11;
    this.maxRows = 14;
    this.width = 360;
    this.height = 560;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    this.padX = 6;
    this.topOffset = 8;
    this.cellW = 38;
    this.cellH = 38;
    this.ballRadius = 6.5;
    this.floorY = 550;
    this.ballSprite = null;
    this.ballSpriteHalf = 10;
    this.launcherSprite = null;
    this.lastHudEmit = 0;
    this.bgCanvas = null;
    this.cascadeTimer = 0;
    this.dangerActive = false;
    this.speedLevel = 1;

    this.mode = config.mode || 'stage';
    this.stageNum = config.stageNum || 1;
    this.rescueStep = config.rescueStep || 0;
    this.paused = false;
    this.theme = config.theme || 'dark';
    this.lang = config.lang || 'ar';
    this.skin = config.skin;
    this.ballDamage = config.ballDamage || 1;
    this.starterBalls = config.starterBalls || 10;
    this.aimSensitivity = config.aimSensitivity || 'precise';
    this.aimControlMode = config.aimControlMode || 'hybrid';
    this.graphicsQuality = config.graphicsQuality || 'high';

    this.phase = 'aiming'; // aiming | firing | recalling | victory | gameover
    this.entities = [];
    this.balls = [];
    this.particles = [];
    this.beams = [];
    this.shockwaves = [];
    this.blastZones = [];
    this.popups = [];
    this.calloutBanner = null; // Center-screen hype combo banner (!رائع / !مذهل / COMBO x15)
    this.turnBricksBroken = 0;
    this.comboMilestoneTier = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.screenFlash = { alpha: 0, color: '#43E6BA' };
    this.bossIntroTimer = 0;

    this.launchX = 180;
    this.nextLaunchX = null;
    this.totalBalls = this.starterBalls;
    this.pendingExtraBalls = 0;
    this.doubleActive = false;

    this.ballsToSpawn = 0;
    this.launchedCount = 0;
    this.spawnCooldown = 0;
    this.fireDirX = 0;
    this.fireDirY = -1;

    this.isPointerDown = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.dragCurX = 0;
    this.dragCurY = 0;
    this.usingSlingshot = false;
    this.aimAngle = -Math.PI / 2;
    this.hasValidAim = false;

    this.score = 0;
    this.combo = 0;
    this.turnCount = 0;
    this.fastForward = false;
    this.volleyElapsed = 0;
    this.endlessWave = 1;
    this.isBossStage = false;
    this.initialTotalHp = 1;

    this.rafId = null;
    this.lastTime = 0;
    this.destroyed = false;

    this.resize();
    this.setupBoard();
    this.startLoop();
  }

  setPaused(p) {
    this.paused = Boolean(p);
    if (this.paused) {
      this.isPointerDown = false;
      this.hasValidAim = false;
    }
  }

  updateExternalConfig({ theme, lang, skin, ballDamage, aimSensitivity, aimControlMode, graphicsQuality }) {
    if (theme) this.theme = theme;
    if (lang) this.lang = lang;
    if (skin && skin !== this.skin) {
      this.skin = skin;
      this.rebuildBallSprites();
    }
    if (typeof ballDamage === 'number') this.ballDamage = ballDamage;
    if (aimSensitivity) this.aimSensitivity = aimSensitivity;
    if (aimControlMode) this.aimControlMode = aimControlMode;
    if (graphicsQuality && graphicsQuality !== this.graphicsQuality) {
      this.graphicsQuality = graphicsQuality;
      this.resize();
    }
  }

  getQualityScale() {
    // Strictly cap DPR <= 1.5 and disable expensive canvas shadowBlur everywhere for locked 60fps!
    if (this.graphicsQuality === 'low') return { dprCap: 1.0, particles: 0.35, shake: 0.25, shadows: false };
    if (this.graphicsQuality === 'medium') return { dprCap: 1.25, particles: 0.65, shake: 0.65, shadows: false };
    return { dprCap: 1.5, particles: 0.85, shake: 0.9, shadows: false };
  }

  rebuildBallSprites() {
    const r = Math.max(5.5, this.ballRadius);
    const pad = 4;
    const size = Math.ceil((r + pad) * 2);
    this.ballSpriteHalf = size / 2;

    // 1. Pre-render active equipped ball skin once -> ultra-fast drawImage for 200-500 balls!
    const c = document.createElement('canvas');
    c.width = Math.ceil(size * this.dpr);
    c.height = Math.ceil(size * this.dpr);
    const g = c.getContext('2d');
    if (g) {
      g.scale(this.dpr, this.dpr);
      const useSkin =
        this.skin && this.skin.id !== 'neon_green'
          ? this.skin
          : { style: 'orange_hero', core: '#FFE066', edge: '#FF9500', trail: 'rgba(255, 149, 0, 0.5)' };
      drawStyledBall(g, size / 2, size / 2, r, useSkin);
    }
    this.ballSprite = c;

    // 2. Pre-render crisp glossy orange launcher ball
    const lc = document.createElement('canvas');
    const lr = r + 1.5;
    const lSize = Math.ceil((lr + pad) * 2);
    lc.width = Math.ceil(lSize * this.dpr);
    lc.height = Math.ceil(lSize * this.dpr);
    const lg = lc.getContext('2d');
    if (lg) {
      lg.scale(this.dpr, this.dpr);
      const launchSkin =
        this.skin && this.skin.id !== 'neon_green'
          ? this.skin
          : { style: 'orange_hero', core: '#FFE066', edge: '#FF9500', trail: 'rgba(255, 149, 0, 0.5)' };
      drawStyledBall(lg, lSize / 2, lSize / 2, lr, launchSkin);
    }
    this.launcherSprite = lc;
    this.launcherSpriteHalf = lSize / 2;
  }

  triggerShake(mag = 6, duration = 0.22) {
    const q = this.getQualityScale();
    if (q.shake <= 0) return;
    this.shakeMag = Math.max(this.shakeMag, mag * q.shake);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  spawnShockwave(x, y, color = '#43E6BA', maxRadius = 110, lineWidth = 5) {
    if (this.graphicsQuality === 'low') return;
    this.shockwaves.push({ x, y, r: 8, maxRadius, color, alpha: 0.95, lineWidth });
  }

  triggerFlash(color = '#43E6BA', alpha = 0.22) {
    if (this.graphicsQuality === 'low') return;
    this.screenFlash = { color, alpha };
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const nextW = Math.floor(parent.clientWidth || parent.getBoundingClientRect().width);
    const nextH = Math.floor(parent.clientHeight || parent.getBoundingClientRect().height);
    if (nextW < 100 || nextH < 160) return;

    const prevW = this.width || nextW;
    const prevH = this.height || nextH;
    const prevPadX = this.padX || 10;
    const prevUsableW = Math.max(1, prevW - prevPadX * 2);
    const prevLaunchRatio = Math.max(0.05, Math.min(0.95, (this.launchX - prevPadX) / prevUsableW));

    this.width = nextW;
    this.height = nextH;
    const { dprCap } = this.getQualityScale();
    this.dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    // 11 square columns between two 8px side walls; rows fill the whole height down to the bottom rim
    this.padX = 8;
    const usableW = Math.max(120, this.width - this.padX * 2);
    this.cellW = usableW / this.cols;
    this.cellH = this.cellW;
    this.ballRadius = Math.max(5.5, Math.min(7.5, this.cellW * 0.17));
    this.maxRows = Math.max(10, Math.floor(this.height / this.cellH));
    this.topOffset = Math.max(0, this.height - this.maxRows * this.cellH);
    this.floorY = this.height - this.ballRadius - 3;
    this.rebuildBallSprites();
    this.buildBackground();

    // Preserve proportional launcher & active ball coordinates on rotation/resize
    const mappedLaunchX = this.padX + prevLaunchRatio * usableW;
    this.launchX = Math.max(this.padX + 20, Math.min(this.width - this.padX - 20, mappedLaunchX));
    if (this.nextLaunchX !== null) {
      const nextRatio = Math.max(0.05, Math.min(0.95, (this.nextLaunchX - prevPadX) / prevUsableW));
      this.nextLaunchX = Math.max(this.padX + 20, Math.min(this.width - this.padX - 20, this.padX + nextRatio * usableW));
    }
    if (this.balls.length > 0 && prevW > 0 && prevH > 0) {
      for (const b of this.balls) {
        const bxRatio = (b.x - prevPadX) / prevUsableW;
        const byRatio = b.y / prevH;
        b.x = Math.max(this.padX + this.ballRadius, Math.min(this.width - this.padX - this.ballRadius, this.padX + bxRatio * usableW));
        b.y = Math.max(this.topOffset + this.ballRadius, Math.min(this.floorY - 2, byRatio * this.height));
      }
    }
  }

  buildBackground() {
    const c = document.createElement('canvas');
    c.width = Math.ceil(this.width * this.dpr);
    c.height = Math.ceil(this.height * this.dpr);
    const g = c.getContext('2d');
    if (!g) return;
    g.scale(this.dpr, this.dpr);
    const dark = this.theme === 'dark';
    g.fillStyle = dark ? '#151925' : '#EFE8D6';
    g.fillRect(0, 0, this.width, this.height);
    // calm masonry
    const bh = Math.max(18, this.cellH * 0.5);
    const bw = this.cellW * 1.4;
    g.strokeStyle = dark ? 'rgba(0,0,0,0.42)' : 'rgba(60,50,30,0.12)';
    g.lineWidth = 1.5;
    g.beginPath();
    let row = 0;
    for (let y = 0; y <= this.height + bh; y += bh, row++) {
      g.moveTo(0, y);
      g.lineTo(this.width, y);
      const off = row % 2 ? bw / 2 : 0;
      for (let x = -off; x < this.width; x += bw) {
        g.moveTo(x, y);
        g.lineTo(x, y + bh);
      }
    }
    g.stroke();
    // 8px matte side walls
    g.fillStyle = '#D6DBE3';
    g.fillRect(0, 0, this.padX, this.height);
    g.fillRect(this.width - this.padX, 0, this.padX, this.height);
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.fillRect(this.padX - 1.5, 0, 1.5, this.height);
    g.fillRect(this.width - this.padX, 0, 1.5, this.height);
    this.bgCanvas = c;
  }

  getEntityRect(ent) {
    const gap = 4;
    const x = this.padX + ent.col * this.cellW + gap / 2;
    const y = this.topOffset + ent.row * this.cellH + gap / 2;
    const w = this.cellW * (ent.colSpan || 1) - gap;
    const h = this.cellH * (ent.rowSpan || 1) - gap;
    return { x, y, w, h };
  }

  setupBoard() {
    this.entities = [];
    this.balls = [];
    this.particles = [];
    this.beams = [];
    this.shockwaves = [];
    this.blastZones = [];
    this.popups = [];
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.screenFlash = { alpha: 0, color: '#43E6BA' };
    this.bossIntroTimer = 0;
    this.score = 0;
    this.combo = 0;
    this.turnCount = 0;
    this.fastForward = false;
    this.doubleActive = false;
    this.pendingExtraBalls = 0;
    this.nextLaunchX = null;
    this.launchX = this.width / 2;
    this.phase = 'aiming';
    this.cascadeTimer = 0.42;
    this.dangerActive = false;
    this.speedLevel = 1;
    soundEngine.playStageCascade();

    if (this.mode === 'endless') {
      this.endlessWave = 1;
      this.isBossStage = false;
      this.totalBalls = Math.max(6, this.starterBalls);
      this.spawnEndlessRow(1);
      this.spawnEndlessRow(2);
      this.spawnEndlessRow(3);
      this.initialTotalHp = 100;
    } else {
      const spec = generateStageSpec(this.stageNum, this.mode === 'daily', this.mode === 'rescue');
      this.isBossStage = spec.isBoss;
      this.bossIntroTimer = spec.isBoss ? 2.4 : 0;
      if (spec.isBoss) {
        soundEngine.playBossAlert();
        this.triggerShake(7, 0.35);
      }
      this.totalBalls = Math.max(spec.recommendedBalls, this.starterBalls);
      this.entities = spec.entities.map((e) => ({ ...e, hitFlash: 0 }));
      this.initialTotalHp = Math.max(
        1,
        this.entities.filter((e) => this.isBreakable(e)).reduce((s, e) => s + e.hp, 0)
      );
    }

    this.emitHud();
  }

  isBreakable(ent) {
    return ent.kind === 'rect' || ent.kind === 'boss' || ent.kind === 'diamond' || ent.kind.startsWith('tri_');
  }

  spawnEndlessRow(rowIdx = 1) {
    const wave = this.endlessWave;
    const hpBase = Math.max(4, Math.round(wave * 3.4 + Math.floor(wave / 4) * 8));
    let placedBrick = false;
    const ebCol1 = Math.floor(Math.random() * this.cols);
    const ebCol2 = (ebCol1 + 3 + Math.floor(Math.random() * 3)) % this.cols;
    for (let c = 0; c < this.cols; c++) {
      if (c === ebCol1 || c === ebCol2) {
        const bonus = wave >= 4 && Math.random() < 0.5 ? 2 : 1;
        this.entities.push({
          id: `eb-${wave}-${c}-${Math.random()}`,
          kind: 'extra_ball',
          bonus,
          col: c,
          row: rowIdx,
          colSpan: 1,
          rowSpan: 1,
          hp: 1,
          maxHp: 1,
          hitFlash: 0,
        });
        continue;
      }
      const r = Math.random();
      if (r < 0.56) {
        const shapes = ['rect', 'rect', 'rect', 'diamond', 'tri_bl', 'tri_br', 'tri_tl', 'tri_tr'];
        const kind = shapes[Math.floor(Math.random() * shapes.length)];
        const gated = wave >= 3 && kind === 'rect' && Math.random() < 0.16;
        const armored = !gated && wave >= 5 && kind === 'rect' && Math.random() < 0.12;
        const hp = Math.max(3, Math.round(hpBase * (armored ? 1.45 : 0.75 + Math.random() * 0.5)));
        this.entities.push({
          id: `end-${wave}-${c}-${Math.random()}`,
          kind,
          col: c,
          row: rowIdx,
          colSpan: 1,
          rowSpan: 1,
          hp,
          maxHp: hp,
          armored,
          gated,
          gateClosed: gated ? Math.random() < 0.5 : false,
          hitFlash: 0,
        });
        placedBrick = true;
      } else if (r < 0.65) {
        this.entities.push({
          id: `eb2-${wave}-${c}-${Math.random()}`,
          kind: 'extra_ball',
          bonus: 2,
          col: c,
          row: rowIdx,
          colSpan: 1,
          rowSpan: 1,
          hp: 1,
          maxHp: 1,
          hitFlash: 0,
        });
      } else if (r < 0.72) {
        this.entities.push({
          id: `las-${wave}-${c}-${Math.random()}`,
          kind: 'laser_orb',
          laserStyle: Math.random() < 0.55 ? 'x' : 'hv',
          col: c,
          row: rowIdx,
          colSpan: 1,
          rowSpan: 1,
          hp: 1,
          maxHp: 1,
          hitFlash: 0,
        });
      } else if (r < 0.76) {
        this.entities.push({
          id: `sc-${wave}-${c}-${Math.random()}`,
          kind: 'scatter_orb',
          col: c,
          row: rowIdx,
          colSpan: 1,
          rowSpan: 1,
          hp: 1,
          maxHp: 1,
          hitFlash: 0,
        });
      } else if (r < 0.81) {
        this.entities.push({
          id: `coin-${wave}-${c}-${Math.random()}`,
          kind: 'coin_orb',
          col: c,
          row: rowIdx,
          colSpan: 1,
          rowSpan: 1,
          hp: 1,
          maxHp: 1,
          hitFlash: 0,
        });
      }
    }
    if (!placedBrick) {
      this.entities.push({
        id: `end-safe-${wave}`,
        kind: 'rect',
        col: (ebCol1 + 2) % this.cols,
        row: rowIdx,
        colSpan: 1,
        rowSpan: 1,
        hp: hpBase,
        maxHp: hpBase,
        hitFlash: 0,
      });
    }
    this.endlessWave += 1;
  }

  clientToCanvas(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? this.width / rect.width : 1;
    const scaleY = rect.height > 0 ? this.height / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  // Instant Zero-Lag Pointer Controls (pure useRef/Canvas state — NO setState while aiming!)
  handlePointerDown(clientX, clientY) {
    if (this.paused || this.phase !== 'aiming') return;
    soundEngine.ensureContext();
    const pt = this.clientToCanvas(clientX, clientY);
    this.isPointerDown = true;
    this.dragStartX = pt.x;
    this.dragStartY = pt.y;
    this.dragCurX = pt.x;
    this.dragCurY = pt.y;
    this.usingSlingshot = this.aimControlMode === 'slingshot';
    this.updateAimFromClient(clientX, clientY, true);
  }

  handlePointerMove(clientX, clientY) {
    if (!this.isPointerDown || this.phase !== 'aiming') return;
    this.updateAimFromClient(clientX, clientY, false);
  }

  handlePointerUp() {
    if (!this.isPointerDown || this.phase !== 'aiming') return;
    this.isPointerDown = false;
    this.usingSlingshot = false;
    if (this.hasValidAim) {
      this.fireVolley();
    }
  }

  updateAimFromClient(clientX, clientY, isInitial = false) {
    const pt = this.clientToCanvas(clientX, clientY);
    const px = pt.x;
    const py = pt.y;
    this.dragCurX = px;
    this.dragCurY = py;

    // Mode 1: Slingshot Pull-Back Only (drag backward from anywhere on screen!)
    if (this.aimControlMode === 'slingshot') {
      const pullDx = this.dragStartX - px;
      const pullDy = this.dragStartY - py;
      if (Math.hypot(pullDx, pullDy) > 16 && pullDy < -8) {
        this.usingSlingshot = true;
        this.setClampedAim(pullDx, pullDy, isInitial);
      } else {
        this.hasValidAim = false;
      }
      return;
    }

    // Mode 2: Forward Direct Aim Only
    if (this.aimControlMode === 'forward') {
      this.usingSlingshot = false;
      const dx = px - this.launchX;
      const dy = py - this.floorY;
      if (dy < -12) this.setClampedAim(dx, dy, isInitial);
      else this.hasValidAim = false;
      return;
    }

    // Mode 3: Smart Hybrid (Default — supports BOTH push-forward AND pull-back seamlessly!)
    const pullFromAnchorY = py - this.dragStartY;
    const pullFromAnchorDist = Math.hypot(px - this.dragStartX, pullFromAnchorY);

    if (py >= this.floorY - 12) {
      // Finger below launcher: classic slingshot relative to launcher
      const pullDx = this.launchX - px;
      const pullDy = this.floorY - py;
      if (Math.hypot(pullDx, pullDy) > 18 && pullDy < -8) {
        this.usingSlingshot = true;
        this.setClampedAim(pullDx, pullDy, isInitial);
        return;
      }
      this.hasValidAim = false;
      return;
    }

    if (!isInitial && pullFromAnchorY > 26 && pullFromAnchorDist > 28) {
      // Player touched arena and pulled finger BACKWARD -> smooth slingshot relative to drag anchor!
      const pullDx = this.dragStartX - px;
      const pullDy = this.dragStartY - py;
      if (pullDy < -10) {
        this.usingSlingshot = true;
        this.setClampedAim(pullDx, pullDy, isInitial);
        return;
      }
    }

    // Otherwise: crisp direct forward aim toward player's finger
    this.usingSlingshot = false;
    this.setClampedAim(px - this.launchX, py - this.floorY, isInitial);
  }

  setClampedAim(dx, dy, isInitial = false) {
    let targetAngle = Math.atan2(dy, dx);
    const minAngle = -Math.PI + 0.13;
    const maxAngle = -0.13;
    if (targetAngle < minAngle) targetAngle = minAngle;
    if (targetAngle > maxAngle) targetAngle = maxAngle;

    // Instant crisp responsiveness with zero sluggish drift
    if (isInitial || !this.hasValidAim || this.aimSensitivity !== 'ultra') {
      this.aimAngle = targetAngle;
    } else {
      this.aimAngle = this.aimAngle + (targetAngle - this.aimAngle) * 0.65;
    }
    this.hasValidAim = true;
  }

  getLaunchDegrees() {
    // 90° = straight up, 10° = far right, 170° = far left
    return Math.round(Math.abs(this.aimAngle) * (180 / Math.PI));
  }

  fireVolley() {
    this.phase = 'firing';
    this.combo = 0;
    this.turnBricksBroken = 0;
    this.comboMilestoneTier = 0;
    this.calloutBanner = null;
    this.launchedCount = 0;
    this.volleyElapsed = 0;
    this.nextLaunchX = null;
    this.fireDirX = Math.cos(this.aimAngle);
    this.fireDirY = Math.sin(this.aimAngle);
    this.ballsToSpawn = this.doubleActive ? this.totalBalls * 2 : this.totalBalls;
    this.doubleActive = false;
    this.spawnCooldown = 0;
    this.hasValidAim = false;
    this.emitHud();
  }

  recallBalls() {
    if (this.phase !== 'firing') return;
    this.ballsToSpawn = 0;
    this.phase = 'recalling';
    soundEngine.playBooster();
    if (this.nextLaunchX === null) this.nextLaunchX = this.launchX;
    this.emitHud();
  }

  toggleFastForward() {
    this.speedLevel = (this.speedLevel % 3) + 1;
    this.fastForward = this.speedLevel > 1;
    soundEngine.playPickup();
    this.emitHud();
  }

  // ---------- 4 Tactical Boosters ----------
  clearBottomRow() {
    const breakables = this.entities.filter((e) => this.isBreakable(e));
    if (breakables.length === 0) return false;
    const maxBottom = Math.max(...breakables.map((e) => e.row + (e.rowSpan || 1) - 1));
    let affected = false;
    this.entities = this.entities.filter((ent) => {
      if (!this.isBreakable(ent)) return true;
      const bottomRow = ent.row + (ent.rowSpan || 1) - 1;
      if (bottomRow === maxBottom) {
        affected = true;
        const r = this.getEntityRect(ent);
        if (ent.kind === 'boss') {
          ent.hp = Math.max(1, Math.ceil(ent.hp * 0.55));
          this.spawnParticles(r.x + r.w / 2, r.y + r.h / 2, '#C072FF', 18);
          return true;
        }
        this.spawnParticles(r.x + r.w / 2, r.y + r.h / 2, getBrickPalette(ent.hp).top, 11);
        this.score += 15;
        this.config.onBrickDestroyed?.(1);
        return false;
      }
      return true;
    });
    if (affected) {
      const yBeam = this.topOffset + (maxBottom + 0.5) * this.cellH;
      this.beams.push({ type: 'h', y: yBeam, alpha: 1, color: '#FFAC63' });
      this.spawnShockwave(this.width / 2, yBeam, '#FFAC63', this.width * 0.6, 6);
      this.triggerShake(9, 0.28);
      this.triggerFlash('#FFAC63', 0.22);
      soundEngine.playRowCrush();
      this.checkVictory();
      this.emitHud();
    }
    return affected;
  }

  activateDoubleBalls() {
    if (this.phase === 'firing') {
      // Mid-volley boost: immediately unleash an extra burst of balls!
      const extra = Math.max(5, Math.ceil(this.totalBalls * 0.75));
      this.ballsToSpawn += extra;
      soundEngine.playBooster();
      this.spawnShockwave(this.launchX, this.floorY, '#39FF88', 110, 5);
      this.spawnParticles(this.launchX, this.floorY, '#39FF88', 16);
      this.triggerFlash('#39FF88', 0.16);
      this.popups.push({ x: this.launchX, y: this.floorY - 34, text: `+${extra} BALLS!`, color: '#39FF88', alpha: 1 });
      this.emitHud();
      return true;
    }
    if (this.doubleActive) return false;
    this.doubleActive = true;
    soundEngine.playBooster();
    this.spawnShockwave(this.launchX, this.floorY, '#39FF88', 105, 5);
    this.spawnParticles(this.launchX, this.floorY, '#39FF88', 16);
    this.triggerFlash('#39FF88', 0.16);
    this.popups.push({ x: this.launchX, y: this.floorY - 32, text: '×2 BALLS!', color: '#39FF88', alpha: 1 });
    this.emitHud();
    return true;
  }

  // Power-Up #3: Square Mega Bomb (Wide 3x3..5x5 Area Blast + Luminous Box + Screen Shake)
  detonateSquareBomb() {
    const breakables = this.entities.filter((e) => this.isBreakable(e));
    if (breakables.length === 0) return false;

    // Pick center of densest / lowest threat cluster
    let bestTarget = breakables[0];
    let bestScore = -1;
    for (const cand of breakables) {
      let score = cand.row * 18 + cand.hp * 0.4;
      for (const other of breakables) {
        if (Math.abs(other.col - cand.col) <= 2 && Math.abs(other.row - cand.row) <= 2) {
          score += 22;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestTarget = cand;
      }
    }

    const tr = this.getEntityRect(bestTarget);
    const cx = tr.x + tr.w / 2;
    const cy = tr.y + tr.h / 2;
    const blastW = this.cellW * 4.4;
    const blastH = this.cellH * 4.2;
    const bx = Math.max(this.padX, cx - blastW / 2);
    const by = Math.max(this.topOffset, cy - blastH / 2);
    const dmg = Math.max(18, Math.round(this.ballDamage * this.totalBalls * 0.9));

    this.blastZones.push({
      x: bx,
      y: by,
      w: Math.min(this.width - this.padX - bx, blastW),
      h: Math.min(this.floorY - by - 6, blastH),
      alpha: 1,
    });
    this.spawnShockwave(cx, cy, '#FF4E88', 165, 8);
    this.spawnShockwave(cx, cy, '#FFE854', 110, 5);
    this.triggerShake(13, 0.38);
    this.triggerFlash('#FF4E88', 0.28);

    const survivors = [];
    let brokenCount = 0;
    for (const ent of this.entities) {
      if (!this.isBreakable(ent)) {
        survivors.push(ent);
        continue;
      }
      const r = this.getEntityRect(ent);
      const ex = r.x + r.w / 2;
      const ey = r.y + r.h / 2;
      const inSquare = Math.abs(ex - cx) <= blastW * 0.54 && Math.abs(ey - cy) <= blastH * 0.54;
      if (inSquare) {
        const applied = ent.kind === 'boss' ? Math.ceil(ent.hp * 0.42) : Math.max(dmg, Math.ceil(ent.hp * 0.65));
        ent.hp -= applied;
        ent.hitFlash = 1;
        ent.hitPunch = 1;
        this.score += Math.min(applied, 35);
        this.spawnParticles(ex, ey, '#FF922B', 9);
        if (ent.hp <= 0) {
          brokenCount += 1;
          this.spawnParticles(ex, ey, getBrickPalette(ent.maxHp, ent.kind === 'boss').top, ent.kind === 'boss' ? 36 : 15);
          continue;
        }
      }
      survivors.push(ent);
    }
    this.entities = survivors;
    if (brokenCount > 0) this.config.onBrickDestroyed?.(brokenCount);
    this.popups.push({ x: cx, y: Math.max(this.topOffset + 24, cy - 12), text: 'BOOM! 💥', color: '#FFE854', alpha: 1 });
    soundEngine.playBombExplosion();
    this.checkVictory();
    this.emitHud();
    return true;
  }

  fireCrossLasers() {
    const breakables = this.entities.filter((e) => this.isBreakable(e));
    if (breakables.length === 0) return false;
    const target = breakables.reduce((best, b) => (b.hp > best.hp ? b : best), breakables[0]);
    const tr = this.getEntityRect(target);
    const cx = tr.x + tr.w / 2;
    const cy = tr.y + tr.h / 2;
    const dmg = Math.max(16, Math.round(this.ballDamage * this.totalBalls * 0.72));

    // Dazzling Cyan/Blue Intersecting X-Laser Beams + Cross Beam!
    this.beams.push({ type: 'x', x: cx, y: cy, alpha: 1, color: '#00D4FF' });
    this.beams.push({ type: 'h', y: cy, alpha: 0.9, color: '#00D4FF' });
    this.spawnShockwave(cx, cy, '#00D4FF', 135, 6);
    this.triggerShake(9, 0.28);
    this.triggerFlash('#00D4FF', 0.18);

    const hitBand = Math.max(this.cellW, this.cellH) * 0.62;
    const survivors = [];
    let brokenCount = 0;
    for (const ent of this.entities) {
      if (!this.isBreakable(ent)) {
        survivors.push(ent);
        continue;
      }
      const r = this.getEntityRect(ent);
      const ex = r.x + r.w / 2;
      const ey = r.y + r.h / 2;
      const hitH = cy >= r.y - 4 && cy <= r.y + r.h + 4;
      const hitDiag1 = distPointToDiag(ex, ey, cx, cy, 1) <= hitBand;
      const hitDiag2 = distPointToDiag(ex, ey, cx, cy, -1) <= hitBand;
      if (hitH || hitDiag1 || hitDiag2) {
        ent.hp -= dmg;
        ent.hitFlash = 1;
        this.score += Math.min(dmg, 40);
        if (ent.hp <= 0) {
          brokenCount += 1;
          this.spawnParticles(ex, ey, getBrickPalette(ent.maxHp, ent.kind === 'boss').top, ent.kind === 'boss' ? 24 : 10);
          continue;
        }
      }
      survivors.push(ent);
    }
    this.entities = survivors;
    if (brokenCount > 0) this.config.onBrickDestroyed?.(brokenCount);
    soundEngine.playLaserBlast();
    this.checkVictory();
    this.emitHud();
    return true;
  }

  addFiveBalls() {
    this.totalBalls += 5;
    soundEngine.playPickup();
    this.spawnShockwave(this.launchX, this.floorY, '#58C8FF', 75, 4);
    this.spawnParticles(this.launchX, this.floorY, '#58C8FF', 10);
    this.popups.push({ x: this.launchX, y: this.floorY - 30, text: '+5 BALLS', color: '#58C8FF', alpha: 1 });
    this.emitHud();
    return true;
  }

  reviveClearRows(rowsCount = 3, bonusBalls = 0) {
    const breakables = this.entities.filter((e) => this.isBreakable(e));
    const maxRow = breakables.length ? Math.max(...breakables.map((e) => e.row + (e.rowSpan || 1) - 1)) : 8;
    const cutoff = maxRow - rowsCount;
    this.entities = this.entities.filter((ent) => {
      const bottom = ent.row + (ent.rowSpan || 1) - 1;
      if (bottom > cutoff && ent.kind !== 'boss') {
        const r = this.getEntityRect(ent);
        this.spawnParticles(r.x + r.w / 2, r.y + r.h / 2, '#43E6BA', 9);
        return false;
      }
      if (ent.kind === 'boss' && bottom > cutoff) {
        ent.row = Math.max(1, ent.row - 2);
      }
      return true;
    });
    if (bonusBalls > 0) {
      this.totalBalls += bonusBalls;
      this.popups.push({ x: this.launchX, y: this.floorY - 30, text: `+${bonusBalls} BALLS!`, color: '#FFD45C', alpha: 1 });
    }
    this.phase = 'aiming';
    this.checkDangerRowStatus(false);
    soundEngine.playBooster();
    this.emitHud();
  }

  // ---------- Main 60 FPS Simulation Loop ----------
  startLoop() {
    this.lastTime = performance.now();
    const tick = (now) => {
      if (this.destroyed) return;
      const rawDt = Math.min(0.033, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.paused) {
        this.update(rawDt);
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy() {
    this.destroyed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  update(dt) {
    if (this.cascadeTimer > 0) this.cascadeTimer = Math.max(0, this.cascadeTimer - dt);
    if (this.bossIntroTimer > 0) this.bossIntroTimer = Math.max(0, this.bossIntroTimer - dt);
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }
    if (this.screenFlash.alpha > 0) {
      this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - dt * 1.4);
    }

    for (const ent of this.entities) {
      if (ent.hitFlash > 0) ent.hitFlash = Math.max(0, ent.hitFlash - dt * 6);
      if (ent.hitPunch > 0) ent.hitPunch = Math.max(0, ent.hitPunch - dt * 9.5);
    }
    if (this.calloutBanner) {
      this.calloutBanner.timer -= dt;
      this.calloutBanner.scale = Math.min(1, this.calloutBanner.scale + dt * 6.5);
      if (this.calloutBanner.timer <= 0) this.calloutBanner = null;
    }
    this.particles = this.particles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 360 * dt;
      p.alpha -= dt * 2.0;
      p.rot += p.vrot * dt;
      return p.alpha > 0;
    });
    this.beams = this.beams.filter((b) => {
      b.alpha -= dt * 2.3;
      return b.alpha > 0;
    });
    this.shockwaves = this.shockwaves.filter((sw) => {
      sw.r += (sw.maxRadius - sw.r) * Math.min(1, dt * 8.5) + 45 * dt;
      sw.alpha -= dt * 2.2;
      return sw.alpha > 0 && sw.r < sw.maxRadius;
    });
    this.blastZones = this.blastZones.filter((bz) => {
      bz.alpha -= dt * 2.1;
      return bz.alpha > 0;
    });
    this.popups = this.popups.filter((p) => {
      p.y -= 38 * dt;
      p.alpha -= dt * 1.4;
      return p.alpha > 0;
    });

    if (this.phase === 'recalling') {
      const speed = 1650;
      const tx = this.nextLaunchX ?? this.launchX;
      const ty = this.floorY;
      this.balls = this.balls.filter((b) => {
        const dx = tx - b.x;
        const dy = ty - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < speed * dt + 16) return false;
        b.x += (dx / dist) * speed * dt;
        b.y += (dy / dist) * speed * dt;
        return true;
      });
      if (this.balls.length === 0) {
        this.finishTurn();
      }
      return;
    }

    if (this.phase !== 'firing') return;

    this.volleyElapsed += dt;
    if (this.volleyElapsed > 5.0 && !this.fastForward) {
      this.fastForward = true;
      if (this.speedLevel < 2) this.speedLevel = 2;
      this.emitHud();
    }

    // Snappy fast ball spawning scales automatically when launching 150-500 balls!
    const speedMult = this.speedLevel >= 3 ? 3.0 : this.fastForward || this.speedLevel === 2 ? 2.1 : 1.0;
    const baseSpeed = Math.max(690, this.height * 1.28) * speedMult;
    const stepDt = dt * speedMult;
    const spawnInterval = this.totalBalls > 220 ? 0.014 : this.totalBalls > 90 ? 0.022 : 0.032;

    if (this.ballsToSpawn > 0) {
      this.spawnCooldown -= stepDt;
      let spawnedThisFrame = 0;
      while (this.ballsToSpawn > 0 && this.spawnCooldown <= 0 && spawnedThisFrame < 8) {
        this.balls.push({
          x: this.launchX,
          y: this.floorY,
          vx: this.fireDirX * baseSpeed,
          vy: this.fireDirY * baseSpeed,
          px: this.launchX,
          py: this.floorY,
          bounces: 0,
        });
        if (this.launchedCount % 3 === 0) soundEngine.playBallLaunch(this.launchedCount);
        this.launchedCount += 1;
        this.ballsToSpawn -= 1;
        this.spawnCooldown += spawnInterval;
        spawnedThisFrame += 1;
      }
    }

    // 4 substeps at normal / 5 at turbo guarantees zero tunneling even with 500 balls!
    const substeps = this.speedLevel >= 3 ? 6 : this.fastForward ? 5 : 4;
    const subDt = dt / substeps;
    const minX = this.padX + this.ballRadius;
    const maxX = this.width - this.padX - this.ballRadius;
    const minY = this.topOffset + this.ballRadius;
    let newlyBroken = 0;

    // Precompute entity rects ONCE per frame instead of inside the 500-ball × substep inner loop!
    const entCount = this.entities.length;
    const rectCache = new Array(entCount);
    for (let j = 0; j < entCount; j++) {
      rectCache[j] = this.getEntityRect(this.entities[j]);
    }

    for (let s = 0; s < substeps; s++) {
      for (let i = this.balls.length - 1; i >= 0; i--) {
        const b = this.balls[i];
        if (s === 0) {
          b.qx1 = b.px;
          b.qy1 = b.py;
          b.px = b.x;
          b.py = b.y;
        }
        const curSpd = Math.hypot(b.vx, b.vy) || 1;
        b.vx = (b.vx / curSpd) * baseSpeed;
        b.vy = (b.vy / curSpd) * baseSpeed;

        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        if (b.x < minX) {
          b.x = minX;
          b.vx = Math.abs(b.vx);
          b.bounces += 1;
        } else if (b.x > maxX) {
          b.x = maxX;
          b.vx = -Math.abs(b.vx);
          b.bounces += 1;
        }
        if (b.y < minY) {
          b.y = minY;
          b.vy = Math.abs(b.vy);
          b.bounces += 1;
        }

        if (Math.abs(b.vy) < baseSpeed * 0.14) {
          b.vy = (b.vy >= 0 ? 1 : -1) * baseSpeed * 0.17;
          if (b.bounces > 8) b.vy = Math.abs(b.vy);
        }

        for (let j = this.entities.length - 1; j >= 0; j--) {
          const ent = this.entities[j];
          const r = rectCache[j] || this.getEntityRect(ent);

          if (!this.isBreakable(ent)) {
            const ox = r.x + r.w / 2;
            const oy = r.y + r.h / 2;
            const dxo = b.x - ox;
            const dyo = b.y - oy;
            const pickR = this.ballRadius + Math.min(r.w, r.h) * 0.36;
            if (dxo * dxo + dyo * dyo < pickR * pickR) {
              this.handleOrbPickup(ent, ox, oy, b);
              this.entities.splice(j, 1);
              rectCache.splice(j, 1);
            }
            continue;
          }

          const hit = this.collideBallWithBrick(b, ent, r);
          if (hit) {
            b.bounces = 0;

            // Closed Gated Brick shields against ball damage until next turn when gates open!
            if (ent.gated && ent.gateClosed) {
              ent.hitFlash = 0.8;
              if (this.particles.length < 65 && Math.random() < 0.35) {
                this.spawnParticles(b.x, b.y, '#00E5FF', 2);
              }
              soundEngine.playWallBounce();
              break;
            }

            this.combo += 1;
            const dmg = ent.armored ? Math.max(1, Math.round(this.ballDamage * 0.85)) : this.ballDamage;
            ent.hp -= dmg;
            ent.hitFlash = 1;
            ent.hitPunch = 1;
            this.score += dmg;

            if (ent.hp <= 0) {
              newlyBroken += 1;
              this.turnBricksBroken += 1;
              const isBoss = ent.kind === 'boss';
              const pal = getBrickPalette(ent.maxHp, isBoss);
              const cx = r.x + r.w / 2;
              const cy = r.y + r.h / 2;
              this.spawnParticles(cx, cy, pal.top, isBoss ? 30 : 10);
              soundEngine.playBrickBreak(this.combo, isBoss);
              if (isBoss) {
                this.spawnShockwave(cx, cy, '#FFE033', 170, 7);
                this.triggerShake(12, 0.38);
                this.triggerFlash('#FFE033', 0.22);
              }
              if (ent.armored || isBoss) {
                const bonus = isBoss ? 120 : 15;
                this.config.onCoinsPicked?.(bonus);
                this.popups.push({ x: cx, y: cy, text: `+${bonus}`, color: '#FFE033', alpha: 1 });
              }
              this.entities.splice(j, 1);
              rectCache.splice(j, 1);
            } else {
              soundEngine.playBrickHit(this.combo);
              if (this.particles.length < 60 && this.balls.length < 80 && Math.random() < 0.28) {
                this.spawnParticles(b.x, b.y, getBrickPalette(ent.hp, ent.kind === 'boss').top, 2);
              }
            }

            this.checkComboCallout();
            break;
          }
        }

        if (b.y >= this.floorY && b.vy > 0) {
          if (this.nextLaunchX === null) {
            this.nextLaunchX = Math.max(this.padX + 18, Math.min(this.width - this.padX - 18, b.x));
          }
          this.balls.splice(i, 1);
        }
      }
    }

    if (newlyBroken > 0) {
      this.config.onBrickDestroyed?.(newlyBroken);
      if (this.checkVictory()) return;
      this.emitHudThrottled();
    }

    if (this.ballsToSpawn === 0 && this.balls.length === 0) {
      this.finishTurn();
    }
  }

  emitHudThrottled() {
    const now = performance.now();
    if (now - this.lastHudEmit >= 280) {
      this.lastHudEmit = now;
      this.emitHud();
    }
  }

  handleOrbPickup(ent, ox, oy, ball) {
    soundEngine.playPickup();
    if (ent.kind === 'extra_ball') {
      const addAmt = ent.bonus || 1;
      this.pendingExtraBalls += addAmt;
      this.popups.push({ x: ox, y: oy, text: `+${addAmt}`, color: '#FF5AA8', alpha: 1 });
      this.spawnParticles(ox, oy, '#FF3B8D', 6);
    } else if (ent.kind === 'coin_orb') {
      this.config.onCoinsPicked?.(25);
      this.popups.push({ x: ox, y: oy, text: '+25', color: '#FFD600', alpha: 1 });
      this.spawnParticles(ox, oy, '#FFD600', 6);
    } else if (ent.kind === 'scatter_orb') {
      if (ball) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
        const sp = Math.hypot(ball.vx, ball.vy) || 700;
        ball.vx = Math.cos(ang) * sp;
        ball.vy = Math.sin(ang) * sp;
      }
      this.spawnShockwave(ox, oy, '#4DA3FF', 60, 4);
      this.spawnParticles(ox, oy, '#4DA3FF', 6);
    } else if (ent.kind === 'laser_orb') {
      soundEngine.playLaserBlast();
      // Full-screen Blue X (or + H/V) Laser Beam!
      if (ent.laserStyle === 'hv') {
        this.beams.push({ type: 'h', y: oy, alpha: 1, color: '#00D4FF' });
        this.beams.push({ type: 'v', x: ox, alpha: 1, color: '#00D4FF' });
      } else {
        this.beams.push({ type: 'x', x: ox, y: oy, alpha: 1, color: '#00D4FF' });
      }
      this.spawnShockwave(ox, oy, '#00D4FF', 95, 5);
      this.triggerShake(6, 0.18);
      const dmg = Math.max(6, Math.round(this.ballDamage * 4 + this.totalBalls * 0.18));
      const hitBand = Math.max(this.cellW, this.cellH) * 0.6;
      for (let k = this.entities.length - 1; k >= 0; k--) {
        const e = this.entities[k];
        if (!this.isBreakable(e)) continue;
        const r = this.getEntityRect(e);
        const ex = r.x + r.w / 2;
        const ey = r.y + r.h / 2;
        const laserHit =
          ent.laserStyle === 'hv'
            ? Math.abs(ey - oy) <= hitBand || Math.abs(ex - ox) <= hitBand
            : distPointToDiag(ex, ey, ox, oy, 1) <= hitBand ||
              distPointToDiag(ex, ey, ox, oy, -1) <= hitBand;
        if (laserHit) {
          e.hp -= dmg;
          e.hitFlash = 1;
          this.score += dmg;
          if (e.hp <= 0) {
            this.spawnParticles(ex, ey, getBrickPalette(e.maxHp).top, 7);
            this.entities.splice(k, 1);
            this.config.onBrickDestroyed?.(1);
          }
        }
      }
    }
  }

  collideBallWithBrick(b, ent, r) {
    const cx = Math.max(r.x, Math.min(b.x, r.x + r.w));
    const cy = Math.max(r.y, Math.min(b.y, r.y + r.h));
    const dx = b.x - cx;
    const dy = b.y - cy;
    const distSq = dx * dx + dy * dy;
    if (distSq > this.ballRadius * this.ballRadius) return false;

    if (ent.kind === 'diamond') {
      const mx = r.x + r.w / 2;
      const my = r.y + r.h / 2;
      const hh = Math.min(r.w, r.h) / 2;
      const ddx = b.x - mx;
      const ddy = b.y - my;
      const edgeDist = (Math.abs(ddx) + Math.abs(ddy) - hh) * 0.70710678;
      if (edgeDist > this.ballRadius) return false;
      const nx = (ddx < 0 ? -1 : 1) * 0.70710678;
      const ny = (ddy < 0 ? -1 : 1) * 0.70710678;
      const dotv = b.vx * nx + b.vy * ny;
      if (dotv < 0) {
        b.vx -= 2 * dotv * nx;
        b.vy -= 2 * dotv * ny;
      }
      const push = Math.max(0, this.ballRadius - edgeDist) + 0.6;
      b.x += nx * push;
      b.y += ny * push;
      return true;
    }

    if (ent.kind.startsWith('tri_')) {
      const nxLocal = (b.x - r.x) / r.w;
      const nyLocal = (b.y - r.y) / r.h;
      let insideDiag = true;
      let hx = 0;
      let hy = 0;

      if (ent.kind === 'tri_tl') {
        if (nxLocal + nyLocal > 1.12) insideDiag = false;
        hx = 0.7071;
        hy = 0.7071;
      } else if (ent.kind === 'tri_tr') {
        if (nyLocal - nxLocal > 0.12) insideDiag = false;
        hx = -0.7071;
        hy = 0.7071;
      } else if (ent.kind === 'tri_bl') {
        if (nxLocal - nyLocal > 0.12) insideDiag = false;
        hx = 0.7071;
        hy = -0.7071;
      } else if (ent.kind === 'tri_br') {
        if (nxLocal + nyLocal < 0.88) insideDiag = false;
        hx = -0.7071;
        hy = -0.7071;
      }

      if (!insideDiag) return false;

      const dot = b.vx * hx + b.vy * hy;
      if (dot < 0 && Math.abs(dx) > 0.5 && Math.abs(dy) > 0.5) {
        b.vx -= 2 * dot * hx;
        b.vy -= 2 * dot * hy;
        b.x += hx * 2.5;
        b.y += hy * 2.5;
        return true;
      }
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      b.vx = dx >= 0 ? Math.abs(b.vx) : -Math.abs(b.vx);
      b.x = dx >= 0 ? r.x + r.w + this.ballRadius + 0.4 : r.x - this.ballRadius - 0.4;
    } else {
      b.vy = dy >= 0 ? Math.abs(b.vy) : -Math.abs(b.vy);
      b.y = dy >= 0 ? r.y + r.h + this.ballRadius + 0.4 : r.y - this.ballRadius - 0.4;
    }
    return true;
  }

  finishTurn() {
    this.turnCount += 1;
    if (this.nextLaunchX !== null) this.launchX = this.nextLaunchX;
    this.totalBalls += this.pendingExtraBalls;
    this.pendingExtraBalls = 0;

    if (this.checkVictory()) return;

    for (const ent of this.entities) {
      ent.row += 1;
      // Toggle Open/Close Gated Bricks every turn!
      if (ent.gated) {
        ent.gateClosed = !ent.gateClosed;
      }
    }
    this.entities = this.entities.filter((e) => this.isBreakable(e) || e.row < this.maxRows - 1);
    soundEngine.playRowDropThud();

    if (this.mode === 'endless') {
      this.spawnEndlessRow(1);
    }

    const dangerReached = this.entities.some((e) => this.isBreakable(e) && e.row + (e.rowSpan || 1) - 1 >= this.maxRows - 1);
    if (dangerReached) {
      this.phase = 'gameover';
      soundEngine.playGameOver();
      this.config.onGameOver?.({ score: this.score, wave: this.endlessWave });
    } else {
      this.phase = 'aiming';
    }
    this.checkDangerRowStatus(true);
    this.emitHud();
  }

  checkDangerRowStatus(playSound = false) {
    const warn = this.entities.some(
      (e) => this.isBreakable(e) && e.row + (e.rowSpan || 1) - 1 >= this.maxRows - 2
    );
    if (warn && !this.dangerActive && playSound) soundEngine.playDangerSiren();
    this.dangerActive = warn;
  }

  checkVictory() {
    if (this.mode === 'endless') return false;
    const remaining = this.entities.filter((e) => this.isBreakable(e)).length;
    if (remaining === 0 && this.phase !== 'victory') {
      this.phase = 'victory';
      this.balls = [];
      this.ballsToSpawn = 0;
      const stars = this.turnCount <= 4 ? 3 : this.turnCount <= 8 ? 2 : 1;
      soundEngine.playVictory();
      this.config.onStageWin?.({
        stageNum: this.stageNum,
        score: this.score,
        stars,
        isBoss: this.isBossStage,
        isDaily: this.mode === 'daily',
        isRescue: this.mode === 'rescue',
        rescueStep: this.rescueStep,
      });
      this.emitHud();
      return true;
    }
    return false;
  }

  checkComboCallout() {
    const isAr = this.lang !== 'en';
    let nextTier = 0;
    if (this.turnBricksBroken >= 12 || this.combo >= 45) nextTier = 3;
    else if (this.turnBricksBroken >= 7 || this.combo >= 25) nextTier = 2;
    else if (this.turnBricksBroken >= 4 || this.combo >= 12) nextTier = 1;

    if (nextTier > this.comboMilestoneTier) {
      this.comboMilestoneTier = nextTier;
      const meta =
        nextTier === 3
          ? { title: isAr ? 'أسطوري! 👑' : 'UNSTOPPABLE! 👑', color: '#FF4E88' }
          : nextTier === 2
          ? { title: isAr ? 'مذهل! ⚡' : 'AMAZING! ⚡', color: '#FFE854' }
          : { title: isAr ? 'رائع! 🔥' : 'GREAT! 🔥', color: '#39FF88' };
      this.calloutBanner = {
        title: meta.title,
        subtitle: `COMBO ×${this.combo}`,
        color: meta.color,
        timer: 1.45,
        maxTimer: 1.45,
        scale: 0.45,
      };
      soundEngine.playComboMilestone(nextTier);
    } else if (this.calloutBanner && this.calloutBanner.timer > 0.25) {
      this.calloutBanner.subtitle = `COMBO ×${this.combo}`;
    }
  }

  spawnParticles(x, y, color, count = 8) {
    if (this.particles.length > 85) return;
    const q = this.getQualityScale();
    const scaledCount = Math.max(2, Math.min(18, Math.round(count * q.particles)));
    for (let i = 0; i < scaledCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const isSpark = i % 2 === 0;
      const spd = isSpark ? 90 + Math.random() * 190 : 50 + Math.random() * 135;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: isSpark ? 3 + Math.random() * 3 : 4 + Math.random() * 4,
        color: isSpark && Math.random() < 0.35 ? '#FFFFFF' : color,
        isSpark,
        alpha: 1,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
      });
    }
  }

  emitHud() {
    const breakables = this.entities.filter((e) => this.isBreakable(e));
    const currentHp = breakables.reduce((s, e) => s + Math.max(0, e.hp), 0);
    const boss = breakables.find((e) => e.kind === 'boss');
    this.config.onHudUpdate?.({
      phase: this.phase,
      score: this.score,
      totalBalls: this.doubleActive ? this.totalBalls * 2 : this.totalBalls,
      doubleActive: this.doubleActive,
      fastForward: this.fastForward,
      speedLevel: this.speedLevel,
      dangerActive: this.dangerActive,
      progressPct:
        this.mode === 'endless'
          ? 0
          : Math.max(0, Math.min(100, Math.round((1 - currentHp / this.initialTotalHp) * 100))),
      bossHp: boss ? boss.hp : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      wave: this.endlessWave - 1,
      combo: this.combo,
      isAiming: this.phase === 'aiming' && this.hasValidAim,
    });
  }

  // ---------- Precision Multi-Bounce Aiming Line (Calculates 1st & 2nd Reflections Accurately!) ----------
  computeAimPath() {
    const points = [{ x: this.launchX, y: this.floorY, isBounce: false }];
    let x = this.launchX;
    let y = this.floorY;
    let vx = Math.cos(this.aimAngle);
    let vy = Math.sin(this.aimAngle);

    const minX = this.padX + this.ballRadius;
    const maxX = this.width - this.padX - this.ballRadius;
    const minY = this.topOffset + this.ballRadius;

    let bounces = 0;
    const maxBounces = 2; // Extended 2-bounce precision aiming guide!
    let postSecondBounceDist = 0;
    const step = 3.0;
    const maxSteps = 780;

    for (let i = 0; i < maxSteps; i++) {
      x += vx * step;
      y += vy * step;

      if (bounces >= maxBounces) {
        postSecondBounceDist += step;
        if (postSecondBounceDist > 310 || y >= this.floorY - 6) break;
      }

      // Wall reflections
      if (x <= minX || x >= maxX) {
        x = Math.max(minX, Math.min(maxX, x));
        points.push({ x, y, isBounce: true });
        if (bounces >= maxBounces) break;
        vx = -vx;
        bounces += 1;
        x += vx * 2;
        continue;
      }
      if (y <= minY) {
        y = minY;
        points.push({ x, y, isBounce: true });
        if (bounces >= maxBounces) break;
        vy = Math.abs(vy);
        bounces += 1;
        y += vy * 2;
        continue;
      }

      // Brick / Triangle impact & reflection
      let stopNow = false;
      for (const ent of this.entities) {
        if (!this.isBreakable(ent)) continue;
        const r = this.getEntityRect(ent);
        const cx = Math.max(r.x, Math.min(x, r.x + r.w));
        const cy = Math.max(r.y, Math.min(y, r.y + r.h));
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= (this.ballRadius + 0.5) ** 2) {
          // Check triangle diagonal space
          if (ent.kind === 'diamond') {
            const dmx = r.x + r.w / 2;
            const dmy = r.y + r.h / 2;
            const dh = Math.min(r.w, r.h) / 2;
            if ((Math.abs(x - dmx) + Math.abs(y - dmy) - dh) * 0.70710678 > this.ballRadius) continue;
          }
          if (ent.kind.startsWith('tri_')) {
            const nxL = (x - r.x) / r.w;
            const nyL = (y - r.y) / r.h;
            if (ent.kind === 'tri_tl' && nxL + nyL > 1.08) continue;
            if (ent.kind === 'tri_tr' && nyL - nxL > 0.08) continue;
            if (ent.kind === 'tri_bl' && nxL - nyL > 0.08) continue;
            if (ent.kind === 'tri_br' && nxL + nyL < 0.92) continue;
          }

          points.push({ x, y, isBounce: true });
          if (bounces >= maxBounces) {
            stopNow = true;
            break;
          }
          // Compute true reflection vector (including 45° triangles)
          let reflectedDiag = false;
          if (ent.kind === 'diamond') {
            const hx = (x < r.x + r.w / 2 ? -1 : 1) * 0.7071;
            const hy = (y < r.y + r.h / 2 ? -1 : 1) * 0.7071;
            const dot = vx * hx + vy * hy;
            if (dot < 0) {
              vx -= 2 * dot * hx;
              vy -= 2 * dot * hy;
            }
            reflectedDiag = true;
          }
          if (ent.kind.startsWith('tri_') && Math.abs(dx) > 0.4 && Math.abs(dy) > 0.4) {
            const hx = ent.kind === 'tri_tl' || ent.kind === 'tri_bl' ? 0.7071 : -0.7071;
            const hy = ent.kind === 'tri_tl' || ent.kind === 'tri_tr' ? 0.7071 : -0.7071;
            const dot = vx * hx + vy * hy;
            if (dot < 0) {
              vx -= 2 * dot * hx;
              vy -= 2 * dot * hy;
              reflectedDiag = true;
            }
          }
          if (!reflectedDiag) {
            if (Math.abs(dx) > Math.abs(dy)) vx = -vx;
            else vy = -vy;
          }
          bounces += 1;
          x += vx * 5;
          y += vy * 5;
          break;
        }
      }
      if (stopNow) break;
    }

    points.push({ x, y, isBounce: false });
    return points;
  }

  // ---------- Bright, Crisp Soft-3D 60 FPS Canvas Renderer ----------
  render() {
    const ctx = this.ctx;
    const q = this.getQualityScale();
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Damped Pro Screen Shake on Boss Hits & Special Abilities
    if (this.shakeTime > 0 && this.shakeMag > 0.2) {
      const sx = (Math.random() - 0.5) * 2 * this.shakeMag;
      const sy = (Math.random() - 0.5) * 2 * this.shakeMag;
      ctx.translate(sx, sy);
    }

    const isDark = this.theme === 'dark';

    // Calm dark masonry wall + 8px matte light-gray side walls (cached)
    if (this.bgCanvas) {
      ctx.drawImage(this.bgCanvas, 0, 0, this.width, this.height);
    } else {
      ctx.fillStyle = isDark ? '#141824' : '#F0EAD9';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Blinking red [ ! ] danger row (last row only, flush with bottom rim)
    if (this.dangerActive) {
      const lastY = this.topOffset + (this.maxRows - 1) * this.cellH;
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.012);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.65 * pulse;
      ctx.strokeStyle = '#FF2A3D';
      ctx.fillStyle = '#FF2A3D';
      ctx.lineWidth = 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(this.cellH * 0.5)}px "Plus Jakarta Sans", sans-serif`;
      for (let c = 0; c < this.cols; c++) {
        const x = this.padX + c * this.cellW + 2;
        ctx.strokeRect(x, lastY + 2, this.cellW - 4, this.cellH - 4);
        ctx.fillText('!', x + (this.cellW - 4) / 2, lastY + this.cellH / 2 + 1);
      }
      ctx.restore();
    }

    // Dazzling Two-Stroke Cyan/White X-Laser & Cross Beams (ZERO shadowBlur, 60fps!)
    for (const beam of this.beams) {
      ctx.save();
      const a = Math.max(0, beam.alpha);
      const col = beam.color || '#00D4FF';
      if (beam.type === 'x') {
        const span = Math.max(this.width, this.height) * 1.4;
        ctx.lineCap = 'round';
        // Outer soft halo stroke (#00D4FF translucent)
        ctx.globalAlpha = a * 0.32;
        ctx.strokeStyle = col;
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(beam.x - span, beam.y - span);
        ctx.lineTo(beam.x + span, beam.y + span);
        ctx.moveTo(beam.x + span, beam.y - span);
        ctx.lineTo(beam.x - span, beam.y + span);
        ctx.stroke();

        // Main vivid cyan beam (#00D4FF)
        ctx.globalAlpha = a * 0.95;
        ctx.strokeStyle = '#00D4FF';
        ctx.lineWidth = 10;
        ctx.stroke();

        // Pure crisp white inner core (#FFFFFF)
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.8;
        ctx.stroke();
      } else if (beam.type === 'h') {
        ctx.globalAlpha = a * 0.32;
        ctx.fillStyle = col;
        ctx.fillRect(this.padX, beam.y - 12, this.width - this.padX * 2, 24);
        ctx.globalAlpha = a * 0.94;
        ctx.fillRect(this.padX, beam.y - 5, this.width - this.padX * 2, 10);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(this.padX, beam.y - 2, this.width - this.padX * 2, 4);
      } else {
        ctx.globalAlpha = a * 0.32;
        ctx.fillStyle = col;
        ctx.fillRect(beam.x - 12, this.topOffset, 24, this.floorY - this.topOffset);
        ctx.globalAlpha = a * 0.94;
        ctx.fillRect(beam.x - 5, this.topOffset, 10, this.floorY - this.topOffset);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(beam.x - 2, this.topOffset, 4, this.floorY - this.topOffset);
      }
      ctx.restore();
    }

    // Expanding Square Bomb Blast Zones
    for (const bz of this.blastZones) {
      ctx.save();
      const a = Math.max(0, bz.alpha);
      drawRoundedRect(ctx, bz.x, bz.y, bz.w, bz.h, 18);
      ctx.fillStyle = `rgba(255, 78, 136, ${a * 0.28})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 232, 84, ${a * 0.95})`;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    // Expanding Energy Shockwave Rings
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(1.2, sw.lineWidth * sw.alpha);
      ctx.stroke();
      ctx.restore();
    }

    // Bricks & Orbs
    const casT = this.cascadeTimer > 0 ? 1 - this.cascadeTimer / 0.42 : 1;
    for (const ent of this.entities) {
      const r = this.getEntityRect(ent);
      if (casT < 1) {
        const local = Math.min(1, Math.max(0, casT * 1.5 - ent.row * 0.02));
        const ease = 1 - Math.pow(1 - local, 3);
        r.y -= (1 - ease) * this.height * 0.7;
      }
      if (!this.isBreakable(ent)) {
        this.renderOrb(ctx, ent, r);
      } else {
        this.renderBrick(ctx, ent, r, isDark, q.shadows);
      }
    }

    // Aiming guide: ONLY crisp white dots (r=3, 14px spacing) to impact + orange impact dot + 6-dot first bounce
    if (this.phase === 'aiming' && this.hasValidAim) {
      const pts = this.computeAimPath();
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 2 && i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        if (len < 1) continue;
        const ux = dx / len;
        const uy = dy / len;
        const maxDots = i === 0 ? 999 : 6;
        const startOff = i === 0 ? 16 : 14;
        ctx.beginPath();
        let count = 0;
        for (let d = startOff; d < len - 3 && count < maxDots; d += 14) {
          ctx.moveTo(a.x + ux * d + 3, a.y + uy * d);
          ctx.arc(a.x + ux * d, a.y + uy * d, 3, 0, Math.PI * 2);
          count += 1;
        }
        ctx.fill();
      }
      if (pts.length > 1) {
        ctx.beginPath();
        ctx.arc(pts[1].x, pts[1].y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FF9500';
        ctx.fill();
      }
      ctx.restore();
    }

    // Active Balls via Cached Offscreen Sprite (Zero per-ball gradient allocation -> locked 60fps at 500 balls!)
    const ballCount = this.balls.length;
    if (ballCount > 0) {
      if (!this.ballSprite) this.rebuildBallSprites();
      if (ballCount <= 150) {
        const rr = this.ballRadius * 0.7;
        ctx.fillStyle = 'rgba(255, 170, 40, 0.34)';
        ctx.beginPath();
        for (let i = 0; i < ballCount; i++) {
          const b = this.balls[i];
          ctx.moveTo(b.px + rr, b.py);
          ctx.arc(b.px, b.py, rr, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 170, 40, 0.16)';
        ctx.beginPath();
        for (let i = 0; i < ballCount; i++) {
          const b = this.balls[i];
          if (b.qx1 === undefined) continue;
          ctx.moveTo(b.qx1 + rr * 0.8, b.qy1);
          ctx.arc(b.qx1, b.qy1, rr * 0.8, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      const spr = this.ballSprite;
      const half = this.ballSpriteHalf;
      const size = half * 2;
      for (let i = 0; i < ballCount; i++) {
        const b = this.balls[i];
        ctx.drawImage(spr, b.x - half, b.y - half, size, size);
      }
    }

    // Orange Launcher Ball & Crisp Ball Counter (x92) resting DIRECTLY on bottom brick bar edge!
    const shownX = this.phase === 'aiming' ? this.launchX : this.nextLaunchX ?? this.launchX;
    if (!this.launcherSprite) this.rebuildBallSprites();
    const lHalf = this.launcherSpriteHalf;
    ctx.drawImage(this.launcherSprite, shownX - lHalf, this.floorY - lHalf, lHalf * 2, lHalf * 2);

    const shownTotal = this.doubleActive ? this.totalBalls * 2 : this.totalBalls;
    const countLabel = `x${shownTotal}`;
    const labelRight = shownX < this.width - this.padX - 52;
    const labelX = labelRight ? shownX + this.ballRadius + 24 : shownX - this.ballRadius - 24;
    ctx.font = '900 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = this.doubleActive ? '#FFE033' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(countLabel, labelX, this.floorY + 4);

    // Crisp Shatter Shards (ZERO shadowBlur!)
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      if (p.isSpark) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;

    // Crisp Floating Popups
    for (const pop of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.alpha);
      ctx.font = '900 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = pop.color;
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    // Center-Screen Hype Arcade Combo Milestone Callout (ZERO shadowBlur!)
    if (this.calloutBanner) {
      const cb = this.calloutBanner;
      const fade = Math.min(1, cb.timer / 0.35);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(this.width / 2, this.height * 0.44);
      ctx.scale(cb.scale, cb.scale);

      drawRoundedRect(ctx, -110, -36, 220, 72, 20);
      ctx.fillStyle = 'rgba(14, 19, 32, 0.92)';
      ctx.fill();
      ctx.strokeStyle = cb.color;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      ctx.font = '900 25px "Cairo", "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = cb.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cb.title, 0, -10);

      ctx.font = '900 13.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(cb.subtitle, 0, 18);
      ctx.restore();
    }

    // Live Arcade Combo Badge during active hit chains
    if (this.phase === 'firing' && this.combo >= 6) {
      ctx.save();
      const pulse = 1 + Math.sin(performance.now() * 0.015) * 0.05;
      ctx.translate(this.width / 2, this.topOffset + 22);
      ctx.scale(pulse, pulse);
      drawRoundedRect(ctx, -68, -15, 136, 30, 15);
      ctx.fillStyle = 'rgba(14, 19, 32, 0.90)';
      ctx.fill();
      ctx.strokeStyle = this.combo >= 25 ? '#FF4E88' : this.combo >= 15 ? '#FFE854' : '#39FF88';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.font = '900 13.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = this.combo >= 25 ? '#FF4E88' : this.combo >= 15 ? '#FFE854' : '#39FF88';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`COMBO ×${this.combo}`, 0, 1);
      ctx.restore();
    }

    // Subtle Energy Screen Flash on Abilities & Boss Defeat
    if (this.screenFlash.alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.screenFlash.alpha;
      ctx.fillStyle = this.screenFlash.color;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }

    ctx.restore();
  }

  renderBrick(ctx, ent, r, isDark) {
    const isBoss = ent.kind === 'boss';
    const pal = getBrickPalette(ent.hp, isBoss);

    ctx.save();

    if (ent.hitPunch > 0.01) {
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const punchScale = 1 + Math.sin(ent.hitPunch * Math.PI) * (isBoss ? 0.04 : 0.08);
      ctx.translate(cx, cy);
      ctx.scale(punchScale, punchScale);
      ctx.translate(-cx, -cy);
    }

    if (ent.kind === 'diamond') {
      const mx = r.x + r.w / 2;
      const my = r.y + r.h / 2;
      ctx.beginPath();
      ctx.moveTo(mx, r.y + 1);
      ctx.lineTo(r.x + r.w - 1, my);
      ctx.lineTo(mx, r.y + r.h - 1);
      ctx.lineTo(r.x + 1, my);
      ctx.closePath();
      ctx.fillStyle = isDark ? pal.fill : '#162033';
      ctx.fill();
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();
    } else if (ent.kind.startsWith('tri_')) {
      ctx.beginPath();
      if (ent.kind === 'tri_tl') {
        ctx.moveTo(r.x + 1, r.y + 1);
        ctx.lineTo(r.x + r.w - 1, r.y + 1);
        ctx.lineTo(r.x + 1, r.y + r.h - 1);
      } else if (ent.kind === 'tri_tr') {
        ctx.moveTo(r.x + 1, r.y + 1);
        ctx.lineTo(r.x + r.w - 1, r.y + 1);
        ctx.lineTo(r.x + r.w - 1, r.y + r.h - 1);
      } else if (ent.kind === 'tri_bl') {
        ctx.moveTo(r.x + 1, r.y + 1);
        ctx.lineTo(r.x + 1, r.y + r.h - 1);
        ctx.lineTo(r.x + r.w - 1, r.y + r.h - 1);
      } else {
        ctx.moveTo(r.x + r.w - 1, r.y + 1);
        ctx.lineTo(r.x + r.w - 1, r.y + r.h - 1);
        ctx.lineTo(r.x + 1, r.y + r.h - 1);
      }
      ctx.closePath();
      ctx.fillStyle = isDark ? pal.fill : '#162033';
      ctx.fill();
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();
    } else {
      const cornerR = isBoss ? 14 : Math.max(5, Math.min(8, r.h * 0.18));
      drawRoundedRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, cornerR);
      ctx.fillStyle = isDark ? pal.fill : '#162033';
      ctx.fill();

      // Sharp glowing neon outer frame
      ctx.strokeStyle = ent.gated && ent.gateClosed ? '#FFE033' : pal.stroke;
      ctx.lineWidth = isBoss ? 3 : 2;
      ctx.stroke();

      // Crisp thin inner neon accent line
      drawRoundedRect(ctx, r.x + 3.5, r.y + 3.5, r.w - 7, r.h - 7, Math.max(3, cornerR - 2));
      ctx.strokeStyle = pal.inner;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Open/Close Gated Bricks: Two Wavy Barrier Lines (Parted on Sides when Open <-> Closed in Middle when Protecting!)
    if (ent.gated && !isBoss) {
      const drawWave = (wx, topY, botY, amp) => {
        ctx.beginPath();
        const segs = 4;
        const stepY = (botY - topY) / segs;
        ctx.moveTo(wx, topY);
        for (let k = 0; k < segs; k++) {
          const y1 = topY + k * stepY + stepY * 0.5;
          const y2 = topY + (k + 1) * stepY;
          ctx.quadraticCurveTo(wx + (k % 2 === 0 ? amp : -amp), y1, wx, y2);
        }
        ctx.stroke();
      };

      const topY = r.y + 4;
      const botY = r.y + r.h - 4;
      if (ent.gateClosed) {
        // Closed in the middle shielding the brick!
        ctx.fillStyle = 'rgba(0, 212, 255, 0.18)';
        ctx.fillRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
        const midX = r.x + r.w / 2;
        ctx.strokeStyle = '#00D4FF';
        ctx.lineWidth = 3.2;
        drawWave(midX - 4, topY, botY, 3);
        drawWave(midX + 4, topY, botY, -3);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.2;
        drawWave(midX - 4, topY, botY, 3);
        drawWave(midX + 4, topY, botY, -3);
      } else {
        // Open gates parted neatly on the left & right edges!
        ctx.strokeStyle = '#FFE033';
        ctx.lineWidth = 2.4;
        drawWave(r.x + 5, topY, botY, 2.5);
        drawWave(r.x + r.w - 5, topY, botY, -2.5);
      }
    }

    if (ent.hitFlash > 0) {
      ctx.globalAlpha = ent.hitFlash * 0.35;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      ctx.globalAlpha = 1;
    }

    if (isBoss) {
      const bossLabelSize = Math.round(Math.max(11, Math.min(18, this.cellH * 0.28)));
      ctx.font = `900 ${bossLabelSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = '#FFE033';
      ctx.textAlign = 'center';
      ctx.fillText('👑 BOSS', r.x + r.w / 2, r.y + Math.max(16, bossLabelSize + 6));

      const barW = r.w - 18;
      const pct = Math.max(0, Math.min(1, ent.hp / ent.maxHp));
      drawRoundedRect(ctx, r.x + 9, r.y + r.h - 12, barW, 6, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fill();
      drawRoundedRect(ctx, r.x + 9, r.y + r.h - 12, Math.max(4, barW * pct), 6, 3);
      ctx.fillStyle = '#FFE033';
      ctx.fill();
    }

    const digits = String(ent.hp).length;
    const baseSize = Math.max(11, Math.min(20, this.cellW * (digits >= 4 ? 0.32 : digits === 3 ? 0.37 : 0.44)));
    const brickFontSize = Math.round(baseSize);
    const bossFontSize = Math.round(Math.max(20, Math.min(36, this.cellH * 0.62)));
    let tx = r.x + r.w / 2;
    let ty = r.y + r.h / 2 + Math.round((isBoss ? bossFontSize : brickFontSize) * 0.36);
    if (ent.kind === 'tri_tl') { tx = r.x + r.w * 0.33; ty = r.y + r.h * 0.44; }
    if (ent.kind === 'tri_tr') { tx = r.x + r.w * 0.67; ty = r.y + r.h * 0.44; }
    if (ent.kind === 'tri_bl') { tx = r.x + r.w * 0.33; ty = r.y + r.h * 0.77; }
    if (ent.kind === 'tri_br') { tx = r.x + r.w * 0.67; ty = r.y + r.h * 0.77; }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${isBoss ? bossFontSize : brickFontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(ent.hp), tx, ty);
    ctx.restore();
  }

  renderOrb(ctx, ent, r) {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const rad = Math.min(r.w, r.h) * 0.34;

    ctx.save();
    ctx.direction = 'ltr';
    if (ent.kind === 'extra_ball') {
      // Bright Luminous Pink Extra-Ball Circle (+ or +2)
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 3, 0, Math.PI * 2);
      ctx.strokeStyle = '#FF9EC7';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = '#FF2E88';
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.max(11, Math.round(rad * 1.1))}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((ent.bonus || 1) >= 2 ? '+2' : '+', cx, cy + 0.5);
    } else if (ent.kind === 'coin_orb') {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD600';
      ctx.fill();
      ctx.strokeStyle = '#FFF5B8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#7C2D12';
      ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', cx, cy + 0.5);
    } else if (ent.kind === 'scatter_orb') {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = '#1D4ED8';
      ctx.fill();
      ctx.strokeStyle = '#7CC8FF';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy + rad * 0.5);
      ctx.lineTo(cx, cy - rad * 0.5);
      ctx.moveTo(cx - rad * 0.4, cy - rad * 0.1);
      ctx.lineTo(cx - rad * 0.5, cy - rad * 0.5);
      ctx.moveTo(cx + rad * 0.4, cy - rad * 0.1);
      ctx.lineTo(cx + rad * 0.5, cy - rad * 0.5);
      ctx.stroke();
    } else if (ent.kind === 'laser_orb') {
      // Crisp Cyan X-Laser Cube inside playfield!
      const s = rad * 1.8;
      drawRoundedRect(ctx, cx - s / 2, cy - s / 2, s, s, s / 2);
      ctx.fillStyle = '#0B2438';
      ctx.fill();
      ctx.strokeStyle = '#00D4FF';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (ent.laserStyle === 'hv') {
        ctx.moveTo(cx - s * 0.3, cy);
        ctx.lineTo(cx + s * 0.3, cy);
        ctx.moveTo(cx, cy - s * 0.3);
        ctx.lineTo(cx, cy + s * 0.3);
      } else {
        ctx.moveTo(cx - s * 0.27, cy - s * 0.27);
        ctx.lineTo(cx + s * 0.27, cy + s * 0.27);
        ctx.moveTo(cx + s * 0.27, cy - s * 0.27);
        ctx.lineTo(cx - s * 0.27, cy + s * 0.27);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}
