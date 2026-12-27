type Handler = (payload?: any) => void;

class _EventBus {
  private map = new Map<string, Set<Handler>>();

  on(event: string, fn: Handler): () => void {
    if (!this.map.has(event)) this.map.set(event, new Set());
    this.map.get(event)!.add(fn);
    return () => this.off(event, fn);
  }

  off(event: string, fn: Handler): void {
    this.map.get(event)?.delete(fn);
  }

  emit(event: string, payload?: any): void {
    this.map.get(event)?.forEach((fn) => {
      try { fn(payload); } catch (e) { console.error('EventBus handler error', event, e); }
    });
  }

  clear(): void { this.map.clear(); }
}

export const EventBus = new _EventBus();

export const EVENTS = {
  STATE: 'state',
  PROMPT: 'prompt',         // shows/hides interaction prompt
  DIALOGUE: 'dialogue',     // { speaker, mr, en, next? }
  DIALOGUE_CLOSE: 'dialogue-close',
  OBJECTIVE: 'objective',
  DAY_COMPLETE: 'day-complete',
  SCENE_CHANGE: 'scene-change',
  RHYTHM_START: 'rhythm-start',
  RHYTHM_END: 'rhythm-end',
  RHYTHM_NOTE: 'rhythm-note',
  RHYTHM_HIT: 'rhythm-hit',
  RHYTHM_MISS: 'rhythm-miss',
  RHYTHM_EXIT: 'rhythm-exit',
  SHOW_ALBUM: 'show-album',
  TOAST: 'toast',
} as const;