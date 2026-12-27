import { GameState, defaultState } from './types';

const KEY = 'ganeshotsav_save_v1';

export interface SaveSchema {
  version: number;
  state: GameState;
  savedAt: number;
}

export function saveGame(state: GameState): void {
  try {
    const payload: SaveSchema = { version: 1, state, savedAt: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('Save failed', e);
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveSchema;
    if (!parsed || parsed.version !== 1 || !parsed.state) return null;
    // merge with defaults for forward-compat
    const def = defaultState();
    return {
      ...def,
      ...parsed.state,
      flags: { ...def.flags, ...(parsed.state.flags || {}) },
      settings: { ...def.settings, ...(parsed.state.settings || {}) },
      rangoli: { ...def.rangoli, ...(parsed.state.rangoli || {}) },
    };
  } catch (e) {
    console.warn('Load failed', e);
    return null;
  }
}

export function hasSave(): boolean {
  return localStorage.getItem(KEY) !== null;
}

export function clearSave(): void {
  localStorage.removeItem(KEY);
}