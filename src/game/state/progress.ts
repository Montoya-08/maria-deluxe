import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ClientDefinition, GameResult, SalonProgress, Session } from '../types';
import { BASE_LOOK, INITIAL_FACE, INITIAL_HAIR } from '../data/catalog';

const PROGRESS_KEY = 'md-salon-progress-v1';
const SESSION_KEY = 'md-salon-session-v1';

const DEFAULT_PROGRESS: SalonProgress = {
  coins: 0,
  completed: {},
  unlockedItems: [],
  soundOn: true,
  tutorialSeen: false,
};

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A private window can reject storage. The game still works for this visit.
  }
}

export function loadProgress(): SalonProgress {
  const stored = readJson<Partial<SalonProgress>>(PROGRESS_KEY);
  if (!stored) return DEFAULT_PROGRESS;
  return {
    ...DEFAULT_PROGRESS,
    ...stored,
    completed: stored.completed ?? {},
    unlockedItems: stored.unlockedItems ?? [],
  };
}

export function getPlayerLevel(progress: SalonProgress) {
  return Math.min(4, 1 + Object.keys(progress.completed).length);
}

export function isItemUnlocked(
  item: { id: string; unlockLevel: number; cost?: number },
  progress: SalonProgress,
  level: number
) {
  if (progress.unlockedItems.includes(item.id)) return true;
  if (item.cost) return false;
  return item.unlockLevel <= level;
}

export function createSession(client: ClientDefinition): Session {
  return {
    version: 1,
    clientId: client.id,
    stage: 'hair',
    activeHairStep: 'wet',
    activeFacialStep: 'cleanse',
    hair: { ...INITIAL_HAIR },
    face: { ...INITIAL_FACE, removedBlemishes: [] },
    look: {
      ...BASE_LOOK,
      skinTone: client.skinTone,
      hairColor: client.hairColor,
      hairstyle: client.hairstyle,
    },
    startedAt: Date.now(),
    finished: false,
  };
}

export function loadSession(): Session | null {
  const stored = readJson<Session>(SESSION_KEY);
  if (!stored || stored.version !== 1) return null;
  return {
    ...stored,
    hair: { ...INITIAL_HAIR, ...stored.hair },
    face: { ...INITIAL_FACE, ...stored.face, removedBlemishes: stored.face?.removedBlemishes ?? [] },
    look: { ...BASE_LOOK, ...stored.look },
  };
}

export function saveSession(session: Session | null) {
  if (!session) {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage restrictions.
    }
    return;
  }
  writeJson(SESSION_KEY, session);
}

export function useSalonProgress() {
  const [progress, setProgress] = useState<SalonProgress>(() => {
    if (typeof window === 'undefined') return DEFAULT_PROGRESS;
    return loadProgress();
  });

  useEffect(() => {
    writeJson(PROGRESS_KEY, progress);
  }, [progress]);

  const level = useMemo(() => getPlayerLevel(progress), [progress]);

  const toggleSound = useCallback(() => {
    setProgress((previous) => ({ ...previous, soundOn: !previous.soundOn }));
  }, []);

  const markTutorialSeen = useCallback(() => {
    setProgress((previous) => (previous.tutorialSeen ? previous : { ...previous, tutorialSeen: true }));
  }, []);

  const unlockItem = useCallback((itemId: string, cost: number) => {
    setProgress((previous) => {
      if (previous.unlockedItems.includes(itemId) || previous.coins < cost) return previous;
      return {
        ...previous,
        coins: previous.coins - cost,
        unlockedItems: [...previous.unlockedItems, itemId],
      };
    });
  }, []);

  const recordCompletion = useCallback(
    (clientId: string, score: number, stars: number, coinsEarned: number) => {
      setProgress((previous) => {
        const existing = previous.completed[clientId];
        return {
          ...previous,
          coins: previous.coins + coinsEarned,
          completed: {
            ...previous.completed,
            [clientId]: {
              score,
              bestScore: Math.max(existing?.bestScore ?? 0, score),
              stars: Math.max(existing?.stars ?? 0, stars),
              coinsEarned: coinsEarned + (existing?.coinsEarned ?? 0),
              completedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  return {
    progress,
    level,
    toggleSound,
    markTutorialSeen,
    unlockItem,
    recordCompletion,
    setProgress,
  };
}

export type { GameResult };
