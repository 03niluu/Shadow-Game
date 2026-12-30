import { HelpCircle, Pause, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onHint: () => void;
  onToggleShadow: () => void;
}

export function GameHud({
  hud,
  muted,
  onPause,
  onToggleMute,
  onHint,
  onToggleShadow,
}: GameHudProps) {
  const energyPct = Math.max(0, Math.min(100, (hud.energy / hud.maxEnergy) * 100));
  const lanternModeLabel = hud.lightFocusActive
    ? 'Focus Beam'
    : hud.shadowSolidActive
      ? 'Shadows Solid'
      : 'Lantern Ready';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-6">
      {/* Top Perimeter Row */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Vitality & Lantern Energy */}
        <div className="bg-[#080c18]/86 border border-slate-700/55 rounded-xl px-4 py-3 min-w-[238px]">
          <div className="flex items-center justify-between gap-4 mb-2.5">
            <div className="flex items-center gap-1.5" aria-label={`Health ${hud.health} of ${hud.maxHealth}`}>
              {Array.from({ length: hud.maxHealth }).map((_, idx) => {
                const filled = idx < hud.health;
                return (
                  <svg key={idx} viewBox="0 0 20 20" className="w-4 h-4">
                    <path
                      d="M10 17.5l-1.3-1.2C4.1 12.2 1.5 9.8 1.5 6.8 1.5 4.3 3.4 2.5 5.8 2.5c1.4 0 2.8.7 3.7 1.8h1c.9-1.1 2.3-1.8 3.7-1.8 2.4 0 4.3 1.8 4.3 4.3 0 3-2.6 5.4-7.2 9.5L10 17.5z"
                      fill={filled ? '#fb7185' : '#1e293b'}
                      stroke={filled ? '#fda4af' : '#475569'}
                      strokeWidth="1.2"
                    />
                  </svg>
                );
              })}
            </div>
            <span className="text-xs font-mono-num text-slate-300">
              HP {hud.health}/{hud.maxHealth}
            </span>
          </div>

          {/* Lantern Energy Bar */}
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-amber-200/95 font-medium">{lanternModeLabel}</span>
            <span className="font-mono-num text-slate-300">
              {hud.energy}/{hud.maxEnergy}
            </span>
          </div>
          <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-700/60">
            <div
              className={`h-full transition-transform duration-100 origin-left ${
                hud.shadowSolidActive ? 'bg-violet-400' : 'bg-amber-400'
              }`}
              style={{ transform: `scaleX(${energyPct / 100})` }}
            />
          </div>

          {/* Quick clickable Shadow Toggle affordance for mouse/touch convenience */}
          <div className="pointer-events-auto mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleShadow();
              }}
              className={`px-2 py-1 rounded border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                hud.shadowSolidActive
                  ? 'bg-violet-500/25 border-violet-400/70 text-violet-100'
                  : 'bg-slate-900/70 border-slate-700/60 text-slate-300 hover:border-amber-400/50'
              }`}
            >
              Shift · {hud.shadowSolidActive ? 'Release Shadow' : 'Solidify Shadow'}
            </button>
            <span className="font-mono-num text-slate-400">F · Beam</span>
          </div>
        </div>

        {/* Top-Center: Boss Bar (only during Chapter 5 Boss) or Checkpoint Notice */}
        <div className="flex flex-col items-center gap-2 max-w-md w-full">
          {hud.bossHealth !== null && hud.bossMaxHealth !== null && (
            <div className="w-full bg-[#0a0816]/90 border border-violet-500/45 rounded-xl px-4 py-2.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-display font-semibold tracking-wider text-amber-200">
                  Umbral Warden
                </span>
                <span className="font-mono-num text-slate-300">
                  {hud.bossHealth}/{hud.bossMaxHealth} · {hud.bossShielded ? 'Shielded' : 'Exposed'}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-700/60">
                <div
                  className={`h-full transition-transform duration-100 origin-left ${
                    hud.bossShielded ? 'bg-violet-400' : 'bg-rose-400'
                  }`}
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, hud.bossHealth / hud.bossMaxHealth))})`,
                  }}
                />
              </div>
            </div>
          )}

          {hud.checkpointNotice && (
            <div className="bg-[#0a0f1e]/90 border border-amber-400/45 rounded-lg px-4 py-1.5 text-xs font-medium text-amber-200">
              {hud.checkpointNotice}
            </div>
          )}
        </div>

        {/* Top-Right: Chapter Info, Collectibles & Utility Buttons */}
        <div className="bg-[#080c18]/86 border border-slate-700/55 rounded-xl px-4 py-3 flex flex-col items-end gap-2">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-display font-semibold text-slate-100 whitespace-nowrap">
              {hud.chapterTitle}
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-xs font-mono-num text-slate-300">
            <span>Orbs {hud.orbsCollected}/{hud.orbsTotal}</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span>Crystals {hud.crystalsCollected}/5</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span>{formatTime(hud.elapsedSeconds)}</span>
          </div>
          <div className="pointer-events-auto flex items-center gap-1.5 mt-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onHint();
              }}
              title="Ask Lumi for a hint (H)"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-amber-200 hover:text-amber-100 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Hint</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              title={muted ? 'Unmute audio' : 'Mute audio'}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="p-1.5 text-slate-300 hover:text-amber-200 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              title="Pause (Esc)"
              aria-label="Pause game"
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-200 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Perimeter: Context Interact Prompt & Atmospheric Dialogue */}
      <div className="flex flex-col items-center gap-2.5 pb-1">
        {hud.interactPrompt && (
          <div className="bg-[#090d1a]/92 border border-amber-400/55 rounded-lg px-4 py-1.5 text-xs font-medium text-amber-200">
            {hud.interactPrompt}
          </div>
        )}

        {hud.dialogue && (
          <div className="w-full max-w-2xl bg-[#070b16]/92 border border-slate-700/65 rounded-xl px-5 py-3.5">
            <div className="flex items-center justify-between gap-4 mb-1">
              <span className="font-display text-xs font-semibold tracking-wider text-amber-300">
                {hud.dialogue.speaker}
                {hud.dialogue.title ? ` · ${hud.dialogue.title}` : ''}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-200">{hud.dialogue.text}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
