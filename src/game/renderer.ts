import { BeamSegment, MirrorRuntime, ReceptorRuntime } from './lighting';
import { BiomeType, ChapterDef, Rect, Vec2 } from './types';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  glow?: boolean;
}

export interface CrateRuntime extends Rect {
  id: string;
  vx: number;
  vy: number;
  castsShadowStep: boolean;
  onGround: boolean;
}

export interface GateRuntime extends Rect {
  id: string;
  baseY: number;
  openOffsetY: number;
  openProgress: number; // 0 closed .. 1 open
  requiredSignals: number;
  currentSignals: number;
}

export interface SwitchRuntime {
  id: string;
  x: number;
  y: number;
  w: number;
  targetGateId: string;
  stayOpen: boolean;
  pressed: boolean;
  latched: boolean;
}

export interface BrazierRuntime {
  id: string;
  x: number;
  y: number;
  radius: number;
  lit: boolean;
  ignitable: boolean;
}

export interface EnemyRuntime {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  patrolMinX: number;
  patrolMaxX: number;
  variant: 'walker' | 'stalker' | 'warden';
  hp: number;
  maxHp: number;
  shieldHp: number;
  maxShieldHp: number;
  state: 'LURK' | 'PATROL' | 'TELEGRAPH' | 'LUNGE' | 'STUNNED' | 'DEAD';
  stateTimer: number;
  burnFlash: number;
  attackCooldown: number;
  shockwaveTimer: number;
}

export interface Shockwave {
  x: number;
  y: number;
  vx: number;
  radius: number;
  life: number;
}

export interface PlayerRuntime {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBuffer: number;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  invulnTimer: number;
  hurtFlash: number;
  squashX: number;
  squashY: number;
  walkPhase: number;
  shadowSolidActive: boolean;
  lightFocusActive: boolean;
  aimAngle: number;
  capeNodes: Vec2[];
}

export interface LumiRuntime {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  hintTimer: number;
  pulsePhase: number;
}

export interface RenderState {
  chapter: ChapterDef;
  time: number;
  cameraX: number;
  cameraY: number;
  shakeX: number;
  shakeY: number;
  player: PlayerRuntime;
  lumi: LumiRuntime;
  braziers: BrazierRuntime[];
  mirrors: MirrorRuntime[];
  receptors: ReceptorRuntime[];
  crates: CrateRuntime[];
  switches: SwitchRuntime[];
  gates: GateRuntime[];
  enemies: EnemyRuntime[];
  shockwaves: Shockwave[];
  beams: BeamSegment[];
  activeShadowRects: { rect: Rect; shape: 'bridge' | 'stairs' | 'ledge'; solid: boolean; ready: boolean }[];
  collectedIds: Set<string>;
  checkpointActivatedIds: Set<string>;
  readLoreIds: Set<string>;
  particles: Particle[];
  ambientMotes: { x: number; y: number; r: number; speed: number; phase: number }[];
  goalClaimed: boolean;
}

interface BiomePalette {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  fog: string;
  farSilhouette: string;
  midSilhouette: string;
  stoneTop: string;
  stoneBody: string;
  stoneEdge: string;
  accent: string;
}

const BIOME_PALETTES: Record<BiomeType, BiomePalette> = {
  VILLAGE: {
    skyTop: '#070b14',
    skyMid: '#101829',
    skyBot: '#192235',
    fog: 'rgba(26, 36, 58, 0.35)',
    farSilhouette: '#0b111e',
    midSilhouette: '#121a2c',
    stoneTop: '#3a465c',
    stoneBody: '#1b2230',
    stoneEdge: '#52627e',
    accent: '#38bdf8',
  },
  FOREST: {
    skyTop: '#050d11',
    skyMid: '#0b1d22',
    skyBot: '#132a2e',
    fog: 'rgba(18, 46, 48, 0.35)',
    farSilhouette: '#08161a',
    midSilhouette: '#0e2227',
    stoneTop: '#314c4b',
    stoneBody: '#162426',
    stoneEdge: '#4c736d',
    accent: '#34d399',
  },
  TEMPLE: {
    skyTop: '#070812',
    skyMid: '#111428',
    skyBot: '#1a1e38',
    fog: 'rgba(30, 34, 68, 0.32)',
    farSilhouette: '#0c0e1e',
    midSilhouette: '#14172d',
    stoneTop: '#434966',
    stoneBody: '#1c1f33',
    stoneEdge: '#636c94',
    accent: '#60a5fa',
  },
  CITY: {
    skyTop: '#090714',
    skyMid: '#161129',
    skyBot: '#211938',
    fog: 'rgba(42, 28, 68, 0.34)',
    farSilhouette: '#100c20',
    midSilhouette: '#19132e',
    stoneTop: '#4b4363',
    stoneBody: '#201c30',
    stoneEdge: '#6f648f',
    accent: '#a78bfa',
  },
  CORE: {
    skyTop: '#0a0710',
    skyMid: '#1b1124',
    skyBot: '#2b1929',
    fog: 'rgba(60, 28, 48, 0.32)',
    farSilhouette: '#130b1a',
    midSilhouette: '#201326',
    stoneTop: '#564761',
    stoneBody: '#241c2c',
    stoneEdge: '#876d94',
    accent: '#fbbf24',
  },
};

export function renderGameFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: RenderState
): void {
  const { chapter, time, cameraX, cameraY, shakeX, shakeY } = state;
  const palette = BIOME_PALETTES[chapter.biome];

  ctx.save();

  // 1. Sky gradient & Eclipsed Moon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.55, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  drawEclipsedMoon(ctx, width, height, cameraX, chapter.biome, time);
  drawParallaxBackdrop(ctx, width, height, cameraX, palette, chapter.biome, time);

  // Compute responsive viewport scale so worldHeight (760) frames comfortably across desktop & laptop heights
  const scale = Math.max(0.85, Math.min(1.22, height / 740));
  const viewW = width / scale;
  const viewH = height / scale;

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-cameraX + shakeX, -cameraY + shakeY);

  // 2. Subtle atmospheric mist ribbon near chasm floor
  const mistGrad = ctx.createLinearGradient(0, 620, 0, 760);
  mistGrad.addColorStop(0, 'rgba(7, 10, 18, 0)');
  mistGrad.addColorStop(1, 'rgba(4, 6, 12, 0.92)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(cameraX - 60, 610, viewW + 120, 170);

  // 3. Draw decorative conduits linking switches/receptors to gates
  drawMechanismConduits(ctx, state);

  // 4. Draw world platforms
  for (const plat of chapter.platforms) {
    if (plat.x + plat.w < cameraX - 80 || plat.x > cameraX + viewW + 80) continue;
    drawPlatform(ctx, plat, palette);
  }

  // 5. Draw Shadow Obelisk anchors and Shadow Platforms (dormant ghost vs solidified crystal-obsidian)
  for (const proj of chapter.shadowProjectors) {
    drawShadowObelisk(ctx, proj.anchorX, proj.anchorY, proj.anchorW, proj.anchorH, time, state.player.shadowSolidActive);
  }
  for (const s of state.activeShadowRects) {
    drawShadowPlatform(ctx, s.rect, s.shape, s.solid, s.ready, time);
  }

  // 6. Draw Checkpoints & Lore Tablets
  for (const cp of chapter.checkpoints) {
    drawCheckpoint(ctx, cp.x, cp.y, state.checkpointActivatedIds.has(cp.id), time);
  }
  for (const lore of chapter.loreTablets) {
    drawLoreTablet(ctx, lore.x, lore.y, state.readLoreIds.has(lore.id), time);
  }

  // 7. Draw Braziers
  for (const b of state.braziers) {
    drawBrazier(ctx, b, time);
  }

  // 8. Draw Switches, Gates, Crates
  for (const sw of state.switches) {
    drawSwitch(ctx, sw);
  }
  for (const g of state.gates) {
    drawGate(ctx, g, palette);
  }
  for (const cr of state.crates) {
    drawCrate(ctx, cr, state.player.shadowSolidActive);
  }

  // 9. Draw Light Emitters, Mirrors, Solar Receptors
  for (const em of chapter.lightEmitters) {
    drawLightEmitter(ctx, em.x, em.y, em.angleDeg, time);
  }
  for (const m of state.mirrors) {
    drawMirror(ctx, m, time);
  }
  for (const rec of state.receptors) {
    drawReceptor(ctx, rec, time);
  }

  // 10. Draw Energy Orbs & Crystal Goal
  for (const c of chapter.collectibles) {
    if (state.collectedIds.has(c.id)) continue;
    drawCollectible(ctx, c.x, c.y, c.kind, time);
  }
  if (!state.goalClaimed) {
    drawCrystalGoal(ctx, chapter.goal.x, chapter.goal.y, chapter.goal.color, time);
  }

  // 11. Draw Enemies & Shockwaves
  for (const en of state.enemies) {
    if (en.state === 'DEAD') continue;
    drawEnemy(ctx, en, time);
  }
  for (const sw of state.shockwaves) {
    ctx.save();
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(139, 92, 246, 0.25)';
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 12. Draw Arin & Lumi
  drawPlayer(ctx, state.player, time);
  drawLumi(ctx, state.lumi, time);

  // 13. Draw Light Beams (additive glow!)
  drawLightBeams(ctx, state.beams, time);

  // 14. Draw World Lighting Aura & Soft Atmospheric Darkness Vignette
  drawAtmosphericLighting(ctx, state, cameraX, cameraY, viewW, viewH);

  // 15. Draw Particles & Ambient Motes
  drawParticles(ctx, state.particles);
  for (const m of state.ambientMotes) {
    const mx = ((m.x - cameraX * 0.45) % (viewW + 120) + viewW + 120) % (viewW + 120) + cameraX - 60;
    const my = m.y + Math.sin(time * m.speed + m.phase) * 14;
    ctx.fillStyle = chapter.biome === 'CORE' ? 'rgba(251, 191, 36, 0.26)' : 'rgba(148, 197, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(mx, my, m.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Subtle screen-edge vignette for dark fantasy atmosphere (never obstructs visibility)
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    Math.min(width, height) * 0.34,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4, 6, 12, 0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}

function drawEclipsedMoon(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cameraX: number,
  biome: BiomeType,
  time: number
): void {
  const mx = width * 0.72 - cameraX * 0.03;
  const my = height * 0.2;
  const r = biome === 'CORE' ? 56 : 42;
  const coronaColor =
    biome === 'CORE'
      ? 'rgba(251, 191, 36, 0.48)'
      : biome === 'FOREST'
        ? 'rgba(52, 211, 153, 0.28)'
        : 'rgba(147, 197, 253, 0.32)';

  const pulse = 1 + Math.sin(time * 1.1) * 0.04;
  const grad = ctx.createRadialGradient(mx, my, r * 0.9, mx, my, r * 3.1 * pulse);
  grad.addColorStop(0, coronaColor);
  grad.addColorStop(0.4, 'rgba(99, 102, 241, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(mx, my, r * 3.1 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Thin bright corona ring
  ctx.strokeStyle = biome === 'CORE' ? 'rgba(253, 224, 71, 0.75)' : 'rgba(224, 242, 254, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(mx, my, r, 0, Math.PI * 2);
  ctx.stroke();

  // Eclipsed core disc
  ctx.fillStyle = '#06080f';
  ctx.beginPath();
  ctx.arc(mx, my, r - 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawParallaxBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cameraX: number,
  palette: BiomePalette,
  biome: BiomeType,
  time: number
): void {
  // Far layer (0.12x parallax)
  ctx.fillStyle = palette.farSilhouette;
  const farStep = 210;
  const farOffset = -((cameraX * 0.12) % farStep);
  for (let x = farOffset - farStep; x < width + farStep; x += farStep) {
    const idx = Math.round((x - farOffset) / farStep);
    const seed = Math.abs(Math.sin(idx * 12.9898) * 43758.5453) % 1;
    const h = 160 + seed * 210;
    if (biome === 'FOREST') {
      // Petrified towering pines / gnarled monoliths
      ctx.beginPath();
      ctx.moveTo(x + 20, height);
      ctx.lineTo(x + 55, height - h);
      ctx.lineTo(x + 92, height);
      ctx.fill();
      ctx.fillRect(x + 120, height - h * 0.7, 26, h * 0.7);
    } else {
      // Ruined gothic towers & broken spires
      ctx.fillRect(x + 15, height - h, 86, h);
      // Pointed spire or broken battlement
      ctx.beginPath();
      ctx.moveTo(x + 15, height - h);
      ctx.lineTo(x + 58, height - h - 58);
      ctx.lineTo(x + 101, height - h);
      ctx.fill();
      // Aqueduct arch span
      ctx.fillRect(x + 101, height - h * 0.55, 112, 22);
    }
  }

  // Mid layer (0.28x parallax)
  ctx.fillStyle = palette.midSilhouette;
  const midStep = 280;
  const midOffset = -((cameraX * 0.28) % midStep);
  for (let x = midOffset - midStep; x < width + midStep; x += midStep) {
    const idx = Math.round((x - midOffset) / midStep);
    const seed = Math.abs(Math.sin(idx * 78.233) * 19283.12) % 1;
    const h = 110 + seed * 145;
    ctx.fillRect(x, height - h, 64, h);
    // Arch bridge
    ctx.fillRect(x + 64, height - h + 18, 120, 18);
    // Faint distant blue crystal glint on select towers
    if (seed > 0.55) {
      const glowAlpha = 0.35 + Math.sin(time * 2.2 + idx) * 0.2;
      ctx.fillStyle = biome === 'CORE' ? `rgba(251, 191, 36, ${glowAlpha})` : `rgba(56, 189, 248, ${glowAlpha})`;
      ctx.beginPath();
      ctx.moveTo(x + 32, height - h - 18);
      ctx.lineTo(x + 39, height - h - 4);
      ctx.lineTo(x + 32, height - h + 4);
      ctx.lineTo(x + 25, height - h - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = palette.midSilhouette;
    }
  }
}

function drawPlatform(ctx: CanvasRenderingContext2D, p: Rect & { kind: string; oneWay?: boolean }, palette: BiomePalette): void {
  // Base masonry block
  ctx.fillStyle = p.kind === 'crystal_floor' ? '#1c2438' : palette.stoneBody;
  ctx.fillRect(p.x, p.y, p.w, p.h);

  // Subtle carved brick seams
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.lineWidth = 1;
  const brickH = 26;
  const brickW = 54;
  for (let row = 0; row * brickH < Math.min(p.h, 130); row++) {
    const y = p.y + 12 + row * brickH;
    if (y >= p.y + p.h) break;
    ctx.beginPath();
    ctx.moveTo(p.x, y);
    ctx.lineTo(p.x + p.w, y);
    ctx.stroke();

    const stagger = (row % 2) * (brickW * 0.5);
    for (let x = p.x + stagger; x < p.x + p.w; x += brickW) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, Math.min(p.y + p.h, y + brickH));
      ctx.stroke();
    }
  }

  // Top stone cap ledge
  ctx.fillStyle = p.oneWay ? '#46546e' : palette.stoneTop;
  ctx.fillRect(p.x, p.y, p.w, Math.min(10, p.h));

  // Crisp top highlight rim
  ctx.fillStyle = p.kind === 'crystal_floor' ? 'rgba(56, 189, 248, 0.55)' : palette.stoneEdge;
  ctx.fillRect(p.x, p.y, p.w, 2.5);

  // Side bevels
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
}

function drawShadowObelisk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
  solidActive: boolean
): void {
  ctx.save();
  // Carved dark stone pillar
  ctx.fillStyle = '#181c2c';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y - 8);
  ctx.lineTo(x + w, y + 10);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = solidActive ? '#c084fc' : '#4c5678';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Glowing shadow sigil diamond in obelisk center
  const pulse = 0.65 + Math.sin(time * 3.5) * 0.35;
  ctx.fillStyle = solidActive ? `rgba(192, 132, 252, ${pulse})` : `rgba(129, 140, 248, ${pulse * 0.6})`;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y + 14);
  ctx.lineTo(x + w * 0.78, y + 26);
  ctx.lineTo(x + w * 0.5, y + 38);
  ctx.lineTo(x + w * 0.22, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShadowPlatform(
  ctx: CanvasRenderingContext2D,
  r: Rect,
  _shape: 'bridge' | 'stairs' | 'ledge',
  solid: boolean,
  ready: boolean,
  time: number
): void {
  ctx.save();
  if (!ready) {
    // Faint dormant outline indicating a light source/brazier is needed first
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    ctx.restore();
    return;
  }

  if (solid) {
    // Solidified obsidian-violet crystalline shadow platform
    const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    grad.addColorStop(0, '#312054');
    grad.addColorStop(1, '#150d26');
    ctx.fillStyle = grad;
    ctx.fillRect(r.x, r.y, r.w, r.h);

    // Shimmering top rune edge
    const shimmer = 0.75 + Math.sin(time * 6) * 0.2;
    ctx.fillStyle = `rgba(192, 132, 252, ${shimmer})`;
    ctx.fillRect(r.x, r.y, r.w, 3);

    // Outer arcane glow border
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);

    // Rune ticks along bridge
    ctx.fillStyle = 'rgba(245, 208, 254, 0.45)';
    for (let rx = r.x + 18; rx < r.x + r.w - 14; rx += 32) {
      ctx.fillRect(rx, r.y + r.h * 0.45, 10, 2);
    }
  } else {
    // Ethereal shadow projection ready to be solidified (press Shift)
    const wave = 0.24 + Math.sin(time * 3.2) * 0.08;
    ctx.fillStyle = `rgba(15, 10, 32, ${wave + 0.22})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 18;
    ctx.strokeStyle = `rgba(167, 139, 250, ${wave + 0.3})`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  }
  ctx.restore();
}

function drawBrazier(ctx: CanvasRenderingContext2D, b: BrazierRuntime, time: number): void {
  ctx.save();
  // Pedestal bowl
  ctx.fillStyle = '#2d3447';
  ctx.fillRect(b.x - 10, b.y - 26, 20, 26);
  ctx.beginPath();
  ctx.moveTo(b.x - 18, b.y - 34);
  ctx.lineTo(b.x + 18, b.y - 34);
  ctx.lineTo(b.x + 12, b.y - 22);
  ctx.lineTo(b.x - 12, b.y - 22);
  ctx.closePath();
  ctx.fillStyle = '#3f475e';
  ctx.fill();
  ctx.strokeStyle = '#626d8a';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  if (b.lit) {
    // Flickering amber flame
    const flicker = Math.sin(time * 14 + b.x) * 3;
    const grad = ctx.createRadialGradient(b.x, b.y - 44, 2, b.x, b.y - 42, 42);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
    grad.addColorStop(0.35, 'rgba(245, 158, 11, 0.45)');
    grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y - 42, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(b.x - 10, b.y - 34);
    ctx.quadraticCurveTo(b.x - 6, b.y - 54 + flicker, b.x + flicker * 0.4, b.y - 60);
    ctx.quadraticCurveTo(b.x + 8, b.y - 50 - flicker, b.x + 10, b.y - 34);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(b.x, b.y - 40, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.ignitable) {
    // Subtle unlit cinder glow cue
    const pulse = 0.35 + Math.sin(time * 3) * 0.2;
    ctx.fillStyle = `rgba(251, 191, 36, ${pulse})`;
    ctx.fillRect(b.x - 9, b.y - 36, 18, 3);
  }
  ctx.restore();
}

function drawLightEmitter(ctx: CanvasRenderingContext2D, x: number, y: number, angleDeg: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  // Stone pedestal
  ctx.fillStyle = '#2c3349';
  ctx.fillRect(-14, 0, 28, 56);
  ctx.strokeStyle = '#606d91';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-14, 0, 28, 56);

  // Rotating sun-prism lens
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.stroke();

  const glow = 0.8 + Math.sin(time * 5) * 0.2;
  ctx.fillStyle = `rgba(254, 240, 138, ${glow})`;
  ctx.beginPath();
  ctx.arc(8, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMirror(ctx: CanvasRenderingContext2D, m: MirrorRuntime, time: number): void {
  ctx.save();
  ctx.translate(m.x, m.y);

  // Ornate brass-stone stand
  ctx.fillStyle = '#252c3f';
  ctx.fillRect(-6, 8, 12, 48);
  ctx.fillRect(-16, 48, 32, 8);

  // Mirror plane is perpendicular to normal angleDeg
  const normalRad = (m.angleDeg * Math.PI) / 180;
  const planeAngle = normalRad + Math.PI / 2;

  ctx.save();
  ctx.rotate(planeAngle);
  // Frame backing
  ctx.fillStyle = '#475569';
  ctx.fillRect(-24, -5, 48, 10);
  // Reflective silver-crystal face
  ctx.fillStyle = m.hitThisFrame ? '#fef08a' : '#bae6fd';
  ctx.fillRect(-21, -2.5, 42, 5);
  ctx.restore();

  // Normal direction pointer tick (so player sees reflection axis clearly)
  ctx.strokeStyle = m.hitThisFrame ? 'rgba(254, 240, 138, 0.9)' : 'rgba(186, 230, 253, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(normalRad) * 18, Math.sin(normalRad) * 18);
  ctx.stroke();

  // Subtle interactive halo
  if (m.rotatable) {
    const p = 0.25 + Math.sin(time * 3) * 0.12;
    ctx.strokeStyle = `rgba(251, 191, 36, ${p})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawReceptor(ctx: CanvasRenderingContext2D, rec: ReceptorRuntime, time: number): void {
  ctx.save();
  ctx.translate(rec.x, rec.y);
  const ratio = rec.latched ? 1 : Math.min(1, rec.charge / Math.max(0.05, rec.chargeNeeded));

  // Stone socket
  ctx.fillStyle = '#1e2436';
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ratio >= 1 ? '#fbbf24' : '#526080';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Charge progress arc
  if (ratio > 0) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
    ctx.stroke();
  }

  // Inner crystal eye
  const pulse = ratio >= 1 ? 0.9 + Math.sin(time * 6) * 0.1 : 0.3 + ratio * 0.6;
  ctx.fillStyle = ratio >= 1 ? `rgba(254, 240, 138, ${pulse})` : `rgba(56, 189, 248, ${pulse})`;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(9, 0);
  ctx.lineTo(0, 11);
  ctx.lineTo(-9, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSwitch(ctx: CanvasRenderingContext2D, sw: SwitchRuntime): void {
  const active = sw.pressed || sw.latched;
  const h = active ? 4 : 9;
  ctx.fillStyle = '#2c3549';
  ctx.fillRect(sw.x - 4, sw.y + 4, sw.w + 8, 6);
  ctx.fillStyle = active ? '#fbbf24' : '#64748b';
  ctx.fillRect(sw.x, sw.y + (9 - h), sw.w, h);
}

function drawGate(ctx: CanvasRenderingContext2D, g: GateRuntime, palette: BiomePalette): void {
  ctx.save();
  ctx.fillStyle = '#161b29';
  ctx.fillRect(g.x, g.y, g.w, g.h);
  ctx.strokeStyle = g.openProgress > 0.8 ? '#fbbf24' : palette.stoneEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(g.x + 1, g.y + 1, g.w - 2, g.h - 2);

  // Ancient lock sigils showing required signals
  const count = Math.min(3, g.requiredSignals);
  for (let i = 0; i < count; i++) {
    const sy = g.y + g.h * 0.35 + i * 24;
    const lit = i < g.currentSignals || g.openProgress > 0.9;
    ctx.fillStyle = lit ? '#fbbf24' : '#334155';
    ctx.beginPath();
    ctx.arc(g.x + g.w * 0.5, sy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCrate(ctx: CanvasRenderingContext2D, cr: CrateRuntime, shadowSolid: boolean): void {
  ctx.save();
  ctx.fillStyle = '#3b3545';
  ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
  ctx.strokeStyle = shadowSolid && cr.castsShadowStep ? '#c084fc' : '#6b637c';
  ctx.lineWidth = 2;
  ctx.strokeRect(cr.x + 1, cr.y + 1, cr.w - 2, cr.h - 2);

  // Carved diagonal brace + rune mark
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(cr.x + 6, cr.y + 6);
  ctx.lineTo(cr.x + cr.w - 6, cr.y + cr.h - 6);
  ctx.moveTo(cr.x + cr.w - 6, cr.y + 6);
  ctx.lineTo(cr.x + 6, cr.y + cr.h - 6);
  ctx.stroke();

  ctx.fillStyle = shadowSolid ? '#e879f9' : '#94a3b8';
  ctx.fillRect(cr.x + cr.w * 0.5 - 4, cr.y + cr.h * 0.5 - 4, 8, 8);
  ctx.restore();
}

function drawMechanismConduits(ctx: CanvasRenderingContext2D, state: RenderState): void {
  ctx.save();
  ctx.lineWidth = 2;
  for (const sw of state.switches) {
    const gate = state.gates.find((g) => g.id === sw.targetGateId);
    if (!gate) continue;
    const active = sw.pressed || sw.latched;
    ctx.strokeStyle = active ? 'rgba(251, 191, 36, 0.55)' : 'rgba(100, 116, 139, 0.22)';
    ctx.beginPath();
    ctx.moveTo(sw.x + sw.w * 0.5, sw.y + 8);
    ctx.lineTo(gate.x + gate.w * 0.5, sw.y + 8);
    ctx.stroke();
  }
  for (const rec of state.receptors) {
    const gate = state.gates.find((g) => g.id === rec.targetGateId);
    if (!gate) continue;
    const active = rec.latched || rec.charge >= rec.chargeNeeded;
    ctx.strokeStyle = active ? 'rgba(251, 191, 36, 0.55)' : 'rgba(100, 116, 139, 0.18)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(rec.x, rec.y);
    ctx.lineTo(gate.x + gate.w * 0.5, gate.baseY + 20);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawCheckpoint(ctx: CanvasRenderingContext2D, x: number, y: number, active: boolean, time: number): void {
  ctx.save();
  // Standing waystone
  ctx.fillStyle = '#242c3f';
  ctx.beginPath();
  ctx.moveTo(x, y - 56);
  ctx.lineTo(x + 14, y - 40);
  ctx.lineTo(x + 12, y);
  ctx.lineTo(x - 12, y);
  ctx.lineTo(x - 14, y - 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = active ? '#fbbf24' : '#4a556e';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (active) {
    const pulse = 0.75 + Math.sin(time * 4) * 0.25;
    const g = ctx.createRadialGradient(x, y - 34, 2, x, y - 34, 34);
    g.addColorStop(0, `rgba(253, 224, 71, ${pulse * 0.7})`);
    g.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 34, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = active ? '#fde047' : '#64748b';
  ctx.beginPath();
  ctx.arc(x, y - 34, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLoreTablet(ctx: CanvasRenderingContext2D, x: number, y: number, read: boolean, time: number): void {
  ctx.save();
  ctx.fillStyle = '#1f2638';
  ctx.fillRect(x - 13, y - 36, 26, 36);
  ctx.strokeStyle = read ? '#475569' : '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 13, y - 36, 26, 36);

  const glow = read ? 0.3 : 0.65 + Math.sin(time * 3.5) * 0.3;
  ctx.fillStyle = `rgba(56, 189, 248, ${glow})`;
  ctx.fillRect(x - 7, y - 28, 14, 2.5);
  ctx.fillRect(x - 7, y - 21, 10, 2.5);
  ctx.fillRect(x - 7, y - 14, 13, 2.5);
  ctx.restore();
}

function drawCollectible(ctx: CanvasRenderingContext2D, x: number, y: number, kind: 'energy' | 'health', time: number): void {
  const bob = Math.sin(time * 3.4 + x * 0.05) * 5;
  const cy = y + bob;
  ctx.save();
  const isHealth = kind === 'health';
  const color = isHealth ? '#fb7185' : '#38bdf8';
  const glow = ctx.createRadialGradient(x, cy, 2, x, cy, 22);
  glow.addColorStop(0, isHealth ? 'rgba(251, 113, 133, 0.7)' : 'rgba(56, 189, 248, 0.7)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, cy, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, cy - 9);
  ctx.lineTo(x + 7, cy);
  ctx.lineTo(x, cy + 9);
  ctx.lineTo(x - 7, cy);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, cy - 2, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrystalGoal(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, time: number): void {
  const bob = Math.sin(time * 2.4) * 6;
  const cy = y + bob;
  ctx.save();

  // Shrine dais
  ctx.fillStyle = '#222b40';
  ctx.fillRect(x - 36, y + 48, 72, 16);
  ctx.fillStyle = '#384664';
  ctx.fillRect(x - 24, y + 36, 48, 12);

  // Radiant crystal halo
  const halo = ctx.createRadialGradient(x, cy, 6, x, cy, 78);
  halo.addColorStop(0, color);
  halo.addColorStop(0.35, 'rgba(56, 189, 248, 0.25)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, cy, 78, 0, Math.PI * 2);
  ctx.fill();

  // Orbiting light rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, cy, 30, 10, time * 0.8, 0, Math.PI * 2);
  ctx.stroke();

  // Faceted crystal body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, cy - 30);
  ctx.lineTo(x + 17, cy - 4);
  ctx.lineTo(x, cy + 28);
  ctx.lineTo(x - 17, cy - 4);
  ctx.closePath();
  ctx.fill();

  // Bright facet highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.moveTo(x, cy - 30);
  ctx.lineTo(x + 6, cy - 4);
  ctx.lineTo(x, cy + 16);
  ctx.lineTo(x - 10, cy - 4);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, p: PlayerRuntime, time: number): void {
  ctx.save();
  const cx = p.x + p.w * 0.5;
  const bottomY = p.y + p.h;

  // Flowing cloak tail behind Arin
  if (p.capeNodes.length > 1) {
    ctx.beginPath();
    ctx.moveTo(cx, p.y + 14);
    for (const node of p.capeNodes) {
      ctx.lineTo(node.x, node.y);
    }
    ctx.lineTo(cx - p.facing * 6, bottomY - 4);
    ctx.closePath();
    ctx.fillStyle = p.hurtFlash > 0 ? '#fca5a5' : '#1e293b';
    ctx.fill();
  }

  ctx.translate(cx, bottomY);
  ctx.scale(p.squashX, p.squashY);

  // Blink briefly during invulnerability
  if (p.invulnTimer > 0 && Math.floor(time * 20) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  const stride = p.onGround ? Math.sin(p.walkPhase) * 5 : 4;

  // Boots / legs
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.lineTo(-4 - stride, -2);
  ctx.moveTo(4, -14);
  ctx.lineTo(4 + stride, -2);
  ctx.stroke();

  // Cloaked torso
  ctx.fillStyle = p.hurtFlash > 0 ? '#f87171' : '#26344b';
  ctx.beginPath();
  ctx.moveTo(-11, -10);
  ctx.lineTo(-8, -32);
  ctx.lineTo(8, -32);
  ctx.lineTo(12, -10);
  ctx.closePath();
  ctx.fill();

  // Warm explorer scarf
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-7, -33, 14, 4);

  // Hooded head
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, -39, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // Face & subtle glowing eye
  ctx.fillStyle = '#0b101c';
  ctx.beginPath();
  ctx.arc(p.facing * 2.5, -38.5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(p.facing * 4.5 - 1, -40, 2.5, 2.5);

  // Extended arm holding the Ancient Lantern
  const lanternX = p.facing * 16;
  const lanternY = -24 + Math.sin(time * 4 + p.walkPhase) * 1.8;

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.facing * 4, -28);
  ctx.lineTo(lanternX, lanternY - 5);
  ctx.stroke();

  // Lantern aura
  const auraR = p.lightFocusActive ? 44 : p.shadowSolidActive ? 36 : 28;
  const aura = ctx.createRadialGradient(lanternX, lanternY, 2, lanternX, lanternY, auraR);
  aura.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  aura.addColorStop(0.45, p.shadowSolidActive ? 'rgba(192, 132, 252, 0.45)' : 'rgba(245, 158, 11, 0.4)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(lanternX, lanternY, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Lantern metal cage & glass core
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(lanternX - 4, lanternY - 5, 8, 10);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(lanternX - 4.5, lanternY - 5.5, 9, 11);

  ctx.restore();
}

function drawLumi(ctx: CanvasRenderingContext2D, lumi: LumiRuntime, time: number): void {
  ctx.save();
  const pulse = 1 + Math.sin(time * 5.2 + lumi.pulsePhase) * 0.14;
  const glow = ctx.createRadialGradient(lumi.x, lumi.y, 1, lumi.x, lumi.y, 26 * pulse);
  glow.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
  glow.addColorStop(0.35, 'rgba(251, 191, 36, 0.5)');
  glow.addColorStop(0.7, 'rgba(56, 189, 248, 0.2)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lumi.x, lumi.y, 26 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Delicate fluttering wings
  const flap = Math.sin(time * 16) * 5;
  ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
  ctx.beginPath();
  ctx.ellipse(lumi.x - 6, lumi.y - 2 + flap * 0.3, 6, 3, -0.4, 0, Math.PI * 2);
  ctx.ellipse(lumi.x + 6, lumi.y - 2 - flap * 0.3, 6, 3, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Luminous core
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(lumi.x, lumi.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, en: EnemyRuntime, time: number): void {
  ctx.save();
  const cx = en.x + en.w * 0.5;
  const cy = en.y + en.h * 0.5;
  const isBoss = en.variant === 'warden';
  const lurking = en.state === 'LURK';

  ctx.globalAlpha = lurking ? 0.38 : 1;

  // Shadow aura wisps
  const auraR = isBoss ? 68 : 34;
  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, auraR);
  aura.addColorStop(0, en.burnFlash > 0 ? 'rgba(254, 240, 138, 0.65)' : 'rgba(28, 16, 48, 0.85)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Billowing dark silhouette body
  const sway = Math.sin(time * 6 + en.x * 0.04) * 3;
  ctx.fillStyle = en.burnFlash > 0 ? '#fde68a' : isBoss ? '#13091f' : '#0d0917';
  ctx.beginPath();
  ctx.moveTo(cx, en.y);
  ctx.quadraticCurveTo(en.x + en.w + 4, cy, en.x + en.w - 2 + sway, en.y + en.h);
  ctx.lineTo(cx, en.y + en.h - 6);
  ctx.lineTo(en.x + 2 - sway, en.y + en.h);
  ctx.quadraticCurveTo(en.x - 4, cy, cx, en.y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = en.state === 'TELEGRAPH' ? '#f43f5e' : isBoss ? '#a855f7' : '#4c1d95';
  ctx.lineWidth = isBoss ? 2.5 : 1.5;
  ctx.stroke();

  // Shadow horns / crown
  ctx.fillStyle = isBoss ? '#3b0764' : '#1e1b4b';
  ctx.beginPath();
  ctx.moveTo(cx - en.w * 0.28, en.y + 8);
  ctx.lineTo(cx - en.w * 0.45, en.y - (isBoss ? 18 : 9));
  ctx.lineTo(cx - en.w * 0.1, en.y + 4);
  ctx.moveTo(cx + en.w * 0.28, en.y + 8);
  ctx.lineTo(cx + en.w * 0.45, en.y - (isBoss ? 18 : 9));
  ctx.lineTo(cx + en.w * 0.1, en.y + 4);
  ctx.fill();

  // Glowing crimson / amber predator eyes
  const eyeColor = en.state === 'STUNNED' ? '#94a3b8' : en.state === 'TELEGRAPH' ? '#ff2d55' : '#fb7185';
  ctx.fillStyle = eyeColor;
  const eyeOffset = en.facing * (isBoss ? 8 : 5);
  const eyeY = en.y + (isBoss ? 26 : 16);
  ctx.beginPath();
  ctx.arc(cx + eyeOffset - 4, eyeY, isBoss ? 4.5 : 3, 0, Math.PI * 2);
  ctx.arc(cx + eyeOffset + 5, eyeY, isBoss ? 4.5 : 3, 0, Math.PI * 2);
  ctx.fill();

  // Telegraph ring before lunge!
  if (en.state === 'TELEGRAPH') {
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, (isBoss ? 56 : 32) + Math.sin(time * 32) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Boss Umbral Shield dome
  if (isBoss && en.shieldHp > 0) {
    const shieldAlpha = 0.28 + (en.shieldHp / en.maxShieldHp) * 0.35;
    ctx.strokeStyle = `rgba(192, 132, 252, ${shieldAlpha + 0.3})`;
    ctx.fillStyle = `rgba(88, 28, 135, ${shieldAlpha * 0.45})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Compact health bar above wounded regular enemies
  if (!isBoss && en.hp < en.maxHp) {
    const bw = 36;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(cx - bw * 0.5, en.y - 14, bw, 5);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(cx - bw * 0.5, en.y - 14, bw * Math.max(0, en.hp / en.maxHp), 5);
  }

  ctx.restore();
}

function drawLightBeams(ctx: CanvasRenderingContext2D, beams: BeamSegment[], time: number): void {
  if (beams.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 1 + Math.sin(time * 22) * 0.1;

  for (const seg of beams) {
    // Outer soft golden halo
    ctx.strokeStyle = seg.source === 'lantern' ? 'rgba(251, 191, 36, 0.22)' : 'rgba(253, 224, 71, 0.25)';
    ctx.lineWidth = 18 * pulse;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();

    // Inner concentrated beam
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.92)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();

    // Impact bloom at endpoint
    const endGlow = ctx.createRadialGradient(seg.x2, seg.y2, 2, seg.x2, seg.y2, 20);
    endGlow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    endGlow.addColorStop(0.5, 'rgba(251, 191, 36, 0.35)');
    endGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = endGlow;
    ctx.beginPath();
    ctx.arc(seg.x2, seg.y2, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAtmosphericLighting(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  _cameraX: number,
  _cameraY: number,
  _viewW: number,
  _viewH: number
): void {
  // Warm additive illumination pools from Arin's lantern, Lumi, and lit braziers
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const px = state.player.x + state.player.w * 0.5 + state.player.facing * 12;
  const py = state.player.y + 20;
  const lanternGrad = ctx.createRadialGradient(px, py, 10, px, py, 195);
  lanternGrad.addColorStop(0, 'rgba(251, 191, 36, 0.16)');
  lanternGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.06)');
  lanternGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lanternGrad;
  ctx.beginPath();
  ctx.arc(px, py, 195, 0, Math.PI * 2);
  ctx.fill();

  for (const b of state.braziers) {
    if (!b.lit) continue;
    const bg = ctx.createRadialGradient(b.x, b.y - 38, 6, b.x, b.y - 38, b.radius);
    bg.addColorStop(0, 'rgba(251, 191, 36, 0.14)');
    bg.addColorStop(0.6, 'rgba(217, 119, 6, 0.04)');
    bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(b.x, b.y - 38, b.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  ctx.save();
  for (const pt of particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
