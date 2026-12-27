// CourtyardScene.ts
// Single-file version: scene + realistic internal-CSS UI + interactive Rangoli drawing.

import Phaser from 'phaser';
import { store } from '../state/store';
import { EventBus, EVENTS } from '../systems/EventBus';
import { input } from '../systems/InputSystem';
import { audio } from '../systems/AudioSystem';
import { Interactable } from '../interactions/Interactable';

interface CourtyardData { day?: number; fromBoot?: boolean; }

interface RangoliDot {
  x: number;      // normalized -1..1 relative to rangoli center
  y: number;
  r: number;      // radius in px
  color: string;
}

/* ------------------------------------------------------------------ */
/*  INTERNAL CSS — injected once into <head>                           */
/* ------------------------------------------------------------------ */
const UI_STYLE_ID = 'courtyard-ui-style';
const UI_CSS = `
.ui-overlay{position:absolute;inset:0;pointer-events:none;z-index:10;
  font-family:'Georgia','Times New Roman',serif;}
.ui-overlay .vignette{position:absolute;inset:0;z-index:2;
  background:radial-gradient(ellipse at center,transparent 55%,rgba(10,6,4,.65) 100%);}
.ui-overlay .grain{position:absolute;inset:0;z-index:3;opacity:.35;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.08 0'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>");
  background-repeat:repeat;}
.ui-overlay .mist{position:absolute;inset:0;z-index:4;
  background:linear-gradient(180deg,rgba(180,200,220,.06) 0%,transparent 30%,transparent 70%,rgba(30,25,20,.15) 100%);}
.ui-overlay .glow{position:absolute;inset:0;z-index:5;
  background:radial-gradient(circle at 50% 70%,rgba(246,196,83,.08) 0%,transparent 70%);}
.ui-overlay .corner{position:absolute;width:80px;height:80px;
  border-color:rgba(246,196,83,.2);border-style:solid;z-index:15;}
.corner.tl{top:10px;left:10px;border-width:2px 0 0 2px;}
.corner.tr{top:10px;right:10px;border-width:2px 2px 0 0;}
.corner.bl{bottom:10px;left:10px;border-width:0 0 2px 2px;}
.corner.br{bottom:10px;right:10px;border-width:0 2px 2px 0;}
.top-bar{position:absolute;top:18px;left:24px;right:24px;display:flex;
  justify-content:space-between;align-items:center;z-index:20;
  text-shadow:0 2px 8px rgba(0,0,0,.9);}
.day-badge{background:rgba(20,12,8,.75);backdrop-filter:blur(6px);
  border:1px solid rgba(246,196,83,.35);border-radius:40px;
  padding:6px 22px 6px 18px;color:#f6e0b0;font-size:1rem;
  letter-spacing:1.5px;text-transform:uppercase;
  box-shadow:0 4px 16px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,235,190,.15);
  display:flex;align-items:center;gap:8px;}
.day-badge::before{content:"🪔";font-size:1.2rem;filter:drop-shadow(0 0 6px #f6c453);}
.objective-badge{background:rgba(20,12,8,.75);backdrop-filter:blur(6px);
  border:1px solid rgba(246,196,83,.25);border-radius:40px;
  padding:6px 24px;color:#f0dbb0;font-size:.9rem;font-style:italic;
  letter-spacing:.5px;box-shadow:0 4px 16px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,235,190,.1);
  max-width:55%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.prompt-tooltip{position:absolute;bottom:120px;left:50%;transform:translateX(-50%);
  background:rgba(18,10,6,.88);backdrop-filter:blur(8px);
  border:1px solid rgba(246,196,83,.5);border-radius:10px;
  padding:10px 26px;color:#fbe9c4;font-size:1rem;letter-spacing:.8px;
  box-shadow:0 8px 28px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,235,190,.2);
  z-index:30;opacity:0;transition:opacity .25s ease;white-space:nowrap;}
.prompt-tooltip.visible{opacity:1;}
.prompt-tooltip::before{content:"❖";margin-right:10px;color:#f6c453;font-size:.9rem;}
.toast-container{position:absolute;top:90px;left:50%;transform:translateX(-50%);
  z-index:40;display:flex;flex-direction:column;gap:10px;
  align-items:center;width:80%;}
.toast-item{background:rgba(20,12,8,.82);backdrop-filter:blur(10px);
  border-left:4px solid #f6c453;border-radius:6px;padding:10px 24px;
  color:#f6e8c8;font-size:.95rem;letter-spacing:.5px;
  box-shadow:0 8px 24px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,240,200,.1);
  animation:toastIn .35s ease forwards;white-space:nowrap;}
@keyframes toastIn{from{opacity:0;transform:translateY(-12px) scale(.96);}
  to{opacity:1;transform:translateY(0) scale(1);}}
.dialogue-box{position:absolute;bottom:50px;left:50%;transform:translateX(-50%);
  width:75%;background:rgba(18,12,8,.88);backdrop-filter:blur(12px);
  border:1px solid rgba(246,196,83,.3);border-radius:14px;
  padding:18px 28px;color:#f5e6c8;font-size:1rem;line-height:1.5;
  box-shadow:0 20px 48px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,235,190,.12);
  z-index:35;opacity:0;transition:opacity .3s ease;text-align:center;}
.dialogue-box.visible{opacity:1;}
.dialogue-speaker{font-weight:bold;color:#f6c453;margin-bottom:6px;
  font-size:1.05rem;letter-spacing:1px;}
.dialogue-text{font-style:italic;color:#e8dcc0;}

/* ---------- RANGOLI DRAWING MODAL ---------- */
.rangoli-modal{position:absolute;inset:0;z-index:60;display:none;
  align-items:center;justify-content:center;background:rgba(8,4,2,.78);
  backdrop-filter:blur(6px);pointer-events:auto;}
.rangoli-modal.open{display:flex;}
.rangoli-panel{width:min(720px,92vw);background:linear-gradient(180deg,#22140c,#140c06);
  border:1px solid rgba(246,196,83,.5);border-radius:18px;
  box-shadow:0 30px 80px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,235,190,.18);
  padding:18px 20px 16px;color:#f6e8c8;position:relative;}
.rangoli-head{display:flex;justify-content:space-between;align-items:center;
  margin-bottom:12px;}
.rangoli-title{font-size:1.05rem;letter-spacing:1px;color:#f6c453;font-weight:bold;
  display:flex;align-items:center;gap:8px;}
.rangoli-title::before{content:"🌸";}
.rangoli-close{pointer-events:auto;cursor:pointer;background:rgba(255,255,255,.06);
  border:1px solid rgba(246,196,83,.3);color:#f6e0b0;border-radius:8px;
  width:32px;height:32px;font-size:1rem;}
.rangoli-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;align-items:center;}
.rangoli-group{display:flex;gap:6px;align-items:center;
  background:rgba(255,255,255,.04);border:1px solid rgba(246,196,83,.18);
  border-radius:10px;padding:5px 8px;}
.rangoli-group-label{font-size:.72rem;letter-spacing:1px;text-transform:uppercase;
  color:#d4b886;margin-right:4px;}
.rangoli-chip{cursor:pointer;pointer-events:auto;border-radius:8px;
  border:1px solid rgba(246,196,83,.28);background:rgba(30,18,10,.8);
  color:#f6e0b0;font-size:.78rem;padding:5px 10px;letter-spacing:.4px;
  transition:all .15s ease;}
.rangoli-chip:hover{border-color:rgba(246,196,83,.7);transform:translateY(-1px);}
.rangoli-chip.active{background:#f6c453;color:#1a0e06;border-color:#f6c453;
  font-weight:bold;box-shadow:0 0 14px rgba(246,196,83,.55);}
.rangoli-canvas-wrap{position:relative;display:flex;justify-content:center;
  background:radial-gradient(circle at 50% 50%,rgba(246,196,83,.08),rgba(0,0,0,.25));
  border:1px solid rgba(246,196,83,.25);border-radius:14px;padding:10px;}
.rangoli-canvas{display:block;border-radius:50%;cursor:crosshair;
  box-shadow:0 0 0 2px rgba(246,196,83,.35),0 12px 40px rgba(0,0,0,.6),
    inset 0 0 40px rgba(0,0,0,.45);
  background:#2a1a10;touch-action:none;}
.rangoli-footer{display:flex;justify-content:space-between;align-items:center;
  margin-top:12px;gap:10px;flex-wrap:wrap;}
.rangoli-hint{font-size:.82rem;color:#c8b48c;font-style:italic;}
.rangoli-actions{display:flex;gap:8px;}
.rangoli-btn{cursor:pointer;pointer-events:auto;border-radius:10px;
  border:1px solid rgba(246,196,83,.4);background:rgba(30,18,10,.85);
  color:#f6e0b0;font-size:.85rem;padding:8px 16px;letter-spacing:.5px;
  transition:all .15s ease;}
.rangoli-btn:hover{border-color:rgba(246,196,83,.8);transform:translateY(-1px);}
.rangoli-btn.primary{background:linear-gradient(180deg,#f6c453,#d4962a);
  color:#1a0e06;font-weight:bold;border-color:#f6c453;
  box-shadow:0 8px 20px rgba(246,196,83,.35);}
`;

/* ------------------------------------------------------------------ */
/*  UI CONTROLLER — creates overlay inside the Phaser canvas container */
/* ------------------------------------------------------------------ */
class CourtyardUI {
  private root!: HTMLDivElement;
  private dayBadge!: HTMLElement;
  private objectiveBadge!: HTMLElement;
  private promptTooltip!: HTMLElement;
  private toastContainer!: HTMLElement;
  private dialogueBox!: HTMLElement;
  private dialogueSpeaker!: HTMLElement;
  private dialogueText!: HTMLElement;
  private dialogueTimer: number | null = null;

  private rangoliModal!: HTMLDivElement;
  private rangoliCanvas!: HTMLCanvasElement;
  private rangoliCtx!: CanvasRenderingContext2D;
  private rangoliDots: RangoliDot[] = [];
  private rangoliPalette: string = 'marigold';
  private rangoliShape: string = 'lotus';
  private rangoliDrawing = false;
  private onRangoliDone: ((palette: string, shape: string, dots: RangoliDot[]) => void) | null = null;

  private palettes: Record<string, string[]> = {
    marigold: ['#f6c453', '#e8a13a', '#c44a3a', '#f4e0b0'],
    rose: ['#e44a5a', '#c8303e', '#f4c8d0', '#f6c453'],
    lotus: ['#f4c8d0', '#e8a0b0', '#f6c453', '#fbf3e4'],
    royal: ['#2f6f6a', '#c9a34a', '#c44a3a', '#f6c453'],
  };

  mount(canvas: HTMLCanvasElement): void {
    if (this.root) return;

    if (!document.getElementById(UI_STYLE_ID)) {
      const s = document.createElement('style');
      s.id = UI_STYLE_ID;
      s.textContent = UI_CSS;
      document.head.appendChild(s);
    }

    const host = canvas.parentElement ?? document.body;
    if (getComputedStyle(host).position === 'static') {
      host.style.position = 'relative';
    }

    this.root = document.createElement('div');
    this.root.className = 'ui-overlay';
    this.root.innerHTML = `
      <div class="vignette"></div>
      <div class="grain"></div>
      <div class="mist"></div>
      <div class="glow"></div>
      <div class="corner tl"></div>
      <div class="corner tr"></div>
      <div class="corner bl"></div>
      <div class="corner br"></div>
      <div class="top-bar">
        <div class="day-badge">Day 1</div>
        <div class="objective-badge"></div>
      </div>
      <div class="prompt-tooltip"></div>
      <div class="toast-container"></div>
      <div class="dialogue-box">
        <div class="dialogue-speaker"></div>
        <div class="dialogue-text"></div>
      </div>

      <!-- Rangoli Drawing Modal -->
      <div class="rangoli-modal">
        <div class="rangoli-panel">
          <div class="rangoli-head">
            <div class="rangoli-title">Draw Rangoli</div>
            <button class="rangoli-close" aria-label="Close">✕</button>
          </div>
          <div class="rangoli-toolbar">
            <div class="rangoli-group">
              <span class="rangoli-group-label">Colour</span>
              <button class="rangoli-chip active" data-palette="marigold">Marigold</button>
              <button class="rangoli-chip" data-palette="rose">Rose</button>
              <button class="rangoli-chip" data-palette="lotus">Lotus</button>
              <button class="rangoli-chip" data-palette="royal">Royal</button>
            </div>
            <div class="rangoli-group">
              <span class="rangoli-group-label">Pattern</span>
              <button class="rangoli-chip active" data-shape="lotus">Lotus</button>
              <button class="rangoli-chip" data-shape="star">Star</button>
              <button class="rangoli-chip" data-shape="mandala">Mandala</button>
              <button class="rangoli-chip" data-shape="free">Freehand</button>
            </div>
          </div>
          <div class="rangoli-canvas-wrap">
            <canvas class="rangoli-canvas" width="440" height="440"></canvas>
          </div>
          <div class="rangoli-footer">
            <div class="rangoli-hint">Drag on the circle to paint. Tap the centre to place a flower.</div>
            <div class="rangoli-actions">
              <button class="rangoli-btn" data-action="auto">Auto-pattern</button>
              <button class="rangoli-btn" data-action="clear">Clear</button>
              <button class="rangoli-btn primary" data-action="done">Place in Courtyard</button>
            </div>
          </div>
        </div>
      </div>
    `;
    host.appendChild(this.root);

    this.dayBadge        = this.root.querySelector('.day-badge')!;
    this.objectiveBadge  = this.root.querySelector('.objective-badge')!;
    this.promptTooltip   = this.root.querySelector('.prompt-tooltip')!;
    this.toastContainer  = this.root.querySelector('.toast-container')!;
    this.dialogueBox     = this.root.querySelector('.dialogue-box')!;
    this.dialogueSpeaker = this.root.querySelector('.dialogue-speaker')!;
    this.dialogueText    = this.root.querySelector('.dialogue-text')!;

    this.rangoliModal  = this.root.querySelector('.rangoli-modal')!;
    this.rangoliCanvas = this.root.querySelector('.rangoli-canvas')!;
    this.rangoliCtx    = this.rangoliCanvas.getContext('2d')!;

    this.wireRangoliModal();
  }

  unmount(): void {
    this.root?.remove();
    (this.root as any) = undefined;
  }

  setDay(day: number): void {
    if (this.dayBadge) this.dayBadge.textContent = `Day ${day}`;
  }

  setObjective(text: string): void {
    if (this.objectiveBadge) this.objectiveBadge.textContent = text;
  }

  setPrompt(text: string): void {
    if (!this.promptTooltip) return;
    if (text) {
      this.promptTooltip.textContent = text;
      this.promptTooltip.classList.add('visible');
    } else {
      this.promptTooltip.classList.remove('visible');
    }
  }

  toast(message: string): void {
    if (!this.toastContainer) return;
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = message;
    this.toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .4s';
      setTimeout(() => el.remove(), 400);
    }, 3000);
  }

  dialogue(speaker: string, text: string): void {
    if (!this.dialogueBox) return;
    this.dialogueSpeaker.textContent = speaker;
    this.dialogueText.textContent = text;
    this.dialogueBox.classList.add('visible');
    if (this.dialogueTimer) window.clearTimeout(this.dialogueTimer);
    this.dialogueTimer = window.setTimeout(() => {
      this.dialogueBox.classList.remove('visible');
    }, 5500);
  }

  /* ---------------- Rangoli Modal ---------------- */
  openRangoliDrawer(
    initialPalette: string,
    initialShape: string,
    onDone: (palette: string, shape: string, dots: RangoliDot[]) => void
  ): void {
    this.onRangoliDone = onDone;
    this.rangoliPalette = initialPalette;
    this.rangoliShape = initialShape;
    this.rangoliDots = [];

    // Sync active chips
    this.rangoliModal.querySelectorAll('.rangoli-chip').forEach((el) => {
      el.classList.remove('active');
      if (el.getAttribute('data-palette') === initialPalette) el.classList.add('active');
      if (el.getAttribute('data-shape') === initialShape) el.classList.add('active');
    });

    this.rangoliModal.classList.add('open');
    this.drawRangoliPreview();
    this.applyAutoPattern(initialShape);
  }

  closeRangoliDrawer(): void {
    this.rangoliModal.classList.remove('open');
    this.rangoliDrawing = false;
  }

  private wireRangoliModal(): void {
    this.rangoliModal.querySelector('.rangoli-close')!.addEventListener('click', () => {
      this.closeRangoliDrawer();
    });

    this.rangoliModal.querySelectorAll('.rangoli-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const pal = chip.getAttribute('data-palette');
        const shp = chip.getAttribute('data-shape');
        if (pal) {
          this.rangoliPalette = pal;
          this.rangoliModal.querySelectorAll('[data-palette]').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          this.drawRangoliPreview();
        }
        if (shp) {
          this.rangoliShape = shp;
          this.rangoliModal.querySelectorAll('[data-shape]').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          this.applyAutoPattern(shp);
        }
      });
    });

    this.rangoliModal.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        if (action === 'clear') {
          this.rangoliDots = [];
          this.drawRangoliPreview();
        } else if (action === 'auto') {
          this.applyAutoPattern(this.rangoliShape === 'free' ? 'lotus' : this.rangoliShape);
        } else if (action === 'done') {
          const dotsCopy = this.rangoliDots.map((d) => ({ ...d }));
          const pal = this.rangoliPalette;
          const shp = this.rangoliShape;
          this.closeRangoliDrawer();
          this.onRangoliDone?.(pal, shp, dotsCopy);
        }
      });
    });

    // Pointer drawing
    const getPos = (e: PointerEvent) => {
      const rect = this.rangoliCanvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * this.rangoliCanvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * this.rangoliCanvas.height;
      return { x, y };
    };

    const paintDot = (cx: number, cy: number) => {
      const nx = (cx - 220) / 200;
      const ny = (cy - 220) / 200;
      const dist = Math.hypot(nx, ny);
      if (dist > 1) return;
      const cols = this.palettes[this.rangoliPalette] ?? this.palettes.marigold;
      const idx = Math.floor(Math.random() * cols.length);
      const color = cols[idx];
      const r = 7 + Math.random() * 5;
      this.rangoliDots.push({ x: nx, y: ny, r, color });
      this.drawRangoliPreview();
    };

    this.rangoliCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.rangoliDrawing = true;
      this.rangoliCanvas.setPointerCapture(e.pointerId);
      const p = getPos(e);
      // Tap near center -> draw a flower/star burst
      if (Math.hypot(p.x - 220, p.y - 220) < 30) {
        this.addBurst(p.x, p.y, this.rangoliPalette, 10);
      } else {
        paintDot(p.x, p.y);
      }
    });

    this.rangoliCanvas.addEventListener('pointermove', (e) => {
      if (!this.rangoliDrawing) return;
      e.preventDefault();
      const p = getPos(e);
      paintDot(p.x, p.y);
    });

    const stop = () => { this.rangoliDrawing = false; };
    this.rangoliCanvas.addEventListener('pointerup', stop);
    this.rangoliCanvas.addEventListener('pointercancel', stop);
    this.rangoliCanvas.addEventListener('pointerleave', stop);
  }

  private addBurst(cx: number, cy: number, palette: string, count: number): void {
    const cols = this.palettes[palette] ?? this.palettes.marigold;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const nx = Math.cos(ang) * 0.35;
      const ny = Math.sin(ang) * 0.35;
      this.rangoliDots.push({ x: nx, y: ny, r: 9, color: cols[i % cols.length] });
    }
    this.rangoliDots.push({ x: 0, y: 0, r: 14, color: cols[0] });
    this.drawRangoliPreview();
  }

  private applyAutoPattern(shape: string): void {
    this.rangoliDots = [];
    const cols = this.palettes[this.rangoliPalette] ?? this.palettes.marigold;

    if (shape === 'lotus') {
      for (let ring = 0; ring < 3; ring++) {
        const rad = 0.32 + ring * 0.26;
        const petals = 8 + ring * 4;
        for (let i = 0; i < petals; i++) {
          const ang = (i / petals) * Math.PI * 2 + ring * 0.35;
          this.rangoliDots.push({
            x: Math.cos(ang) * rad,
            y: Math.sin(ang) * rad,
            r: 9 - ring * 1.5,
            color: cols[(i + ring) % cols.length],
          });
        }
      }
      this.rangoliDots.push({ x: 0, y: 0, r: 16, color: cols[0] });
    } else if (shape === 'star') {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const rad = i % 2 === 0 ? 0.72 : 0.42;
        this.rangoliDots.push({
          x: Math.cos(ang) * rad,
          y: Math.sin(ang) * rad,
          r: 10,
          color: cols[i % cols.length],
        });
      }
      this.rangoliDots.push({ x: 0, y: 0, r: 15, color: cols[1 % cols.length] });
    } else if (shape === 'mandala') {
      for (let ring = 0; ring < 4; ring++) {
        const rad = 0.22 + ring * 0.2;
        const count = 6 + ring * 4;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + ring * 0.4;
          this.rangoliDots.push({
            x: Math.cos(ang) * rad,
            y: Math.sin(ang) * rad,
            r: 8 - ring * 1.2,
            color: cols[(i + ring) % cols.length],
          });
        }
      }
      this.rangoliDots.push({ x: 0, y: 0, r: 14, color: cols[0] });
    }
    this.drawRangoliPreview();
  }

  private drawRangoliPreview(): void {
    const ctx = this.rangoliCtx;
    const W = this.rangoliCanvas.width;
    const H = this.rangoliCanvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = 200;

    ctx.clearRect(0, 0, W, H);

    // Dark earthy base
    const base = ctx.createRadialGradient(cx, cy, 10, cx, cy, R + 20);
    base.addColorStop(0, '#3a2618');
    base.addColorStop(0.75, '#24160e');
    base.addColorStop(1, '#160c06');
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 20, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm halo
    const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, R);
    halo.addColorStop(0, 'rgba(246,196,83,0.16)');
    halo.addColorStop(1, 'rgba(246,196,83,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Guide rings
    ctx.strokeStyle = 'rgba(246,196,83,0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.52, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // Outer marigold rim
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.94, 0, Math.PI * 2); ctx.stroke();

    // Dots
    for (const d of this.rangoliDots) {
      const px = cx + d.x * R;
      const py = cy + d.y * R;
      // Soft glow
      const g = ctx.createRadialGradient(px, py, 1, px, py, d.r * 1.7);
      g.addColorStop(0, d.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, py, d.r * 1.7, 0, Math.PI * 2); ctx.fill();
      // Solid dot
      ctx.fillStyle = d.color;
      ctx.beginPath(); ctx.arc(px, py, d.r * 0.8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

/* ------------------------------------------------------------------ */
/*  SCENE                                                              */
/* ------------------------------------------------------------------ */
export class CourtyardScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private interactables: Interactable[] = [];
  private nearest: Interactable | null = null;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private rainGroup!: Phaser.GameObjects.Group;
  private petals!: Phaser.GameObjects.Group;
  private day: number = 1;
  private lastStepAt = 0;
  private isWalking = false;

  private ui = new CourtyardUI();
  private uiBound = false;
  private aartiActive = false;
  private rangoliOpen = false;

  constructor() { super('Courtyard'); }

  init(data: CourtyardData): void {
    this.day = data.day ?? store.get().day;
  }

  create(): void {
    const { width, height } = this.scale;
    const state = store.get();

    /* --- Mount the realistic UI overlay over the Phaser canvas --- */
    this.ui.mount(this.game.canvas);
    this.uiBound = true;

    this.ui.setDay(this.day);
    this.ui.setObjective(this.currentObjective());

    /* --- Sky + clouds --- */
    this.add.image(width / 2, height * 0.22, 'sky')
      .setDisplaySize(width * 1.4, height * 0.55)
      .setScrollFactor(0.2);
    for (let i = 0; i < 4; i++) {
      const c = this.add.image(width * (0.15 + i * 0.25), height * (0.12 + (i % 2) * 0.06), 'cloud')
        .setAlpha(0.7).setScale(1.4 + (i % 2) * 0.4).setScrollFactor(0.3);
      this.tweens.add({ targets: c, x: c.x + 60, duration: 18000 + i * 4000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    /* --- Ground --- */
    this.add.tileSprite(width / 2, height * 0.85, width * 2, height * 0.6, 'ground').setScrollFactor(0.8);
    this.add.tileSprite(width / 2, height * 0.9, width * 2, 90, 'path').setScrollFactor(0.9).setAlpha(0.85);

    /* --- House --- */
    const houseX = width * 0.5;
    const houseY = height * 0.48;
    this.add.image(houseX, houseY, 'house-wall').setDisplaySize(620, 240);
    this.add.image(houseX, houseY - 150, 'roof-tiles').setDisplaySize(700, 170);
    this.add.image(houseX - 270, houseY + 30, 'veranda-pillar').setDisplaySize(40, 220);
    this.add.image(houseX + 270, houseY + 30, 'veranda-pillar').setDisplaySize(40, 220);
    this.add.image(houseX, houseY + 40, 'door').setDisplaySize(90, 160);
    if (state.flags.garlandsPlaced) {
      this.add.image(houseX, houseY - 44, 'toran').setDisplaySize(120, 30);
    }

    /* --- Trees --- */
    this.add.image(width * 0.12, height * 0.62, 'mango-tree').setDisplaySize(240, 280);
    this.add.image(width * 0.88, height * 0.58, 'coconut-palm').setDisplaySize(170, 290);
    this.add.image(width * 0.76, height * 0.66, 'mango-tree').setDisplaySize(190, 220).setFlipX(true);

    /* --- Vrindavan --- */
    const vrindavanX = houseX + 380;
    const vrindavanY = height * 0.8;
    this.add.image(vrindavanX, vrindavanY, 'vrindavan').setDisplaySize(80, 130);

    /* --- Puddles --- */
    if (this.day <= 2) {
      this.add.image(width * 0.22, height * 0.88, 'puddle').setDisplaySize(90, 36).setAlpha(0.8);
      this.add.image(width * 0.74, height * 0.92, 'puddle').setDisplaySize(70, 30).setAlpha(0.75);
    }

    /* --- RANGOLI (always visible once drawn, even before Bappa arrives) --- */
    const shrineX = width * 0.5;
    const shrineY = height * 0.64;
    if (state.flags.rangoliDone) {
      this.drawRangoli(
        shrineX,
        shrineY + 80,
        state.rangoli.palette,
        state.rangoli.shape,
        (state.rangoli as any).dots
      );
    }

    /* --- Shrine --- */
    if (state.flags.bappaArrived) {
      this.add.image(shrineX, shrineY + 30, 'makhar').setDisplaySize(170, 62);
      const idol = this.add.image(shrineX, shrineY - 30, 'ganpati').setDisplaySize(140, 180);
      this.tweens.add({ targets: idol, y: idol.y - 4, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

      if (state.flags.garlandsPlaced) {
        const garlandTex = state.garlandColor === 'yellow' ? 'garland-marigold'
          : state.garlandColor === 'white' ? 'garland-lotus'
          : state.garlandColor === 'rose' ? 'garland-rose'
          : 'garland-marigold';
        this.add.image(shrineX - 70, shrineY - 40, garlandTex).setDisplaySize(90, 20).setAngle(-25);
        this.add.image(shrineX + 70, shrineY - 40, garlandTex).setDisplaySize(90, 20).setAngle(25);
      }

      if (this.day >= 4 || state.flags.aartiDone) {
        this.add.image(shrineX - 100, shrineY + 80, 'diya').setDisplaySize(36, 40);
        this.add.image(shrineX + 100, shrineY + 80, 'diya').setDisplaySize(36, 40);
        this.add.image(shrineX - 60, shrineY + 90, 'diya').setDisplaySize(32, 36);
        this.add.image(shrineX + 60, shrineY + 90, 'diya').setDisplaySize(32, 36);
      }
    }

    /* --- NPCs --- */
    if (this.day >= 2) {
      this.add.image(width * 0.20, height * 0.78, 'neighbour-lady').setDisplaySize(64, 120);
      this.add.image(width * 0.82, height * 0.78, 'npc-male').setDisplaySize(64, 120);
    }
    if (this.day === 4) {
      this.add.image(width * 0.28, height * 0.84, 'npc-elder').setDisplaySize(64, 120);
      this.add.image(width * 0.70, height * 0.82, 'npc-female').setDisplaySize(64, 120);
    }

    /* --- Walk animation --- */
    if (!this.anims.exists('player-walk')) {
      this.anims.create({
        key: 'player-walk',
        frames: [
          { key: 'player-walk-0' },
          { key: 'player-walk-1' },
          { key: 'player-walk-2' },
          { key: 'player-walk-3' },
        ],
        frameRate: 8,
        repeat: -1,
      });
    }

    /* --- Player --- */
    const startX = width * 0.5;
    const startY = height * 0.86;
    this.playerShadow = this.add.ellipse(startX, startY + 38, 44, 14, 0x000000, 0.3);
    this.player = this.add.sprite(startX, startY, 'player').setDisplaySize(64, 120);
    this.player.setDepth(startY);

    /* --- Rain --- */
    this.rainGroup = this.add.group();
    if (this.day <= 2 && !state.settings.reducedMotion) {
      for (let i = 0; i < 70; i++) {
        const drop = this.add.image(Math.random() * width, Math.random() * height, 'raindrop').setAlpha(0.5);
        this.rainGroup.add(drop);
        this.tweens.add({
          targets: drop,
          y: drop.y + height,
          x: drop.x - 60,
          duration: 900 + Math.random() * 500,
          repeat: -1,
          delay: Math.random() * 800,
        });
      }
    }

    /* --- Petals --- */
    this.petals = this.add.group();
    if (!state.settings.reducedMotion) {
      this.time.addEvent({
        delay: 700,
        loop: true,
        callback: () => {
          const p = this.add.image(Math.random() * this.scale.width, -10, 'petal').setAlpha(0.8);
          this.petals.add(p);
          this.tweens.add({
            targets: p,
            y: this.scale.height + 20,
            x: p.x + (Math.random() - 0.5) * 120,
            angle: 360 * (Math.random() - 0.5),
            duration: 6000 + Math.random() * 3000,
            onComplete: () => p.destroy(),
          });
        },
      });
    }

    /* --- Input --- */
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    }
    input.attach();

    this.buildInteractables();

    this.cameras.main.setBackgroundColor('#1a1210');
    this.cameras.main.fadeIn(600, 26, 18, 16);

    audio.resume().then(() => {
      audio.startAmbience();
      const mood = this.day <= 2 ? 'morning' : this.day === 3 ? 'bhajan' : this.day === 4 ? 'evening' : 'festive';
      audio.startMusic(mood);
    });

    /* --- Wire UI to EventBus so external systems keep working --- */
    this.bindEventBus();

    EventBus.emit(EVENTS.OBJECTIVE, this.currentObjective());

    if (!state.tutorialSeen) {
      store.set({ tutorialSeen: true });
      this.time.delayedCall(900, () => {
        EventBus.emit(EVENTS.DIALOGUE, {
          speaker: 'Aai',
          mr: 'वासुदेव! अंगण स्वच्छ कर, रांगोळी घाल, आणि बाप्पाचं स्वागत कर.',
          en: 'Vasudev! Clean the courtyard, make a rangoli, and welcome Bappa.',
        });
      });
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.interactables.forEach((i) => i.destroy());
      this.interactables = [];
      input.setTouchDir(0, 0);
      this.unbindEventBus();
      this.ui.unmount();
      this.uiBound = false;
    });
  }

  /* ------------------------------------------------------------------ */
  /*  EventBus -> UI bridge                                              */
  /* ------------------------------------------------------------------ */
  private onObjective = (text: string) => this.ui.setObjective(text);
  private onPrompt = (data: { text: string }) => this.ui.setPrompt(data?.text ?? '');
  private onToast = (msg: string) => this.ui.toast(msg);
  private onDialogue = (data: { speaker: string; mr?: string; en?: string }) =>
    this.ui.dialogue(data.speaker, data.en ?? data.mr ?? '');
  private onDayComplete = (data: { day: number }) => {
    this.ui.toast(`Day ${data.day} complete!`);
    this.ui.setDay(data.day + 1);
  };

  private bindEventBus(): void {
    EventBus.on(EVENTS.OBJECTIVE, this.onObjective);
    EventBus.on(EVENTS.PROMPT, this.onPrompt);
    EventBus.on(EVENTS.TOAST, this.onToast);
    EventBus.on(EVENTS.DIALOGUE, this.onDialogue);
    EventBus.on(EVENTS.DAY_COMPLETE, this.onDayComplete);
  }

  private unbindEventBus(): void {
    EventBus.off(EVENTS.OBJECTIVE, this.onObjective);
    EventBus.off(EVENTS.PROMPT, this.onPrompt);
    EventBus.off(EVENTS.TOAST, this.onToast);
    EventBus.off(EVENTS.DIALOGUE, this.onDialogue);
    EventBus.off(EVENTS.DAY_COMPLETE, this.onDayComplete);
  }

  /* ------------------------------------------------------------------ */
  /*  Rangoli drawing in the courtyard                                   */
  /* ------------------------------------------------------------------ */
  private drawRangoli(
    x: number,
    y: number,
    palette: string,
    shape: string,
    customDots?: RangoliDot[]
  ): void {
    const colors: Record<string, string[]> = {
      marigold: ['#f6c453', '#e8a13a', '#c44a3a', '#f4e0b0'],
      rose: ['#e44a5a', '#c8303e', '#f4c8d0', '#f6c453'],
      lotus: ['#f4c8d0', '#e8a0b0', '#f6c453', '#fbf3e4'],
      royal: ['#2f6f6a', '#c9a34a', '#c44a3a', '#f6c453'],
    };
    const cols = colors[palette] ?? colors.marigold;
    const g = this.add.graphics();
    g.setDepth(y + 1);

    // Soft grounded shadow
    g.fillStyle(0x000000, 0.18);
    g.fillEllipse(x, y + 6, 150, 62);

    // Glowing base
    g.fillStyle(Phaser.Display.Color.HexStringToColor(cols[0]).color, 0.12);
    g.fillEllipse(x, y, 140, 56);

    // Outer marigold ring
    g.lineStyle(3, Phaser.Display.Color.HexStringToColor(cols[0]).color, 0.95);
    g.strokeEllipse(x, y, 134, 52);

    // If we have custom drawn dots from the drawer, render them
    if (customDots && customDots.length > 0) {
      const R = 58; // horizontal scale
      const Ry = 24; // vertical scale (perspective ellipse)
      for (const d of customDots) {
        const px = x + d.x * R;
        const py = y + d.y * Ry;
        const c = Phaser.Display.Color.HexStringToColor(d.color).color;
        g.fillStyle(c, 0.95);
        g.fillCircle(px, py, Math.max(3, d.r * 0.55));
        // inner highlight
        g.fillStyle(0xffffff, 0.18);
        g.fillCircle(px - 1, py - 1, Math.max(1.5, d.r * 0.25));
      }
      return;
    }

    // Fallback procedural shapes
    if (shape === 'lotus') {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const px = x + Math.cos(ang) * 42;
        const py = y + Math.sin(ang) * 18;
        g.fillStyle(Phaser.Display.Color.HexStringToColor(cols[i % cols.length]).color, 0.95);
        g.fillEllipse(px, py, 26, 14);
      }
      g.fillStyle(Phaser.Display.Color.HexStringToColor(cols[0]).color, 1);
      g.fillCircle(x, y, 12);
    } else if (shape === 'star') {
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const px = x + Math.cos(ang) * 44;
        const py = y + Math.sin(ang) * 20;
        g.fillStyle(Phaser.Display.Color.HexStringToColor(cols[i % cols.length]).color, 0.95);
        g.fillCircle(px, py, 11);
      }
      g.fillStyle(Phaser.Display.Color.HexStringToColor(cols[1]).color, 1);
      g.fillCircle(x, y, 14);
    } else {
      for (let r = 48; r > 8; r -= 12) {
        g.lineStyle(6, Phaser.Display.Color.HexStringToColor(cols[(r / 12) % cols.length | 0]).color, 0.9);
        g.strokeEllipse(x, y, r * 2, r * 0.9);
      }
      g.fillStyle(Phaser.Display.Color.HexStringToColor(cols[0]).color, 1);
      g.fillCircle(x, y, 10);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Interactables                                                      */
  /* ------------------------------------------------------------------ */
  private buildInteractables(): void {
    const state = store.get();
    const { width, height } = this.scale;

    const add = (opts: any) => {
      const it = new Interactable(this, opts);
      this.interactables.push(it);
      return it;
    };

    /* ============ DAY 1 ============ */
    if (this.day === 1 && !state.flags.swept) {
      const patches: Array<[number, number]> = [
        [width * 0.4, height * 0.84],
        [width * 0.55, height * 0.9],
        [width * 0.66, height * 0.82],
      ];
      let cleaned = 0;
      patches.forEach(([px, py]) => {
        const dust = this.add.image(px, py, 'dust-patch').setDisplaySize(72, 32).setAlpha(0.9);
        const it = new Interactable(this, {
          x: px, y: py, texture: 'broom', promptText: 'Sweep (E)', radius: 90,
          onInteract: () => {
            audio.sweep();
            this.tweens.add({
              targets: dust, alpha: 0, scale: 0.3, duration: 500,
              onComplete: () => {
                dust.destroy();
                cleaned++;
                if (cleaned >= 3) {
                  store.setFlag('swept', true);
                  audio.success();
                  EventBus.emit(EVENTS.TOAST, 'Courtyard swept!');
                  EventBus.emit(EVENTS.OBJECTIVE, this.currentObjective());
                  this.scene.restart({ day: this.day });
                } else {
                  EventBus.emit(EVENTS.TOAST, `${cleaned}/3 swept`);
                }
              },
            });
          },
          once: true,
        });
        this.interactables.push(it);
      });
    }

    if (this.day === 1 && state.flags.swept && !state.flags.rangoliDone) {
      add({
        x: width * 0.5, y: height * 0.70,
        texture: 'rangoli-base',
        promptText: 'Draw rangoli (E)',
        radius: 110,
        scale: 1.15,
        onInteract: () => {
          EventBus.emit(EVENTS.DIALOGUE, {
            speaker: 'Aai',
            mr: 'रांगोळीचा रंग निवड आणि सुंदर रांगोळी काढ.',
            en: 'Choose a rangoli colour and draw a beautiful pattern.',
          });
          const cur = store.get().rangoli;
          this.rangoliOpen = true;
          this.ui.openRangoliDrawer(cur.palette, cur.shape, (palette, shape, dots) => {
            store.set({
              rangoli: { palette, shape, dots } as any,
            });
            store.setFlag('rangoliDone', true);
            audio.softChime();
            audio.success();
            EventBus.emit(EVENTS.TOAST, `Rangoli placed: ${palette} ${shape}`);
            EventBus.emit(EVENTS.OBJECTIVE, this.currentObjective());
            this.rangoliOpen = false;
            this.scene.restart({ day: this.day });
          });
        },
        once: true,
      });
    }

    if (this.day === 1 && state.flags.rangoliDone && !state.flags.garlandsPlaced) {
      add({
        x: width * 0.5, y: height * 0.44,
        texture: 'garland-marigold',
        promptText: 'Hang garlands & toran (E)',
        radius: 110, scale: 0.7,
        onInteract: () => {
          const colors = ['orange', 'yellow', 'white', 'rose'];
          const cur = store.get().garlandColor;
          const next = colors[(colors.indexOf(cur) + 1) % colors.length];
          store.set({ garlandColor: next });
          store.setFlag('garlandsPlaced', true);
          audio.success();
          EventBus.emit(EVENTS.TOAST, `Garlands hung: ${next}`);
          this.scene.restart({ day: this.day });
        },
        once: true,
      });
    }

    if (this.day === 1 && state.flags.garlandsPlaced && !state.flags.modakDone) {
      add({
        x: width * 0.5, y: height * 0.5,
        texture: 'door',
        promptText: 'Go to kitchen (E)',
        radius: 100, scale: 0.7,
        onInteract: () => {
          audio.step();
          this.scene.start('Kitchen');
        },
      });
    }

    if (this.day === 1 && state.flags.modakDone && !state.flags.bappaArrived) {
      add({
        x: width * 0.86, y: height * 0.86,
        texture: 'path',
        promptText: 'Join Bappa\'s arrival (E)',
        radius: 120, scale: 0.4,
        onInteract: () => {
          audio.step();
          this.scene.start('Village', { mode: 'arrival' });
        },
      });
    }

    if (this.day === 1 && state.flags.bappaArrived) {
      this.time.delayedCall(1400, () => this.completeDay(1));
    }

    /* ============ DAY 2 ============ */
    if (this.day === 2 && !state.flags.naivedyaDone) {
      add({
        x: width * 0.5, y: height * 0.64,
        texture: 'modak-plate',
        promptText: 'Arrange naivedya (E)',
        radius: 110, scale: 0.8,
        onInteract: () => {
          store.setFlag('naivedyaDone', true);
          audio.success();
          EventBus.emit(EVENTS.DIALOGUE, {
            speaker: 'Aai',
            mr: 'नैवेद्य तयार! आता शेजाऱ्यांना प्रसाद दे.',
            en: 'Naivedya is ready! Now take prasad to the neighbours.',
          });
          EventBus.emit(EVENTS.OBJECTIVE, this.currentObjective());
          this.scene.restart({ day: this.day });
        },
        once: true,
      });
    }

    if (this.day === 2 && state.flags.naivedyaDone) {
      const delivered = store.get().flags.prasadDelivered;

      if (delivered < 3) {
        const spots: Array<[number, number, string]> = [
          [width * 0.20, height * 0.84, 'Neighbour Tai'],
          [width * 0.82, height * 0.84, 'Kaka'],
          [width * 0.50, height * 0.90, 'Aaji'],
        ];
        spots.forEach(([sx, sy, name], idx) => {
          if (delivered === idx) {
            add({
              x: sx, y: sy,
              texture: 'tray',
              promptText: `Deliver prasad to ${name} (E)`,
              radius: 130, scale: 0.9,
              onInteract: () => {
                audio.success();
                store.setFlag('prasadDelivered', store.get().flags.prasadDelivered + 1);
                EventBus.emit(EVENTS.DIALOGUE, {
                  speaker: name,
                  mr: 'प्रसादाबद्दल धन्यवाद! बाप्पा सुखी ठेवो.',
                  en: 'Thank you for the prasad! May Bappa bless us.',
                });
                EventBus.emit(EVENTS.OBJECTIVE, this.currentObjective());
                const newCount = store.get().flags.prasadDelivered;
                if (newCount >= 3) {
                  this.time.delayedCall(900, () => this.completeDay(2));
                } else {
                  this.scene.restart({ day: this.day });
                }
              },
              once: true,
            });
          }
        });
      } else {
        this.time.delayedCall(600, () => this.completeDay(2));
      }
    }

    /* ============ DAY 3 ============ */
    if (this.day === 3 && !state.flags.bhajanDone) {
      add({
        x: width * 0.5, y: height * 0.64,
        texture: 'makhar',
        promptText: 'Join the bhajan gathering (E)',
        radius: 120, scale: 0.8,
        onInteract: () => {
          audio.step();
          this.scene.start('Bhajan');
        },
      });
    }

    /* ============ DAY 4 ============ */
    if (this.day === 4 && !state.flags.aartiDone) {
      add({
        x: width * 0.12, y: height * 0.7,
        texture: 'flower',
        promptText: 'Gather flowers (E)',
        radius: 100,
        onInteract: () => {
          store.update((s) => ({ flowersCollected: s.flowersCollected + 1 }));
          audio.softChime();
          EventBus.emit(EVENTS.TOAST, `Flowers: ${store.get().flowersCollected}`);
          if (store.get().flowersCollected >= 5) {
            EventBus.emit(EVENTS.OBJECTIVE, 'Now perform the aarti at the shrine');
            this.scene.restart({ day: this.day });
          }
        },
      });
      if (store.get().flowersCollected >= 5) {
        add({
          x: width * 0.5, y: height * 0.64,
          texture: 'aarti-thali',
          promptText: 'Perform Aarti (E)',
          radius: 120, scale: 0.9,
          onInteract: () => { this.performAarti(); },
          once: true,
        });
      }
    }

    /* ============ DAY 5 ============ */
    if (this.day === 5 && !state.flags.farewellDone) {
      add({
        x: width * 0.5, y: height * 0.64,
        texture: 'modak-plate',
        promptText: 'Make final offering (E)',
        radius: 120, scale: 0.9,
        onInteract: () => {
          audio.softChime();
          EventBus.emit(EVENTS.DIALOGUE, {
            speaker: 'Aai',
            mr: 'आता बाप्पाला निरोप देऊया. चल, तलावाकडे चल.',
            en: 'Now let us say goodbye to Bappa. Come, let us go to the lake.',
          });
          store.setFlag('farewellDone', true);
          this.time.delayedCall(1200, () => {
            this.scene.start('Waterfront');
          });
        },
        once: true,
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Aarti                                                              */
  /* ------------------------------------------------------------------ */
  private performAarti(): void {
    const { width, height } = this.scale;
    const thali = this.add.image(width * 0.5, height * 0.55, 'aarti-thali').setDisplaySize(180, 130);
    const ring = this.add.circle(width * 0.5, height * 0.55, 120, 0x000000, 0).setStrokeStyle(3, 0xf6c453, 0.8);
    let progress = 0;
    let lastAngle = 0;
    let sweep = 0;
    audio.bell();

    const onPointerMove = (p: Phaser.Input.Pointer) => {
      const dx = p.worldX - thali.x;
      const dy = p.worldY - thali.y;
      const ang = Math.atan2(dy, dx);
      if (lastAngle !== 0) {
        let diff = ang - lastAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        sweep += Math.abs(diff);
        progress = Math.min(1, sweep / (Math.PI * 6));
        thali.setAngle((thali.angle || 0) + diff * 18);
        if (progress >= 1 && !this.aartiActive) {
          this.finishAarti(thali, ring, onPointerMove);
        }
      }
      lastAngle = ang;
    };

    this.input.on('pointermove', onPointerMove);

    thali.setInteractive({ useHandCursor: true });
    thali.on('pointerdown', () => {
      progress = Math.min(1, progress + 0.25);
      audio.bell();
      if (progress >= 1) this.finishAarti(thali, ring, onPointerMove);
    });

    EventBus.emit(EVENTS.TOAST, 'Circle the thali (or tap it) to perform aarti');
  }

  private finishAarti(thali: Phaser.GameObjects.Image, ring: Phaser.GameObjects.Arc, handler: any): void {
    if (this.aartiActive) return;
    this.aartiActive = true;
    this.input.off('pointermove', handler);
    audio.bell();
    audio.conch();
    this.tweens.add({ targets: [thali, ring], scale: 1.2, alpha: 0.6, duration: 800, yoyo: true });
    store.setFlag('aartiDone', true);
    EventBus.emit(EVENTS.TOAST, 'Aarti complete — Bappa is pleased!');
    this.time.delayedCall(2200, () => {
      this.aartiActive = false;
      this.completeDay(4);
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Objective text                                                     */
  /* ------------------------------------------------------------------ */
  private currentObjective(): string {
    const s = store.get();
    if (this.day === 1) {
      if (!s.flags.swept) return 'Sweep the courtyard dust (walk up to patches, press E)';
      if (!s.flags.rangoliDone) return 'Draw a rangoli in the courtyard';
      if (!s.flags.garlandsPlaced) return 'Hang garlands and toran on the house';
      if (!s.flags.modakDone) return 'Enter the kitchen (door) and make modak';
      if (!s.flags.bappaArrived) return 'Join Bappa\'s arrival procession';
      return 'Bappa is home!';
    }
    if (this.day === 2) {
      if (!s.flags.naivedyaDone) return 'Arrange the naivedya plate at the shrine';
      if (s.flags.prasadDelivered < 3) return `Deliver prasad to neighbours (${s.flags.prasadDelivered}/3)`;
      return 'Day 2 complete!';
    }
    if (this.day === 3) {
      return s.flags.bhajanDone ? 'Day 3 complete!' : 'Join the bhajan gathering at the shrine';
    }
    if (this.day === 4) {
      if (s.flowersCollected < 5) return `Gather flowers (${s.flowersCollected}/5)`;
      if (!s.flags.aartiDone) return 'Perform the aarti at the shrine';
      return 'Day 4 complete!';
    }
    if (this.day === 5) {
      return s.flags.farewellDone ? 'Walk to the waterfront' : 'Make the final offering at the shrine';
    }
    return '';
  }

  private completeDay(day: number): void {
    audio.success();
    EventBus.emit(EVENTS.DAY_COMPLETE, { day });
  }

  /* ------------------------------------------------------------------ */
  /*  Update loop                                                        */
  /* ------------------------------------------------------------------ */
  update(time: number, _delta: number): void {
    // Pause movement/interaction while the rangoli drawer is open
    if (this.rangoliOpen) return;

    const { width, height } = this.scale;
    const speed = 2.4;
    const dir = input.getDir();
    const moving = dir.x !== 0 || dir.y !== 0;

    if (moving) {
      const nx = Phaser.Math.Clamp(this.player.x + dir.x * speed, 60, width - 60);
      const ny = Phaser.Math.Clamp(this.player.y + dir.y * speed, height * 0.55, height - 70);
      this.player.setPosition(nx, ny);
      this.playerShadow.setPosition(nx, ny + 38);
      this.player.setDepth(ny);
      this.player.setFlipX(dir.x < 0);
      if (time - this.lastStepAt > 340) {
        audio.step();
        this.lastStepAt = time;
      }
    }

    if (moving && !this.isWalking) {
      this.isWalking = true;
      this.player.anims.play('player-walk', true);
    } else if (!moving && this.isWalking) {
      this.isWalking = false;
      this.player.anims.stop();
      this.player.setTexture('player');
    }

    let found: Interactable | null = null;
    let foundDist = Infinity;
    for (const it of this.interactables) {
      if (it.done) continue;
      if (it.isInRange(this.player.x, this.player.y)) {
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y);
        if (d < foundDist) { found = it; foundDist = d; }
      }
    }
    if (found !== this.nearest) {
      this.nearest?.setHighlighted(false);
      found?.setHighlighted(true);
      this.nearest = found;
      EventBus.emit(EVENTS.PROMPT, { text: found ? found.promptText : '' });
    }

    if (this.nearest && input.isInteractPressed()) {
      if (input.consume('e') || input.consume(' ')) {
        this.nearest.trigger();
      }
    }
  }
}