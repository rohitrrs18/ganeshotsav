import { GameState, defaultState } from './types';
import { loadGame, saveGame } from './save';
import { EventBus } from '../systems/EventBus';

type Listener = (s: GameState) => void;

class Store {
  private state: GameState;
  private listeners = new Set<Listener>();
  private saveTimer: number | null = null;

  constructor() {
    this.state = loadGame() ?? defaultState();
  }

  get(): GameState { return this.state; }

  set(patch: Partial<GameState>): void {
    this.state = { ...this.state, ...patch };
    this.emit();
    this.scheduleSave();
  }

  update(fn: (s: GameState) => Partial<GameState>): void {
    this.set(fn(this.state));
  }

  setFlag<K extends keyof GameState['flags']>(k: K, v: GameState['flags'][K]): void {
    this.state = { ...this.state, flags: { ...this.state.flags, [k]: v } };
    this.emit();
    this.scheduleSave();
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    this.listeners.forEach((l) => l(this.state));
    EventBus.emit('state', this.state);
  }

  private scheduleSave(): void {
    if (this.saveTimer) window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => saveGame(this.state), 400);
  }

  reset(): void {
    this.state = defaultState();
    this.emit();
    saveGame(this.state);
  }

  flush(): void {
    if (this.saveTimer) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    saveGame(this.state);
  }
}

export const store = new Store();