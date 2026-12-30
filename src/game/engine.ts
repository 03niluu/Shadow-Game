import { audio } from './audio';
import { CHAPTERS } from './chapters';
import {
  BeamSegment,
  MirrorRuntime,
  ReceptorRuntime,
  distPointToSegment,
  traceLightBeam,
} from './lighting';
import {
  BrazierRuntime,
  CrateRuntime,
  EnemyRuntime,
  GateRuntime,
  LumiRuntime,
  Particle,
  PlayerRuntime,
  RenderState,
  Shockwave,
  SwitchRuntime,
  renderGameFrame,
} from './renderer';
import { ActiveDialogue, ChapterDef, GameSettings, HudSnapshot, Rect, Vec2 } from './types';

const GRAVITY = 1480;
const MOVE_SPEED = 292;
const ACCEL_GROUND = 2400;
const ACCEL_AIR = 1550;
const JUMP_VY = -595;
const COYOTE_TIME = 0.115;
const JUMP_BUFFER_TIME = 0.125;

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onChapterComplete: (chapterIndex: number, elapsedSeconds: number) => void;
  onGameOver: () => void;
  onPauseToggle: () => void;
  onLoreDiscovered: (loreId: string) => void;
}

export class ShadowboundEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private settings: GameSettings;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private running = false;
  private paused = false;

  // Input state: separated held vs edge-triggered justPressed
  private held = new Set<string>();
  private justPressed = new Set<string>();
  private mouseScreen: Vec2 = { x: 0, y: 0 };
  private mouseMovedRecently = 0;
  private mouseLeftDown = false;
  private mouseRightDown = false;

  // World & simulation state
  private chapter: ChapterDef = CHAPTERS[0];
  private time = 0;
  private elapsedSeconds = 0;
  private hitstopTimer = 0;
  private shakeMag = 0;
  private cameraX = 0;
  private cameraY = 0;

  private spawnPoint: Vec2 = { x: 100, y: 550 };
  private player!: PlayerRuntime;
  private lumi!: LumiRuntime;
  private braziers: BrazierRuntime[] = [];
  private mirrors: MirrorRuntime[] = [];
  private receptors: ReceptorRuntime[] = [];
  private crates: CrateRuntime[] = [];
  private switches: SwitchRuntime[] = [];
  private gates: GateRuntime[] = [];
  private enemies: EnemyRuntime[] = [];
  private shockwaves: Shockwave[] = [];
  private beams: BeamSegment[] = [];
  private particles: Particle[] = [];
  private ambientMotes: { x: number; y: number; r: number; speed: number; phase: number }[] = [];

  private collectedIds = new Set<string>();
  private checkpointActivatedIds = new Set<string>();
  private readLoreIds = new Set<string>();
  private goalClaimed = false;

  private dialogue: ActiveDialogue | null = null;
  private checkpointNotice: string | null = null;
  private checkpointNoticeTimer = 0;
  private interactPrompt: string | null = null;
  private hudEmitAccum = 0;
  private bossOrbRespawnTimer = 0;

  // Bound listeners for clean unmount
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundBlur: () => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseUp: (e: MouseEvent) => void;
  private boundContextMenu: (e: MouseEvent) => void;
  private boundResize: () => void;

  constructor(canvas: HTMLCanvasElement, settings: GameSettings, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to acquire 2D canvas context');
    this.ctx = context;
    this.settings = { ...settings };
    this.callbacks = callbacks;

    this.ambientMotes = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 197) % 2000,
      y: 80 + ((i * 83) % 520),
      r: 1.2 + (i % 3) * 0.7,
      speed: 0.7 + (i % 5) * 0.25,
      phase: i * 1.1,
    }));

    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.boundKeyUp = this.handleKeyUp.bind(this);
    this.boundBlur = this.handleBlur.bind(this);
    this.boundMouseMove = this.handleMouseMove.bind(this);
    this.boundMouseDown = this.handleMouseDown.bind(this);
    this.boundMouseUp = this.handleMouseUp.bind(this);
    this.boundContextMenu = (e: MouseEvent) => e.preventDefault();
    this.boundResize = this.resizeCanvas.bind(this);

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);
    canvas.addEventListener('mousemove', this.boundMouseMove);
    canvas.addEventListener('mousedown', this.boundMouseDown);
    window.addEventListener('mouseup', this.boundMouseUp);
    canvas.addEventListener('contextmenu', this.boundContextMenu);
    window.addEventListener('resize', this.boundResize);

    this.resizeCanvas();
    this.loadChapter(0);
  }

  public updateSettings(next: GameSettings): void {
    this.settings = { ...next };
    audio.configure(next);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p) {
      this.held.clear();
      this.justPressed.clear();
      this.mouseLeftDown = false;
      this.mouseRightDown = false;
    }
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public destroy(): void {
    this.running = false;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
    this.canvas.removeEventListener('mousemove', this.boundMouseMove);
    this.canvas.removeEventListener('mousedown', this.boundMouseDown);
    window.removeEventListener('mouseup', this.boundMouseUp);
    this.canvas.removeEventListener('contextmenu', this.boundContextMenu);
    window.removeEventListener('resize', this.boundResize);
  }

  public loadChapter(chapterIndex: number): void {
    const ch = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, chapterIndex))];
    this.chapter = ch;
    this.time = 0;
    this.elapsedSeconds = 0;
    this.hitstopTimer = 0;
    this.shakeMag = 0;
    this.goalClaimed = false;
    this.bossOrbRespawnTimer = 0;

    this.spawnPoint = { x: ch.spawn.x, y: ch.spawn.y };
    this.collectedIds = new Set();
    this.checkpointActivatedIds = new Set();
    this.readLoreIds = new Set();
    this.particles = [];
    this.shockwaves = [];
    this.beams = [];

    this.initPlayerAt(this.spawnPoint);

    this.lumi = {
      x: this.spawnPoint.x - 24,
      y: this.spawnPoint.y - 26,
      vx: 0,
      vy: 0,
      targetX: this.spawnPoint.x - 24,
      targetY: this.spawnPoint.y - 26,
      hintTimer: 0,
      pulsePhase: 0,
    };

    this.braziers = ch.braziers.map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      radius: b.radius,
      lit: b.lit,
      ignitable: Boolean(b.ignitable),
    }));

    this.mirrors = ch.mirrors.map((m) => ({
      id: m.id,
      x: m.x,
      y: m.y,
      angleDeg: m.angleDeg,
      rotatable: m.rotatable,
      presetAngles: m.presetAngles,
      presetIndex: m.presetAngles ? Math.max(0, m.presetAngles.indexOf(m.angleDeg)) : 0,
      hitThisFrame: false,
    }));

    this.receptors = ch.receptors.map((r) => ({
      id: r.id,
      x: r.x,
      y: r.y,
      targetGateId: r.targetGateId,
      chargeNeeded: r.chargeNeeded,
      latches: Boolean(r.latches),
      charge: 0,
      latched: false,
      litThisFrame: false,
    }));

    this.crates = ch.crates.map((c) => ({
      id: c.id,
      x: c.x,
      y: c.y,
      w: c.w,
      h: c.h,
      vx: 0,
      vy: 0,
      castsShadowStep: Boolean(c.castsShadowStep),
      onGround: false,
    }));

    this.switches = ch.switches.map((s) => ({
      id: s.id,
      x: s.x,
      y: s.y,
      w: s.w,
      targetGateId: s.targetGateId,
      stayOpen: Boolean(s.stayOpen),
      pressed: false,
      latched: false,
    }));

    this.gates = ch.gates.map((g) => ({
      id: g.id,
      x: g.x,
      y: g.y,
      w: g.w,
      h: g.h,
      baseY: g.y,
      openOffsetY: g.openOffsetY,
      openProgress: 0,
      requiredSignals: g.requiredSignals ?? 1,
      currentSignals: 0,
    }));

    this.enemies = ch.enemies.map((e) => {
      const isBoss = e.variant === 'warden';
      const isStalker = e.variant === 'stalker';
      return {
        id: e.id,
        x: e.x,
        y: e.y,
        w: isBoss ? 58 : 34,
        h: isBoss ? 78 : 48,
        vx: 0,
        vy: 0,
        facing: -1,
        patrolMinX: e.patrolMinX,
        patrolMaxX: e.patrolMaxX,
        variant: e.variant,
        hp: isBoss ? 100 : isStalker ? 45 : 30,
        maxHp: isBoss ? 100 : isStalker ? 45 : 30,
        shieldHp: isBoss ? 40 : 0,
        maxShieldHp: isBoss ? 40 : 0,
        state: isBoss ? 'PATROL' : 'LURK',
        stateTimer: 0,
        burnFlash: 0,
        attackCooldown: 1.5,
        shockwaveTimer: 3.2,
      };
    });

    this.cameraX = Math.max(0, this.player.x - 320);
    this.cameraY = 0;

    this.showDialogue(ch.introDialogue.speaker, ch.introDialogue.text, undefined, 7.5);
    this.emitHud();
  }

  public triggerHint(): void {
    audio.unlock();
    this.activateLumiHint();
  }

  public triggerShadowToggle(): void {
    audio.unlock();
    this.toggleShadowSolid();
  }

  private initPlayerAt(pos: Vec2): void {
    this.player = {
      x: pos.x,
      y: pos.y,
      w: 26,
      h: 46,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      health: 3,
      maxHealth: 3,
      energy: 100,
      maxEnergy: 100,
      invulnTimer: 0.6,
      hurtFlash: 0,
      squashX: 1,
      squashY: 1,
      walkPhase: 0,
      shadowSolidActive: false,
      lightFocusActive: false,
      aimAngle: 0,
      capeNodes: Array.from({ length: 4 }, () => ({ x: pos.x, y: pos.y + 18 })),
    };
  }

  private resizeCanvas(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    audio.unlock();
    if (e.code === 'Escape') {
      e.preventDefault();
      this.callbacks.onPauseToggle();
      return;
    }
    if (this.paused) return;

    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    if (!this.held.has(e.code)) {
      this.justPressed.add(e.code);
    }
    this.held.add(e.code);
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.held.delete(e.code);
  }

  private handleBlur(): void {
    this.held.clear();
    this.justPressed.clear();
    this.mouseLeftDown = false;
    this.mouseRightDown = false;
  }

  private handleMouseMove(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseScreen.x = e.clientX - rect.left;
    this.mouseScreen.y = e.clientY - rect.top;
    this.mouseMovedRecently = 4.0;
  }

  private handleMouseDown(e: MouseEvent): void {
    audio.unlock();
    if (this.paused) return;
    if (e.button === 0) {
      this.mouseLeftDown = true;
      this.justPressed.add('MouseLeft');
    } else if (e.button === 2) {
      this.mouseRightDown = true;
    }
  }

  private handleMouseUp(e: MouseEvent): void {
    if (e.button === 0) this.mouseLeftDown = false;
    if (e.button === 2) this.mouseRightDown = false;
  }

  private loop = (timestamp: number): void => {
    if (!this.running) return;
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.render();
    this.justPressed.clear();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private toggleShadowSolid(): void {
    if (!this.player.shadowSolidActive) {
      if (this.player.energy < 8) {
        this.showDialogue('Lumi', 'Your lantern needs a moment to gather energy before solidifying shadows.', undefined, 3);
        return;
      }
      this.player.shadowSolidActive = true;
      this.player.energy = Math.max(0, this.player.energy - 5);
      audio.playShadowToggle(true);
      this.spawnBurst(this.player.x + 13, this.player.y + 22, 16, '#c084fc', 160);
    } else {
      this.player.shadowSolidActive = false;
      audio.playShadowToggle(false);
    }
  }

  private activateLumiHint(): void {
    const hints = this.chapter.hintPoints;
    if (hints.length === 0) return;
    // Pick the first hint point ahead of or nearest to Arin
    let chosen = hints[hints.length - 1];
    for (const hp of hints) {
      if (hp.x >= this.player.x - 140) {
        chosen = hp;
        break;
      }
    }
    this.lumi.targetX = chosen.x;
    this.lumi.targetY = chosen.y - 36;
    this.lumi.hintTimer = 4.2;
    audio.playLumiHint();
    this.spawnBurst(this.lumi.x, this.lumi.y, 10, '#fef08a', 95);
    this.showDialogue('Lumi', chosen.text, 'Companion Hint', 6.5);
  }

  private showDialogue(speaker: string, text: string, title?: string, duration = 6): void {
    this.dialogue = { speaker, title, text, timer: duration };
    this.emitHud();
  }

  private addShake(amount: number): void {
    if (!this.settings.screenShake) return;
    this.shakeMag = Math.max(this.shakeMag, amount);
  }

  private spawnBurst(x: number, y: number, count: number, color: string, speed = 130): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 260) this.particles.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.25 + Math.random() * 0.75) * speed;
      const life = 0.25 + Math.random() * 0.45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 25,
        life,
        maxLife: life,
        size: 2 + Math.random() * 3.2,
        color,
      });
    }
  }

  private computeActiveShadowRects(): { rect: Rect; shape: 'bridge' | 'stairs' | 'ledge'; solid: boolean; ready: boolean }[] {
    const list: { rect: Rect; shape: 'bridge' | 'stairs' | 'ledge'; solid: boolean; ready: boolean }[] = [];
    for (const sp of this.chapter.shadowProjectors) {
      let ready = Boolean(sp.alwaysLit);
      if (!ready && sp.linkedLightId) {
        const b = this.braziers.find((br) => br.id === sp.linkedLightId);
        if (b && b.lit) ready = true;
      }
      list.push({
        rect: sp.platform,
        shape: sp.shape,
        ready,
        solid: ready && this.player.shadowSolidActive,
      });
    }

    // Movable crates also project a climbable shadow ledge beside them when solidified!
    for (const cr of this.crates) {
      if (!cr.castsShadowStep) continue;
      const dir = this.player.x + this.player.w * 0.5 < cr.x + cr.w * 0.5 ? 1 : -1;
      const ledgeRect: Rect = {
        x: dir === 1 ? cr.x + cr.w + 4 : cr.x - 74,
        y: cr.y - 34,
        w: 70,
        h: 16,
      };
      list.push({
        rect: ledgeRect,
        shape: 'ledge',
        ready: true,
        solid: this.player.shadowSolidActive,
      });
    }
    return list;
  }

  private stepSimulation(dt: number): void {
    this.time += dt;
    this.elapsedSeconds += dt;
    if (this.mouseMovedRecently > 0) this.mouseMovedRecently -= dt;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.shakeMag = Math.max(0, this.shakeMag - dt * 28);
      return;
    }

    this.shakeMag = Math.max(0, this.shakeMag - dt * 36);

    if (this.dialogue) {
      this.dialogue.timer -= dt;
      if (this.dialogue.timer <= 0) this.dialogue = null;
    }
    if (this.checkpointNoticeTimer > 0) {
      this.checkpointNoticeTimer -= dt;
      if (this.checkpointNoticeTimer <= 0) this.checkpointNotice = null;
    }

    // Edge-triggered abilities
    if (
      this.justPressed.has('ShiftLeft') ||
      this.justPressed.has('ShiftRight') ||
      this.justPressed.has('KeyQ') ||
      this.justPressed.has('MouseLeft')
    ) {
      this.toggleShadowSolid();
    }
    if (this.justPressed.has('KeyH')) {
      this.activateLumiHint();
    }

    // Focused Light Beam toggle/hold
    const wantFocus = this.held.has('KeyF') || this.held.has('KeyJ') || this.mouseRightDown;
    this.player.lightFocusActive = wantFocus && this.player.energy > 1;

    // Energy economy
    if (this.player.shadowSolidActive) {
      this.player.energy -= 5.2 * dt;
      if (this.player.energy <= 0) {
        this.player.energy = 0;
        this.player.shadowSolidActive = false;
        audio.playShadowToggle(false);
      }
    }
    if (this.player.lightFocusActive) {
      this.player.energy -= 9.5 * dt;
      if (this.player.energy <= 0) {
        this.player.energy = 0;
        this.player.lightFocusActive = false;
      }
    }
    if (!this.player.shadowSolidActive && !this.player.lightFocusActive) {
      this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + 10.5 * dt);
    }

    const activeShadowRects = this.computeActiveShadowRects();
    const solidRects = this.collectSolidGeometry(activeShadowRects);

    // Update Player physics & interactions
    this.updatePlayer(dt, solidRects, activeShadowRects);

    // Update Crates
    this.updateCrates(dt, solidRects);

    // Update Switches & Gates
    this.updateSwitchesAndGates(dt);

    // Update Light Beams, Mirrors & Receptors
    this.updateLightBeams(dt, solidRects);

    // Update Enemies & Boss
    this.updateEnemies(dt, solidRects);

    // Update Checkpoints, Collectibles, Lore, Goal
    this.updateInteractablesAndTriggers(dt);

    // Update Lumi companion
    this.updateLumi(dt);

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 220 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    // Smooth camera tracking
    const scale = Math.max(0.85, Math.min(1.22, this.canvas.clientHeight / 740));
    const viewW = this.canvas.clientWidth / scale;
    const viewH = this.canvas.clientHeight / scale;
    const targetCamX = Math.max(
      0,
      Math.min(this.chapter.worldWidth - viewW, this.player.x + this.player.facing * 95 - viewW * 0.44)
    );
    const targetCamY = Math.max(
      -40,
      Math.min(this.chapter.worldHeight - viewH + 20, this.player.y - viewH * 0.56)
    );
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 6.5);
    this.cameraY += (targetCamY - this.cameraY) * Math.min(1, dt * 5.0);

    // Emit HUD snapshot at ~15Hz so React never stalls 60fps canvas
    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.065) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private collectSolidGeometry(
    activeShadows: { rect: Rect; solid: boolean }[]
  ): { rect: Rect; oneWay: boolean }[] {
    const out: { rect: Rect; oneWay: boolean }[] = [];
    for (const p of this.chapter.platforms) {
      out.push({ rect: p, oneWay: Boolean(p.oneWay) });
    }
    for (const s of activeShadows) {
      if (s.solid) out.push({ rect: s.rect, oneWay: true });
    }
    for (const g of this.gates) {
      if (g.openProgress < 0.85) {
        out.push({ rect: g, oneWay: false });
      }
    }
    return out;
  }

  private updatePlayer(
    dt: number,
    solids: { rect: Rect; oneWay: boolean }[],
    _activeShadows: { rect: Rect; solid: boolean }[]
  ): void {
    const p = this.player;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hurtFlash > 0) p.hurtFlash -= dt;

    // Squash & stretch recovery
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

    // Horizontal movement
    const left = this.held.has('KeyA') || this.held.has('ArrowLeft');
    const right = this.held.has('KeyD') || this.held.has('ArrowRight');
    const moveDir = (right ? 1 : 0) - (left ? 1 : 0);
    if (moveDir !== 0) p.facing = moveDir as 1 | -1;

    const targetVx = moveDir * MOVE_SPEED;
    const accel = p.onGround ? ACCEL_GROUND : ACCEL_AIR;
    if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
    else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);

    // Coyote time & Jump buffer
    if (p.onGround) {
      p.coyoteTimer = COYOTE_TIME;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (
      this.justPressed.has('Space') ||
      this.justPressed.has('KeyW') ||
      this.justPressed.has('ArrowUp')
    ) {
      p.jumpBuffer = JUMP_BUFFER_TIME;
    } else {
      p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
    }

    if (p.jumpBuffer > 0 && p.coyoteTimer > 0) {
      p.vy = JUMP_VY;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBuffer = 0;
      p.squashX = 0.82;
      p.squashY = 1.22;
      audio.playJump();
      this.spawnBurst(p.x + p.w * 0.5, p.y + p.h, 6, '#94a3b8', 70);
    }

    // Variable jump height cut
    const holdingJump = this.held.has('Space') || this.held.has('KeyW') || this.held.has('ArrowUp');
    if (!holdingJump && p.vy < -210) {
      p.vy += GRAVITY * 1.45 * dt;
    }

    // Gravity
    p.vy = Math.min(820, p.vy + GRAVITY * dt);

    // Move X + collide with walls & push crates
    p.x += p.vx * dt;
    for (const s of solids) {
      if (s.oneWay) continue;
      if (rectsOverlap(p, s.rect)) {
        if (p.vx > 0) p.x = s.rect.x - p.w;
        else if (p.vx < 0) p.x = s.rect.x + s.rect.w;
        p.vx = 0;
      }
    }

    // Push movable crates horizontally
    for (const cr of this.crates) {
      if (rectsOverlap(p, cr)) {
        const overlapBottom = p.y + p.h - cr.y;
        if (overlapBottom > 12) {
          if (p.vx > 0) {
            cr.vx = Math.max(cr.vx, 125);
            p.x = cr.x - p.w;
          } else if (p.vx < 0) {
            cr.vx = Math.min(cr.vx, -125);
            p.x = cr.x + cr.w;
          }
        }
      }
    }

    // Move Y + collide with floors/ceilings/crates
    const prevBottom = p.y + p.h;
    const wasOnGround = p.onGround;
    const landingSpeed = p.vy;
    p.y += p.vy * dt;
    p.onGround = false;

    const downHeld = this.held.has('KeyS') || this.held.has('ArrowDown');

    for (const s of solids) {
      if (!rectsOverlap(p, s.rect)) continue;
      if (s.oneWay) {
        if (!downHeld && p.vy >= 0 && prevBottom <= s.rect.y + 12) {
          p.y = s.rect.y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      } else {
        if (p.vy >= 0) {
          p.y = s.rect.y - p.h;
          p.vy = 0;
          p.onGround = true;
        } else {
          p.y = s.rect.y + s.rect.h;
          p.vy = 0;
        }
      }
    }

    // Standing on top of crates
    for (const cr of this.crates) {
      if (rectsOverlap(p, cr) && p.vy >= 0 && prevBottom <= cr.y + 14) {
        p.y = cr.y - p.h;
        p.vy = 0;
        p.onGround = true;
      }
    }

    if (!wasOnGround && p.onGround && landingSpeed > 180) {
      p.squashX = 1.2;
      p.squashY = 0.82;
      audio.playLand(landingSpeed > 520);
      this.spawnBurst(p.x + p.w * 0.5, p.y + p.h, 5, '#cbd5e1', 55);
    }

    // Walk animation & footsteps
    if (p.onGround && Math.abs(p.vx) > 40) {
      p.walkPhase += dt * 12;
      audio.playFootstep();
    } else if (p.onGround) {
      p.walkPhase = 0;
    }

    // Compute aim angle for Focused Light Beam
    if (this.mouseMovedRecently > 0) {
      const scale = Math.max(0.85, Math.min(1.22, this.canvas.clientHeight / 740));
      const worldMx = this.mouseScreen.x / scale + this.cameraX;
      const worldMy = this.mouseScreen.y / scale + this.cameraY;
      const lx = p.x + p.w * 0.5 + p.facing * 12;
      const ly = p.y + 20;
      p.aimAngle = Math.atan2(worldMy - ly, worldMx - lx);
      if (p.lightFocusActive) {
        p.facing = Math.cos(p.aimAngle) >= 0 ? 1 : -1;
      }
    } else {
      // Pure keyboard aiming (supports slight upward diagonal if W held while focusing)
      const upAim = this.held.has('ArrowUp') || this.held.has('KeyW');
      if (upAim && p.lightFocusActive) {
        p.aimAngle = p.facing === 1 ? -0.45 : Math.PI + 0.45;
      } else {
        p.aimAngle = p.facing === 1 ? 0 : Math.PI;
      }
    }

    // Flowing cape trail
    let anchorX = p.x + p.w * 0.5 - p.facing * 4;
    let anchorY = p.y + 16;
    for (let i = 0; i < p.capeNodes.length; i++) {
      const n = p.capeNodes[i];
      const tx = anchorX - p.facing * 5;
      const ty = anchorY + 6 + Math.sin(this.time * 7 + i) * 1.4;
      n.x += (tx - n.x) * Math.min(1, dt * 18);
      n.y += (ty - n.y) * Math.min(1, dt * 18);
      anchorX = n.x;
      anchorY = n.y;
    }

    // Chasm fall check
    if (p.y > this.chapter.worldHeight + 40) {
      this.damagePlayer(1, true);
    }
  }

  private updateCrates(dt: number, solids: { rect: Rect; oneWay: boolean }[]): void {
    for (const cr of this.crates) {
      cr.vx *= Math.pow(0.001, dt);
      cr.vy = Math.min(720, cr.vy + GRAVITY * dt);

      cr.x += cr.vx * dt;
      for (const s of solids) {
        if (s.oneWay) continue;
        if (rectsOverlap(cr, s.rect)) {
          if (cr.vx > 0) cr.x = s.rect.x - cr.w;
          else if (cr.vx < 0) cr.x = s.rect.x + s.rect.w;
          cr.vx = 0;
        }
      }

      const prevBottom = cr.y + cr.h;
      cr.y += cr.vy * dt;
      cr.onGround = false;
      for (const s of solids) {
        if (!rectsOverlap(cr, s.rect)) continue;
        if (s.oneWay) {
          if (cr.vy >= 0 && prevBottom <= s.rect.y + 14) {
            cr.y = s.rect.y - cr.h;
            cr.vy = 0;
            cr.onGround = true;
          }
        } else if (cr.vy >= 0) {
          cr.y = s.rect.y - cr.h;
          cr.vy = 0;
          cr.onGround = true;
        }
      }

      // Reset crate if knocked into a chasm so puzzle is never soft-locked!
      if (cr.y > this.chapter.worldHeight + 30) {
        const def = this.chapter.crates.find((c) => c.id === cr.id);
        if (def) {
          cr.x = def.x;
          cr.y = def.y - 20;
          cr.vx = 0;
          cr.vy = 0;
        }
      }
    }
  }

  private updateSwitchesAndGates(dt: number): void {
    // Check switches
    for (const sw of this.switches) {
      const triggerBox: Rect = { x: sw.x, y: sw.y - 10, w: sw.w, h: 20 };
      let down = rectsOverlap(this.player, triggerBox);
      for (const cr of this.crates) {
        if (rectsOverlap(cr, triggerBox)) down = true;
      }
      if (down && !sw.pressed && !sw.latched) {
        audio.playSwitchActivate();
        this.spawnBurst(sw.x + sw.w * 0.5, sw.y, 12, '#fbbf24', 110);
      }
      sw.pressed = down;
      if (down && sw.stayOpen) sw.latched = true;
    }

    // Tally gate signals
    for (const g of this.gates) {
      let signals = 0;
      for (const sw of this.switches) {
        if (sw.targetGateId === g.id && (sw.pressed || sw.latched)) signals++;
      }
      for (const rec of this.receptors) {
        if (rec.targetGateId === g.id && (rec.latched || rec.charge >= rec.chargeNeeded)) signals++;
      }
      // Special: Chapter 5 boss gate opens once Warden is defeated
      if (g.id === 'e_boss_gate') {
        const wardenAlive = this.enemies.some((e) => e.variant === 'warden' && e.state !== 'DEAD');
        if (!wardenAlive) signals = g.requiredSignals;
      }

      g.currentSignals = signals;
      const shouldOpen = signals >= g.requiredSignals;
      const prevOpen = g.openProgress;
      g.openProgress = shouldOpen
        ? Math.min(1, g.openProgress + dt * 1.8)
        : Math.max(0, g.openProgress - dt * 1.4);
      g.y = g.baseY + g.openOffsetY * g.openProgress;

      if (prevOpen < 0.05 && g.openProgress >= 0.05) {
        this.addShake(4);
      }
    }
  }

  private updateLightBeams(dt: number, solids: { rect: Rect; oneWay: boolean }[]): void {
    const beamBlockers = solids.filter((s) => !s.oneWay).map((s) => s.rect);
    for (const m of this.mirrors) m.hitThisFrame = false;
    for (const r of this.receptors) r.litThisFrame = false;

    const allSegments: BeamSegment[] = [];

    // 1. Static Level Light Emitters
    for (const em of this.chapter.lightEmitters) {
      if (!em.active) continue;
      const segs = traceLightBeam(
        { x: em.x, y: em.y },
        (em.angleDeg * Math.PI) / 180,
        1250,
        'emitter',
        em.color ?? '#fde047',
        beamBlockers,
        this.mirrors,
        this.receptors,
        4
      );
      allSegments.push(...segs);
    }

    // 2. Arin's Focused Lantern Beam
    if (this.player.lightFocusActive) {
      const origin: Vec2 = {
        x: this.player.x + this.player.w * 0.5 + this.player.facing * 14,
        y: this.player.y + 20,
      };
      const segs = traceLightBeam(
        origin,
        this.player.aimAngle,
        520,
        'lantern',
        '#fbbf24',
        beamBlockers,
        this.mirrors,
        this.receptors,
        3
      );
      allSegments.push(...segs);
    }

    this.beams = allSegments;

    // 3. Update Receptor charges & ignite any unlit braziers struck by a light beam
    for (const rec of this.receptors) {
      if (rec.litThisFrame) {
        const wasDone = rec.latched || rec.charge >= rec.chargeNeeded;
        rec.charge = Math.min(rec.chargeNeeded, rec.charge + dt);
        if (rec.charge >= rec.chargeNeeded) {
          if (rec.latches) rec.latched = true;
          if (!wasDone) {
            audio.playSwitchActivate();
            this.spawnBurst(rec.x, rec.y, 18, '#fde047', 150);
          }
        }
      } else if (!rec.latched) {
        rec.charge = Math.max(0, rec.charge - dt * 0.6);
      }
    }

    for (const b of this.braziers) {
      if (b.lit || !b.ignitable) continue;
      for (const seg of allSegments) {
        if (distPointToSegment(b.x, b.y - 36, seg.x1, seg.y1, seg.x2, seg.y2) < 28) {
          b.lit = true;
          audio.playSwitchActivate();
          this.spawnBurst(b.x, b.y - 38, 22, '#fbbf24', 155);
          break;
        }
      }
    }
  }

  private updateEnemies(dt: number, solids: { rect: Rect; oneWay: boolean }[]): void {
    const pCx = this.player.x + this.player.w * 0.5;
    const pCy = this.player.y + this.player.h * 0.5;

    // Boss arena replenishing energy wisps
    if (this.chapter.biome === 'CORE') {
      const warden = this.enemies.find((e) => e.variant === 'warden' && e.state !== 'DEAD');
      if (warden) {
        this.bossOrbRespawnTimer += dt;
        if (this.bossOrbRespawnTimer > 9) {
          this.bossOrbRespawnTimer = 0;
          // Respawn any collected energy orbs in the boss room so player never runs out
          for (const c of this.chapter.collectibles) {
            if (c.kind === 'energy' && this.collectedIds.has(c.id)) {
              this.collectedIds.delete(c.id);
              this.spawnBurst(c.x, c.y, 8, '#38bdf8', 70);
            }
          }
        }
      }
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.x += sw.vx * dt;
      sw.life -= dt;
      if (Math.hypot(pCx - sw.x, pCy - sw.y) < sw.radius + 14) {
        this.damagePlayer(1, false);
        this.shockwaves.splice(i, 1);
        continue;
      }
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (const en of this.enemies) {
      if (en.state === 'DEAD') continue;
      if (en.burnFlash > 0) en.burnFlash -= dt;
      if (en.attackCooldown > 0) en.attackCooldown -= dt;

      const ecx = en.x + en.w * 0.5;
      const ecy = en.y + en.h * 0.5;
      const isBoss = en.variant === 'warden';
      const distToPlayer = Math.hypot(pCx - ecx, pCy - ecy);

      // Check light beam exposure!
      let hitByEmitter = false;
      let hitByLantern = false;
      for (const seg of this.beams) {
        const d = distPointToSegment(ecx, ecy, seg.x1, seg.y1, seg.x2, seg.y2);
        if (d < (isBoss ? 48 : 30)) {
          if (seg.source === 'emitter') hitByEmitter = true;
          else hitByLantern = true;
        }
      }

      if (hitByEmitter || hitByLantern) {
        en.burnFlash = 0.14;
        if (Math.random() < 0.4) {
          this.spawnBurst(ecx, ecy, 2, '#fde047', 120);
          audio.playEnemyBurn();
        }

        if (isBoss && en.shieldHp > 0) {
          // Prism mirror beams shred the boss shield super fast, Focused Light also chips it
          const shieldDmg = (hitByEmitter ? 34 : 0) + (hitByLantern ? 18 : 0);
          en.shieldHp = Math.max(0, en.shieldHp - shieldDmg * dt);
          if (en.shieldHp <= 0) {
            // Shield Shatter! Dramatic hitstop + stun!
            en.state = 'STUNNED';
            en.stateTimer = 4.2;
            this.hitstopTimer = 0.068;
            this.addShake(11);
            audio.playEnemyBanish();
            this.spawnBurst(ecx, ecy, 36, '#c084fc', 260);
            this.showDialogue('Lumi', 'Its Umbral Shield shattered! Burn its exposed core with Focused Light (F)!', undefined, 4);
          }
        } else {
          const dmg = (hitByEmitter ? 26 : 0) + (hitByLantern ? 32 : 0);
          en.hp -= dmg * dt;
          if (!isBoss && en.state !== 'STUNNED') {
            en.vx = Math.sign(ecx - pCx) * 115;
          }
          if (en.hp <= 0) {
            en.state = 'DEAD';
            this.hitstopTimer = isBoss ? 0.08 : 0.045;
            this.addShake(isBoss ? 14 : 6);
            audio.playEnemyBanish();
            this.spawnBurst(ecx, ecy, isBoss ? 55 : 26, '#fde047', isBoss ? 290 : 180);
            this.spawnBurst(ecx, ecy, isBoss ? 40 : 18, '#a855f7', 160);
            // Replenish some lantern energy on banish
            this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + 25);
            if (isBoss) {
              this.showDialogue(
                'Lumi',
                'The Umbral Warden is banished! The Core Sanctuary Gate is open — step forward to the Heart of the Eclipse!',
                undefined,
                7
              );
            }
            continue;
          }
        }
      }

      // Finite-state AI
      if (en.state === 'STUNNED') {
        en.vx *= 0.85;
        en.stateTimer -= dt;
        if (en.stateTimer <= 0) {
          en.state = 'PATROL';
          if (isBoss) {
            en.shieldHp = en.maxShieldHp;
            this.spawnBurst(ecx, ecy, 20, '#a855f7', 140);
          }
        }
      } else if (en.state === 'LURK') {
        en.vx = 0;
        if (distToPlayer < 290 && Math.abs(pCy - ecy) < 110) {
          en.state = 'TELEGRAPH';
          en.stateTimer = 0.45;
          en.facing = pCx >= ecx ? 1 : -1;
          audio.playEnemyAlert();
        }
      } else if (en.state === 'PATROL') {
        const speed = isBoss ? 125 : en.variant === 'stalker' ? 115 : 85;
        en.vx = en.facing * speed;
        if (en.x <= en.patrolMinX) en.facing = 1;
        if (en.x + en.w >= en.patrolMaxX) en.facing = -1;

        if (isBoss) {
          en.shockwaveTimer -= dt;
          if (en.shockwaveTimer <= 0 && distToPlayer < 650) {
            en.shockwaveTimer = 4.2;
            en.state = 'TELEGRAPH';
            en.stateTimer = 0.55;
            en.facing = pCx >= ecx ? 1 : -1;
            audio.playEnemyAlert();
          }
        } else if (distToPlayer < 260 && Math.abs(pCy - ecy) < 85 && en.attackCooldown <= 0) {
          en.state = 'TELEGRAPH';
          en.stateTimer = 0.42;
          en.facing = pCx >= ecx ? 1 : -1;
          audio.playEnemyAlert();
        }
      } else if (en.state === 'TELEGRAPH') {
        en.vx = 0;
        en.stateTimer -= dt;
        if (en.stateTimer <= 0) {
          en.state = 'LUNGE';
          en.stateTimer = isBoss ? 0.65 : 0.48;
          en.vx = en.facing * (isBoss ? 340 : en.variant === 'stalker' ? 280 : 225);
          if (isBoss) {
            // Release dual ground shadow shockwaves
            this.shockwaves.push(
              { x: ecx, y: en.y + en.h - 4, vx: -270, radius: 22, life: 2.2 },
              { x: ecx, y: en.y + en.h - 4, vx: 270, radius: 22, life: 2.2 }
            );
            this.addShake(5);
          }
        }
      } else if (en.state === 'LUNGE') {
        en.stateTimer -= dt;
        if (en.stateTimer <= 0) {
          en.state = 'PATROL';
          en.attackCooldown = isBoss ? 1.8 : 1.3;
        }
      }

      // Move enemy & stay inside patrol bounds / walls
      en.x += en.vx * dt;
      if (en.x < en.patrolMinX) {
        en.x = en.patrolMinX;
        en.vx = 0;
      }
      if (en.x + en.w > en.patrolMaxX) {
        en.x = en.patrolMaxX - en.w;
        en.vx = 0;
      }

      en.vy = Math.min(720, en.vy + GRAVITY * dt);
      en.y += en.vy * dt;
      for (const s of solids) {
        if (s.oneWay) continue;
        if (rectsOverlap(en, s.rect) && en.vy >= 0) {
          en.y = s.rect.y - en.h;
          en.vy = 0;
        }
      }

      // Player contact damage
      if (en.state !== 'STUNNED' && rectsOverlap(this.player, en)) {
        this.damagePlayer(1, false);
        this.player.vx = Math.sign(pCx - ecx || 1) * 290;
        this.player.vy = -300;
      }
    }
  }

  private updateInteractablesAndTriggers(_dt: number): void {
    const pCx = this.player.x + this.player.w * 0.5;
    const pCy = this.player.y + this.player.h * 0.5;
    const pressedInteract = this.justPressed.has('KeyE');
    let prompt: string | null = null;

    // 1. Collectibles
    for (const c of this.chapter.collectibles) {
      if (this.collectedIds.has(c.id)) continue;
      if (Math.hypot(pCx - c.x, pCy - c.y) < 34) {
        this.collectedIds.add(c.id);
        audio.playOrbCollect();
        if (c.kind === 'energy') {
          this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + c.amount);
          this.spawnBurst(c.x, c.y, 14, '#38bdf8', 110);
        } else {
          this.player.health = Math.min(this.player.maxHealth, this.player.health + c.amount);
          this.spawnBurst(c.x, c.y, 16, '#fb7185', 120);
        }
      }
    }

    // 2. Checkpoints
    for (const cp of this.chapter.checkpoints) {
      if (!this.checkpointActivatedIds.has(cp.id) && Math.hypot(pCx - cp.x, pCy - (cp.y - 28)) < 48) {
        this.checkpointActivatedIds.add(cp.id);
        this.spawnPoint = { x: cp.x - 13, y: cp.y - 54 };
        this.player.health = this.player.maxHealth;
        this.player.energy = this.player.maxEnergy;
        this.checkpointNotice = 'Waystone Kindled · Checkpoint Saved';
        this.checkpointNoticeTimer = 3.2;
        audio.playCheckpoint();
        this.spawnBurst(cp.x, cp.y - 34, 22, '#fde047', 135);
      }
    }

    // 3. Ignitable Braziers
    for (const b of this.braziers) {
      if (b.lit || !b.ignitable) continue;
      if (Math.hypot(pCx - b.x, pCy - (b.y - 28)) < 68) {
        prompt = 'Press E to Ignite Brazier';
        if (pressedInteract) {
          b.lit = true;
          audio.playSwitchActivate();
          this.spawnBurst(b.x, b.y - 38, 22, '#fbbf24', 150);
        }
      }
    }

    // 4. Rotatable Mirrors
    for (const m of this.mirrors) {
      if (!m.rotatable) continue;
      if (Math.hypot(pCx - m.x, pCy - m.y) < 72) {
        prompt = 'Press E to Rotate Ancient Mirror';
        if (pressedInteract) {
          if (m.presetAngles && m.presetAngles.length > 0) {
            m.presetIndex = (m.presetIndex + 1) % m.presetAngles.length;
            m.angleDeg = m.presetAngles[m.presetIndex];
          } else {
            m.angleDeg = (m.angleDeg + 22.5) % 360;
          }
          audio.playMirrorRotate();
          this.spawnBurst(m.x, m.y, 10, '#bae6fd', 95);
        }
      }
    }

    // 5. Lore Tablets
    for (const lore of this.chapter.loreTablets) {
      if (Math.hypot(pCx - lore.x, pCy - (lore.y - 24)) < 62) {
        prompt = `Press E to Read "${lore.title}"`;
        if (pressedInteract) {
          this.readLoreIds.add(lore.id);
          this.callbacks.onLoreDiscovered(lore.id);
          audio.playLumiHint();
          this.showDialogue(lore.speaker, lore.text, lore.title, 9.5);
        }
      }
    }

    // 6. Crystal Goal
    if (!this.goalClaimed) {
      const g = this.chapter.goal;
      if (Math.hypot(pCx - g.x, pCy - g.y) < 52) {
        this.goalClaimed = true;
        audio.playCrystalClaim();
        this.addShake(8);
        this.spawnBurst(g.x, g.y, 48, g.color, 240);
        this.spawnBurst(g.x, g.y, 28, '#ffffff', 170);
        this.emitHud();
        this.callbacks.onChapterComplete(this.chapter.index, this.elapsedSeconds);
      }
    }

    this.interactPrompt = prompt;
  }

  private updateLumi(dt: number): void {
    const l = this.lumi;
    l.pulsePhase += dt * 3;
    if (l.hintTimer > 0) {
      l.hintTimer -= dt;
    } else {
      // Gently orbit Arin's trailing shoulder, or drift slightly toward unread nearby lore
      let tx = this.player.x + this.player.w * 0.5 - this.player.facing * 28;
      let ty = this.player.y - 12 + Math.sin(this.time * 3.1) * 7;

      for (const lore of this.chapter.loreTablets) {
        if (!this.readLoreIds.has(lore.id) && Math.hypot(lore.x - this.player.x, lore.y - this.player.y) < 160) {
          tx = lore.x;
          ty = lore.y - 54;
          break;
        }
      }
      l.targetX = tx;
      l.targetY = ty;
    }

    l.x += (l.targetX - l.x) * Math.min(1, dt * 4.5);
    l.y += (l.targetY - l.y) * Math.min(1, dt * 4.5);

    if (Math.random() < 0.22) {
      this.particles.push({
        x: l.x + (Math.random() - 0.5) * 6,
        y: l.y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 14,
        vy: -10 - Math.random() * 14,
        life: 0.4,
        maxLife: 0.4,
        size: 1.8,
        color: '#fef08a',
      });
    }
  }

  private damagePlayer(amount: number, fellInChasm: boolean): void {
    if (!fellInChasm && this.player.invulnTimer > 0) return;

    this.player.health = Math.max(0, this.player.health - amount);
    this.player.invulnTimer = 1.25;
    this.player.hurtFlash = 0.25;
    this.hitstopTimer = 0.055;
    this.addShake(9);
    audio.playPlayerHurt();
    this.spawnBurst(this.player.x + 13, this.player.y + 22, 18, '#fb7185', 160);

    if (this.player.health <= 0) {
      this.emitHud();
      this.callbacks.onGameOver();
      return;
    }

    if (fellInChasm) {
      this.player.x = this.spawnPoint.x;
      this.player.y = this.spawnPoint.y;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.shadowSolidActive = false;
    }
    this.emitHud();
  }

  private render(): void {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w <= 0 || h <= 0) return;

    const shakeX = this.shakeMag > 0.2 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const shakeY = this.shakeMag > 0.2 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;

    const renderState: RenderState = {
      chapter: this.chapter,
      time: this.time,
      cameraX: this.cameraX,
      cameraY: this.cameraY,
      shakeX,
      shakeY,
      player: this.player,
      lumi: this.lumi,
      braziers: this.braziers,
      mirrors: this.mirrors,
      receptors: this.receptors,
      crates: this.crates,
      switches: this.switches,
      gates: this.gates,
      enemies: this.enemies,
      shockwaves: this.shockwaves,
      beams: this.beams,
      activeShadowRects: this.computeActiveShadowRects(),
      collectedIds: this.collectedIds,
      checkpointActivatedIds: this.checkpointActivatedIds,
      readLoreIds: this.readLoreIds,
      particles: this.particles,
      ambientMotes: this.ambientMotes,
      goalClaimed: this.goalClaimed,
    };

    renderGameFrame(this.ctx, w, h, renderState);
  }

  private emitHud(): void {
    const energyOrbs = this.chapter.collectibles.filter((c) => c.kind === 'energy');
    const collectedOrbs = energyOrbs.filter((c) => this.collectedIds.has(c.id)).length;
    const warden = this.enemies.find((e) => e.variant === 'warden' && e.state !== 'DEAD');

    this.callbacks.onHudUpdate({
      chapterIndex: this.chapter.index,
      chapterTitle: `${this.chapter.numberLabel} · ${this.chapter.title}`,
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      energy: Math.round(this.player.energy),
      maxEnergy: this.player.maxEnergy,
      shadowSolidActive: this.player.shadowSolidActive,
      lightFocusActive: this.player.lightFocusActive,
      orbsCollected: collectedOrbs,
      orbsTotal: energyOrbs.length,
      crystalsCollected: this.chapter.index + (this.goalClaimed ? 1 : 0),
      loreCollected: this.readLoreIds.size,
      loreTotal: this.chapter.loreTablets.length,
      elapsedSeconds: Math.floor(this.elapsedSeconds),
      interactPrompt: this.interactPrompt,
      dialogue: this.dialogue ? { ...this.dialogue } : null,
      bossHealth: warden ? Math.ceil(warden.hp) : null,
      bossMaxHealth: warden ? warden.maxHp : null,
      bossShielded: warden ? warden.shieldHp > 0 : false,
      checkpointNotice: this.checkpointNotice,
    });
  }
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
