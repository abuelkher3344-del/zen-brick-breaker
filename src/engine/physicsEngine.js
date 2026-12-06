import { generateStageSpec } from '../data/gameCatalog';
import { soundEngine } from '../services/soundEngine';

// Classic Neon Arcade Glossy 3D Brick Palette (Matches the Official 512x512 App Icon!)
const BRICK_TIERS = [
  { max: 6, top: '#5DFF7A', bottom: '#0FA958', rim: '#C8FFD4', glow: 'rgba(57, 255, 136, 0.52)', text: '#072613' },    // Luminous Neon Green
  { max: 14, top: '#FFE854', bottom: '#E59A0B', rim: '#FEF9C3', glow: 'rgba(255, 217, 61, 0.50)', text: '#2B1602' },   // Golden Sunburst Yellow
  { max: 28, top: '#FF922B', bottom: '#D94B0A', rim: '#FFE0BD', glow: 'rgba(255, 122, 47, 0.52)', text: '#FFFFFF' },   // Vibrant Neon Orange
  { max: 55, top: '#FF4E88', bottom: '#BE185D', rim: '#FFC4D6', glow: 'rgba(255, 62, 138, 0.55)', text: '#FFFFFF' },   // Hot Neon Pink / Rose
  { max: 100, top: '#B967FF', bottom: '#7E22CE', rim: '#E9D5FF', glow: 'rgba(180, 76, 255, 0.55)', text: '#FFFFFF' },  // Electric Neon Violet
  { max: 180, top: '#38F9FF', bottom: '#0284C7', rim: '#CCFBF1', glow: 'rgba(56, 249, 255, 0.52)', text: '#062235' },  // Electric Arcade Cyan
  { max: Infinity, top: '#EC4899', bottom: '#6D28D9', rim: '#FDE68A', glow: 'rgba(236, 72, 153, 0.60)', text: '#FFFFFF' }, // Royal Neon Magenta
];

function getBrickPalette(hp, isBoss = false) {
  if (isBoss) return { top: '#D946EF', bottom: '#6D28D9', rim: '#FFE854', glow: 'rgba(217, 70, 239, 0.65)', text: '#FFFFFF' };
  for (const t of BRICK_TIERS) {
    if (hp <= t.max) return t;
  }
  return BRICK_TIERS[BRICK_TIERS.length - 1];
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

    this.cols = 7;
    this.maxRows = 10;
    this.width = 360;
    this.height = 560;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    this.padX = 10;
    this.topOffset = 12;
    this.cellW = 48;
    this.cellH = 44;
    this.ballRadius = 7;
    this.floorY = 528;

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
    if (skin) this.skin = skin;
    if (typeof ballDamage === 'number') this.ballDamage = ballDamage;
    if (aimSensitivity) this.aimSensitivity = aimSensitivity;
    if (aimControlMode) this.aimControlMode = aimControlMode;
    if (graphicsQuality && graphicsQuality !== this.graphicsQuality) {
      this.graphicsQuality = graphicsQuality;
      this.resize();
    }
  }

  getQualityScale() {
    if (this.graphicsQuality === 'low') return { dprCap: 1.25, particles: 0.35, shake: 0.25, shadows: false };
    if (this.graphicsQuality === 'medium') return { dprCap: 1.75, particles: 0.65, shake: 0.7, shadows: true };
    return { dprCap: 2.5, particles: 1.0, shake: 1.0, shadows: true };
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

    this.topOffset = Math.max(12, Math.round(this.height * 0.018));
    this.floorY = this.height - Math.max(30, Math.round(this.height * 0.045));
    const usableH = Math.max(160, this.floorY - this.topOffset - 22);

    // On Portrait Phones & Portrait Tablets: playfield spans 100% edge-to-edge!
    // On Wide Landscape Tablets: full-bleed background fills 100% width with balanced brick grid aspect ratio.
    const defaultPad = Math.max(8, Math.floor(this.width * 0.022));
    const maxBalancedGridW = Math.floor(usableH * 1.18);
    if (this.width - defaultPad * 2 > maxBalancedGridW && this.width > this.height * 1.08) {
      this.padX = Math.max(defaultPad, Math.floor((this.width - maxBalancedGridW) / 2));
    } else {
      this.padX = defaultPad;
    }

    const usableW = Math.max(120, this.width - this.padX * 2);
    this.cellW = usableW / this.cols;
    this.cellH = Math.min(this.cellW * 0.88, usableH / this.maxRows);
    this.ballRadius = Math.max(6.5, Math.min(13, Math.min(this.cellW, this.cellH) * 0.165));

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
    return ent.kind === 'rect' || ent.kind === 'boss' || ent.kind.startsWith('tri_');
  }

  spawnEndlessRow(rowIdx = 1) {
    const wave = this.endlessWave;
    const hpBase = Math.max(3, Math.round(wave * 2.2 + Math.floor(wave / 5) * 4));
    let placedBrick = false;
    const ebCol = Math.floor(Math.random() * this.cols);
    for (let c = 0; c < this.cols; c++) {
      if (c === ebCol) {
        this.entities.push({ id: `eb-${wave}-${c}-${Math.random()}`, kind: 'extra_ball', col: c, row: rowIdx, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1, hitFlash: 0 });
        continue;
      }
      const r = Math.random();
      if (r < 0.56) {
        const shapes = ['rect', 'rect', 'rect', 'rect', 'tri_bl', 'tri_br'];
        const kind = shapes[Math.floor(Math.random() * shapes.length)];
        const armored = wave >= 5 && kind === 'rect' && Math.random() < 0.14;
        const hp = Math.max(2, Math.round(hpBase * (armored ? 1.5 : 0.75 + Math.random() * 0.5)));
        this.entities.push({ id: `end-${wave}-${c}-${Math.random()}`, kind, col: c, row: rowIdx, colSpan: 1, rowSpan: 1, hp, maxHp: hp, armored, hitFlash: 0 });
        placedBrick = true;
      } else if (r < 0.62) {
        this.entities.push({ id: `coin-${wave}-${c}-${Math.random()}`, kind: 'coin_orb', col: c, row: rowIdx, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1, hitFlash: 0 });
      } else if (r < 0.66 && wave >= 3) {
        this.entities.push({ id: `las-${wave}-${c}-${Math.random()}`, kind: 'laser_orb', col: c, row: rowIdx, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1, hitFlash: 0 });
      }
    }
    if (!placedBrick) {
      this.entities.push({ id: `end-safe-${wave}`, kind: 'rect', col: (ebCol + 2) % this.cols, row: rowIdx, colSpan: 1, rowSpan: 1, hp: hpBase, maxHp: hpBase, hitFlash: 0 });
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

  // Seamless Dual-Mode Pointer Controls (Direct Forward Aim OR Pull-Back Slingshot + Sensitivity Smoothing)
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
    this.emitHud();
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
    } else {
      this.emitHud();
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
    const minAngle = -Math.PI + 0.14; // ~172° left
    const maxAngle = -0.14;           // ~8° right
    if (targetAngle < minAngle) targetAngle = minAngle;
    if (targetAngle > maxAngle) targetAngle = maxAngle;

    if (isInitial || !this.hasValidAim || this.aimSensitivity === 'normal') {
      this.aimAngle = targetAngle;
    } else {
      // Smooth fine-precision angular damping for Precise & Ultra settings
      const smoothFactor = this.aimSensitivity === 'ultra' ? 0.32 : 0.58;
      this.aimAngle = this.aimAngle + (targetAngle - this.aimAngle) * smoothFactor;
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
    this.fastForward = !this.fastForward;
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
    const dmg = Math.max(12, Math.round(this.ballDamage * this.totalBalls * 0.65));

    this.beams.push({ type: 'h', y: cy, alpha: 1, color: '#43E6BA' });
    this.beams.push({ type: 'v', x: cx, alpha: 1, color: '#A88FFF' });
    this.spawnShockwave(cx, cy, '#A88FFF', 135, 7);
    this.spawnShockwave(cx, cy, '#43E6BA', 85, 4);
    this.triggerShake(11, 0.32);
    this.triggerFlash('#A88FFF', 0.24);

    const survivors = [];
    let brokenCount = 0;
    for (const ent of this.entities) {
      if (!this.isBreakable(ent)) {
        survivors.push(ent);
        continue;
      }
      const r = this.getEntityRect(ent);
      const hitH = cy >= r.y - 4 && cy <= r.y + r.h + 4;
      const hitV = cx >= r.x - 4 && cx <= r.x + r.w + 4;
      if (hitH || hitV) {
        ent.hp -= dmg;
        ent.hitFlash = 1;
        this.score += Math.min(dmg, 30);
        if (ent.hp <= 0) {
          brokenCount += 1;
          this.spawnParticles(r.x + r.w / 2, r.y + r.h / 2, getBrickPalette(ent.maxHp, ent.kind === 'boss').top, ent.kind === 'boss' ? 32 : 14);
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
      this.emitHud();
    }

    // Snappy, Exciting Fast-Paced Ball Speed (+32% faster base launch & crisp 2x Turbo!)
    const speedMult = this.fastForward ? 1.95 : 1.0;
    const baseSpeed = Math.max(660, this.height * 1.24) * speedMult;
    const stepDt = dt * speedMult;

    if (this.ballsToSpawn > 0) {
      this.spawnCooldown -= stepDt;
      while (this.ballsToSpawn > 0 && this.spawnCooldown <= 0) {
        this.balls.push({
          x: this.launchX,
          y: this.floorY,
          vx: this.fireDirX * baseSpeed,
          vy: this.fireDirY * baseSpeed,
          trail: [],
          bounces: 0,
        });
        soundEngine.playBallLaunch(this.launchedCount);
        this.launchedCount += 1;
        this.ballsToSpawn -= 1;
        this.spawnCooldown += 0.036; // Snappy tighter ball stream
      }
    }

    // 5 substeps at turbo speed guarantees zero tunneling!
    const substeps = this.fastForward ? 5 : 4;
    const subDt = dt / substeps;
    const minX = this.padX + this.ballRadius;
    const maxX = this.width - this.padX - this.ballRadius;
    const minY = this.topOffset + this.ballRadius;
    let newlyBroken = 0;

    for (let s = 0; s < substeps; s++) {
      for (let i = this.balls.length - 1; i >= 0; i--) {
        const b = this.balls[i];
        const curSpd = Math.hypot(b.vx, b.vy) || 1;
        b.vx = (b.vx / curSpd) * baseSpeed;
        b.vy = (b.vy / curSpd) * baseSpeed;

        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        if (b.x < minX) {
          b.x = minX;
          b.vx = Math.abs(b.vx);
          b.bounces += 1;
          soundEngine.playWallBounce();
        } else if (b.x > maxX) {
          b.x = maxX;
          b.vx = -Math.abs(b.vx);
          b.bounces += 1;
          soundEngine.playWallBounce();
        }
        if (b.y < minY) {
          b.y = minY;
          b.vy = Math.abs(b.vy);
          b.bounces += 1;
          soundEngine.playWallBounce();
        }

        if (Math.abs(b.vy) < baseSpeed * 0.14) {
          b.vy = (b.vy >= 0 ? 1 : -1) * baseSpeed * 0.17;
          if (b.bounces > 8) b.vy = Math.abs(b.vy);
        }

        for (let j = this.entities.length - 1; j >= 0; j--) {
          const ent = this.entities[j];
          const r = this.getEntityRect(ent);

          if (!this.isBreakable(ent)) {
            const ox = r.x + r.w / 2;
            const oy = r.y + r.h / 2;
            if (Math.hypot(b.x - ox, b.y - oy) < this.ballRadius + Math.min(r.w, r.h) * 0.34) {
              this.handleOrbPickup(ent, ox, oy);
              this.entities.splice(j, 1);
            }
            continue;
          }

          const hit = this.collideBallWithBrick(b, ent, r);
          if (hit) {
            b.bounces = 0;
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
              this.spawnParticles(cx, cy, pal.top, isBoss ? 48 : 16);
              soundEngine.playBrickBreak(this.combo, isBoss);
              if (isBoss) {
                this.spawnShockwave(cx, cy, '#FFE854', 180, 8);
                this.spawnShockwave(cx, cy, '#D946EF', 130, 5);
                this.triggerShake(14, 0.45);
                this.triggerFlash('#FFE854', 0.3);
              } else if (ent.armored) {
                this.spawnShockwave(cx, cy, pal.top, 52, 3);
              }
              if (ent.armored || isBoss) {
                const bonus = isBoss ? 120 : 15;
                this.config.onCoinsPicked?.(bonus);
                this.popups.push({ x: cx, y: cy, text: `+${bonus}`, color: '#FFE854', alpha: 1 });
              }
              this.entities.splice(j, 1);
            } else {
              soundEngine.playBrickHit(this.combo);
              // Tiny glowing hit spark on every brick impact
              if (this.graphicsQuality === 'high' && Math.random() < 0.45) {
                this.spawnParticles(b.x, b.y, getBrickPalette(ent.hp, ent.kind === 'boss').top, 2);
              }
              if (ent.kind === 'boss') {
                this.triggerShake(2.6, 0.08);
              }
            }

            // Center-Screen Hype Arcade Combo Milestone Callouts (!رائع / !مذهل / !أسطوري)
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

    for (const b of this.balls) {
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 10) b.trail.shift();
    }

    if (newlyBroken > 0) {
      this.config.onBrickDestroyed?.(newlyBroken);
      if (this.checkVictory()) return;
    }

    if (this.ballsToSpawn === 0 && this.balls.length === 0) {
      this.finishTurn();
    }
  }

  handleOrbPickup(ent, ox, oy) {
    soundEngine.playPickup();
    if (ent.kind === 'extra_ball') {
      this.pendingExtraBalls += 1;
      this.popups.push({ x: ox, y: oy, text: '+1', color: '#43E6BA', alpha: 1 });
      this.spawnParticles(ox, oy, '#43E6BA', 8);
    } else if (ent.kind === 'coin_orb') {
      this.config.onCoinsPicked?.(25);
      this.popups.push({ x: ox, y: oy, text: '+25', color: '#FFD45C', alpha: 1 });
      this.spawnParticles(ox, oy, '#FFD45C', 9);
    } else if (ent.kind === 'laser_orb') {
      soundEngine.playLaserBlast();
      this.beams.push({ type: 'h', y: oy, alpha: 1, color: '#43E6BA' });
      this.beams.push({ type: 'v', x: ox, alpha: 1, color: '#58C8FF' });
      this.spawnShockwave(ox, oy, '#43E6BA', 95, 5);
      this.triggerShake(7, 0.22);
      const dmg = Math.max(4, this.ballDamage * 3);
      for (let k = this.entities.length - 1; k >= 0; k--) {
        const e = this.entities[k];
        if (!this.isBreakable(e)) continue;
        const r = this.getEntityRect(e);
        if ((oy >= r.y && oy <= r.y + r.h) || (ox >= r.x && ox <= r.x + r.w)) {
          e.hp -= dmg;
          e.hitFlash = 1;
          if (e.hp <= 0) {
            this.spawnParticles(r.x + r.w / 2, r.y + r.h / 2, getBrickPalette(e.maxHp).top, 8);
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
    }
    this.entities = this.entities.filter((e) => this.isBreakable(e) || e.row < this.maxRows - 1);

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
    this.emitHud();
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

  spawnParticles(x, y, color, count = 9) {
    const q = this.getQualityScale();
    const scaledCount = Math.max(2, Math.round(count * q.particles));
    for (let i = 0; i < scaledCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const isSpark = i % 2 === 0;
      const spd = isSpark ? 90 + Math.random() * 210 : 50 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: isSpark ? 3 + Math.random() * 3.5 : 4.5 + Math.random() * 5,
        color: isSpark && Math.random() < 0.35 ? '#FFFFFF' : color,
        glowColor: color,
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

    // Deep Classic Neon Arcade Slate (#141824) OR Warm Ivory (Light)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    if (isDark) {
      bgGrad.addColorStop(0, '#141824');
      bgGrad.addColorStop(0.55, '#181E2E');
      bgGrad.addColorStop(1, '#111520');
    } else {
      bgGrad.addColorStop(0, '#FAF7F0');
      bgGrad.addColorStop(1, '#F0EAD9');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle neon-trimmed playfield frame
    ctx.strokeStyle = isDark ? 'rgba(57, 255, 136, 0.22)' : 'rgba(24,34,52,0.14)';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, this.padX - 2, this.topOffset - 4, this.width - (this.padX - 2) * 2, this.floorY - this.topOffset + 12, 18);
    ctx.stroke();

    // Clear dashed danger line
    const dangerY = this.topOffset + (this.maxRows - 1) * this.cellH;
    ctx.save();
    ctx.setLineDash([6, 7]);
    ctx.strokeStyle = isDark ? 'rgba(255, 115, 155, 0.42)' : 'rgba(223, 61, 110, 0.42)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(this.padX + 6, dangerY);
    ctx.lineTo(this.width - this.padX - 6, dangerY);
    ctx.stroke();
    ctx.restore();

    // Multi-Layer Luminous Cross-Laser Beams
    for (const beam of this.beams) {
      ctx.save();
      const a = Math.max(0, beam.alpha);
      ctx.globalAlpha = a * 0.42;
      ctx.fillStyle = beam.color;
      if (beam.type === 'h') {
        ctx.fillRect(this.padX, beam.y - 14, this.width - this.padX * 2, 28);
        ctx.globalAlpha = a * 0.92;
        ctx.fillRect(this.padX, beam.y - 5, this.width - this.padX * 2, 10);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(this.padX, beam.y - 2, this.width - this.padX * 2, 4);
      } else {
        ctx.fillRect(beam.x - 14, this.topOffset, 28, this.floorY - this.topOffset);
        ctx.globalAlpha = a * 0.92;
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
    for (const ent of this.entities) {
      const r = this.getEntityRect(ent);
      if (!this.isBreakable(ent)) {
        this.renderOrb(ctx, ent, r);
      } else {
        this.renderBrick(ctx, ent, r, isDark, q.shadows);
      }
    }

    // Multi-Bounce Dotted Aiming Line + Protractor Degree Angle Gauge + Slingshot Cord
    if (this.phase === 'aiming' && this.hasValidAim) {
      const pts = this.computeAimPath();
      ctx.save();

      // 1. Protractor Arc & Degree Angle Gauge around Launcher
      const arcR = 46;
      ctx.beginPath();
      ctx.arc(this.launchX, this.floorY, arcR, -Math.PI + 0.12, -0.12);
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(24,34,52,0.2)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Active Angle Sweep Arc
      ctx.beginPath();
      ctx.arc(this.launchX, this.floorY, arcR, this.aimAngle, 0, false);
      ctx.strokeStyle = isDark ? 'rgba(67, 230, 186, 0.75)' : 'rgba(17, 155, 118, 0.75)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Fine 30-degree tick marks on protractor
      for (let d = 30; d <= 150; d += 30) {
        const rad = (-d * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(this.launchX + Math.cos(rad) * (arcR - 4), this.floorY + Math.sin(rad) * (arcR - 4));
        ctx.lineTo(this.launchX + Math.cos(rad) * (arcR + 4), this.floorY + Math.sin(rad) * (arcR + 4));
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(24,34,52,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Optional Slingshot Pull-Back Cord visual when player pulls backward
      if (this.usingSlingshot) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(255, 212, 92, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(this.dragStartX, this.dragStartY);
        ctx.lineTo(this.dragCurX, this.dragCurY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(this.dragStartX, this.dragStartY, 6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 212, 92, 0.85)';
        ctx.fill();
        ctx.restore();
      }

      // 2. Luminous Multi-Bounce Neon Dotted Trajectory Segments
      const segColors = isDark
        ? ['rgba(57, 255, 136, 0.98)', 'rgba(56, 249, 255, 0.9)', 'rgba(255, 232, 84, 0.85)']
        : ['rgba(15, 169, 88, 0.95)', 'rgba(2, 132, 199, 0.88)', 'rgba(217, 119, 6, 0.8)'];

      if (q.shadows && isDark) {
        ctx.shadowColor = '#39FF88';
        ctx.shadowBlur = 10;
      }
      for (let i = 0; i < pts.length - 1; i++) {
        ctx.strokeStyle = segColors[Math.min(i, segColors.length - 1)];
        ctx.lineWidth = i === 0 ? 4.2 : i === 1 ? 3.4 : 2.8;
        ctx.lineCap = 'round';
        ctx.setLineDash(i === 0 ? [1, 12] : [1, 10]);
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      // Draw crisp glowing bounce ring at EVERY wall/brick reflection point
      for (let i = 1; i < pts.length - 1; i++) {
        const bp = pts[i];
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, this.ballRadius * 1.15, 0, Math.PI * 2);
        ctx.fillStyle = i === 1 ? 'rgba(67, 230, 186, 0.25)' : 'rgba(255, 212, 92, 0.28)';
        ctx.fill();
        ctx.strokeStyle = i === 1 ? '#43E6BA' : '#FFD45C';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      // Draw crisp final target marker dot at the end of the 2nd bounce trajectory
      const last = pts[pts.length - 1];
      ctx.beginPath();
      ctx.arc(last.x, last.y, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD45C';
      ctx.fill();

      // 3. High-Contrast Floating Launch Degree Pill Badge (e.g. 64°)
      const deg = this.getLaunchDegrees();
      const pillW = 52;
      const pillH = 24;
      const offsetSide = this.aimAngle > -Math.PI / 2 ? -64 : 64;
      const pillX = Math.max(
        this.padX + 6,
        Math.min(this.width - this.padX - pillW - 6, this.launchX + offsetSide - pillW / 2)
      );
      const pillY = this.floorY - 58;

      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 12);
      ctx.fillStyle = isDark ? 'rgba(13, 21, 38, 0.92)' : 'rgba(24, 34, 52, 0.92)';
      ctx.fill();
      ctx.strokeStyle = '#43E6BA';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#43E6BA';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${deg}°`, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
      ctx.textBaseline = 'alphabetic';

      ctx.restore();
    }

    // Active Balls & Silky Trails
    for (const b of this.balls) {
      for (let t = 0; t < b.trail.length; t++) {
        const p = b.trail[t];
        const ratio = (t + 1) / (b.trail.length + 1);
        ctx.beginPath();
        ctx.arc(p.x, p.y, this.ballRadius * ratio * 0.88, 0, Math.PI * 2);
        ctx.fillStyle = this.skin.trail;
        ctx.globalAlpha = ratio * 0.65;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawStyledBall(ctx, b.x, b.y, this.ballRadius, this.skin);
    }

    // Launcher Base & Crisp Ball Counter
    const shownX = this.phase === 'aiming' ? this.launchX : this.nextLaunchX ?? this.launchX;
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(67, 230, 186, 0.42)' : 'rgba(23, 184, 142, 0.35)';
    drawRoundedRect(ctx, shownX - 28, this.floorY + 4, 56, 8, 4);
    ctx.fill();
    drawStyledBall(ctx, shownX, this.floorY, this.ballRadius + 1.5, this.skin);

    const countLabel = `×${this.doubleActive ? this.totalBalls * 2 : this.totalBalls}`;
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = this.doubleActive ? '#FFD45C' : isDark ? '#F8FAFC' : '#182234';
    ctx.textAlign = 'center';
    ctx.fillText(countLabel, shownX, this.floorY + 24);
    ctx.restore();

    // Luminous Glowing Shatter Shards & Neon Sparks
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (q.shadows && p.isSpark) {
        ctx.shadowColor = p.glowColor || p.color;
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = p.color;
      if (p.isSpark) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawRoundedRect(ctx, -p.size / 2, -p.size / 2, p.size, p.size, 2.5);
        ctx.fill();
      }
      ctx.restore();
    }

    // Crisp Floating Popups
    for (const pop of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.alpha);
      ctx.font = '900 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = pop.color;
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    // Center-Screen Hype Arcade Combo Milestone Callout (!رائع / !مذهل / !أسطوري + COMBO xN)
    if (this.calloutBanner) {
      const cb = this.calloutBanner;
      const fade = Math.min(1, cb.timer / 0.35);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(this.width / 2, this.height * 0.44);
      ctx.scale(cb.scale, cb.scale);

      drawRoundedRect(ctx, -112, -38, 224, 76, 22);
      ctx.fillStyle = 'rgba(14, 19, 32, 0.90)';
      ctx.fill();
      if (q.shadows) {
        ctx.shadowColor = cb.color;
        ctx.shadowBlur = 18;
      }
      ctx.strokeStyle = cb.color;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.font = '900 26px "Cairo", "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = cb.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cb.title, 0, -10);

      ctx.font = '900 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(cb.subtitle, 0, 19);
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

  renderBrick(ctx, ent, r, isDark, enableShadows = true) {
    const isBoss = ent.kind === 'boss';
    const pal = getBrickPalette(ent.hp, isBoss);
    const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(1, pal.bottom);

    ctx.save();

    // Juicy Classic Arcade Hit Punch / Scale Pop on Impact!
    if (ent.hitPunch > 0.01) {
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const punchScale = 1 + Math.sin(ent.hitPunch * Math.PI) * (isBoss ? 0.05 : 0.11);
      ctx.translate(cx, cy);
      ctx.scale(punchScale, punchScale);
      ctx.translate(-cx, -cy);
    }

    // Boss Rage Aura OR Icon-Matched Neon Outer Bloom on Every Brick
    if (isBoss) {
      const hpRatio = Math.max(0, ent.hp / ent.maxHp);
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() * (hpRatio < 0.35 ? 0.014 : 0.006));
      if (ent.hitFlash > 0.1) {
        const wob = ent.hitFlash * 2.8;
        ctx.translate((Math.random() - 0.5) * wob, (Math.random() - 0.5) * wob);
      }
      if (enableShadows) {
        ctx.shadowColor = hpRatio < 0.35 ? `rgba(255, 78, 136, ${0.58 + pulse * 0.35})` : `rgba(217, 70, 239, ${0.48 + pulse * 0.3})`;
        ctx.shadowBlur = 18 + pulse * 10;
        ctx.shadowOffsetY = 2;
      }
    } else if (enableShadows) {
      ctx.shadowColor = isDark ? pal.glow || 'rgba(57, 255, 136, 0.38)' : 'rgba(24, 34, 52, 0.2)';
      ctx.shadowBlur = isDark ? 11 : 7;
      ctx.shadowOffsetY = 3;
    }

    if (ent.kind.startsWith('tri_')) {
      ctx.beginPath();
      if (ent.kind === 'tri_tl') {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x + r.w, r.y);
        ctx.lineTo(r.x, r.y + r.h);
      } else if (ent.kind === 'tri_tr') {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x + r.w, r.y);
        ctx.lineTo(r.x + r.w, r.y + r.h);
      } else if (ent.kind === 'tri_bl') {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + r.h);
        ctx.lineTo(r.x + r.w, r.y + r.h);
      } else {
        ctx.moveTo(r.x + r.w, r.y);
        ctx.lineTo(r.x + r.w, r.y + r.h);
        ctx.lineTo(r.x, r.y + r.h);
      }
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else {
      const cornerR = ent.kind === 'boss' ? 18 : Math.max(10, Math.min(15, r.h * 0.24));
      drawRoundedRect(ctx, r.x, r.y, r.w, r.h, cornerR);
      ctx.fillStyle = grad;
      ctx.fill();
      // Luminous Inner Glow Bevel Stroke matching the App Icon!
      ctx.shadowColor = 'transparent';
      drawRoundedRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, Math.max(8, cornerR - 1));
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = ent.armored ? 2.6 : 1.7;
      ctx.stroke();
    }

    ctx.shadowColor = 'transparent';

    // Glossy 3D Top Bevel Sheen matching the App Icon!
    if (!ent.kind.startsWith('tri_')) {
      drawRoundedRect(ctx, r.x + r.w * 0.1, r.y + r.h * 0.08, r.w * 0.8, Math.max(6, r.h * 0.23), 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.fill();
    }

    if (ent.armored && ent.kind === 'boss') {
      drawRoundedRect(ctx, r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3, 15);
      ctx.strokeStyle = '#FFD45C';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    if (ent.hitFlash > 0) {
      ctx.globalAlpha = ent.hitFlash * 0.35;
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (ent.kind === 'boss') {
      const bossLabelSize = Math.round(Math.max(13, Math.min(22, this.cellH * 0.28)));
      ctx.font = `900 ${bossLabelSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = '#FFE082';
      ctx.textAlign = 'center';
      ctx.fillText('👑 BOSS', r.x + r.w / 2, r.y + Math.max(20, bossLabelSize + 8));

      const barW = r.w - 22;
      const pct = Math.max(0, Math.min(1, ent.hp / ent.maxHp));
      drawRoundedRect(ctx, r.x + 11, r.y + r.h - 14, barW, 7, 3.5);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
      ctx.fill();
      drawRoundedRect(ctx, r.x + 11, r.y + r.h - 14, Math.max(5, barW * pct), 7, 3.5);
      ctx.fillStyle = '#FFD45C';
      ctx.fill();
    }

    const brickFontSize = Math.round(Math.max(15, Math.min(30, this.cellH * 0.42)));
    const bossFontSize = Math.round(Math.max(25, Math.min(48, this.cellH * 0.68)));
    let tx = r.x + r.w / 2;
    let ty = r.y + r.h / 2 + Math.round((ent.kind === 'boss' ? bossFontSize : brickFontSize) * 0.36);
    if (ent.kind === 'tri_tl') { tx = r.x + r.w * 0.34; ty = r.y + r.h * 0.44; }
    if (ent.kind === 'tri_tr') { tx = r.x + r.w * 0.66; ty = r.y + r.h * 0.44; }
    if (ent.kind === 'tri_bl') { tx = r.x + r.w * 0.34; ty = r.y + r.h * 0.76; }
    if (ent.kind === 'tri_br') { tx = r.x + r.w * 0.66; ty = r.y + r.h * 0.76; }

    ctx.fillStyle = pal.text;
    ctx.font =
      ent.kind === 'boss'
        ? `900 ${bossFontSize}px "Plus Jakarta Sans", sans-serif`
        : `900 ${brickFontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(ent.hp), tx, ty);
    ctx.restore();
  }

  renderOrb(ctx, ent, r) {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const pulse = 1 + Math.sin(performance.now() * 0.006) * 0.09;
    const rad = Math.min(r.w, r.h) * 0.31 * pulse;

    ctx.save();
    if (ent.kind === 'extra_ball') {
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 4.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(67, 230, 186, 0.75)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = '#43E6BA';
      ctx.fill();

      ctx.fillStyle = '#0B241D';
      ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+1', cx, cy + 4);
    } else if (ent.kind === 'coin_orb') {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD45C';
      ctx.fill();
      ctx.strokeStyle = '#FFF0B8';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#472B00';
      ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', cx, cy + 4);
    } else if (ent.kind === 'laser_orb') {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = '#A88FFF';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy);
      ctx.lineTo(cx + 6, cy);
      ctx.moveTo(cx, cy - 6);
      ctx.lineTo(cx, cy + 6);
      ctx.stroke();
    }
    ctx.restore();
  }
}
