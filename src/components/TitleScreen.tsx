import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS } from '../game/chapters';
import { SaveData } from '../game/types';

const TITLE_ART_URL = '/src/assets/images/shadowbound_title_backdrop_1797304249551.jpg';

interface TitleScreenProps {
  save: SaveData;
  onStartChapter: (chapterIndex: number) => void;
  onToggleMute: () => void;
}

export function TitleScreen({ save, onStartChapter, onToggleMute }: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [showChapters, setShowChapters] = useState(false);

  const hasProgress = save.completedChapters.length > 0;
  const resumeChapter = Math.min(CHAPTERS.length - 1, save.lastChapter);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onStartChapter(hasProgress ? resumeChapter : 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasProgress, resumeChapter, onStartChapter]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#070a12] text-[#e8ecf4]">
      {/* Key-Art Backdrop with resilient fallback */}
      {!imgFailed ? (
        <img
          src={TITLE_ART_URL}
          alt="Abandoned gothic stone city under an eclipsed moon with Arin holding a glowing lantern and Lumi floating nearby"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 72% 24%, rgba(251, 191, 36, 0.14), transparent 36%), linear-gradient(180deg, #070b14 0%, #111827 55%, #070a12 100%)',
          }}
        />
      )}

      {/* Measured contrast scrim preserving right-side explorer & eclipse moon while framing left title area */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#050811]/92 via-[#070b17]/65 to-[#050811]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/90 via-transparent to-[#050811]/45" />

      {/* Top-right single mute affordance */}
      <div className="absolute top-6 right-8 z-20 flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={save.settings.muted ? 'Unmute audio' : 'Mute audio'}
          className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-amber-200 bg-[#0b1020]/75 border border-slate-700/60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {save.settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{save.settings.muted ? 'Audio Off' : 'Audio On'}</span>
        </button>
      </div>

      {/* Main Content anchored in calm left negative space */}
      <div className="relative z-10 h-full max-w-6xl mx-auto px-8 md:px-14 flex flex-col justify-between py-12">
        <div className="h-4" />

        <div className="max-w-xl">
          {/* Bespoke Inline SVG Title Lockup */}
          <svg
            viewBox="0 0 560 148"
            className="w-full max-w-[520px] h-auto mb-5"
            role="img"
            aria-label="SHADOWBOUND: The City That Lost Its Light"
          >
            <defs>
              <linearGradient id="sbTitleGold" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fef3c7" />
                <stop offset="52%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
              <linearGradient id="sbLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.85" />
                <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Eclipsed Crescent Crest */}
            <g transform="translate(24, 24)">
              <circle cx="0" cy="0" r="14" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeOpacity="0.85" />
              <circle cx="3" cy="-1" r="11.5" fill="#070a12" />
              <path d="M-22 0 L-16 0 M16 0 L42 0" stroke="#fbbf24" strokeWidth="1" strokeOpacity="0.5" />
            </g>
            <text
              x="76"
              y="29"
              fill="#cbd5e1"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="12"
              letterSpacing="3.2"
              fontWeight="500"
            >
              A DARK FANTASY PUZZLE ADVENTURE
            </text>

            {/* Main Engraved Serif Title */}
            <text
              x="4"
              y="92"
              fill="url(#sbTitleGold)"
              fontFamily="Cinzel, Georgia, serif"
              fontSize="56"
              fontWeight="700"
              letterSpacing="4.5"
            >
              SHADOWBOUND
            </text>

            {/* Hairline divider */}
            <rect x="6" y="106" width="440" height="1.5" fill="url(#sbLineGrad)" />

            {/* Subtitle */}
            <text
              x="6"
              y="134"
              fill="#e2e8f0"
              fontFamily="Cinzel, Georgia, serif"
              fontSize="19"
              fontWeight="600"
              letterSpacing="3"
            >
              The City That Lost Its Light
            </text>
          </svg>

          <p className="text-[15px] leading-relaxed text-slate-300/95 max-w-md mb-8">
            Guide Arin and his light companion Lumi through five eclipsed realms. Solidify shadows into
            bridges, redirect ancient sunbeams, and recover the five crystals of the Eclipse Core.
          </p>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <button
              type="button"
              onClick={() => onStartChapter(hasProgress ? resumeChapter : 0)}
              className="px-7 py-3.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              {hasProgress ? `Continue Chapter ${resumeChapter + 1}` : 'Start Game'}
            </button>

            <button
              type="button"
              onClick={() => setShowChapters((prev) => !prev)}
              className="px-5 py-3.5 text-sm font-medium text-slate-200 hover:text-amber-200 bg-[#0d1324]/85 hover:bg-[#131b31] border border-slate-700/70 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {showChapters ? 'Hide Chapters' : 'Select Chapter'}
            </button>
          </div>

          {/* Quiet progress line when returning */}
          {hasProgress && (
            <div className="text-xs text-slate-400 font-mono-num mb-5">
              <span>Crystals Recovered: {save.completedChapters.length}/5</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Lore Found: {save.discoveredLoreIds.length}</span>
            </div>
          )}

          {/* Expandable Chapter Selector */}
          {showChapters && (
            <div className="bg-[#0a0f1d]/92 border border-slate-700/60 rounded-xl p-4 max-w-lg">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-300">Five Chapters of the Eclipse</span>
                <span className="text-xs text-slate-400 font-mono-num">
                  {save.completedChapters.length}/5 Complete
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {CHAPTERS.map((ch) => {
                  const completed = save.completedChapters.includes(ch.index);
                  return (
                    <button
                      key={ch.index}
                      type="button"
                      onClick={() => onStartChapter(ch.index)}
                      className="flex items-center justify-between px-3.5 py-2.5 text-left rounded-lg bg-[#10172b]/80 hover:bg-[#192340] border border-slate-800/80 hover:border-amber-400/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-mono-num text-amber-300/90 shrink-0">
                          0{ch.index + 1}.
                        </span>
                        <span className="text-sm font-medium text-slate-100 truncate">
                          {ch.title}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 font-mono-num whitespace-nowrap shrink-0 ml-3">
                        {completed ? 'Crystal Claimed' : 'Play'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Single Flat Control-Hint Line */}
        <div className="text-xs text-slate-400 tracking-wide">
          <span>A/D Move</span>
          <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
          <span>Space Jump</span>
          <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
          <span>Shift Solidify Shadow</span>
          <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
          <span>F Focus Light</span>
          <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
          <span>E Interact</span>
          <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
          <span>H Lumi Hint</span>
          <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
          <span>Esc Pause</span>
        </div>
      </div>
    </div>
  );
}
