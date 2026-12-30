import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { audio } from './game/audio';
import { CHAPTERS } from './game/chapters';
import { ShadowboundEngine } from './game/engine';
import {
  clearSaveData,
  loadSaveData,
  persistSaveData,
  recordChapterCompletion,
  recordLoreDiscovery,
} from './game/storage';
import { EndingType, GamePhase, GameSettings, HudSnapshot, SaveData } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  chapterIndex: 0,
  chapterTitle: 'Chapter I · Forgotten Village',
  health: 3,
  maxHealth: 3,
  energy: 100,
  maxEnergy: 100,
  shadowSolidActive: false,
  lightFocusActive: false,
  orbsCollected: 0,
  orbsTotal: 6,
  crystalsCollected: 0,
  loreCollected: 0,
  loreTotal: 2,
  elapsedSeconds: 0,
  interactPrompt: null,
  dialogue: null,
  bossHealth: null,
  bossMaxHealth: null,
  bossShielded: false,
  checkpointNotice: null,
};

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [clearTime, setClearTime] = useState<number>(0);
  const [ending, setEnding] = useState<EndingType | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ShadowboundEngine | null>(null);
  const phaseRef = useRef<GamePhase>(phase);
  phaseRef.current = phase;

  useEffect(() => {
    audio.configure(save.settings);
  }, [save.settings]);

  // Mount isolated 60fps canvas engine whenever leaving TITLE_MENU
  useEffect(() => {
    if (phase === 'TITLE_MENU') {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    if (engineRef.current) return;

    const engine = new ShadowboundEngine(canvas, save.settings, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onChapterComplete: (idx, elapsed) => {
        setClearTime(Math.round(elapsed));
        engine.setPaused(true);
        if (idx >= CHAPTERS.length - 1) {
          setPhase('ENDING_CHOICE');
        } else {
          setSave((prev) => recordChapterCompletion(prev, idx, elapsed));
          setPhase('CHAPTER_COMPLETE');
        }
      },
      onGameOver: () => {
        engine.setPaused(true);
        setPhase('GAME_OVER');
      },
      onPauseToggle: () => {
        if (phaseRef.current === 'PLAYING') {
          engine.setPaused(true);
          setPhase('PAUSED');
        } else if (phaseRef.current === 'PAUSED') {
          engine.setPaused(false);
          setPhase('PLAYING');
        }
      },
      onLoreDiscovered: (loreId) => {
        setSave((prev) => recordLoreDiscovery(prev, loreId));
      },
    });

    engine.loadChapter(chapterIndex);
    engine.start();
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Intentionally mount engine only when transitioning into active play shell
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === 'TITLE_MENU']);

  const handleStartChapter = useCallback((idx: number) => {
    audio.unlock();
    audio.playUiClick();
    setChapterIndex(idx);
    setEnding(null);
    setPhase('PLAYING');
    if (engineRef.current) {
      engineRef.current.loadChapter(idx);
      engineRef.current.setPaused(false);
    }
  }, []);

  const handleResume = useCallback(() => {
    audio.playUiClick();
    setPhase('PLAYING');
    engineRef.current?.setPaused(false);
  }, []);

  const handlePause = useCallback(() => {
    audio.playUiClick();
    setPhase('PAUSED');
    engineRef.current?.setPaused(true);
  }, []);

  const handleRestartChapter = useCallback(() => {
    audio.playUiClick();
    setPhase('PLAYING');
    if (engineRef.current) {
      engineRef.current.loadChapter(chapterIndex);
      engineRef.current.setPaused(false);
    }
  }, [chapterIndex]);

  const handleNextChapter = useCallback(() => {
    audio.playUiClick();
    const nextIdx = Math.min(CHAPTERS.length - 1, chapterIndex + 1);
    setChapterIndex(nextIdx);
    setPhase('PLAYING');
    if (engineRef.current) {
      engineRef.current.loadChapter(nextIdx);
      engineRef.current.setPaused(false);
    }
  }, [chapterIndex]);

  const handleReturnToTitle = useCallback(() => {
    audio.playUiClick();
    setPhase('TITLE_MENU');
  }, []);

  const handleUpdateSettings = useCallback((nextSettings: GameSettings) => {
    setSave((prev) => {
      const updated: SaveData = { ...prev, settings: nextSettings };
      persistSaveData(updated);
      return updated;
    });
    engineRef.current?.updateSettings(nextSettings);
  }, []);

  const handleToggleMute = useCallback(() => {
    audio.unlock();
    handleUpdateSettings({ ...save.settings, muted: !save.settings.muted });
  }, [save.settings, handleUpdateSettings]);

  const handleResetSave = useCallback(() => {
    const fresh = clearSaveData();
    setSave(fresh);
    engineRef.current?.updateSettings(fresh.settings);
  }, []);

  const handleChooseEnding = useCallback(
    (chosen: EndingType) => {
      audio.playCrystalClaim();
      setEnding(chosen);
      setSave((prev) => recordChapterCompletion(prev, CHAPTERS.length - 1, clearTime, chosen));
      setPhase('VICTORY');
    },
    [clearTime]
  );

  const handlePlayAgain = useCallback(() => {
    handleStartChapter(0);
  }, [handleStartChapter]);

  if (phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        save={save}
        onStartChapter={handleStartChapter}
        onToggleMute={handleToggleMute}
      />
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#070a12]">
      {/* Isolated full-viewport game canvas */}
      <div className="fixed inset-0 z-10">
        <canvas ref={canvasRef} className="block w-full h-full cursor-crosshair" />
      </div>

      {/* Low-occlusion HUD */}
      <GameHud
        hud={hud}
        muted={save.settings.muted}
        onPause={handlePause}
        onToggleMute={handleToggleMute}
        onHint={() => engineRef.current?.triggerHint()}
        onToggleShadow={() => engineRef.current?.triggerShadowToggle()}
      />

      {/* State Modals */}
      <GameModals
        phase={phase}
        chapterIndex={chapterIndex}
        elapsedSeconds={clearTime || hud.elapsedSeconds}
        settings={save.settings}
        ending={ending}
        totalLoreFound={save.discoveredLoreIds.length}
        onResume={handleResume}
        onRestartChapter={handleRestartChapter}
        onNextChapter={handleNextChapter}
        onReturnToTitle={handleReturnToTitle}
        onUpdateSettings={handleUpdateSettings}
        onResetSave={handleResetSave}
        onChooseEnding={handleChooseEnding}
        onPlayAgain={handlePlayAgain}
      />
    </div>
  );
}
