import { ChapterDef } from './types';

export const CHAPTERS: ChapterDef[] = [
  // =========================================================================
  // CHAPTER 1: FORGOTTEN VILLAGE
  // =========================================================================
  {
    index: 0,
    numberLabel: 'Chapter I',
    title: 'Forgotten Village',
    subtitle: 'Where the Last Lantern Woke',
    biome: 'VILLAGE',
    worldWidth: 3180,
    worldHeight: 760,
    spawn: { x: 110, y: 550 },
    ambientDarkness: 0.62,
    introDialogue: {
      speaker: 'Lumi',
      text: 'Arin, the lantern remembers how to weave shadows. Hold steady — Lyra passed through this village before the fog closed in.',
    },
    completionDialogue: {
      speaker: 'Lumi',
      text: 'The First Crystal answers your lantern! Four more lie deeper within the darkened realm. The Silent Forest awaits beyond the gate.',
    },
    hintPoints: [
      { x: 540, y: 560, text: 'Press Shift (or Left-Click) near the Shadow Obelisk to solidify its shadow into a bridge.' },
      { x: 1120, y: 540, text: 'Press E beside the unlit Brazier (or shine Focused Light with F) to cast shadow stairs up the tower wall.' },
      { x: 1850, y: 540, text: 'Push the stone crate onto the floor switch to open the Sanctuary Gate. Hold F to burn the Shadow Walker with focused light.' },
      { x: 2920, y: 520, text: 'Solidify the wellspring shadow bridge with Shift and claim the Azure Crystal of Dawn.' },
    ],
    platforms: [
      // Starting hamlet terrace
      { id: 'v_p1', x: 0, y: 620, w: 500, h: 160, kind: 'stone' },
      // Left boundary wall
      { id: 'v_wall_l', x: -40, y: 0, w: 40, h: 760, kind: 'ruin' },
      // Second plaza after Puzzle 1 chasm (gap 500..770 = 270px)
      { id: 'v_p2', x: 770, y: 620, w: 590, h: 160, kind: 'stone' },
      // Tower wall & upper parapet (Puzzle 2: y=440, 180px above floor)
      { id: 'v_tower_base', x: 1360, y: 440, w: 260, h: 340, kind: 'ruin' },
      // Lower courtyard after tower (Puzzle 3)
      { id: 'v_p3', x: 1620, y: 620, w: 940, h: 160, kind: 'stone' },
      // Elevated optional bypass platform in Puzzle 3
      { id: 'v_ledge_mid', x: 2040, y: 495, w: 150, h: 22, kind: 'bridge', oneWay: true },
      // Gate ceiling arch above gate at x=2490
      { id: 'v_gate_arch', x: 2480, y: 310, w: 56, h: 180, kind: 'ruin' },
      // Sanctuary terrace after gate (chasm 2630..2860 = 230px)
      { id: 'v_p4', x: 2560, y: 620, w: 120, h: 160, kind: 'stone' },
      { id: 'v_p5', x: 2900, y: 620, w: 300, h: 160, kind: 'crystal_floor' },
      // Right boundary wall
      { id: 'v_wall_r', x: 3180, y: 0, w: 40, h: 760, kind: 'ruin' },
    ],
    shadowProjectors: [
      // Puzzle 1: Shadow Bridge across village ravine
      {
        id: 'v_sp1',
        anchorX: 455,
        anchorY: 562,
        anchorW: 26,
        anchorH: 58,
        platform: { x: 500, y: 620, w: 270, h: 20 },
        shape: 'bridge',
        alwaysLit: true,
        label: 'Shadow Bridge',
      },
      // Puzzle 2: Brazier-powered Shadow Stairs up the tower wall
      {
        id: 'v_sp2a',
        anchorX: 1235,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1170, y: 550, w: 110, h: 18 },
        shape: 'stairs',
        linkedLightId: 'v_braz2',
      },
      {
        id: 'v_sp2b',
        anchorX: 1315,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1255, y: 482, w: 105, h: 18 },
        shape: 'stairs',
        linkedLightId: 'v_braz2',
      },
      // Puzzle 4 (Finale): Wellspring Shadow Bridge
      {
        id: 'v_sp3',
        anchorX: 2630,
        anchorY: 562,
        anchorW: 26,
        anchorH: 58,
        platform: { x: 2680, y: 620, w: 220, h: 20 },
        shape: 'bridge',
        alwaysLit: true,
      },
    ],
    braziers: [
      { id: 'v_braz1', x: 370, y: 620, radius: 190, lit: true },
      { id: 'v_braz2', x: 1070, y: 620, radius: 220, lit: false, ignitable: true },
      { id: 'v_braz3', x: 1690, y: 620, radius: 180, lit: true },
      { id: 'v_braz4', x: 2610, y: 620, radius: 190, lit: true },
    ],
    lightEmitters: [],
    mirrors: [],
    receptors: [],
    crates: [
      { id: 'v_crate1', x: 1740, y: 574, w: 44, h: 44, castsShadowStep: true },
    ],
    switches: [
      { id: 'v_sw1', x: 1940, y: 612, w: 58, targetGateId: 'v_gate1', stayOpen: true },
    ],
    gates: [
      { id: 'v_gate1', x: 2492, y: 490, w: 32, h: 130, openOffsetY: -128 },
    ],
    collectibles: [
      { id: 'v_orb1', x: 280, y: 575, kind: 'energy', amount: 30 },
      { id: 'v_orb2', x: 635, y: 570, kind: 'energy', amount: 30 },
      { id: 'v_orb3', x: 1215, y: 510, kind: 'energy', amount: 30 },
      { id: 'v_orb4', x: 1490, y: 395, kind: 'energy', amount: 35 },
      { id: 'v_orb5', x: 2115, y: 452, kind: 'energy', amount: 35 },
      { id: 'v_orb6', x: 2790, y: 565, kind: 'energy', amount: 35 },
    ],
    checkpoints: [
      { id: 'v_cp1', x: 860, y: 620 },
      { id: 'v_cp2', x: 1665, y: 620 },
    ],
    loreTablets: [
      {
        id: 'lore_v1',
        x: 220,
        y: 620,
        title: 'The Day the Sun Stilled',
        speaker: 'Ancient Inscription',
        text: 'When the Eclipse Core fractured, daylight drained from the stones in a single breath. Only lanterns forged of Dusk-Glass can still bind shadow into form.',
      },
      {
        id: 'lore_v2',
        x: 1510,
        y: 440,
        title: "Lyra's Ribbon",
        speaker: "Lyra's Journal",
        text: '"Arin — if you follow my tracks, do not fear the dark. The shadows remember the bridges that once stood here. I am heading toward the Silent Forest to trace the Core\'s pulse."',
      },
    ],
    enemies: [
      { id: 'v_en1', x: 2260, y: 574, patrolMinX: 2050, patrolMaxX: 2430, variant: 'walker' },
    ],
    goal: {
      x: 3040,
      y: 556,
      name: 'Crystal of Dawn',
      color: '#38bdf8',
    },
  },

  // =========================================================================
  // CHAPTER 2: SILENT FOREST
  // =========================================================================
  {
    index: 1,
    numberLabel: 'Chapter II',
    title: 'Silent Forest',
    subtitle: 'Mirrors Beneath the Petrified Canopy',
    biome: 'FOREST',
    worldWidth: 3420,
    worldHeight: 760,
    spawn: { x: 100, y: 550 },
    ambientDarkness: 0.72,
    introDialogue: {
      speaker: 'Lumi',
      text: 'Ancient Sun-Mirrors still stand among these petrified roots. Press E beside a mirror to turn its glass and redirect the light beams.',
    },
    completionDialogue: {
      speaker: 'Lumi',
      text: 'The Canopy Crystal resonates with warmth! Beneath these roots lies the Underground Temple — where the architects hid their true machinery.',
    },
    hintPoints: [
      { x: 640, y: 560, text: 'Press E beside the Ancient Mirror to angle the sunbeam upward-right into the Solar Receptor.' },
      { x: 1660, y: 540, text: 'Align both forest mirrors to bridge the beam across the hollow — or shine your own Focused Light (F) to banish the Shadow Walker.' },
      { x: 2560, y: 450, text: 'Ignite the Shrine Brazier, climb the shadow stairs with Shift, and rotate the upper mirror down toward the Receptor.' },
    ],
    platforms: [
      { id: 'f_wall_l', x: -40, y: 0, w: 40, h: 760, kind: 'ruin' },
      // Zone 1: Mirror introduction
      { id: 'f_p1', x: 0, y: 620, w: 1180, h: 160, kind: 'stone' },
      { id: 'f_gate1_arch', x: 1050, y: 310, w: 56, h: 180, kind: 'ruin' },
      // Zone 2: Bramble hollow with upper stone crossing & lower stalker pit
      { id: 'f_p2_l', x: 1180, y: 620, w: 220, h: 160, kind: 'stone' },
      // Hollow floor slightly sunken
      { id: 'f_p2_hollow', x: 1400, y: 650, w: 620, h: 130, kind: 'stone' },
      // Elevated canopy branch
      { id: 'f_branch1', x: 1480, y: 500, w: 180, h: 22, kind: 'bridge', oneWay: true },
      { id: 'f_branch2', x: 1820, y: 480, w: 170, h: 22, kind: 'bridge', oneWay: true },
      { id: 'f_p3', x: 2020, y: 620, w: 980, h: 160, kind: 'stone' },
      // High mirror perch in Zone 3
      { id: 'f_perch', x: 2470, y: 455, w: 210, h: 26, kind: 'ruin' },
      { id: 'f_gate2_arch', x: 2890, y: 310, w: 56, h: 180, kind: 'ruin' },
      // Finale grove
      { id: 'f_p4', x: 3000, y: 620, w: 440, h: 160, kind: 'crystal_floor' },
      { id: 'f_wall_r', x: 3420, y: 0, w: 40, h: 760, kind: 'ruin' },
    ],
    shadowProjectors: [
      // Bridge over hollow from left edge to branch
      {
        id: 'f_sp1',
        anchorX: 1345,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1385, y: 560, w: 110, h: 18 },
        shape: 'ledge',
        alwaysLit: true,
      },
      // Shadow bridge connecting canopy branches
      {
        id: 'f_sp2',
        anchorX: 1630,
        anchorY: 444,
        anchorW: 22,
        anchorH: 56,
        platform: { x: 1660, y: 492, w: 160, h: 18 },
        shape: 'bridge',
        alwaysLit: true,
      },
      // Zone 3: Brazier-powered stairs up to the high mirror perch
      {
        id: 'f_sp3a',
        anchorX: 2310,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 2270, y: 552, w: 110, h: 18 },
        shape: 'stairs',
        linkedLightId: 'f_braz3',
      },
      {
        id: 'f_sp3b',
        anchorX: 2410,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 2365, y: 490, w: 110, h: 18 },
        shape: 'stairs',
        linkedLightId: 'f_braz3',
      },
    ],
    braziers: [
      { id: 'f_braz1', x: 260, y: 620, radius: 190, lit: true },
      { id: 'f_braz2', x: 1240, y: 620, radius: 180, lit: true },
      { id: 'f_braz3', x: 2180, y: 620, radius: 220, lit: false, ignitable: true },
      { id: 'f_braz4', x: 3080, y: 620, radius: 200, lit: true },
    ],
    lightEmitters: [
      // Zone 1 emitter shooting right into mirror 1
      { id: 'f_em1', x: 420, y: 565, angleDeg: 0, active: true },
      // Zone 3 emitter on left pillar shooting right at y=410 toward perch mirror
      { id: 'f_em2', x: 2140, y: 410, angleDeg: 0, active: true },
    ],
    mirrors: [
      // Zone 1: beam comes from left (0 deg). To reflect to receptor at (930, 440) from (720, 565) -> vector (210, -125) ~ -31 deg.
      // Mirror normal at -105 deg reflects horizontal right beam upward-right! Let's give intuitive preset normals.
      {
        id: 'f_mir1',
        x: 720,
        y: 565,
        angleDeg: -135, // starts reflecting straight up (-90)
        rotatable: true,
        presetAngles: [-135, -112.5, -105, -67.5],
      },
      // Zone 3: beam comes from left at y=410 to mirror at (2570, 410). Receptor is at (2760, 565) -> vector (190, 155) ~ +39 deg.
      {
        id: 'f_mir2',
        x: 2570,
        y: 410,
        angleDeg: 135, // starts reflecting straight down
        rotatable: true,
        presetAngles: [135, 112.5, 108, 67.5],
      },
    ],
    receptors: [
      { id: 'f_rec1', x: 925, y: 446, targetGateId: 'f_gate1', chargeNeeded: 0.45, latches: true },
      { id: 'f_rec2', x: 2765, y: 565, targetGateId: 'f_gate2', chargeNeeded: 0.5, latches: true },
    ],
    crates: [],
    switches: [],
    gates: [
      { id: 'f_gate1', x: 1062, y: 490, w: 32, h: 130, openOffsetY: -128 },
      { id: 'f_gate2', x: 2902, y: 490, w: 32, h: 130, openOffsetY: -128 },
    ],
    collectibles: [
      { id: 'f_orb1', x: 560, y: 570, kind: 'energy', amount: 30 },
      { id: 'f_orb2', x: 925, y: 570, kind: 'energy', amount: 30 },
      { id: 'f_orb3', x: 1560, y: 455, kind: 'energy', amount: 35 },
      { id: 'f_orb4', x: 1740, y: 440, kind: 'energy', amount: 35 },
      { id: 'f_orb5', x: 2320, y: 510, kind: 'energy', amount: 35 },
      { id: 'f_orb6', x: 2640, y: 410, kind: 'health', amount: 1 },
    ],
    checkpoints: [
      { id: 'f_cp1', x: 1210, y: 620 },
      { id: 'f_cp2', x: 2080, y: 620 },
    ],
    loreTablets: [
      {
        id: 'lore_f1',
        x: 310,
        y: 620,
        title: 'Whispering Bark',
        speaker: 'Ancient Inscription',
        text: 'Shadow Walkers were once watchmen of the groves. Stripped of dawn, they hunger for any stray spark — yet pure focused light unravels their borrowed skin.',
      },
      {
        id: 'lore_f2',
        x: 1910,
        y: 480,
        title: "Lyra's Compass",
        speaker: "Lyra's Journal",
        text: '"The trees lean toward the Underground Temple as if listening. Something beneath the stone is singing in my voice. Arin, guard your lantern\'s flame."',
      },
    ],
    enemies: [
      { id: 'f_en1', x: 1680, y: 604, patrolMinX: 1450, patrolMaxX: 1960, variant: 'walker' },
      { id: 'f_en2', x: 2660, y: 574, patrolMinX: 2380, patrolMaxX: 2820, variant: 'stalker' },
    ],
    goal: {
      x: 3260,
      y: 556,
      name: 'Crystal of the Canopy',
      color: '#34d399',
    },
  },

  // =========================================================================
  // CHAPTER 3: UNDERGROUND TEMPLE
  // =========================================================================
  {
    index: 2,
    numberLabel: 'Chapter III',
    title: 'Underground Temple',
    subtitle: 'Vaults of the Prism Architects',
    biome: 'TEMPLE',
    worldWidth: 3480,
    worldHeight: 760,
    spawn: { x: 100, y: 550 },
    ambientDarkness: 0.76,
    introDialogue: {
      speaker: 'Lumi',
      text: 'The Temple locks require weight and radiance together. Remember: crates can cross your solidified shadow bridges too!',
    },
    completionDialogue: {
      speaker: 'Lumi',
      text: 'Three crystals gathered. Ahead rises the Lost City — the heart of the civilization that built the Eclipse Core.',
    },
    hintPoints: [
      { x: 640, y: 560, text: 'Solidify the Shadow Bridge with Shift, then push the stone crate across it onto the Pressure Switch.' },
      { x: 1640, y: 540, text: 'Aim Mirror 1 straight up to Mirror 2, then turn Mirror 2 right into the upper Solar Receptor.' },
      { x: 2650, y: 540, text: 'The Vault Gate needs BOTH signals: push the lower crate onto the switch AND charge the upper receptor with Focused Light (F) or the mirror.' },
    ],
    platforms: [
      { id: 't_wall_l', x: -40, y: 0, w: 40, h: 760, kind: 'ruin' },
      // Zone 1: Crate over Shadow Bridge puzzle (chasm 460..700 = 240px)
      { id: 't_p1', x: 0, y: 620, w: 460, h: 160, kind: 'stone' },
      { id: 't_p2', x: 700, y: 620, w: 540, h: 160, kind: 'stone' },
      { id: 't_gate1_arch', x: 1080, y: 310, w: 56, h: 180, kind: 'ruin' },
      // Zone 2: Two-mirror vertical relay
      { id: 't_p3', x: 1240, y: 620, w: 940, h: 160, kind: 'stone' },
      { id: 't_upper2', x: 1470, y: 455, w: 280, h: 24, kind: 'ruin' },
      { id: 't_gate2_arch', x: 2050, y: 310, w: 56, h: 180, kind: 'ruin' },
      // Zone 3: Dual-signal vault chamber
      { id: 't_p4', x: 2180, y: 620, w: 860, h: 160, kind: 'stone' },
      { id: 't_upper3', x: 2560, y: 455, w: 280, h: 24, kind: 'ruin' },
      { id: 't_gate3_arch', x: 2910, y: 310, w: 56, h: 180, kind: 'ruin' },
      // Finale sanctum
      { id: 't_p5', x: 3040, y: 620, w: 460, h: 160, kind: 'crystal_floor' },
      { id: 't_wall_r', x: 3480, y: 0, w: 40, h: 760, kind: 'ruin' },
    ],
    shadowProjectors: [
      // Zone 1 bridge for crate
      {
        id: 't_sp1',
        anchorX: 420,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 460, y: 620, w: 240, h: 20 },
        shape: 'bridge',
        alwaysLit: true,
      },
      // Zone 2 stairs to upper mirror
      {
        id: 't_sp2a',
        anchorX: 1320,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1280, y: 550, w: 110, h: 18 },
        shape: 'stairs',
        alwaysLit: true,
      },
      {
        id: 't_sp2b',
        anchorX: 1410,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1375, y: 488, w: 105, h: 18 },
        shape: 'stairs',
        alwaysLit: true,
      },
      // Zone 3 brazier stairs to upper receptor/mirror ledge
      {
        id: 't_sp3a',
        anchorX: 2410,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 2375, y: 550, w: 110, h: 18 },
        shape: 'stairs',
        linkedLightId: 't_braz3',
      },
      {
        id: 't_sp3b',
        anchorX: 2505,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 2465, y: 488, w: 105, h: 18 },
        shape: 'stairs',
        linkedLightId: 't_braz3',
      },
    ],
    braziers: [
      { id: 't_braz1', x: 230, y: 620, radius: 190, lit: true },
      { id: 't_braz2', x: 1280, y: 620, radius: 190, lit: true },
      { id: 't_braz3', x: 2290, y: 620, radius: 220, lit: false, ignitable: true },
      { id: 't_braz4', x: 3120, y: 620, radius: 200, lit: true },
    ],
    lightEmitters: [
      // Zone 2: Emitter at (1330, 565) shoots right to Mirror 1 at (1600, 565)
      { id: 't_em1', x: 1330, y: 565, angleDeg: 0, active: true },
    ],
    mirrors: [
      // Mirror 1 at (1600, 565): normal -135 deg reflects rightward beam straight UP (-90 deg) to Mirror 2 at (1600, 405)
      {
        id: 't_mir1',
        x: 1600,
        y: 565,
        angleDeg: -112.5,
        rotatable: true,
        presetAngles: [-135, -112.5, -67.5, -45],
      },
      // Mirror 2 at (1600, 405): normal +45 deg reflects upward beam (-90 deg) straight RIGHT (0 deg) to Receptor at (1975, 405)
      {
        id: 't_mir2',
        x: 1600,
        y: 405,
        angleDeg: 135,
        rotatable: true,
        presetAngles: [45, 90, 135, 22.5],
      },
    ],
    receptors: [
      { id: 't_rec1', x: 1975, y: 405, targetGateId: 't_gate2', chargeNeeded: 0.45, latches: true },
      // Zone 3 upper receptor charged directly by Arin's Focused Light from upper3 platform
      { id: 't_rec2', x: 2810, y: 405, targetGateId: 't_gate3', chargeNeeded: 0.6, latches: true },
    ],
    crates: [
      { id: 't_crate1', x: 320, y: 574, w: 44, h: 44, castsShadowStep: true },
      { id: 't_crate2', x: 2340, y: 574, w: 44, h: 44, castsShadowStep: true },
    ],
    switches: [
      { id: 't_sw1', x: 860, y: 612, w: 60, targetGateId: 't_gate1', stayOpen: true },
      { id: 't_sw2', x: 2660, y: 612, w: 60, targetGateId: 't_gate3', stayOpen: true },
    ],
    gates: [
      { id: 't_gate1', x: 1092, y: 490, w: 32, h: 130, openOffsetY: -128 },
      { id: 't_gate2', x: 2062, y: 490, w: 32, h: 130, openOffsetY: -128 },
      { id: 't_gate3', x: 2922, y: 490, w: 32, h: 130, openOffsetY: -128, requiredSignals: 2 },
    ],
    collectibles: [
      { id: 't_orb1', x: 580, y: 570, kind: 'energy', amount: 35 },
      { id: 't_orb2', x: 960, y: 570, kind: 'energy', amount: 30 },
      { id: 't_orb3', x: 1680, y: 410, kind: 'energy', amount: 35 },
      { id: 't_orb4', x: 1860, y: 570, kind: 'energy', amount: 35 },
      { id: 't_orb5', x: 2650, y: 410, kind: 'energy', amount: 40 },
      { id: 't_orb6', x: 2800, y: 570, kind: 'health', amount: 1 },
    ],
    checkpoints: [
      { id: 't_cp1', x: 1200, y: 620 },
      { id: 't_cp2', x: 2210, y: 620 },
    ],
    loreTablets: [
      {
        id: 'lore_t1',
        x: 780,
        y: 620,
        title: 'Treatise of the Five Shards',
        speaker: 'Ancient Inscription',
        text: 'Five prisms balanced the Eclipse Core: Dawn, Canopy, Deep, Spire, and Heart. When greed cracked the casing, the Core drank the sun to keep itself alive.',
      },
      {
        id: 'lore_t2',
        x: 2600,
        y: 455,
        title: 'Echoes in the Lantern',
        speaker: 'Arin',
        text: '"Lumi... every time we open one of these vaults, your glow flickers in the exact rhythm Lyra used to hum. How long have you been waiting down here?"',
      },
    ],
    enemies: [
      { id: 't_en1', x: 1820, y: 574, patrolMinX: 1640, patrolMaxX: 2010, variant: 'stalker' },
      { id: 't_en2', x: 2770, y: 574, patrolMinX: 2560, patrolMaxX: 2875, variant: 'walker' },
    ],
    goal: {
      x: 3320,
      y: 556,
      name: 'Crystal of the Deep',
      color: '#60a5fa',
    },
  },

  // =========================================================================
  // CHAPTER 4: LOST CITY
  // =========================================================================
  {
    index: 3,
    numberLabel: 'Chapter IV',
    title: 'Lost City',
    subtitle: 'Spires of the Eclipsed Citadel',
    biome: 'CITY',
    worldWidth: 3640,
    worldHeight: 760,
    spawn: { x: 100, y: 550 },
    ambientDarkness: 0.78,
    introDialogue: {
      speaker: 'Lumi',
      text: 'The viaducts are shattered and stronger Shadow Stalkers prowl the plazas. Keep your lantern charged — the Eclipse Core looms just beyond the Spire.',
    },
    completionDialogue: {
      speaker: 'Lumi',
      text: 'Four crystals blazing in unison... Arin, my memories are returning. Beyond this archway lies the Eclipse Core — and the truth of what happened to Lyra.',
    },
    hintPoints: [
      { x: 640, y: 540, text: 'Channel Shift across the shattered aqueduct pillars to form chained shadow bridges.' },
      { x: 1850, y: 450, text: 'Climb to the citadel balcony, then rotate the Mirror to send the rooftop sunbeam down into the Plaza Receptor.' },
      { x: 2800, y: 540, text: 'Banish the Clocktower Stalkers with Focused Light (F), ignite the brazier, and push the crate onto the final switch.' },
    ],
    platforms: [
      { id: 'c_wall_l', x: -40, y: 0, w: 40, h: 760, kind: 'ruin' },
      // Zone 1: Chained Aqueduct Pillars
      { id: 'c_p1', x: 0, y: 620, w: 380, h: 160, kind: 'stone' },
      { id: 'c_pil1', x: 600, y: 575, w: 120, h: 205, kind: 'ruin' },
      { id: 'c_pil2', x: 940, y: 530, w: 130, h: 250, kind: 'ruin' },
      // Zone 2: Citadel Rooftop & Sunken Plaza
      { id: 'c_p2', x: 1280, y: 620, w: 1020, h: 160, kind: 'stone' },
      { id: 'c_balcony', x: 1620, y: 445, w: 320, h: 26, kind: 'ruin' },
      { id: 'c_gate1_arch', x: 2180, y: 310, w: 56, h: 180, kind: 'ruin' },
      // Zone 3: Clocktower Courtyard
      { id: 'c_p3', x: 2300, y: 620, w: 880, h: 160, kind: 'stone' },
      { id: 'c_tower_step', x: 2740, y: 480, w: 220, h: 24, kind: 'bridge', oneWay: true },
      { id: 'c_gate2_arch', x: 3060, y: 310, w: 56, h: 180, kind: 'ruin' },
      // Finale Spire Plaza
      { id: 'c_p4', x: 3180, y: 620, w: 480, h: 160, kind: 'crystal_floor' },
      { id: 'c_wall_r', x: 3640, y: 0, w: 40, h: 760, kind: 'ruin' },
    ],
    shadowProjectors: [
      // Viaduct Bridge 1 (380..600)
      {
        id: 'c_sp1',
        anchorX: 345,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 380, y: 600, w: 220, h: 18 },
        shape: 'bridge',
        alwaysLit: true,
      },
      // Viaduct Bridge 2 (720..940)
      {
        id: 'c_sp2',
        anchorX: 688,
        anchorY: 517,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 720, y: 554, w: 220, h: 18 },
        shape: 'bridge',
        alwaysLit: true,
      },
      // Viaduct Bridge 3 (1070..1280)
      {
        id: 'c_sp3',
        anchorX: 1038,
        anchorY: 472,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1070, y: 554, w: 210, h: 18 },
        shape: 'bridge',
        alwaysLit: true,
      },
      // Stairs up to Citadel Balcony
      {
        id: 'c_sp4a',
        anchorX: 1470,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1440, y: 550, w: 110, h: 18 },
        shape: 'stairs',
        linkedLightId: 'c_braz2',
      },
      {
        id: 'c_sp4b',
        anchorX: 1560,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1525, y: 486, w: 105, h: 18 },
        shape: 'stairs',
        linkedLightId: 'c_braz2',
      },
    ],
    braziers: [
      { id: 'c_braz1', x: 250, y: 620, radius: 190, lit: true },
      { id: 'c_braz2', x: 1380, y: 620, radius: 220, lit: false, ignitable: true },
      { id: 'c_braz3', x: 2380, y: 620, radius: 200, lit: true },
      { id: 'c_braz4', x: 3260, y: 620, radius: 210, lit: true },
    ],
    lightEmitters: [
      // Balcony emitter shooting right at y=400 into balcony mirror
      { id: 'c_em1', x: 1645, y: 400, angleDeg: 0, active: true },
    ],
    mirrors: [
      // Mirror at (1870, 400): receptor at (2085, 565) -> vector (215, 165) ~ +37.5 deg
      {
        id: 'c_mir1',
        x: 1870,
        y: 400,
        angleDeg: 135,
        rotatable: true,
        presetAngles: [135, 112.5, 108.5, 67.5],
      },
    ],
    receptors: [
      { id: 'c_rec1', x: 2085, y: 565, targetGateId: 'c_gate1', chargeNeeded: 0.45, latches: true },
      { id: 'c_rec2', x: 3005, y: 440, targetGateId: 'c_gate2', chargeNeeded: 0.55, latches: true },
    ],
    crates: [
      { id: 'c_crate1', x: 2500, y: 574, w: 44, h: 44, castsShadowStep: true },
    ],
    switches: [
      { id: 'c_sw1', x: 2880, y: 612, w: 60, targetGateId: 'c_gate2', stayOpen: true },
    ],
    gates: [
      { id: 'c_gate1', x: 2192, y: 490, w: 32, h: 130, openOffsetY: -128 },
      { id: 'c_gate2', x: 3072, y: 490, w: 32, h: 130, openOffsetY: -128, requiredSignals: 2 },
    ],
    collectibles: [
      { id: 'c_orb1', x: 490, y: 550, kind: 'energy', amount: 35 },
      { id: 'c_orb2', x: 830, y: 505, kind: 'energy', amount: 35 },
      { id: 'c_orb3', x: 1175, y: 505, kind: 'energy', amount: 35 },
      { id: 'c_orb4', x: 1760, y: 400, kind: 'energy', amount: 35 },
      { id: 'c_orb5', x: 2450, y: 570, kind: 'health', amount: 1 },
      { id: 'c_orb6', x: 2840, y: 435, kind: 'energy', amount: 40 },
    ],
    checkpoints: [
      { id: 'c_cp1', x: 1320, y: 620 },
      { id: 'c_cp2', x: 2340, y: 620 },
    ],
    loreTablets: [
      {
        id: 'lore_c1',
        x: 655,
        y: 575,
        title: 'Decree of the High Artificer',
        speaker: 'Ancient Inscription',
        text: 'We did not lose the sun to calamity — we caged it inside the Core so winter would never touch our towers. When the cage cracked, our shadows turned against their masters.',
      },
      {
        id: 'lore_c2',
        x: 2420,
        y: 620,
        title: "Lyra's Final Entry",
        speaker: "Lyra's Journal",
        text: '"The Core is breaking again. If the darkness escapes the city walls, our valley will fall too. I have bound half my light to an ancient lantern so someone brave can finish what I began..."',
      },
    ],
    enemies: [
      { id: 'c_en1', x: 1920, y: 574, patrolMinX: 1620, patrolMaxX: 2130, variant: 'stalker' },
      { id: 'c_en2', x: 2760, y: 574, patrolMinX: 2560, patrolMaxX: 2990, variant: 'stalker' },
    ],
    goal: {
      x: 3460,
      y: 556,
      name: 'Crystal of the Spire',
      color: '#a78bfa',
    },
  },

  // =========================================================================
  // CHAPTER 5: ECLIPSE CORE (FINALE & BOSS ARENA)
  // =========================================================================
  {
    index: 4,
    numberLabel: 'Chapter V',
    title: 'Eclipse Core',
    subtitle: 'Heart of the Shattered Sun',
    biome: 'CORE',
    worldWidth: 2180,
    worldHeight: 760,
    spawn: { x: 120, y: 550 },
    ambientDarkness: 0.7,
    introDialogue: {
      speaker: 'Lumi',
      text: 'Arin... I remember now. I am the echo Lyra poured into the lantern! Break the Umbral Warden\'s shield with the Prism Mirrors and Focused Light (F), then reach the Eclipse Core!',
    },
    completionDialogue: {
      speaker: 'Lumi',
      text: 'The Warden has fallen and all five Crystals are united! Step forward, Arin — the fate of the city and my spirit rests in your hands.',
    },
    hintPoints: [
      { x: 640, y: 440, text: 'Solidify the Shadow Bridges (Shift) to reach the balconies and aim the Prism Mirrors down into the arena — or burn the Warden\'s shield with Focused Light (F)!' },
      { x: 1120, y: 550, text: 'When the Warden\'s shield shatters, blast its exposed core with Focused Light (F) while dodging its lunges!' },
      { x: 1860, y: 540, text: 'With the Warden banished, the Core Gate opens. Approach the Heart of the Eclipse to decide the city\'s fate.' },
    ],
    platforms: [
      { id: 'e_wall_l', x: -40, y: 0, w: 40, h: 760, kind: 'ruin' },
      // Entrance + Main Boss Cathedral Floor
      { id: 'e_floor', x: 0, y: 620, w: 2200, h: 160, kind: 'crystal_floor' },
      // Left Prism Balcony
      { id: 'e_balc_l', x: 460, y: 455, w: 240, h: 24, kind: 'ruin', oneWay: true },
      // Center Upper Vantage
      { id: 'e_balc_m', x: 960, y: 410, w: 260, h: 24, kind: 'bridge', oneWay: true },
      // Right Prism Balcony
      { id: 'e_balc_r', x: 1420, y: 455, w: 240, h: 24, kind: 'ruin', oneWay: true },
      // Boss exit seal arch
      { id: 'e_gate_arch', x: 1750, y: 310, w: 56, h: 180, kind: 'ruin' },
      { id: 'e_wall_r', x: 2180, y: 0, w: 40, h: 760, kind: 'ruin' },
    ],
    shadowProjectors: [
      // Left balcony ascent
      {
        id: 'e_sp1',
        anchorX: 350,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 325, y: 538, w: 130, h: 18 },
        shape: 'stairs',
        alwaysLit: true,
      },
      // Bridge from left balcony to center vantage
      {
        id: 'e_sp2',
        anchorX: 685,
        anchorY: 398,
        anchorW: 22,
        anchorH: 57,
        platform: { x: 720, y: 440, w: 220, h: 18 },
        shape: 'bridge',
        alwaysLit: true,
      },
      // Bridge from center vantage to right balcony
      {
        id: 'e_sp3',
        anchorX: 1200,
        anchorY: 354,
        anchorW: 22,
        anchorH: 56,
        platform: { x: 1235, y: 440, w: 175, h: 18 },
        shape: 'bridge',
        alwaysLit: true,
      },
      // Right balcony descent/ascent
      {
        id: 'e_sp4',
        anchorX: 1680,
        anchorY: 562,
        anchorW: 24,
        anchorH: 58,
        platform: { x: 1595, y: 538, w: 125, h: 18 },
        shape: 'stairs',
        alwaysLit: true,
      },
    ],
    braziers: [
      { id: 'e_braz1', x: 210, y: 620, radius: 220, lit: true },
      { id: 'e_braz2', x: 1090, y: 620, radius: 250, lit: true },
      { id: 'e_braz3', x: 1920, y: 620, radius: 250, lit: true },
    ],
    lightEmitters: [
      // Left wall prism emitter feeding Left Mirror
      { id: 'e_em_l', x: 475, y: 410, angleDeg: 0, active: true },
      // Right wall prism emitter feeding Right Mirror
      { id: 'e_em_r', x: 1645, y: 410, angleDeg: 180, active: true },
    ],
    mirrors: [
      // Left Prism Mirror aims down-right across the arena center
      {
        id: 'e_mir_l',
        x: 620,
        y: 410,
        angleDeg: 135,
        rotatable: true,
        presetAngles: [135, 112.5, 102, 90],
      },
      // Right Prism Mirror aims down-left across the arena center
      {
        id: 'e_mir_r',
        x: 1500,
        y: 410,
        angleDeg: 45,
        rotatable: true,
        presetAngles: [45, 67.5, 78, 90],
      },
    ],
    receptors: [],
    crates: [],
    switches: [],
    // Gate unlocks automatically when the Umbral Warden is defeated!
    gates: [
      { id: 'e_boss_gate', x: 1762, y: 490, w: 32, h: 130, openOffsetY: -128, requiredSignals: 99 },
    ],
    collectibles: [
      { id: 'e_orb1', x: 390, y: 495, kind: 'energy', amount: 40 },
      { id: 'e_orb2', x: 830, y: 395, kind: 'energy', amount: 40 },
      { id: 'e_orb3', x: 1090, y: 365, kind: 'health', amount: 1 },
      { id: 'e_orb4', x: 1320, y: 395, kind: 'energy', amount: 40 },
      { id: 'e_orb5', x: 1650, y: 495, kind: 'energy', amount: 40 },
      { id: 'e_orb6', x: 760, y: 575, kind: 'energy', amount: 40 },
      { id: 'e_orb7', x: 1380, y: 575, kind: 'energy', amount: 40 },
    ],
    checkpoints: [
      { id: 'e_cp1', x: 240, y: 620 },
    ],
    loreTablets: [
      {
        id: 'lore_e1',
        x: 180,
        y: 620,
        title: 'The Truth of the Core',
        speaker: 'Lumi',
        text: '"Forgive me for hiding it, Arin. When I sealed the rift, my body became trapped inside the Core\'s prism while my spark took wing as Lumi. Together we can finally end this eclipse."',
      },
    ],
    enemies: [
      { id: 'e_warden', x: 1120, y: 540, patrolMinX: 520, patrolMaxX: 1620, variant: 'warden' },
    ],
    goal: {
      x: 1995,
      y: 546,
      name: 'Heart of the Eclipse',
      color: '#fbbf24',
    },
  },
];
