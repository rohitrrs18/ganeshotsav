// KitchenScene.ts
// Fixed drag & drop + realistic modak procedure + internal-CSS HUD.

import Phaser from 'phaser';
import { store } from '../state/store';
import { EventBus, EVENTS } from '../systems/EventBus';
import { audio } from '../systems/AudioSystem';

/* ------------------------------------------------------------------ */
/*  INTERNAL CSS                                                       */
/* ------------------------------------------------------------------ */
const KITCHEN_STYLE_ID = 'kitchen-ui-style-v2';
const KITCHEN_CSS = `
.kitchen-overlay{position:absolute;inset:0;pointer-events:none;z-index:30;
  font-family:'Georgia','Times New Roman',serif;overflow:hidden;}
.kitchen-overlay .k-vignette{position:absolute;inset:0;z-index:1;
  background:radial-gradient(ellipse at 50% 45%,transparent 46%,rgba(10,5,2,.5) 76%,rgba(5,2,1,.86) 100%);}
.kitchen-overlay .k-grain{position:absolute;inset:0;z-index:2;opacity:.28;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.09 0'/></filter><rect width='180' height='180' filter='url(%23n)'/></svg>");
  background-repeat:repeat;}
.kitchen-overlay .k-warm{position:absolute;inset:0;z-index:3;
  background:radial-gradient(circle at 50% 60%,rgba(246,196,83,.10) 0%,transparent 60%);}
.kitchen-overlay .k-corner{position:absolute;width:70px;height:70px;z-index:6;
  border-color:rgba(246,196,83,.22);border-style:solid;}
.k-corner.tl{top:12px;left:12px;border-width:2px 0 0 2px;border-top-left-radius:6px;}
.k-corner.tr{top:12px;right:12px;border-width:2px 2px 0 0;border-top-right-radius:6px;}
.k-corner.bl{bottom:12px;left:12px;border-width:0 0 2px 2px;border-bottom-left-radius:6px;}
.k-corner.br{bottom:12px;right:12px;border-width:0 2px 2px 0;border-bottom-right-radius:6px;}
.k-header{position:absolute;top:16px;left:20px;right:20px;z-index:20;
  display:flex;justify-content:space-between;align-items:flex-start;}
.k-title-box{background:linear-gradient(180deg,rgba(26,15,9,.86),rgba(14,8,4,.92));
  backdrop-filter:blur(8px);border:1px solid rgba(246,196,83,.42);border-radius:12px;
  padding:9px 20px 10px 18px;color:#f6e2b4;box-shadow:0 10px 28px rgba(0,0,0,.68),
  inset 0 1px 0 rgba(255,236,190,.18);text-shadow:0 2px 6px rgba(0,0,0,.85);}
.k-title-box .k-title{font-size:1rem;letter-spacing:1.2px;color:#f6c453;font-weight:bold;
  display:flex;align-items:center;gap:8px;}
.k-title-box .k-title::before{content:'🪔';filter:drop-shadow(0 0 7px rgba(246,196,83,.9));}
.k-title-box .k-subtitle{font-size:.8rem;color:#d8c29a;font-style:italic;margin-top:2px;}
.k-back{pointer-events:auto;cursor:pointer;border-radius:10px;
  background:linear-gradient(180deg,rgba(26,15,9,.86),rgba(14,8,4,.92));
  border:1px solid rgba(246,196,83,.4);color:#f6e0b0;font-size:.88rem;
  padding:9px 16px;letter-spacing:.6px;box-shadow:0 8px 22px rgba(0,0,0,.65),
  inset 0 1px 0 rgba(255,236,190,.16);transition:all .15s ease;}
.k-back:hover{border-color:rgba(246,196,83,.8);transform:translateY(-1px);}
.k-step{position:absolute;top:92px;left:50%;transform:translateX(-50%);
  z-index:20;background:rgba(18,10,6,.9);backdrop-filter:blur(10px);
  border:1px solid rgba(246,196,83,.5);border-radius:12px;
  padding:10px 26px;color:#fbe9c4;font-size:.98rem;letter-spacing:.5px;
  text-align:center;box-shadow:0 12px 32px rgba(0,0,0,.72),
  inset 0 1px 0 rgba(255,236,190,.2);max-width:min(680px,80vw);}
.k-step .k-step-mr{font-size:.85rem;color:#d8c29a;font-style:italic;margin-top:3px;}
.k-progress{position:absolute;bottom:24px;left:50%;transform:translateX(-50%);
  z-index:20;width:min(520px,74vw);background:rgba(18,10,6,.88);
  backdrop-filter:blur(10px);border:1px solid rgba(246,196,83,.35);
  border-radius:12px;padding:10px 18px;box-shadow:0 12px 32px rgba(0,0,0,.72);}
.k-progress-track{height:8px;border-radius:6px;background:rgba(255,255,255,.08);
  overflow:hidden;border:1px solid rgba(246,196,83,.25);}
.k-progress-fill{height:100%;width:0%;border-radius:6px;
  background:linear-gradient(90deg,#f6c453,#e8962a);
  box-shadow:0 0 12px rgba(246,196,83,.6);transition:width .35s ease;}
.k-progress-label{display:flex;justify-content:space-between;font-size:.78rem;
  color:#d8c29a;margin-bottom:6px;letter-spacing:.5px;}
.k-toasts{position:absolute;top:160px;left:50%;transform:translateX(-50%);
  z-index:26;display:flex;flex-direction:column;gap:9px;align-items:center;}
.k-toast{background:rgba(20,12,8,.86);backdrop-filter:blur(10px);
  border-left:4px solid #f6c453;border-radius:6px;padding:8px 20px;
  color:#f6e8c8;font-size:.9rem;letter-spacing:.4px;
  box-shadow:0 10px 26px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,240,200,.12);
  animation:kToastIn .3s ease forwards;white-space:nowrap;}
@keyframes kToastIn{from{opacity:0;transform:translateY(-10px) scale(.96);}
  to{opacity:1;transform:translateY(0) scale(1);}}
.k-dialogue{position:absolute;left:50%;bottom:86px;transform:translateX(-50%);
  width:min(720px,76vw);z-index:24;background:rgba(16,10,6,.93);
  backdrop-filter:blur(12px);border:1px solid rgba(246,196,83,.36);
  border-radius:14px;padding:15px 26px;color:#f5e6c8;line-height:1.5;
  text-align:center;box-shadow:0 20px 54px rgba(0,0,0,.78),
  inset 0 1px 0 rgba(255,235,190,.15);opacity:0;transition:opacity .28s ease;}
.k-dialogue.visible{opacity:1;}
.k-dialogue .k-speaker{font-weight:bold;color:#f6c453;margin-bottom:5px;
  font-size:1rem;letter-spacing:1.2px;text-transform:uppercase;}
.k-dialogue .k-text{font-style:italic;color:#e8dcc0;font-size:.98rem;}
.k-timer{position:absolute;top:160px;right:30px;z-index:25;
  background:rgba(18,10,6,.88);backdrop-filter:blur(8px);
  border:1px solid rgba(246,196,83,.5);border-radius:10px;
  padding:8px 18px;color:#f6c453;font-size:.95rem;letter-spacing:1px;
  box-shadow:0 8px 22px rgba(0,0,0,.6);display:none;}
.k-timer.visible{display:block;}
`;

/* ------------------------------------------------------------------ */
/*  KITCHEN UI CONTROLLER                                              */
/* ------------------------------------------------------------------ */
class KitchenUI {
  private root!: HTMLDivElement;
  private stepEl!: HTMLElement;
  private stepMr!: HTMLElement;
  private progressFill!: HTMLElement;
  private progressStep!: HTMLElement;
  private toasts!: HTMLElement;
  private dialogue!: HTMLElement;
  private speaker!: HTMLElement;
  private text!: HTMLElement;
  private timerEl!: HTMLElement;
  private dialogueTimer: number | null = null;

  mount(canvas: HTMLCanvasElement): void {
    if (this.root) return;
    if (!document.getElementById(KITCHEN_STYLE_ID)) {
      const s = document.createElement('style');
      s.id = KITCHEN_STYLE_ID;
      s.textContent = KITCHEN_CSS;
      document.head.appendChild(s);
    }
    const host = canvas.parentElement ?? document.body;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    this.root = document.createElement('div');
    this.root.className = 'kitchen-overlay';
    this.root.innerHTML = `
      <div class="k-vignette"></div>
      <div class="k-grain"></div>
      <div class="k-warm"></div>
      <div class="k-corner tl"></div>
      <div class="k-corner tr"></div>
      <div class="k-corner bl"></div>
      <div class="k-corner br"></div>
      <div class="k-header">
        <div class="k-title-box">
          <div class="k-title">Ukadiche Modak</div>
          <div class="k-subtitle">उकडीचे मोदक — Aai's kitchen</div>
        </div>
        <button class="k-back">← Back to Courtyard</button>
      </div>
      <div class="k-step">
        <div class="k-step-en">Preparing…</div>
        <div class="k-step-mr"></div>
      </div>
      <div class="k-toasts"></div>
      <div class="k-timer"></div>
      <div class="k-dialogue">
        <div class="k-speaker"></div>
        <div class="k-text"></div>
      </div>
      <div class="k-progress">
        <div class="k-progress-label">
          <span>Recipe progress</span>
          <span class="k-progress-step">0 / 6</span>
        </div>
        <div class="k-progress-track"><div class="k-progress-fill"></div></div>
      </div>
    `;
    host.appendChild(this.root);

    this.stepEl       = this.root.querySelector('.k-step-en')!;
    this.stepMr       = this.root.querySelector('.k-step-mr')!;
    this.progressFill = this.root.querySelector('.k-progress-fill')!;
    this.progressStep = this.root.querySelector('.k-progress-step')!;
    this.toasts       = this.root.querySelector('.k-toasts')!;
    this.dialogue     = this.root.querySelector('.k-dialogue')!;
    this.speaker      = this.root.querySelector('.k-speaker')!;
    this.text         = this.root.querySelector('.k-text')!;
    this.timerEl      = this.root.querySelector('.k-timer')!;
  }

  unmount(): void { this.root?.remove(); (this.root as any) = undefined; }

  onBack(handler: () => void): void {
    this.root?.querySelector('.k-back')?.addEventListener('click', handler);
  }

  setStep(index: number, total: number, en: string, mr: string): void {
    if (this.stepEl) this.stepEl.textContent = `Step ${index + 1}/${total} — ${en}`;
    if (this.stepMr) this.stepMr.textContent = mr;
    if (this.progressStep) this.progressStep.textContent = `${index} / ${total}`;
    if (this.progressFill) this.progressFill.style.width = `${(index / total) * 100}%`;
  }

  completeStep(index: number, total: number): void {
    if (this.progressStep) this.progressStep.textContent = `${index + 1} / ${total}`;
    if (this.progressFill) this.progressFill.style.width = `${((index + 1) / total) * 100}%`;
  }

  toast(message: string): void {
    if (!this.toasts) return;
    const el = document.createElement('div');
    el.className = 'k-toast';
    el.textContent = message;
    this.toasts.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .4s';
      setTimeout(() => el.remove(), 400);
    }, 2600);
  }

  showDialogue(speaker: string, text: string): void {
    if (!this.dialogue) return;
    this.speaker.textContent = speaker;
    this.text.textContent = text;
    this.dialogue.classList.add('visible');
    if (this.dialogueTimer) window.clearTimeout(this.dialogueTimer);
    this.dialogueTimer = window.setTimeout(() => {
      this.dialogue.classList.remove('visible');
    }, 5200);
  }

  setTimer(text: string): void {
    if (!this.timerEl) return;
    if (text) {
      this.timerEl.textContent = text;
      this.timerEl.classList.add('visible');
    } else {
      this.timerEl.classList.remove('visible');
    }
  }
}

/* ------------------------------------------------------------------ */
/*  SCENE                                                              */
/* ------------------------------------------------------------------ */
export class KitchenScene extends Phaser.Scene {
  private step = 0;
  private steps = [
    { en: 'Grate the fresh coconut', mr: 'ताजे खोबरे किसा' },
    { en: 'Cook the coconut-jaggery filling', mr: 'खोबरे-गूळ भरड तयार करा' },
    { en: 'Knead the rice-flour dough', mr: 'तांदळाच्या पिठाची कणी मळा' },
    { en: 'Shape & pleat the modak', mr: 'मोदक घडवा व वळ्या घाला' },
    { en: 'Steam the modaks', mr: 'मोदक वाफवा' },
    { en: 'Arrange on the brass thali', mr: 'ताटात मांडा' },
  ];
  private ui = new KitchenUI();
  private stepObjects: Phaser.GameObjects.GameObject[] = [];
  private finished = false;
  private cx = 0;
  private cy = 0;

  constructor() { super('Kitchen'); }

  create(): void {
    const { width, height } = this.scale;
    this.cx = width / 2;
    this.cy = height * 0.54;
    this.step = 0;
    this.finished = false;

    this.ensureKitchenTextures();
    this.ui.mount(this.game.canvas);
    this.ui.onBack(() => {
      audio.step();
      this.scene.start('Courtyard', { day: store.get().day });
    });

    this.buildBackdrop(width, height);

    audio.resume().then(() => {
      audio.startAmbience();
      audio.startMusic('morning');
    });

    this.ui.showDialogue(
      'Aai',
      'Come, let us make ukadiche modak together — step by step, just like my aai taught me.'
    );

    this.time.delayedCall(600, () => this.runStep());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.clearStep();
      this.ui.setTimer('');
      this.ui.unmount();
      this.input.off('pointermove');
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Helper: make a sprite fully draggable                              */
  /* ------------------------------------------------------------------ */
  private makeDraggable(obj: Phaser.GameObjects.Image | Phaser.GameObjects.Arc): void {
    obj.setInteractive({ useHandCursor: true, draggable: true });
    this.input.setDraggable(obj);
  }

  /* ------------------------------------------------------------------ */
  /*  Backdrop                                                           */
  /* ------------------------------------------------------------------ */
  private buildBackdrop(width: number, height: number): void {
    const g = this.add.graphics();
    g.fillStyle(0x6e4528, 1); g.fillRect(0, 0, width, height * 0.58);
    for (let i = 0; i < 300; i++) {
      g.fillStyle(0x7e5230, 0.16 + Math.random() * 0.1);
      g.fillCircle(Math.random() * width, Math.random() * height * 0.58, 8 + Math.random() * 26);
    }
    g.fillStyle(0x3a2010, 1); g.fillRect(0, height * 0.075, width, 16);
    g.fillStyle(0x2a160a, 1); g.fillRect(0, height * 0.075 + 16, width, 5);
    for (const [px, s] of [[width * 0.12, 1], [width * 0.2, 0.8], [width * 0.84, 0.9]] as Array<[number, number]>) {
      const potY = height * 0.15;
      g.lineStyle(2, 0x2a160a, 1); g.lineBetween(px, height * 0.075 + 20, px, potY - 24);
      g.fillStyle(0xb88628, 1); g.fillEllipse(px, potY, 46 * s, 28 * s);
      g.fillStyle(0xd8a83c, 0.8); g.fillEllipse(px - 4 * s, potY - 5 * s, 28 * s, 14 * s);
      g.fillStyle(0x8a6418, 1); g.fillEllipse(px, potY + 12 * s, 22 * s, 8 * s);
    }
    const tileTop = height * 0.44, tileH = height * 0.14;
    g.fillStyle(0x2e4a52, 1); g.fillRect(0, tileTop, width, tileH);
    for (let x = 0; x < width; x += 46) {
      for (let y = tileTop; y < tileTop + tileH; y += 28) {
        g.lineStyle(1, 0x1a2c32, 0.6); g.strokeRect(x, y, 46, 28);
        g.fillStyle(0x3a5a62, 0.25); g.fillRect(x + 3, y + 3, 40, 4);
      }
    }
    const counterY = height * 0.58;
    g.fillStyle(0x2a1a10, 1); g.fillRect(0, counterY, width, 18);
    g.fillStyle(0x4a3020, 1); g.fillRect(0, counterY + 18, width, height * 0.06);
    g.fillStyle(0x3a2418, 1); g.fillRect(0, counterY + 18 + height * 0.06, width, height * 0.36);

    const wx = width * 0.72, wy = height * 0.16, ww = width * 0.2, wh = height * 0.26;
    g.fillStyle(0x1a1008, 1); g.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
    const wg = this.add.graphics();
    wg.fillGradientStyle(0xf2c98a, 0xf2c98a, 0x8fa6bb, 0x8fa6bb, 1);
    wg.fillRect(wx, wy, ww, wh);
    g.lineStyle(3, 0x2a160a, 1);
    g.lineBetween(wx + ww / 2, wy, wx + ww / 2, wy + wh);
    g.lineBetween(wx, wy + wh / 2, wx + ww, wy + wh / 2);
    const beam = this.add.graphics();
    beam.fillStyle(0xf6c453, 0.07);
    beam.fillTriangle(wx + ww, wy + wh, wx + ww + 180, wy + wh + 120, wx + ww - 60, wy + wh + 160);

    const lampX = width * 0.12, lampY = counterY + 6;
    const glow = this.add.graphics();
    glow.fillStyle(0xf6c453, 0.16); glow.fillCircle(lampX, lampY - 18, 60);
    glow.fillStyle(0xf6c453, 0.28); glow.fillCircle(lampX, lampY - 18, 28);
    this.add.image(lampX, lampY - 12, 'diya').setDisplaySize(34, 38);
  }

  /* ------------------------------------------------------------------ */
  /*  Procedural kitchen textures                                        */
  /* ------------------------------------------------------------------ */
  private ensureKitchenTextures(): void {
    const make = (key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, w, h);
      if (!tex) return;
      const ctx = tex.getContext();
      draw(ctx, w, h);
      tex.refresh();
    };

    make('coconut', 56, 48, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.35, h * 0.35, 4, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#d49654'); g.addColorStop(0.65, '#8a5a2a'); g.addColorStop(1, '#4e3014');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8f4ea';
      ctx.beginPath(); ctx.arc(w / 2, h / 2 - 2, w / 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8dcc8';
      ctx.beginPath(); ctx.arc(w / 2, h / 2 - 2, w / 5, 0, Math.PI * 2); ctx.fill();
    });

    make('grater', 90, 70, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#d0d8e0'); g.addColorStop(0.5, '#98a0a8'); g.addColorStop(1, '#687078');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(12, h - 10); ctx.lineTo(w - 12, h - 10);
      ctx.lineTo(w - 18, 10); ctx.lineTo(18, 10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#485058'; ctx.lineWidth = 1.2;
      for (let x = 22; x < w - 18; x += 10) { ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, h - 14); ctx.stroke(); }
      for (let y = 18; y < h - 12; y += 10) { ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(w - 18, y); ctx.stroke(); }
      ctx.fillStyle = '#7a4a24';
      ctx.fillRect(w - 20, 24, 18, 26);
    });

    make('jaggery', 48, 40, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#c07a24'); g.addColorStop(0.5, '#8a4a12'); g.addColorStop(1, '#4e2606');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(10, h - 8); ctx.lineTo(w - 10, h - 10);
      ctx.lineTo(w - 8, 14); ctx.lineTo(14, 10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3e1e06'; ctx.lineWidth = 1.2; ctx.stroke();
    });

    make('rice-flour', 80, 60, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#6e2a1c';
      ctx.beginPath(); ctx.ellipse(w / 2, h - 14, 36, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fbf8f0';
      ctx.beginPath(); ctx.ellipse(w / 2, h - 22, 30, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8e0d0';
      ctx.beginPath(); ctx.ellipse(w / 2, h - 28, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    });

    make('steel-bowl', 120, 80, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.45, 6, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#f0f6fa'); g.addColorStop(0.6, '#b8c2ca'); g.addColorStop(1, '#68727a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 6, h / 2 - 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(w / 2 - 12, h / 2 - 8, w / 5, h / 8, -0.3, 0, Math.PI * 2); ctx.fill();
    });

    make('steel-plate', 120, 44, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.4, 4, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#f0f6fa'); g.addColorStop(0.6, '#b8c2ca'); g.addColorStop(1, '#78828a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 4, h / 2 - 4, 0, 0, Math.PI * 2); ctx.fill();
    });

    make('brass-plate', 160, 64, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.4, 6, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#fff2b0'); g.addColorStop(0.55, '#d8a83c'); g.addColorStop(1, '#8a6418');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 6, h / 2 - 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 14, h / 2 - 12, 0, 0, Math.PI * 2); ctx.stroke();
    });

    make('modak', 44, 52, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#fff4d0'); g.addColorStop(0.55, '#edd28a'); g.addColorStop(1, '#cfa248');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(w / 2, 2);
      ctx.quadraticCurveTo(w - 6, h * 0.45, w - 8, h - 6);
      ctx.quadraticCurveTo(w / 2, h + 2, 8, h - 6);
      ctx.quadraticCurveTo(6, h * 0.45, w / 2, 2);
      ctx.fill();
      ctx.strokeStyle = '#a88028'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = 'rgba(170,130,50,0.65)'; ctx.lineWidth = 1.2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2, 4);
        ctx.quadraticCurveTo(w / 2 + i * 6, h * 0.5, w / 2 + i * 7, h - 8);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(w * 0.4, h * 0.35, 4, 8, -0.3, 0, Math.PI * 2); ctx.fill();
    });

    make('steamer', 150, 110, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 20, 0, h);
      g.addColorStop(0, '#d0d8e0'); g.addColorStop(1, '#6e767e');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(16, h - 10); ctx.lineTo(w - 16, h - 10);
      ctx.lineTo(w - 12, 24); ctx.lineTo(12, 24); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5a6268'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#88929a';
      ctx.beginPath(); ctx.ellipse(w / 2, 24, w / 2 - 10, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a5258';
      for (let x = 30; x < w - 30; x += 16) {
        for (let y = 44; y < h - 20; y += 16) {
          ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
        }
      }
    });

    make('diya', 44, 48, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const bowl = ctx.createLinearGradient(0, h - 22, 0, h - 4);
      bowl.addColorStop(0, '#d07c32'); bowl.addColorStop(1, '#7a3c14');
      ctx.fillStyle = bowl;
      ctx.beginPath(); ctx.ellipse(w / 2, h - 13, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createRadialGradient(w / 2, h - 28, 2, w / 2, h - 24, 14);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffe070');
      g.addColorStop(0.75, '#f09820'); g.addColorStop(1, 'rgba(232,150,42,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(w / 2, h - 42);
      ctx.quadraticCurveTo(w / 2 + 10, h - 24, w / 2, h - 15);
      ctx.quadraticCurveTo(w / 2 - 10, h - 24, w / 2, h - 42);
      ctx.fill();
    });

    make('tulsi-leaf', 28, 22, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#3e7a2e';
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 3, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2a5a1e'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(4, h - 4); ctx.lineTo(w - 4, 4); ctx.stroke();
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Step runner                                                        */
  /* ------------------------------------------------------------------ */
  private runStep(): void {
    if (this.finished) return;
    if (this.step >= this.steps.length) { this.finishRecipe(); return; }
    const s = this.steps[this.step];
    this.ui.setStep(this.step, this.steps.length, s.en, s.mr);

    switch (this.step) {
      case 0: this.stepGrate(); break;
      case 1: this.stepCookFilling(); break;
      case 2: this.stepKneadDough(); break;
      case 3: this.stepShapeModak(); break;
      case 4: this.stepSteam(); break;
      case 5: this.stepArrange(); break;
    }
  }

  private clearStep(): void {
    this.stepObjects.forEach((o) => o.destroy());
    this.stepObjects = [];
    this.input.off('pointermove');
  }

  private advance(): void {
    this.ui.completeStep(this.step, this.steps.length);
    this.step++;
    audio.softChime();
    this.clearStep();
    this.time.delayedCall(260, () => this.runStep());
  }

  /* ================================================================== */
  /*  STEP 1 — Grate fresh coconut                                       */
  /* ================================================================== */
  private stepGrate(): void {
    const cx = this.cx, cy = this.cy;
    const grater = this.add.image(cx + 40, cy, 'grater').setDisplaySize(110, 86).setDepth(9);
    const bowl = this.add.image(cx - 20, cy + 44, 'steel-bowl').setDisplaySize(130, 84).setDepth(8);
    const coconut = this.add.image(cx - 90, cy - 30, 'coconut').setDisplaySize(62, 54).setDepth(20);
    this.stepObjects.push(grater, bowl, coconut);
    this.makeDraggable(coconut);

    const hint = this.add.text(cx, cy + 112, 'Drag the coconut back and forth across the grater', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#fbf3e4',
    }).setOrigin(0.5).setDepth(25);
    const progress = this.add.text(cx + 40, cy + 60, '0% grated', {
      fontFamily: 'Georgia, serif', fontSize: '13px', color: '#f6c453',
    }).setOrigin(0.5).setDepth(25);
    this.stepObjects.push(hint, progress);

    let shreds = 0, lastDir = 0, lastX = 0;

    coconut.on('dragstart', () => coconut.setDepth(50));
    coconut.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => {
      coconut.x = x; coconut.y = y;
      if (Phaser.Math.Distance.Between(x, y, grater.x, grater.y) < 70) {
        const dir = x > lastX ? 1 : -1;
        if (dir !== lastDir) {
          shreds++; lastDir = dir; audio.grate();
          for (let i = 0; i < 5; i++) {
            const p = this.add.circle(grater.x + (Math.random() - 0.5) * 30, grater.y + 16, 2.6, 0xfbf8f0, 0.95).setDepth(15);
            this.tweens.add({
              targets: p,
              x: bowl.x + (Math.random() - 0.5) * 50,
              y: bowl.y - 8 + Math.random() * 8,
              alpha: 0.3, duration: 380,
              onComplete: () => p.destroy(),
            });
          }
          const pile = this.add.circle(bowl.x + (Math.random() - 0.5) * 50, bowl.y - 6 + Math.random() * 8, 5, 0xfbf8f0, 0.95).setDepth(15);
          this.tweens.add({ targets: pile, scale: 1.4, alpha: 0.75, duration: 260 });
          progress.setText(`${Math.min(100, Math.round((shreds / 10) * 100))}% grated`);
          if (shreds >= 10) {
            coconut.disableInteractive();
            audio.success();
            this.ui.toast('Fresh coconut grated!');
            this.time.delayedCall(420, () => this.advance());
          }
        }
        lastX = x;
      }
    });
    coconut.on('dragend', () => coconut.setDepth(20));
  }

  /* ================================================================== */
  /*  STEP 2 — Cook the coconut-jaggery filling (FIXED DRAG)             */
  /* ================================================================== */
  private stepCookFilling(): void {
    const cx = this.cx, cy = this.cy;

    const pan = this.add.image(cx, cy + 10, 'steel-bowl').setDisplaySize(180, 110).setDepth(8);
    const flame = this.add.graphics().setDepth(7);
    flame.fillStyle(0xf6a020, 0.85);
    for (let i = -2; i <= 2; i++) {
      const fx = cx + i * 22;
      flame.fillTriangle(fx - 9, cy + 72, fx + 9, cy + 72, fx, cy + 46 + Math.abs(i) * 5);
    }
    flame.fillStyle(0xffe070, 0.9);
    for (let i = -1; i <= 1; i++) {
      const fx = cx + i * 22;
      flame.fillTriangle(fx - 5, cy + 68, fx + 5, cy + 68, fx, cy + 52);
    }
    this.tweens.add({ targets: flame, alpha: 0.65, duration: 180, yoyo: true, repeat: -1 });

    const filling = this.add.graphics().setDepth(9);
    const drawFilling = (darkness: number) => {
      filling.clear();
      const r = 44 - darkness * 8;
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(0xfbf8f0),
        Phaser.Display.Color.ValueToColor(0x8a4a12),
        100, darkness * 100
      );
      filling.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 0.95);
      filling.fillEllipse(cx, cy - 6, r * 2, r * 1.1);
      filling.fillStyle(0x000000, 0.15);
      filling.fillEllipse(cx, cy + 6, r * 1.8, r * 0.5);
    };
    drawFilling(0);
    this.stepObjects.push(pan, flame, filling);

    // *** JAGGERY — high depth + proper drag handlers ***
    const jaggery = this.add.image(cx - 140, cy - 40, 'jaggery').setDisplaySize(56, 48).setDepth(30);
    this.stepObjects.push(jaggery);
    this.makeDraggable(jaggery);

    const hint = this.add.text(cx, cy + 112, 'Drag the jaggery into the pan, then stir in circles', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#fbf3e4',
    }).setOrigin(0.5).setDepth(25);
    const progress = this.add.text(cx, cy + 136, 'Stirring 0%', {
      fontFamily: 'Georgia, serif', fontSize: '13px', color: '#f6c453',
    }).setOrigin(0.5).setDepth(25);
    this.stepObjects.push(hint, progress);

    let dropped = false;
    let sweep = 0, lastAng = 0;

    // *** CRITICAL: drag handler moves the jaggery ***
    jaggery.on('dragstart', () => jaggery.setDepth(60));
    jaggery.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => {
      if (dropped) return;
      jaggery.x = x;
      jaggery.y = y;
    });
    jaggery.on('dragend', () => {
      if (dropped) return;
      if (Phaser.Math.Distance.Between(jaggery.x, jaggery.y, pan.x, pan.y) < 95) {
        dropped = true;
        jaggery.destroy();
        audio.stir();
        hint.setText('Circle your pointer over the pan to stir');
        this.tweens.add({ targets: flame, alpha: 1, duration: 300 });
      } else {
        // snap back
        this.tweens.add({ targets: jaggery, x: cx - 140, y: cy - 40, duration: 200 });
        jaggery.setDepth(30);
      }
    });

    const onMove = (p: Phaser.Input.Pointer) => {
      if (!dropped) return;
      const dx = p.worldX - pan.x;
      const dy = p.worldY - pan.y;
      if (Math.hypot(dx, dy) > 110) return;
      const ang = Math.atan2(dy, dx);
      if (lastAng !== 0) {
        let diff = ang - lastAng;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        sweep += Math.abs(diff);
        const pct = Math.min(100, Math.round((sweep / (Math.PI * 6)) * 100));
        drawFilling(pct / 100);
        progress.setText(`Stirring ${pct}%`);
        if (Math.random() < 0.18) {
          const puff = this.add.circle(pan.x + (Math.random() - 0.5) * 60, pan.y - 16, 7 + Math.random() * 6, 0xffffff, 0.3).setDepth(15);
          this.tweens.add({
            targets: puff, y: puff.y - 60, alpha: 0, scale: 2,
            duration: 900, onComplete: () => puff.destroy(),
          });
        }
        if (sweep >= Math.PI * 6) {
          this.input.off('pointermove', onMove);
          audio.success();
          hint.setText('Filling is cooked and glossy!');
          this.ui.toast('Coconut-jaggery filling ready!');
          this.time.delayedCall(700, () => this.advance());
        }
      }
      lastAng = ang;
    };
    this.input.on('pointermove', onMove);
  }

  /* ================================================================== */
  /*  STEP 3 — Knead the rice-flour dough                                */
  /* ================================================================== */
  private stepKneadDough(): void {
    const cx = this.cx, cy = this.cy;
    const plate = this.add.image(cx, cy + 20, 'steel-plate').setDisplaySize(200, 80).setDepth(8);
    this.stepObjects.push(plate);

    const flour = this.add.graphics().setDepth(9);
    flour.fillStyle(0xfbf8f0, 1);
    flour.fillEllipse(cx, cy, 120, 60);
    flour.fillStyle(0xe8e0d0, 0.9);
    flour.fillEllipse(cx, cy - 8, 90, 40);
    this.stepObjects.push(flour);

    const kettle = this.add.image(cx - 150, cy - 40, 'steel-bowl').setDisplaySize(70, 50).setDepth(20);
    kettle.setTint(0xd8dde2);
    this.stepObjects.push(kettle);

    const hint = this.add.text(cx, cy + 108, 'Tap the kettle to pour hot water, then pound the dough', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#fbf3e4',
    }).setOrigin(0.5).setDepth(25);
    const progress = this.add.text(cx, cy + 132, 'Kneading 0%', {
      fontFamily: 'Georgia, serif', fontSize: '13px', color: '#f6c453',
    }).setOrigin(0.5).setDepth(25);
    this.stepObjects.push(hint, progress);

    let waterPoured = false, kneads = 0;

    kettle.setInteractive({ useHandCursor: true });
    kettle.once('pointerdown', () => {
      if (waterPoured) return;
      waterPoured = true;
      audio.stir();
      for (let i = 0; i < 12; i++) {
        const drop = this.add.circle(kettle.x + 20 + i * 6, kettle.y + 10 + i * 3, 2.5, 0xcfe6f2, 0.9).setDepth(15);
        this.tweens.add({
          targets: drop,
          x: cx + (Math.random() - 0.5) * 40,
          y: cy - 10 + Math.random() * 20,
          alpha: 0.2, duration: 420 + i * 20,
          onComplete: () => drop.destroy(),
        });
      }
      hint.setText('Now tap the dough to knead it');
    });

    const doughArea = this.add.zone(cx, cy, 150, 80).setOrigin(0.5).setDepth(12);
    doughArea.setInteractive({ useHandCursor: true });
    this.stepObjects.push(doughArea);
    doughArea.on('pointerdown', () => {
      if (!waterPoured) return;
      kneads++;
      audio.stir();
      this.tweens.add({ targets: flour, scaleX: 1.06, scaleY: 0.94, duration: 110, yoyo: true });
      progress.setText(`Kneading ${Math.min(100, Math.round((kneads / 8) * 100))}%`);
      if (kneads >= 8) {
        audio.success();
        hint.setText('Soft, smooth dough is ready!');
        this.ui.toast('Rice-flour dough ready!');
        this.time.delayedCall(420, () => this.advance());
      }
    });
  }

  /* ================================================================== */
  /*  STEP 4 — Shape & pleat the modak                                   */
  /* ================================================================== */
  private stepShapeModak(): void {
    const cx = this.cx, cy = this.cy;
    const plate = this.add.image(cx, cy + 30, 'steel-plate').setDisplaySize(220, 88).setDepth(8);
    this.stepObjects.push(plate);

    const dough = this.add.circle(cx - 100, cy - 10, 34, 0xf0e6c8).setDepth(30);
    this.stepObjects.push(dough);
    this.makeDraggable(dough);

    const filling = this.add.circle(cx, cy - 10, 22, 0xc88a4a).setDepth(10);
    this.stepObjects.push(filling);

    const finalModak = this.add.image(cx + 110, cy - 6, 'modak').setDisplaySize(48, 56).setDepth(10).setAlpha(0);
    this.stepObjects.push(finalModak);

    const hint = this.add.text(cx, cy + 108, 'Drag the dough over the filling, then trace a small circle to pleat', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#fbf3e4',
    }).setOrigin(0.5).setDepth(25);
    const progress = this.add.text(cx, cy + 132, 'Pleating 0%', {
      fontFamily: 'Georgia, serif', fontSize: '13px', color: '#f6c453',
    }).setOrigin(0.5).setDepth(25);
    this.stepObjects.push(hint, progress);

    let hasFilling = false, pleatProgress = 0, lastPleatAng = 0;

    dough.on('dragstart', () => dough.setDepth(60));
    dough.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => {
      if (hasFilling) return;
      dough.x = x; dough.y = y;
    });
    dough.on('dragend', () => {
      if (hasFilling) return;
      if (Phaser.Math.Distance.Between(dough.x, dough.y, filling.x, filling.y) < 60) {
        hasFilling = true;
        filling.destroy();
        dough.setVisible(false);
        hint.setText('Now trace a small circle around the dough to pleat the edges');

        const pleatHandle = this.add.circle(dough.x, dough.y, 30, 0xf0e6c8, 0.95).setDepth(30);
        this.stepObjects.push(pleatHandle);
        const ridges = this.add.graphics().setDepth(29);
        this.stepObjects.push(ridges);

        const onMove = (p: Phaser.Input.Pointer) => {
          const dx = p.worldX - pleatHandle.x;
          const dy = p.worldY - pleatHandle.y;
          if (Math.hypot(dx, dy) > 70) return;
          const ang = Math.atan2(dy, dx);
          if (lastPleatAng !== 0) {
            let diff = ang - lastPleatAng;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) > 0.12) {
              pleatProgress++;
              const pct = Math.min(100, Math.round((pleatProgress / 28) * 100));
              progress.setText(`Pleating ${pct}%`);
              ridges.lineStyle(2, 0xb8945a, 0.8);
              const a = (pleatProgress / 28) * Math.PI * 2;
              const r = 30 * (1 - pleatProgress / 40);
              ridges.lineBetween(
                pleatHandle.x + Math.cos(a) * r,
                pleatHandle.y + Math.sin(a) * r,
                pleatHandle.x + Math.cos(a) * (r * 1.6),
                pleatHandle.y + Math.sin(a) * (r * 1.6)
              );
              pleatHandle.setScale(1 - pleatProgress / 40);
              if (pleatProgress >= 28) {
                this.input.off('pointermove', onMove);
                pleatHandle.destroy();
                ridges.destroy();
                audio.success();
                finalModak.setPosition(dough.x, dough.y);
                finalModak.setAlpha(1).setScale(0.8);
                this.tweens.add({ targets: finalModak, scale: 1, duration: 300, ease: 'Back.easeOut' });
                hint.setText('A perfect pleated modak!');
                this.ui.toast('Modak shaped with pleats!');
                this.time.delayedCall(600, () => this.advance());
              }
            }
          }
          lastPleatAng = ang;
        };
        this.input.on('pointermove', onMove);
      } else {
        this.tweens.add({ targets: dough, x: cx - 100, y: cy - 10, duration: 200 });
        dough.setDepth(30);
      }
    });
  }

  /* ================================================================== */
  /*  STEP 5 — Steam the modaks                                          */
  /* ================================================================== */
  private stepSteam(): void {
    const cx = this.cx, cy = this.cy;
    const steamer = this.add.image(cx, cy + 20, 'steamer').setDisplaySize(180, 130).setDepth(8);
    this.stepObjects.push(steamer);

    const modaks: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 4; i++) {
      const mx = cx - 48 + i * 32;
      const m = this.add.image(mx, cy - 8, 'modak').setDisplaySize(34, 40).setDepth(10);
      modaks.push(m);
      this.stepObjects.push(m);
      this.tweens.add({ targets: m, y: cy + 4, duration: 400, delay: i * 80, ease: 'Bounce.easeOut' });
    }

    const hint = this.add.text(cx, cy + 108, 'Tap the steamer to light the flame and steam', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#fbf3e4',
    }).setOrigin(0.5).setDepth(25);
    const timerTxt = this.add.text(cx, cy + 132, '', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#f6c453',
    }).setOrigin(0.5).setDepth(25);
    this.stepObjects.push(hint, timerTxt);

    const flame = this.add.graphics().setDepth(7);
    flame.fillStyle(0xf6a020, 0.85);
    flame.fillTriangle(cx - 26, cy + 82, cx - 8, cy + 82, cx - 17, cy + 56);
    flame.fillTriangle(cx - 9, cy + 82, cx + 9, cy + 82, cx, cy + 52);
    flame.fillTriangle(cx + 8, cy + 82, cx + 26, cy + 82, cx + 17, cy + 56);
    flame.setAlpha(0.2);
    this.stepObjects.push(flame);

    let started = false, remaining = 6;

    steamer.setInteractive({ useHandCursor: true });
    steamer.once('pointerdown', () => {
      if (started) return;
      started = true;
      flame.setAlpha(1);
      this.tweens.add({ targets: flame, alpha: 0.7, duration: 180, yoyo: true, repeat: -1 });
      audio.steam();
      hint.setText('Steaming the modaks…');
      this.ui.setTimer(`Steaming… ${remaining}s`);

      const tick = () => {
        remaining--;
        timerTxt.setText(`${remaining}s left`);
        this.ui.setTimer(`Steaming… ${remaining}s`);
        for (let i = 0; i < 3; i++) {
          const puff = this.add.circle(cx + (Math.random() - 0.5) * 90, cy - 20, 10 + Math.random() * 10, 0xffffff, 0.28).setDepth(15);
          this.tweens.add({
            targets: puff, y: puff.y - 80 - Math.random() * 30,
            alpha: 0, scale: 2.2, duration: 1000, onComplete: () => puff.destroy(),
          });
        }
        if (remaining <= 0) {
          audio.success();
          this.ui.setTimer('');
          timerTxt.setText('Steamed and glossy!');
          hint.setText('Hot modaks are ready!');
          this.ui.toast('Modak steamed!');
          modaks.forEach((m) => m.setTint(0xfff2d0));
          this.time.delayedCall(800, () => this.advance());
        } else {
          this.time.delayedCall(1000, tick);
        }
      };
      this.time.delayedCall(1000, tick);
    });
  }

  /* ================================================================== */
  /*  STEP 6 — Arrange on the brass thali                                */
  /* ================================================================== */
  private stepArrange(): void {
    const cx = this.cx, cy = this.cy;
    const plate = this.add.image(cx, cy + 20, 'brass-plate').setDisplaySize(220, 88).setDepth(8);
    this.stepObjects.push(plate);

    const diya = this.add.image(cx - 70, cy - 8, 'diya').setDisplaySize(30, 34).setDepth(10);
    const tulsi = this.add.image(cx + 70, cy - 6, 'tulsi-leaf').setDisplaySize(26, 20).setDepth(10);
    this.stepObjects.push(diya, tulsi);
    this.tweens.add({ targets: diya, y: diya.y - 2, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const targets: Array<[number, number]> = [
      [cx - 36, cy - 10], [cx, cy - 16], [cx + 36, cy - 10],
      [cx - 18, cy - 22], [cx + 18, cy - 22],
    ];

    const hint = this.add.text(cx, cy + 108, 'Drag each hot modak onto the brass thali', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#fbf3e4',
    }).setOrigin(0.5).setDepth(25);
    this.stepObjects.push(hint);

    let placed = 0;
    for (let i = 0; i < 5; i++) {
      const m = this.add.image(targets[i][0], cy - 150 - i * 12, 'modak')
        .setDisplaySize(38, 44).setDepth(30);
      this.stepObjects.push(m);
      this.makeDraggable(m);

      let placedThis = false;
      m.on('dragstart', () => m.setDepth(60));
      m.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => {
        if (placedThis) return;
        m.x = x; m.y = y;
      });
      m.on('dragend', () => {
        if (placedThis) return;
        if (Phaser.Math.Distance.Between(m.x, m.y, targets[i][0], targets[i][1]) < 66) {
          placedThis = true;
          m.setPosition(targets[i][0], targets[i][1]);
          m.setDepth(31);
          audio.softChime();
          placed++;
          if (placed >= 5) {
            this.ui.toast('Prasad thali is ready!');
            this.time.delayedCall(500, () => this.finishRecipe());
          }
        } else {
          this.tweens.add({ targets: m, x: targets[i][0], y: cy - 150 - i * 12, duration: 200 });
        }
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Finish                                                             */
  /* ------------------------------------------------------------------ */
  private finishRecipe(): void {
    if (this.finished) return;
    this.finished = true;
    store.setFlag('modakDone', true);
    store.update((s) => ({ modakCount: 21 }));
    audio.success();
    this.ui.completeStep(this.steps.length - 1, this.steps.length);
    this.ui.toast('Modak ready! Returning to courtyard…');
    this.ui.showDialogue('Aai', 'Wow! Beautiful ukadiche modak are ready! / वा! सुंदर उकडीचे मोदक तयार!');
    this.time.delayedCall(1800, () => {
      this.scene.start('Courtyard', { day: 1 });
    });
  }
}