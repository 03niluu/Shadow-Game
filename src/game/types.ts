export type GamePhase =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'CHAPTER_COMPLETE'
  | 'ENDING_CHOICE'
  | 'VICTORY'
  | 'GAME_OVER';

export type EndingType = 'RESTORE_SUN' | 'TWILIGHT_COVENANT';

export type BiomeType = 'VILLAGE' | 'FOREST' | 'TEMPLE' | 'CITY' | 'CORE';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlatformDef extends Rect {
  id: string;
  kind: 'stone' | 'ruin' | 'bridge' | 'crystal_floor' | 'hazard';
  oneWay?: boolean;
}

/**
 * A shadow-casting structure or ancient shadow-anchor.
 * When illuminated by a brazier, beam, or Arin's lantern, or when Arin channels
 * Shadow Solidification, it projects a physical Shadow Bridge / Stair / Platform.
 */
export interface ShadowProjectorDef {
  id: string;
  /** Position of the stone obelisk / shadow anchor */
  anchorX: number;
  anchorY: number;
  anchorW: number;
  anchorH: number;
  /** Resulting shadow platform rectangle when solidified */
  platform: Rect;
  /** Visual type: bridge, stairs, or floating ledge */
  shape: 'bridge' | 'stairs' | 'ledge';
  /** If true, always casts a dark shadow outline ready to be solidified; if false, requires a nearby brazier, crate, or lantern */
  alwaysLit?: boolean;
  /** Optional brazier or emitter ID that fuels this shadow */
  linkedLightId?: string;
  /** Optional hint label */
  label?: string;
}

export interface BrazierDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  lit: boolean;
  /** If true, Arin can toggle or ignite it with E or Focused Light */
  ignitable?: boolean;
}

export interface LightEmitterDef {
  id: string;
  x: number;
  y: number;
  angleDeg: number;
  active: boolean;
  color?: string;
}

export interface MirrorDef {
  id: string;
  x: number;
  y: number;
  /** Angle of the reflective surface normal in degrees (rotates in 45° or 22.5° steps) */
  angleDeg: number;
  rotatable: boolean;
  /** Optional discrete preset angles for intuitive puzzle snapping */
  presetAngles?: number[];
}

export interface ReceptorDef {
  id: string;
  x: number;
  y: number;
  targetGateId: string;
  chargeNeeded: number; // seconds of beam exposure to lock open (0 = instantaneous while lit, >0 = latches open once charged)
  latches?: boolean;
}

export interface CrateDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** If true, casts a movable shadow ledge beside it opposite the lantern/light when solidified */
  castsShadowStep?: boolean;
}

export interface PressureSwitchDef {
  id: string;
  x: number;
  y: number;
  w: number;
  targetGateId: string;
  stayOpen?: boolean;
}

export interface GateDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  openOffsetY: number;
  requiredSignals?: number; // how many switches/receptors must activate it (default 1)
}

export interface CollectibleDef {
  id: string;
  x: number;
  y: number;
  kind: 'energy' | 'health';
  amount: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface LoreTabletDef {
  id: string;
  x: number;
  y: number;
  title: string;
  speaker: 'Ancient Inscription' | 'Lyra\'s Journal' | 'Lumi' | 'Arin';
  text: string;
}

export interface EnemyDef {
  id: string;
  x: number;
  y: number;
  patrolMinX: number;
  patrolMaxX: number;
  variant: 'walker' | 'stalker' | 'warden';
}

export interface CrystalGoalDef {
  x: number;
  y: number;
  name: string;
  color: string;
}

export interface ChapterDef {
  index: number; // 0..4
  numberLabel: string;
  title: string;
  subtitle: string;
  biome: BiomeType;
  worldWidth: number;
  worldHeight: number;
  spawn: Vec2;
  ambientDarkness: number; // 0.35 - 0.85
  introDialogue: { speaker: string; text: string };
  completionDialogue: { speaker: string; text: string };
  hintPoints: { x: number; y: number; text: string }[];
  platforms: PlatformDef[];
  shadowProjectors: ShadowProjectorDef[];
  braziers: BrazierDef[];
  lightEmitters: LightEmitterDef[];
  mirrors: MirrorDef[];
  receptors: ReceptorDef[];
  crates: CrateDef[];
  switches: PressureSwitchDef[];
  gates: GateDef[];
  collectibles: CollectibleDef[];
  checkpoints: CheckpointDef[];
  loreTablets: LoreTabletDef[];
  enemies: EnemyDef[];
  goal: CrystalGoalDef;
}

export interface ActiveDialogue {
  speaker: string;
  title?: string;
  text: string;
  timer: number;
}

export interface HudSnapshot {
  chapterIndex: number;
  chapterTitle: string;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  shadowSolidActive: boolean;
  lightFocusActive: boolean;
  orbsCollected: number;
  orbsTotal: number;
  crystalsCollected: number;
  loreCollected: number;
  loreTotal: number;
  elapsedSeconds: number;
  interactPrompt: string | null;
  dialogue: ActiveDialogue | null;
  bossHealth: number | null;
  bossMaxHealth: number | null;
  bossShielded: boolean;
  checkpointNotice: string | null;
}

export interface GameSettings {
  muted: boolean;
  volume: number; // 0..1
  screenShake: boolean;
}

export interface SaveData {
  unlockedChapter: number; // 0..4
  completedChapters: number[];
  discoveredLoreIds: string[];
  bestChapterTimes: Record<number, number>;
  lastChapter: number;
  endingReached?: EndingType;
  settings: GameSettings;
}
