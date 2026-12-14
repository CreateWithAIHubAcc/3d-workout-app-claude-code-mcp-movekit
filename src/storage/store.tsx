import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { exercises } from '@/catalog';
import { generateWorkout, seedFromDate } from '@/workout/generate';
import { completeSet as completeSetPure, skipExercise as skipPure, startSession, toLog } from '@/workout/session';
import { addSeconds } from '@/workout/timer';
import { localDateKey } from '@/utils/dates';

import type { ActiveSession, PlannedWorkout, Profile, WorkoutLog } from './types';

const KEYS = {
  profile: 'reproom.profile.v1',
  today: 'reproom.today.v1',
  active: 'reproom.active.v1',
  history: 'reproom.history.v1',
} as const;

interface State {
  profile: Profile | null;
  today: PlannedWorkout | null;
  active: ActiveSession | null;
  history: WorkoutLog[];
}

interface Store extends State {
  ready: boolean;
  saveProfile: (input: Omit<Profile, 'version' | 'createdAt' | 'updatedAt'>) => void;
  shuffleToday: () => void;
  startWorkout: () => void;
  completeSet: () => WorkoutLog | null;
  skipExercise: () => WorkoutLog | null;
  addRest: (seconds: number) => void;
  endRest: () => void;
  endWorkout: (save: boolean) => WorkoutLog | null;
  resetAll: () => Promise<void>;
}

const StoreContext = createContext<Store | null>(null);

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  const op = value == null ? AsyncStorage.removeItem(key) : AsyncStorage.setItem(key, JSON.stringify(value));
  op.catch((error) => console.warn(`[store] failed to save ${key}`, error));
}

function recentSlugs(history: readonly WorkoutLog[]): string[] {
  return history.slice(0, 3).flatMap((l) => l.workout.items.map((i) => i.slug));
}

/** Today's workout: reuse the saved one unless the day or the profile changed. */
function ensureToday(profile: Profile, saved: PlannedWorkout | null, history: WorkoutLog[], started: boolean) {
  const date = localDateKey();
  if (saved && saved.date === date && (saved.profileStamp === profile.updatedAt || started)) return saved;
  return generateWorkout({ exercises, profile, date, seed: seedFromDate(date), recentSlugs: recentSlugs(history) });
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State>({ profile: null, today: null, active: null, history: [] });
  // Mirrors `state` for the actions; every update goes through commit() or resetAll(), which keep it in sync.
  const stateRef = useRef(state);

  /** Update state and persist the keys that changed. */
  const commit = useCallback((next: State) => {
    const prev = stateRef.current;
    stateRef.current = next;
    setState(next);
    if (next.profile !== prev.profile) writeJson(KEYS.profile, next.profile);
    if (next.today !== prev.today) writeJson(KEYS.today, next.today);
    if (next.active !== prev.active) writeJson(KEYS.active, next.active);
    if (next.history !== prev.history) writeJson(KEYS.history, next.history);
  }, []);

  useEffect(() => {
    (async () => {
      const [profile, today, active, history] = await Promise.all([
        readJson<Profile>(KEYS.profile),
        readJson<PlannedWorkout>(KEYS.today),
        readJson<ActiveSession>(KEYS.active),
        readJson<WorkoutLog[]>(KEYS.history),
      ]);
      let logs = Array.isArray(history) ? history : [];
      let session = active;
      // A workout can be resumed until midnight; after that, keep what was done.
      if (session && localDateKey(new Date(session.startedAt)) !== localDateKey()) {
        if (session.completedSets.length > 0) {
          const last = session.completedSets[session.completedSets.length - 1];
          logs = [toLog(session, Date.parse(last.completedAt), true), ...logs];
        }
        session = null;
      }
      const loaded: State = { profile, today, active: session, history: logs };
      stateRef.current = { profile: null, today: null, active: null, history: [] };
      commit(
        profile ? { ...loaded, today: ensureToday(profile, today, logs, Boolean(session)) } : { ...loaded, today: null },
      );
      setReady(true);
    })();
  }, [commit]);

  const saveProfile = useCallback<Store['saveProfile']>(
    (input) => {
      const s = stateRef.current;
      const now = new Date().toISOString();
      const profile: Profile = {
        version: 1,
        ...input,
        equipment: [...new Set(['Bodyweight', ...input.equipment])],
        createdAt: s.profile?.createdAt ?? now,
        updatedAt: now,
      };
      commit({ ...s, profile, today: ensureToday(profile, s.today, s.history, Boolean(s.active)) });
    },
    [commit],
  );

  const shuffleToday = useCallback(() => {
    const s = stateRef.current;
    if (!s.profile || s.active) return;
    const date = localDateKey();
    const seed = ((s.today?.date === date ? s.today.seed : seedFromDate(date)) + 0x9e3779b1) >>> 0;
    commit({
      ...s,
      today: generateWorkout({ exercises, profile: s.profile, date, seed, recentSlugs: recentSlugs(s.history) }),
    });
  }, [commit]);

  const startWorkout = useCallback(() => {
    const s = stateRef.current;
    if (!s.today || s.active || s.today.items.length === 0) return;
    commit({ ...s, active: startSession(s.today, Date.now()) });
  }, [commit]);

  const finish = useCallback(
    (session: ActiveSession, endedEarly: boolean) => {
      const s = stateRef.current;
      const log = toLog(session, Date.now(), endedEarly);
      commit({ ...s, active: null, history: [log, ...s.history] });
      return log;
    },
    [commit],
  );

  const completeSet = useCallback(() => {
    const s = stateRef.current;
    if (!s.active) return null;
    const result = completeSetPure(s.active, Date.now());
    if (result.finished) return finish(result.session, false);
    commit({ ...s, active: result.session });
    return null;
  }, [commit, finish]);

  const skipExercise = useCallback(() => {
    const s = stateRef.current;
    if (!s.active) return null;
    const result = skipPure(s.active);
    if (result.finished) return finish(result.session, true);
    commit({ ...s, active: result.session });
    return null;
  }, [commit, finish]);

  const addRest = useCallback(
    (seconds: number) => {
      const s = stateRef.current;
      if (!s.active?.restEndsAt) return;
      commit({ ...s, active: { ...s.active, restEndsAt: addSeconds(s.active.restEndsAt, seconds, Date.now()) } });
    },
    [commit],
  );

  const endRest = useCallback(() => {
    const s = stateRef.current;
    if (!s.active?.restEndsAt) return;
    commit({ ...s, active: { ...s.active, restEndsAt: null } });
  }, [commit]);

  const endWorkout = useCallback<Store['endWorkout']>(
    (save) => {
      const s = stateRef.current;
      if (!s.active) return null;
      if (save && s.active.completedSets.length > 0) return finish(s.active, true);
      commit({ ...s, active: null });
      return null;
    },
    [commit, finish],
  );

  const resetAll = useCallback(async () => {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    stateRef.current = { profile: null, today: null, active: null, history: [] };
    setState(stateRef.current);
  }, []);

  const value = useMemo<Store>(
    () => ({
      ...state,
      ready,
      saveProfile,
      shuffleToday,
      startWorkout,
      completeSet,
      skipExercise,
      addRest,
      endRest,
      endWorkout,
      resetAll,
    }),
    [state, ready, saveProfile, shuffleToday, startWorkout, completeSet, skipExercise, addRest, endRest, endWorkout, resetAll],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside <StoreProvider>');
  return store;
}
