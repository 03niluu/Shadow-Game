import { CHAPTERS } from '../game/chapters';
import { EndingType, GamePhase, GameSettings } from '../game/types';

interface GameModalsProps {
  phase: GamePhase;
  chapterIndex: number;
  elapsedSeconds: number;
  settings: GameSettings;
  ending: EndingType | null;
  totalLoreFound: number;
  onResume: () => void;
  onRestartChapter: () => void;
  onNextChapter: () => void;
  onReturnToTitle: () => void;
  onUpdateSettings: (next: GameSettings) => void;
  onResetSave: () => void;
  onChooseEnding: (ending: EndingType) => void;
  onPlayAgain: () => void;
}

export function GameModals({
  phase,
  chapterIndex,
  elapsedSeconds,
  settings,
  ending,
  totalLoreFound,
  onResume,
  onRestartChapter,
  onNextChapter,
  onReturnToTitle,
  onUpdateSettings,
  onResetSave,
  onChooseEnding,
  onPlayAgain,
}: GameModalsProps) {
  if (phase === 'PLAYING' || phase === 'TITLE_MENU') return null;

  const chapter = CHAPTERS[chapterIndex] ?? CHAPTERS[0];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#040710]/82 p-6">
      {phase === 'PAUSED' && (
        <div className="w-full max-w-md bg-[#0b1020] border border-slate-700/70 rounded-2xl p-6 text-slate-100">
          <h2 className="font-display text-2xl font-semibold text-amber-200 mb-1">Paused</h2>
          <p className="text-xs text-slate-400 mb-6">
            {chapter.numberLabel} · {chapter.title}
          </p>

          <div className="flex flex-col gap-2.5 mb-6">
            <button
              type="button"
              onClick={onResume}
              className="w-full py-2.5 px-4 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
            >
              Resume Game
            </button>
            <button
              type="button"
              onClick={onRestartChapter}
              className="w-full py-2.5 px-4 text-sm font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 rounded-lg transition-colors cursor-pointer"
            >
              Restart Chapter
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="w-full py-2.5 px-4 text-sm font-medium text-slate-300 hover:text-white bg-transparent hover:bg-slate-800/60 border border-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Return to Title
            </button>
          </div>

          {/* Settings Section */}
          <div className="pt-5 border-t border-slate-800 space-y-4">
            <div className="text-xs font-medium text-slate-400">Settings</div>

            <div className="flex items-center justify-between gap-4">
              <label htmlFor="sb-volume" className="text-sm text-slate-300">
                Audio Volume
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="sb-volume"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.muted ? 0 : settings.volume}
                  onChange={(e) => {
                    const vol = Number(e.target.value);
                    onUpdateSettings({ ...settings, volume: vol, muted: vol === 0 });
                  }}
                  className="w-28 accent-amber-400 cursor-pointer"
                />
                <span className="text-xs font-mono-num text-slate-400 w-9 text-right">
                  {settings.muted ? '0%' : `${Math.round(settings.volume * 100)}%`}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-300">Camera Shake</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, screenShake: !settings.screenShake })
                }
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/50 cursor-pointer"
              >
                {settings.screenShake ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="text-xs text-slate-400">Saved Progress</span>
              <button
                type="button"
                onClick={onResetSave}
                className="text-xs text-rose-400 hover:text-rose-300 underline underline-offset-4 cursor-pointer"
              >
                Reset Save Data
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'CHAPTER_COMPLETE' && (
        <div className="w-full max-w-lg bg-[#0b1020] border border-amber-400/40 rounded-2xl p-7 text-slate-100">
          <div className="text-xs font-mono-num text-amber-300 mb-1">
            {chapter.numberLabel} Complete · Crystal {chapterIndex + 1}/5 Recovered
          </div>
          <h2 className="font-display text-2xl font-semibold text-white mb-2">
            {chapter.goal.name} Claimed
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 mb-6">
            {chapter.completionDialogue.text}
          </p>

          <div className="flex items-center gap-6 text-xs font-mono-num text-slate-400 pb-5 mb-6 border-b border-slate-800">
            <span>Clear Time: {formatDuration(elapsedSeconds)}</span>
            <span aria-hidden="true">·</span>
            <span>Lore Discovered: {totalLoreFound}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onNextChapter}
              className="flex-1 py-2.5 px-5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Continue to {CHAPTERS[chapterIndex + 1]?.title ?? 'Next Chapter'}
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="py-2.5 px-4 text-sm font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Title Screen
            </button>
          </div>
        </div>
      )}

      {phase === 'ENDING_CHOICE' && (
        <div className="w-full max-w-xl bg-[#0b1020] border border-amber-400/50 rounded-2xl p-8 text-slate-100">
          <div className="text-xs font-mono-num text-amber-300 mb-1">
            All Five Crystals United · The Eclipse Core Awakens
          </div>
          <h2 className="font-display text-2xl font-semibold text-white mb-3">
            The Truth of the Lantern
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 mb-6">
            As the fifth shard settles into the dais, Lumi drifts beside the Core and her silhouette
            briefly resolves into Lyra&apos;s face. To keep the shadow tide from swallowing your home
            valley, she split her spirit inside the Eclipse Core — and sent her spark back as your
            lantern&apos;s guide. Now the machine awaits your command.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onChooseEnding('RESTORE_SUN')}
              className="text-left p-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/45 transition-colors cursor-pointer"
            >
              <div className="font-display text-base font-semibold text-amber-200 mb-1.5">
                Restore the Dawn
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Overload the Core with pure solar radiance to shatter the eclipse forever and free
                Lyra back to the waking world.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChooseEnding('TWILIGHT_COVENANT')}
              className="text-left p-4 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-400/45 transition-colors cursor-pointer"
            >
              <div className="font-display text-base font-semibold text-violet-200 mb-1.5">
                Twilight Covenant
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Harmonize light and shadow within the Core so both survive in balance, rebuilding
                the city under gentle starlight with Lyra at your side.
              </p>
            </button>
          </div>
        </div>
      )}

      {phase === 'VICTORY' && (
        <div className="w-full max-w-xl bg-[#0b1020] border border-amber-400/50 rounded-2xl p-8 text-slate-100">
          <div className="text-xs font-mono-num text-amber-300 mb-1">
            Journey Complete · {ending === 'TWILIGHT_COVENANT' ? 'Ending II: Twilight Covenant' : 'Ending I: Dawn Restored'}
          </div>
          <h2 className="font-display text-3xl font-semibold text-white mb-3">
            {ending === 'TWILIGHT_COVENANT'
              ? 'Keepers of the Luminous City'
              : 'Morning Returns to the Valley'}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 mb-6">
            {ending === 'TWILIGHT_COVENANT'
              ? 'Golden shafts and violet auroras braid across the ancient spires. The Shadow Walkers lay down their hunger, and Arin and Lyra stand watch as the long-silent towers begin to glow once more.'
              : 'A warm wave of morning sunlight breaks across the Forgotten Village, the Silent Forest, and the Lost City. As the last shadows dissolve, the lantern dims softly in Arin\'s hand — and Lyra steps out of the light to greet her brother.'}
          </p>

          <div className="flex items-center gap-6 text-xs font-mono-num text-slate-400 pb-5 mb-6 border-b border-slate-800">
            <span>Crystals United: 5/5</span>
            <span aria-hidden="true">·</span>
            <span>Lore Uncovered: {totalLoreFound}</span>
            <span aria-hidden="true">·</span>
            <span>Final Chapter: {formatDuration(elapsedSeconds)}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="py-2.5 px-6 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Play Again
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="py-2.5 px-5 text-sm font-medium text-slate-200 hover:text-white bg-slate-900 border border-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Return to Title
            </button>
          </div>
        </div>
      )}

      {phase === 'GAME_OVER' && (
        <div className="w-full max-w-md bg-[#0b1020] border border-rose-500/40 rounded-2xl p-7 text-slate-100">
          <div className="text-xs font-mono-num text-rose-300 mb-1">
            {chapter.numberLabel} · {chapter.title}
          </div>
          <h2 className="font-display text-2xl font-semibold text-white mb-2">
            The Lantern Dimmed
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 mb-6">
            The eclipse claimed Arin&apos;s flame, yet Lumi still holds a spark ready to kindle the
            path again.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRestartChapter}
              className="flex-1 py-2.5 px-5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="py-2.5 px-4 text-sm font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Title Screen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
