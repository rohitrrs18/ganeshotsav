export type InputDir = { x: number; y: number };

/**
 * Unified keyboard + touch direction state.
 * Scenes query `getDir()`.
 */
class InputSystem {
  private keys = new Set<string>();
  private touchVec = { x: 0, y: 0 };
  private attached = false;

  attach(): void {
    if (this.attached) return;
    this.attached = true;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  detach(): void {
    if (!this.attached) return;
    this.attached = false;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.keys.clear();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    this.keys.add(e.key.toLowerCase());
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => this.keys.delete(e.key.toLowerCase());

  setTouchDir(x: number, y: number): void {
    this.touchVec.x = x;
    this.touchVec.y = y;
  }

  getDir(): InputDir {
    let x = this.touchVec.x;
    let y = this.touchVec.y;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  }

  isInteractPressed(): boolean {
    return this.keys.has('e') || this.keys.has(' ');
  }

  consume(key: string): boolean {
    const k = key.toLowerCase();
    if (this.keys.has(k)) { this.keys.delete(k); return true; }
    return false;
  }
}

export const input = new InputSystem();