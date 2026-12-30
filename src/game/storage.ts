import { EndingType, GameSettings, SaveData } from './types';

const STORAGE_KEY = 'shadowbound_save_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  muted: false,
  volume: 0.65,
  screenShake: true,
};

export const DEFAULT_SAVE: SaveData = {
  unlockedChapter: 0,
  completedChapters: [],
  discoveredLoreIds: [],
  bestChapterTimes: {},
  lastChapter: 0,
  settings: { ...DEFAULT_SETTINGS },
};

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, settings: { ...DEFAULT_SETTINGS } };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      unlockedChapter: typeof parsed.unlockedChapter === 'number' ? Math.max(0, Math.min(4, parsed.unlockedChapter)) : 0,
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
      discoveredLoreIds: Array.isArray(parsed.discoveredLoreIds) ? parsed.discoveredLoreIds : [],
      bestChapterTimes: parsed.bestChapterTimes && typeof parsed.bestChapterTimes === 'object' ? parsed.bestChapterTimes : {},
      lastChapter: typeof parsed.lastChapter === 'number' ? Math.max(0, Math.min(4, parsed.lastChapter)) : 0,
      endingReached: parsed.endingReached,
      settings: {
        muted: Boolean(parsed.settings?.muted ?? DEFAULT_SETTINGS.muted),
        volume: typeof parsed.settings?.volume === 'number' ? parsed.settings.volume : DEFAULT_SETTINGS.volume,
        screenShake: Boolean(parsed.settings?.screenShake ?? DEFAULT_SETTINGS.screenShake),
      },
    };
  } catch {
    return { ...DEFAULT_SAVE, settings: { ...DEFAULT_SETTINGS } };
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function recordChapterCompletion(
  current: SaveData,
  chapterIndex: number,
  elapsedSeconds: number,
  ending?: EndingType
): SaveData {
  const completedSet = new Set(current.completedChapters);
  completedSet.add(chapterIndex);
  const prevBest = current.bestChapterTimes[chapterIndex];
  const bestTime = prevBest === undefined ? elapsedSeconds : Math.min(prevBest, elapsedSeconds);
  const nextUnlocked = Math.min(4, Math.max(current.unlockedChapter, chapterIndex + 1));

  const next: SaveData = {
    ...current,
    unlockedChapter: nextUnlocked,
    completedChapters: Array.from(completedSet).sort((a, b) => a - b),
    bestChapterTimes: {
      ...current.bestChapterTimes,
      [chapterIndex]: Math.round(bestTime),
    },
    lastChapter: Math.min(4, chapterIndex + 1),
    endingReached: ending ?? current.endingReached,
  };
  persistSaveData(next);
  return next;
}

export function recordLoreDiscovery(current: SaveData, loreId: string): SaveData {
  if (current.discoveredLoreIds.includes(loreId)) return current;
  const next: SaveData = {
    ...current,
    discoveredLoreIds: [...current.discoveredLoreIds, loreId],
  };
  persistSaveData(next);
  return next;
}

export function clearSaveData(): SaveData {
  const fresh: SaveData = {
    ...DEFAULT_SAVE,
    settings: { ...DEFAULT_SETTINGS },
  };
  persistSaveData(fresh);
  return fresh;
}
