// BhajanScene.ts
// A living bhajan gathering: performers, devotees, call-and-response singing,
// diyas, rangoli, sunset sky, and an internal-CSS cinematic HUD.

import Phaser from 'phaser';
import { store } from '../state/store';
import { EventBus, EVENTS } from '../systems/EventBus';
import { audio } from '../systems/AudioSystem';

type Instrument = 'tabla' | 'taal' | 'harmonium';

interface PatternNote {
  time: number;          // seconds from phrase start
  instrument: Instrument;
  freq?: number;
  lyricIndex?: number;
}

interface BhajanLine {
  mr: string;
  en: string;
  notes: PatternNote[];
}

/* ------------------------------------------------------------------ */
/*  INTERNAL CSS — warm bokeh, karaoke bar, cinematic vignette         */
/* ------------------------------------------------------------------ */
const BHAJAN_STYLE_ID = 'bhajan-ui-style';
const BHAJAN_CSS = `
.bhajan-ui{position:absolute;inset:0;pointer-events:none;z-index:30;
  font-family:'Georgia','Times New Roman',serif;overflow:hidden;}
.bhajan-ui .b-vignette{position:absolute;inset:0;z-index:1;
  background:radial-gradient(ellipse at 50% 42%,transparent 42%,rgba(12,5,2,.55) 76%,rgba(4,2,1,.9) 100%);}
.bhajan-ui .b-grain{position:absolute;inset:0;z-index:2;opacity:.26;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.09 0'/></filter><rect width='180' height='180' filter='url(%23n)'/></svg>");
  background-repeat:repeat;}
.bhajan-ui .b-bokeh{position:absolute;inset:0;z-index:3;
  background:
    radial-gradient(circle at 14% 26%,rgba(246,196,83,.18) 0,transparent 14%),
    radial-gradient(circle at 82% 20%,rgba(246,160,60,.16) 0,transparent 16%),
    radial-gradient(circle at 70% 74%,rgba(246,196,83,.12) 0,transparent 20%),
    radial-gradient(circle at 26% 78%,rgba(232,120,60,.12) 0,transparent 18%);}
.bhajan-ui .b-corner{position:absolute;width:74px;height:74px;z-index:6;
  border-color:rgba(246,196,83,.24);border-style:solid;}
.b-corner.tl{top:12px;left:12px;border-width:2px 0 0 2px;border-top-left-radius:6px;}
.b-corner.tr{top:12px;right:12px;border-width:2px 2px 0 0;border-top-right-radius:6px;}
.b-corner.bl{bottom:12px;left:12px;border-width:0 0 2px 2px;border-bottom-left-radius:6px;}
.b-corner.br{bottom:12px;right:12px;border-width:0 2px 2px 0;border-bottom-right-radius:6px;}

.b-header{position:absolute;top:18px;left:22px;right:22px;z-index:20;
  display:flex;justify-content:space-between;align-items:flex-start;
  text-shadow:0 2px 8px rgba(0,0,0,.9);}
.b-title-box{background:linear-gradient(180deg,rgba(26,15,9,.82),rgba(14,8,4,.9));
  backdrop-filter:blur(8px);border:1px solid rgba(246,196,83,.42);border-radius:12px;
  padding:9px 20px 10px 18px;color:#f6e2b4;box-shadow:0 10px 28px rgba(0,0,0,.68),
  inset 0 1px 0 rgba(255,236,190,.18);}
.b-title-box .b-title{font-size:1rem;letter-spacing:1.2px;color:#f6c453;font-weight:bold;
  display:flex;align-items:center;gap:8px;}
.b-title-box .b-title::before{content:'🪔';filter:drop-shadow(0 0 7px rgba(246,196,83,.9));}
.b-title-box .b-sub{font-size:.8rem;color:#d8c29a;font-style:italic;margin-top:2px;}

.b-exit{pointer-events:auto;cursor:pointer;border-radius:10px;
  background:linear-gradient(180deg,rgba(26,15,9,.86),rgba(14,8,4,.92));
  border:1px solid rgba(246,196,83,.4);color:#f6e0b0;font-size:.86rem;
  padding:9px 16px;letter-spacing:.6px;box-shadow:0 8px 22px rgba(0,0,0,.65),
  inset 0 1px 0 rgba(255,236,190,.16);transition:all .15s ease;}
.b-exit:hover{border-color:rgba(246,196,83,.8);transform:translateY(-1px);}

.b-phase{position:absolute;top:86px;left:50%;transform:translateX(-50%);
  z-index:20;background:rgba(18,10,6,.9);backdrop-filter:blur(10px);
  border:1px solid rgba(246,196,83,.5);border-radius:12px;
  padding:8px 24px;color:#fbe9c4;font-size:.95rem;letter-spacing:.5px;
  text-align:center;box-shadow:0 12px 32px rgba(0,0,0,.72);}

.b-karaoke{position:absolute;left:50%;bottom:132px;transform:translateX(-50%);
  width:min(760px,84vw);z-index:22;background:rgba(18,10,6,.9);
  backdrop-filter:blur(12px);border:1px solid rgba(246,196,83,.4);
  border-radius:16px;padding:14px 26px;text-align:center;
  box-shadow:0 18px 48px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,235,190,.14);
  opacity:0;transition:opacity .3s ease;}
.b-karaoke.visible{opacity:1;}
.b-karaoke .b-lyric-mr{font-size:1.2rem;color:#ffe6a8;letter-spacing:.5px;
  text-shadow:0 0 14px rgba(246,196,83,.5);line-height:1.4;}
.b-karaoke .b-lyric-en{font-size:.88rem;color:#cdb890;font-style:italic;margin-top:4px;}

.b-prompt{position:absolute;left:50%;bottom:66px;transform:translateX(-50%);
  z-index:22;background:rgba(18,10,6,.88);backdrop-filter:blur(10px);
  border:1px solid rgba(246,196,83,.45);border-radius:12px;
  padding:9px 24px;color:#f6e8c8;font-size:.92rem;letter-spacing:.4px;
  box-shadow:0 12px 32px rgba(0,0,0,.72);white-space:nowrap;}

.b-beat-strip{position:absolute;bottom:32px;left:50%;transform:translateX(-50%);
  z-index:22;display:flex;gap:12px;align-items:center;
  background:rgba(18,10,6,.82);backdrop-filter:blur(8px);
  border:1px solid rgba(246,196,83,.35);border-radius:30px;padding:8px 22px;
  box-shadow:0 10px 28px rgba(0,0,0,.65);}
.b-beat-dot{width:14px;height:14px;border-radius:50%;
  border:2px solid rgba(246,196,83,.65);background:rgba(40,22,12,.9);
  transition:all .14s ease;}
.b-beat-dot.next{background:#f6c453;box-shadow:0 0 14px rgba(246,196,83,.9);
  transform:scale(1.25);}
.b-beat-dot.hit{background:#3e9a8e;border-color:#7fe0d0;
  box-shadow:0 0 12px rgba(80,220,200,.8);}
.b-beat-dot.miss{background:#a23434;border-color:#e06060;}

.b-toasts{position:absolute;top:132px;left:50%;transform:translateX(-50%);
  z-index:26;display:flex;flex-direction:column;gap:8px;align-items:center;}
.b-toast{background:rgba(20,12,8,.86);backdrop-filter:blur(10px);
  border-left:4px solid #f6c453;border-radius:6px;padding:8px 20px;
  color:#f6e8c8;font-size:.9rem;box-shadow:0 10px 26px rgba(0,0,0,.65);
  animation:bToastIn .3s ease forwards;white-space:nowrap;}
@keyframes bToastIn{from{opacity:0;transform:translateY(-10px) scale(.96);}
  to{opacity:1;transform:translateY(0) scale(1);}}

.b-dialogue{position:absolute;left:50%;bottom:196px;transform:translateX(-50%);
  width:min(700px,78vw);z-index:24;background:rgba(16,10,6,.93);
  backdrop-filter:blur(12px);border:1px solid rgba(246,196,83,.36);
  border-radius:14px;padding:13px 24px;color:#f5e6c8;line-height:1.45;
  text-align:center;box-shadow:0 20px 54px rgba(0,0,0,.78);
  opacity:0;transition:opacity .28s ease;}
.b-dialogue.visible{opacity:1;}
.b-dialogue .b-speaker{font-weight:bold;color:#f6c453;margin-bottom:4px;
  font-size:.95rem;letter-spacing:1.1px;text-transform:uppercase;}
.b-dialogue .b-text{font-style:italic;color:#e8dcc0;font-size:.95rem;}
`;

/* ------------------------------------------------------------------ */
/*  HUD controller                                                     */
/* ------------------------------------------------------------------ */
class BhajanUI {
  private root!: HTMLDivElement;
  private phaseEl!: HTMLElement;
  private karaoke!: HTMLElement;
  private lyricMr!: HTMLElement;
  private lyricEn!: HTMLElement;
  private promptEl!: HTMLElement;
  private beatStrip!: HTMLElement;
  private toasts!: HTMLElement;
  private dialogue!: HTMLElement;
  private speaker!: HTMLElement;
  private text!: HTMLElement;
  private dialogueTimer: number | null = null;

  mount(canvas: HTMLCanvasElement): void {
    if (this.root) return;
    if (!document.getElementById(BHAJAN_STYLE_ID)) {
      const s = document.createElement('style');
      s.id = BHAJAN_STYLE_ID;
      s.textContent = BHAJAN_CSS;
      document.head.appendChild(s);
    }
    const host = canvas.parentElement ?? document.body;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    this.root = document.createElement('div');
    this.root.className = 'bhajan-ui';
    this.root.innerHTML = `
      <div class="b-vignette"></div>
      <div class="b-grain"></div>
      <div class="b-bokeh"></div>
      <div class="b-corner tl"></div>
      <div class="b-corner tr"></div>
      <div class="b-corner bl"></div>
      <div class="b-corner br"></div>
      <div class="b-header">
        <div class="b-title-box">
          <div class="b-title">Bhajan Sandhya</div>
          <div class="b-sub">भजन संध्या — Evening Devotion</div>
        </div>
        <button class="b-exit">← Leave</button>
      </div>
      <div class="b-phase">Listening…</div>
      <div class="b-toasts"></div>
      <div class="b-dialogue">
        <div class="b-speaker"></div>
        <div class="b-text"></div>
      </div>
      <div class="b-karaoke">
        <div class="b-lyric-mr"></div>
        <div class="b-lyric-en"></div>
      </div>
      <div class="b-prompt"></div>
      <div class="b-beat-strip"></div>
    `;
    host.appendChild(this.root);

    this.phaseEl  = this.root.querySelector('.b-phase')!;
    this.karaoke  = this.root.querySelector('.b-karaoke')!;
    this.lyricMr  = this.root.querySelector('.b-lyric-mr')!;
    this.lyricEn  = this.root.querySelector('.b-lyric-en')!;
    this.promptEl = this.root.querySelector('.b-prompt')!;
    this.beatStrip = this.root.querySelector('.b-beat-strip')!;
    this.toasts   = this.root.querySelector('.b-toasts')!;
    this.dialogue = this.root.querySelector('.b-dialogue')!;
    this.speaker  = this.root.querySelector('.b-speaker')!;
    this.text     = this.root.querySelector('.b-text')!;
  }

  unmount(): void { this.root?.remove(); (this.root as any) = undefined; }

  onExit(handler: () => void): void {
    this.root?.querySelector('.b-exit')?.addEventListener('click', handler);
  }

  setPhase(text: string): void {
    if (this.phaseEl) this.phaseEl.textContent = text;
  }

  setPrompt(text: string): void {
    if (!this.promptEl) return;
    if (text) {
      this.promptEl.textContent = text;
      this.promptEl.style.display = 'block';
    } else {
      this.promptEl.style.display = 'none';
    }
  }

  setLyrics(mr: string, en: string): void {
    if (!this.karaoke) return;
    if (!mr) {
      this.karaoke.classList.remove('visible');
      return;
    }
    this.lyricMr.textContent = mr;
    this.lyricEn.textContent = en;
    this.karaoke.classList.add('visible');
  }

  buildBeats(count: number): void {
    if (!this.beatStrip) return;
    this.beatStrip.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const d = document.createElement('div');
      d.className = 'b-beat-dot';
      this.beatStrip.appendChild(d);
    }
  }

  setBeatState(index: number, state: 'idle' | 'next' | 'hit' | 'miss'): void {
    const dots = this.beatStrip?.querySelectorAll('.b-beat-dot');
    if (!dots || !dots[index]) return;
    const el = dots[index] as HTMLElement;
    el.classList.remove('next', 'hit', 'miss');
    if (state === 'next') el.classList.add('next');
    if (state === 'hit') el.classList.add('hit');
    if (state === 'miss') el.classList.add('miss');
  }

  resetBeats(): void {
    const dots = this.beatStrip?.querySelectorAll('.b-beat-dot');
    dots?.forEach((d) => d.classList.remove('next', 'hit', 'miss'));
  }

  toast(message: string): void {
    if (!this.toasts) return;
    const el = document.createElement('div');
    el.className = 'b-toast';
    el.textContent = message;
    this.toasts.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .4s';
      setTimeout(() => el.remove(), 400);
    }, 2400);
  }

  showDialogue(speaker: string, text: string): void {
    if (!this.dialogue) return;
    this.speaker.textContent = speaker;
    this.text.textContent = text;
    this.dialogue.classList.add('visible');
    if (this.dialogueTimer) window.clearTimeout(this.dialogueTimer);
    this.dialogueTimer = window.setTimeout(() => {
      this.dialogue.classList.remove('visible');
    }, 4600);
  }
}

/* ------------------------------------------------------------------ */
/*  SCENE                                                              */
/* ------------------------------------------------------------------ */
export class BhajanScene extends Phaser.Scene {
  private ui = new BhajanUI();
  private instruments: Record<Instrument, Phaser.GameObjects.Image> = {} as any;
  private lines: BhajanLine[] = [];
  private currentLineIdx = 0;
  private playerIndex = 0;
  private listening = false;
  private phraseStartedAt = 0;
  private phraseDuration = 8;
  private finished = false;
  private hits = 0;
  private misses = 0;
  private combo = 0;

  private statusText!: Phaser.GameObjects.Text;
  private devoteeSprites: Phaser.GameObjects.Image[] = [];
  private singer!: Phaser.GameObjects.Image;
  private tablaPlayer!: Phaser.GameObjects.Image;
  private taalPlayer!: Phaser.GameObjects.Image;
  private harmoniumPlayer!: Phaser.GameObjects.Image;
  private diyaGlows: Phaser.GameObjects.Arc[] = [];
  private ripplePool: Phaser.GameObjects.Arc[] = [];

  private keyOne!: Phaser.Input.Keyboard.Key;
  private keyTwo!: Phaser.Input.Keyboard.Key;
  private keyThree!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;

  constructor() { super('Bhajan'); }

  create(): void {
    const { width, height } = this.scale;
    this.finished = false;
    this.playerIndex = 0;
    this.hits = 0;
    this.misses = 0;
    this.combo = 0;
    this.listening = false;
    this.currentLineIdx = 0;
    this.diyaGlows = [];
    this.ripplePool = [];
    this.devoteeSprites = [];

    this.ensureBhajanTextures();
    this.ui.mount(this.game.canvas);
    this.ui.onExit(() => {
      if (!this.finished) {
        EventBus.emit(EVENTS.RHYTHM_EXIT);
        this.ui.unmount();
        this.scene.start('Courtyard', { day: 3 });
      }
    });

    this.buildEveningCourtyard(width, height);
    this.buildGathering(width, height);
    this.buildInstruments(width, height);
    this.buildAtmosphere(width, height);

    // Lines with lyrics
    this.lines = this.buildBhajanLines();
    this.ui.buildBeats(this.lines[0].notes.length);

    // Input
    if (this.input.keyboard) {
      this.keyOne   = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
      this.keyTwo   = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
      this.keyThree = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

      this.keyOne.on('down', () => this.handlePlay('tabla'));
      this.keyTwo.on('down', () => this.handlePlay('taal'));
      this.keyThree.on('down', () => this.handlePlay('harmonium'));
      this.keySpace.on('down', () => this.handleClap());
    }

    // Make instrument sprites clickable too
    (['tabla', 'taal', 'harmonium'] as Instrument[]).forEach((inst) => {
      const sp = this.instruments[inst];
      sp.setInteractive({ useHandCursor: true });
      sp.on('pointerdown', () => this.handlePlay(inst));
    });

    // Start
    EventBus.emit(EVENTS.RHYTHM_START, { phraseLength: this.lines[0].notes.length });
    EventBus.emit(EVENTS.OBJECTIVE, 'Join the bhajan — tap the instruments (1 / 2 / 3) or clap (Space) on the beat');

    audio.resume().then(() => {
      audio.startAmbience();
      audio.startMusic('bhajan');
    });

    this.ui.setPhase('Aai begins the bhajan…');
    this.ui.showDialogue('Aai', 'Listen to the first line, then sing it back with me!');

    this.time.delayedCall(1200, () => this.playCurrentLine());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.ui.unmount();
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Evening courtyard backdrop                                         */
  /* ------------------------------------------------------------------ */
  private buildEveningCourtyard(width: number, height: number): void {
    // Deep sunset gradient
    const sky = this.add.graphics();
    const top = { r: 34, g: 22, b: 44 };
    const mid = { r: 110, g: 52, b: 48 };
    const low = { r: 210, g: 118, b: 60 };
    const steps = 60;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      let c;
      if (t < 0.6) {
        c = Phaser.Display.Color.Interpolate.ColorWithColor(
          new Phaser.Display.Color(top.r, top.g, top.b),
          new Phaser.Display.Color(mid.r, mid.g, mid.b),
          100, (t / 0.6) * 100
        );
      } else {
        c = Phaser.Display.Color.Interpolate.ColorWithColor(
          new Phaser.Display.Color(mid.r, mid.g, mid.b),
          new Phaser.Display.Color(low.r, low.g, low.b),
          100, ((t - 0.6) / 0.4) * 100
        );
      }
      sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      sky.fillRect(0, i * (height * 0.6 / steps), width, height * 0.6 / steps + 1);
    }

    // Stars
    for (let i = 0; i < 60; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height * 0.38;
      const s = this.add.circle(sx, sy, 0.8 + Math.random() * 1.2, 0xfff4d0, 0.4 + Math.random() * 0.5);
      this.tweens.add({
        targets: s, alpha: 0.15, duration: 1200 + Math.random() * 2200,
        yoyo: true, repeat: -1, delay: Math.random() * 1500,
      });
    }

    // Setting sun glow on horizon
    const sun = this.add.graphics();
    const sunY = height * 0.56;
    const sg = this.add.circle(width * 0.5, sunY, 150, 0xf6a04a, 0.28);
    sg.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: sg, alpha: 0.45, duration: 3200, yoyo: true, repeat: -1 });
    sun.fillStyle(0xffd07a, 0.5);
    sun.fillCircle(width * 0.5, sunY, 52);

    // Silhouetted trees / distant hills
    const hills = this.add.graphics();
    hills.fillStyle(0x1e120c, 0.9);
    hills.beginPath();
    hills.moveTo(0, height * 0.6);
    for (let x = 0; x <= width; x += 20) {
      const y = height * 0.55 + Math.sin(x * 0.012) * 14 + Math.sin(x * 0.03) * 5;
      hills.lineTo(x, y);
    }
    hills.lineTo(width, height * 0.6);
    hills.closePath();
    hills.fillPath();

    // Floor / courtyard ground
    const floor = this.add.graphics();
    floor.fillStyle(0x3a2418, 1);
    floor.fillRect(0, height * 0.62, width, height * 0.38);
    // subtle stone lines
    for (let y = height * 0.66; y < height; y += 34) {
      floor.lineStyle(1, 0x2a1a10, 0.5);
      floor.lineBetween(0, y, width, y);
    }
    for (let x = 0; x < width; x += 70) {
      floor.lineStyle(1, 0x2a1a10, 0.35);
      floor.lineBetween(x, height * 0.62, x + 30, height);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Gathering: mandap, Ganpati, rangoli, diyas, devotees               */
  /* ------------------------------------------------------------------ */
  private buildGathering(width: number, height: number): void {
    const stageX = width * 0.5;
    const stageY = height * 0.46;

    // Mandap / backdrop arch behind Ganpati
    const arch = this.add.graphics();
    arch.fillStyle(0x5a2e16, 0.9);
    arch.fillRoundedRect(stageX - 210, stageY - 150, 420, 40, 10);
    arch.fillStyle(0x8a4a26, 1);
    arch.fillRoundedRect(stageX - 190, stageY - 158, 380, 22, 8);
    // Pillars
    arch.fillStyle(0x4e2612, 1);
    arch.fillRect(stageX - 200, stageY - 140, 22, 180);
    arch.fillRect(stageX + 178, stageY - 140, 22, 180);
    // Marigold toran across arch
    for (let i = 0; i < 20; i++) {
      const x = stageX - 180 + i * 19;
      const c = i % 2 === 0 ? 0xf6c453 : 0xe8962a;
      arch.fillStyle(c, 0.95);
      arch.fillCircle(x, stageY - 140 + Math.sin(i * 0.6) * 6, 6);
    }

    // Makhar + Ganpati
    const makhar = this.add.image(stageX, stageY - 30, 'makhar').setDisplaySize(200, 74).setDepth(4);
    const idol = this.add.image(stageX, stageY - 96, 'ganpati').setDisplaySize(140, 180).setDepth(5);
    // halo behind idol
    const halo = this.add.circle(stageX, stageY - 110, 96, 0xf6c453, 0.14).setDepth(3);
    halo.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: halo, scale: 1.12, alpha: 0.22, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: idol, y: idol.y - 4, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Garlands on idol
    this.add.image(stageX - 60, stageY - 110, 'garland-marigold').setDisplaySize(92, 20).setAngle(-25).setDepth(6);
    this.add.image(stageX + 60, stageY - 110, 'garland-marigold').setDisplaySize(92, 20).setAngle(25).setDepth(6);

    // Rangoli in front of mandap
    const rangoliY = stageY + 76;
    const rang = this.add.graphics().setDepth(2);
    rang.fillStyle(0x000000, 0.2);
    rang.fillEllipse(stageX, rangoliY + 4, 220, 86);
    const cols = [0xf6c453, 0xe8a13a, 0xc44a3a, 0xf4e0b0];
    rang.lineStyle(3, cols[0], 0.9);
    rang.strokeEllipse(stageX, rangoliY, 200, 78);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const px = stageX + Math.cos(a) * 82;
      const py = rangoliY + Math.sin(a) * 32;
      rang.fillStyle(cols[i % cols.length], 0.95);
      rang.fillCircle(px, py, 7);
    }
    for (let r = 64; r > 14; r -= 12) {
      rang.lineStyle(4, cols[(r / 12) % cols.length | 0], 0.85);
      rang.strokeEllipse(stageX, rangoliY, r * 2, r * 0.86);
    }
    rang.fillStyle(cols[0], 1);
    rang.fillCircle(stageX, rangoliY, 12);

    // Diyas around mandap & rangoli with flickering glow
    const diyaSpots: Array<[number, number]> = [
      [stageX - 200, stageY + 20],
      [stageX + 200, stageY + 20],
      [stageX - 120, rangoliY + 24],
      [stageX + 120, rangoliY + 24],
      [stageX - 220, stageY - 60],
      [stageX + 220, stageY - 60],
    ];
    diyaSpots.forEach(([dx, dy], idx) => {
      const d = this.add.image(dx, dy, 'diya').setDisplaySize(30, 34).setDepth(7);
      const glow = this.add.circle(dx, dy - 8, 46, 0xf6c453, 0.14).setDepth(6);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      this.diyaGlows.push(glow);
      this.tweens.add({
        targets: [glow, d],
        alpha: { from: 1, to: 0.72 },
        duration: 520 + idx * 90,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: idx * 120,
      });
      // gentle flame float
      this.tweens.add({
        targets: d,
        y: dy - 2,
        duration: 900 + idx * 60,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // -- Seated devotees in a semi-circle --
    const devoteePositions: Array<[number, number, string]> = [
      [width * 0.14, height * 0.82, 'npc-male'],
      [width * 0.26, height * 0.86, 'npc-female'],
      [width * 0.38, height * 0.88, 'npc-male'],
      [width * 0.62, height * 0.88, 'npc-female'],
      [width * 0.74, height * 0.86, 'npc-elder'],
      [width * 0.86, height * 0.82, 'npc-female'],
    ];
    devoteePositions.forEach(([x, y, tex], i) => {
      const sp = this.add.image(x, y, tex).setDisplaySize(58, 108).setDepth(Math.floor(y));
      this.devoteeSprites.push(sp);
      // gentle sway
      this.tweens.add({
        targets: sp,
        angle: { from: -2.5, to: 2.5 },
        duration: 1600 + i * 140,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.tweens.add({
        targets: sp,
        scaleY: { from: sp.scaleY, to: sp.scaleY * 0.99 },
        duration: 1800 + i * 100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // -- Lead singer Aai (in front of mandap, left-center) --
    this.singer = this.add.image(width * 0.34, height * 0.72, 'npc-female')
      .setDisplaySize(64, 122).setDepth(Math.floor(height * 0.72));
    this.tweens.add({
      targets: this.singer,
      angle: { from: -2, to: 2 },
      duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    // -- Instrument players (tabla, taal, harmonium) --
    const py = height * 0.78;
    this.tablaPlayer = this.add.image(width * 0.2, py, 'npc-male').setDisplaySize(58, 110).setDepth(Math.floor(py));
    this.taalPlayer = this.add.image(width * 0.5, py + 8, 'npc-male').setDisplaySize(56, 106).setDepth(Math.floor(py));
    this.harmoniumPlayer = this.add.image(width * 0.8, py, 'npc-elder').setDisplaySize(60, 112).setDepth(Math.floor(py));
    [this.tablaPlayer, this.taalPlayer, this.harmoniumPlayer].forEach((p, i) => {
      this.tweens.add({
        targets: p,
        angle: { from: -1.8, to: 1.8 },
        duration: 1500 + i * 140, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Instruments on the floor (interactive, visual)                     */
  /* ------------------------------------------------------------------ */
  private buildInstruments(width: number, height: number): void {
    const iy = height * 0.9;
    this.instruments.tabla     = this.add.image(width * 0.2, iy, 'tabla').setDisplaySize(120, 70).setDepth(20);
    this.instruments.taal      = this.add.image(width * 0.5, iy, 'taal').setDisplaySize(70, 52).setDepth(20);
    this.instruments.harmonium = this.add.image(width * 0.8, iy, 'harmonium').setDisplaySize(150, 96).setDepth(20);

    // small labels
    const mkLabel = (x: number, text: string) => {
      this.add.text(x, iy + 52, text, {
        fontFamily: 'Georgia, serif', fontSize: '13px', color: '#fbe9c4',
        align: 'center',
        stroke: '#1a0e06', strokeThickness: 3,
      }).setOrigin(0.5).setDepth(21);
    };
    mkLabel(width * 0.2, 'Tabla [1]');
    mkLabel(width * 0.5, 'Taal [2]');
    mkLabel(width * 0.8, 'Harmonium [3]');
  }

  /* ------------------------------------------------------------------ */
  /*  Floating petals & dust motes                                       */
  /* ------------------------------------------------------------------ */
  private buildAtmosphere(width: number, height: number): void {
    if (store.get().settings.reducedMotion) return;
    this.time.addEvent({
      delay: 900,
      loop: true,
      callback: () => {
        const p = this.add.image(Math.random() * width, -10, 'petal')
          .setDisplaySize(12 + Math.random() * 8, 8 + Math.random() * 6)
          .setAlpha(0.8).setDepth(25);
        this.tweens.add({
          targets: p,
          y: height + 20,
          x: p.x + (Math.random() - 0.5) * 180,
          angle: 360 * (Math.random() - 0.5),
          duration: 6000 + Math.random() * 3000,
          onComplete: () => p.destroy(),
        });
      },
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Bhajan lines with real lyrics                                      */
  /* ------------------------------------------------------------------ */
  private buildBhajanLines(): BhajanLine[] {
    return [
      {
        mr: 'गणपती बाप्पा मोरया, मंगलमूर्ती मोरया',
        en: 'Ganpati Bappa Morya, Mangalmurti Morya',
        notes: [
          { time: 0.0, instrument: 'tabla' },
          { time: 0.8, instrument: 'taal' },
          { time: 1.6, instrument: 'harmonium', freq: 261.63 },
          { time: 2.4, instrument: 'tabla' },
          { time: 3.2, instrument: 'taal' },
          { time: 4.0, instrument: 'harmonium', freq: 329.63 },
        ],
      },
      {
        mr: 'सुखकर्ता दुखहर्ता, वार्ता विघ्नाची',
        en: 'Sukh Karta Dukh Harta, Varta Vighnachi',
        notes: [
          { time: 0.0, instrument: 'tabla' },
          { time: 0.7, instrument: 'taal' },
          { time: 1.4, instrument: 'harmonium', freq: 293.66 },
          { time: 2.1, instrument: 'tabla' },
          { time: 2.8, instrument: 'taal' },
          { time: 3.5, instrument: 'harmonium', freq: 349.23 },
        ],
      },
      {
        mr: 'नुरवी पुरवी प्रेमकृपा जरि, वारी वारंवार',
        en: 'Nuravi Puravi Premkripa Jari, Vari Varamvar',
        notes: [
          { time: 0.0, instrument: 'tabla' },
          { time: 0.7, instrument: 'taal' },
          { time: 1.4, instrument: 'harmonium', freq: 329.63 },
          { time: 2.1, instrument: 'tabla' },
          { time: 2.8, instrument: 'taal' },
          { time: 3.5, instrument: 'harmonium', freq: 392.0 },
        ],
      },
    ];
  }

  /* ------------------------------------------------------------------ */
  /*  Play a line (call phase)                                           */
  /* ------------------------------------------------------------------ */
  private playCurrentLine(): void {
    const line = this.lines[this.currentLineIdx];
    this.ui.setLyrics(line.mr, line.en);
    this.ui.resetBeats();
    this.ui.setPhase(`Aai sings — listen (line ${this.currentLineIdx + 1}/${this.lines.length})`);
    this.ui.setPrompt('');

    this.phraseStartedAt = this.time.now;
    this.listening = true;
    let played = 0;

    line.notes.forEach((n, idx) => {
      this.time.delayedCall(n.time * 1000, () => {
        if (!this.listening) return;
        this.playInstrument(n.instrument, n.freq);
        this.highlightInstrument(n.instrument);
        this.highlightSinger();
        this.pulseDevotees();
        this.ui.setBeatState(idx, 'next');
        this.time.delayedCall(260, () => this.ui.setBeatState(idx, 'idle'));
        played++;
        if (played >= line.notes.length) {
          this.time.delayedCall(900, () => this.startPlayerTurn());
        }
      });
    });
  }

  private startPlayerTurn(): void {
    this.listening = false;
    this.playerIndex = 0;
    this.ui.resetBeats();
    this.ui.setPhase('Your turn — sing & play the line!');
    this.ui.setPrompt('Tap the instruments [1] [2] [3] or clap [Space] on the beat');
    this.phraseStartedAt = this.time.now;
    this.ui.setBeatState(0, 'next');
    this.scheduleBeatTimeout();
  }

  private expectedAt(): number {
    const line = this.lines[this.currentLineIdx];
    const note = line.notes[this.playerIndex];
    return this.phraseStartedAt + note.time * 1000;
  }

  private scheduleBeatTimeout(): void {
    const line = this.lines[this.currentLineIdx];
    if (this.playerIndex >= line.notes.length) return;
    const when = this.expectedAt() + 650;
    const delay = Math.max(60, when - this.time.now);
    this.time.delayedCall(delay, () => {
      const stillHere = !this.finished && !this.listening && this.playerIndex < line.notes.length;
      if (stillHere) {
        this.ui.setBeatState(this.playerIndex, 'miss');
        this.misses++;
        this.combo = 0;
        this.playerIndex++;
        if (this.playerIndex >= line.notes.length) {
          this.finishLine();
        } else {
          this.ui.setBeatState(this.playerIndex, 'next');
          this.scheduleBeatTimeout();
        }
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Handle instrument play                                             */
  /* ------------------------------------------------------------------ */
  private handlePlay(inst: Instrument): void {
    if (this.finished) return;
    // Always give musical feedback
    this.playInstrument(inst, undefined);
    this.highlightInstrument(inst);

    if (this.listening) return; // during listen phase, just play
    const line = this.lines[this.currentLineIdx];
    if (this.playerIndex >= line.notes.length) return;

    const expected = line.notes[this.playerIndex];
    const diff = Math.abs(this.time.now - this.expectedAt());

    if (expected.instrument === inst && diff <= 650) {
      this.hits++;
      this.combo++;
      this.ui.setBeatState(this.playerIndex, 'hit');
      this.spawnRipple(this.instruments[inst].x, this.instruments[inst].y, 0xf6c453);
      this.highlightSinger();
      this.pulseDevotees();
      if (this.combo === 3) this.ui.toast('Beautiful! The gathering sings with you');
      if (this.combo === 6) this.ui.toast('The bhajan is soaring!');
      this.playerIndex++;
      if (this.playerIndex >= line.notes.length) {
        this.finishLine();
      } else {
        this.ui.setBeatState(this.playerIndex, 'next');
        this.scheduleBeatTimeout();
      }
    } else {
      // Wrong instrument: still advance, mark miss
      this.misses++;
      this.combo = 0;
      this.ui.setBeatState(this.playerIndex, 'miss');
      this.playerIndex++;
      if (this.playerIndex >= line.notes.length) {
        this.finishLine();
      } else {
        this.ui.setBeatState(this.playerIndex, 'next');
        this.scheduleBeatTimeout();
      }
    }
  }

  /** Spacebar = clap on the beat — counts as a hit for any instrument */
  private handleClap(): void {
    if (this.finished || this.listening) return;
    const line = this.lines[this.currentLineIdx];
    if (this.playerIndex >= line.notes.length) return;
    const diff = Math.abs(this.time.now - this.expectedAt());
    if (diff <= 650) {
      this.hits++;
      this.combo++;
      this.ui.setBeatState(this.playerIndex, 'hit');
      this.spawnRipple(this.scale.width / 2, this.scale.height * 0.72, 0xf6c453);
      this.pulseDevotees();
      audio.softChime();
      this.playerIndex++;
      if (this.playerIndex >= line.notes.length) {
        this.finishLine();
      } else {
        this.ui.setBeatState(this.playerIndex, 'next');
        this.scheduleBeatTimeout();
      }
    }
  }

  private finishLine(): void {
    if (this.finished) return;
    this.listening = false;

    // Small pause then next line or finish
    const last = this.currentLineIdx >= this.lines.length - 1;
    if (last) {
      this.time.delayedCall(900, () => this.finishBhajan());
    } else {
      this.ui.toast('Aai smiles and continues…');
      this.currentLineIdx++;
      this.ui.setPhase('Next line…');
      this.time.delayedCall(1400, () => this.playCurrentLine());
    }
  }

  private finishBhajan(): void {
    if (this.finished) return;
    this.finished = true;

    const total = this.hits + this.misses;
    const acc = total > 0 ? Math.round((this.hits / total) * 100) : 0;
    store.setFlag('bhajanDone', true);
    store.update((s) => ({ bhajanAccuracy: acc }));
    const rhythm = acc >= 80 ? 'joyful' : acc >= 50 ? 'medium' : 'slow';
    store.update((s) => ({ bhajanRhythm: rhythm }));

    this.ui.setPhase(`Bhajan complete — ${acc}% in tune!`);
    this.ui.setPrompt('');
    this.ui.setLyrics('', '');
    this.ui.showDialogue(
      'Aai',
      acc >= 80
        ? 'The whole courtyard is singing with joy! Ganpati Bappa Morya!'
        : acc >= 50
        ? 'A sweet bhajan — Bappa is listening with a smile.'
        : 'A gentle start — but the devotion in your heart is what matters most.'
    );

    // celebration visuals
    this.celebrate();

    audio.success();
    EventBus.emit(EVENTS.RHYTHM_END);

    this.time.delayedCall(2800, () => {
      EventBus.emit(EVENTS.DAY_COMPLETE, { day: 3 });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Visual feedback helpers                                            */
  /* ------------------------------------------------------------------ */
  private playInstrument(inst: Instrument, freq?: number): void {
    if (inst === 'tabla') audio.tablaNa();
    else if (inst === 'taal') audio.taal();
    else audio.harmoniumNote(freq ?? 329.63);
  }

  private highlightInstrument(inst: Instrument): void {
    const sp = this.instruments[inst];
    if (!sp) return;
    const sx = sp.scaleX, sy = sp.scaleY;
    this.tweens.add({
      targets: sp,
      scaleX: sx * 1.14, scaleY: sy * 1.14,
      duration: 90, yoyo: true,
    });
    this.tweens.add({
      targets: sp,
      angle: inst === 'taal' ? 18 : 0,
      duration: 90, yoyo: true,
    });

    // player reacts
    const p = inst === 'tabla' ? this.tablaPlayer
            : inst === 'taal' ? this.taalPlayer
            : this.harmoniumPlayer;
    if (p) {
      this.tweens.add({
        targets: p,
        scaleY: p.scaleY * 1.05,
        duration: 90, yoyo: true,
      });
    }
  }

  private highlightSinger(): void {
    if (!this.singer) return;
    this.tweens.add({
      targets: this.singer,
      scaleX: this.singer.scaleX * 1.03,
      scaleY: this.singer.scaleY * 1.04,
      duration: 130, yoyo: true,
    });
  }

  private pulseDevotees(): void {
    this.devoteeSprites.forEach((d, i) => {
      this.tweens.add({
        targets: d,
        scaleX: d.scaleX * 1.02,
        duration: 140,
        yoyo: true,
        delay: i * 40,
      });
    });
  }

  private spawnRipple(x: number, y: number, color: number): void {
    const ring = this.add.circle(x, y, 12, 0x000000, 0).setDepth(30);
    ring.setStrokeStyle(3, color, 0.9);
    this.tweens.add({
      targets: ring,
      radius: 60,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private celebrate(): void {
    const { width, height } = this.scale;
    for (let i = 0; i < 30; i++) {
      const p = this.add.image(Math.random() * width, height * 0.35 + Math.random() * 60, 'petal')
        .setDisplaySize(14 + Math.random() * 8, 10 + Math.random() * 6)
        .setDepth(40).setAlpha(0);
      this.tweens.add({
        targets: p,
        alpha: 0.95,
        y: p.y - 40 - Math.random() * 80,
        x: p.x + (Math.random() - 0.5) * 160,
        angle: 360 * (Math.random() - 0.5),
        duration: 1800 + Math.random() * 1400,
        delay: i * 40,
        ease: 'Sine.easeOut',
        onComplete: () => {
          this.tweens.add({ targets: p, alpha: 0, duration: 800, onComplete: () => p.destroy() });
        },
      });
    }
    this.diyaGlows.forEach((g) => {
      this.tweens.add({ targets: g, alpha: 0.35, scale: 1.3, duration: 500, yoyo: true, repeat: -1 });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Fallback procedural textures (in case Bhajan opens standalone)     */
  /* ------------------------------------------------------------------ */
  private ensureBhajanTextures(): void {
    const make = (key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, w, h);
      if (!tex) return;
      const ctx = tex.getContext();
      draw(ctx, w, h);
      tex.refresh();
    };

    // person silhouette
    const person = (key: string, cloth: string, cloth2: string, female = false) => make(key, 64, 120, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(cx, h - 6, w * 0.34, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cloth2;
      ctx.fillRect(cx - 15, h - 46, 10, 34);
      ctx.fillRect(cx + 5, h - 46, 10, 34);
      const tg = ctx.createLinearGradient(cx - 18, h - 88, cx + 18, h - 44);
      tg.addColorStop(0, cloth); tg.addColorStop(1, 'rgba(0,0,0,0.25)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(cx - 18, h - 44); ctx.lineTo(cx - 16, h - 88);
      ctx.lineTo(cx + 16, h - 88); ctx.lineTo(cx + 18, h - 44);
      ctx.closePath(); ctx.fill();
      if (female) {
        ctx.fillStyle = cloth2;
        ctx.beginPath();
        ctx.moveTo(cx - 18, h - 44); ctx.lineTo(cx - 16, h - 88);
        ctx.lineTo(cx + 10, h - 90); ctx.lineTo(cx + 18, h - 44);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#b87a4e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 16, h - 84); ctx.lineTo(cx - 24, h - 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 16, h - 84); ctx.lineTo(cx + 24, h - 58); ctx.stroke();
      ctx.fillStyle = '#b87a4e';
      ctx.beginPath(); ctx.arc(cx, h - 104, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a0e08';
      ctx.beginPath(); ctx.arc(cx, h - 110, 14, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#1a0e08';
      ctx.beginPath(); ctx.arc(cx - 5, h - 104, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 5, h - 104, 1.8, 0, Math.PI * 2); ctx.fill();
    });

    person('npc-male', '#f4ead2', '#d8c8a8');
    person('npc-female', '#c44a3a', '#e8a13a', true);
    person('npc-elder', '#e8dcc2', '#f4ead2');

    // simple ganpati
    make('ganpati', 140, 180, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const torso = ctx.createLinearGradient(cx - 36, h - 104, cx + 36, h - 40);
      torso.addColorStop(0, '#fff0b0'); torso.addColorStop(0.5, '#f6c453'); torso.addColorStop(1, '#b86e1a');
      ctx.fillStyle = torso;
      ctx.beginPath(); ctx.ellipse(cx, h - 70, 36, 32, 0, 0, Math.PI * 2); ctx.fill();
      const head = ctx.createRadialGradient(cx - 8, h - 124, 4, cx, h - 114, 40);
      head.addColorStop(0, '#fff2b8'); head.addColorStop(0.5, '#f6c453'); head.addColorStop(1, '#9a5e14');
      ctx.fillStyle = head;
      ctx.beginPath(); ctx.ellipse(cx, h - 116, 32, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8a13a';
      ctx.beginPath(); ctx.ellipse(cx - 42, h - 116, 18, 24, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 42, h - 116, 18, 24, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, h - 100);
      ctx.quadraticCurveTo(cx - 8, h - 74, cx - 20, h - 66);
      ctx.quadraticCurveTo(cx - 30, h - 62, cx - 26, h - 50);
      ctx.stroke();
      ctx.fillStyle = '#2a1206';
      ctx.beginPath(); ctx.arc(cx - 12, h - 118, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 12, h - 118, 3.4, 0, Math.PI * 2); ctx.fill();
      const crown = ctx.createLinearGradient(cx, h - 178, cx, h - 138);
      crown.addColorStop(0, '#fff3b8'); crown.addColorStop(0.5, '#f6c453'); crown.addColorStop(1, '#c47e20');
      ctx.fillStyle = crown;
      ctx.beginPath();
      ctx.moveTo(cx - 30, h - 142); ctx.lineTo(cx - 34, h - 158); ctx.lineTo(cx - 22, h - 152);
      ctx.lineTo(cx - 18, h - 168); ctx.lineTo(cx - 6, h - 158); ctx.lineTo(cx, h - 178);
      ctx.lineTo(cx + 6, h - 158); ctx.lineTo(cx + 18, h - 168); ctx.lineTo(cx + 22, h - 152);
      ctx.lineTo(cx + 34, h - 158); ctx.lineTo(cx + 30, h - 142);
      ctx.closePath(); ctx.fill();
    });

    // makhar
    make('makhar', 160, 60, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#b46830'); g.addColorStop(1, '#5a2c10');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(12, 10); ctx.lineTo(w - 12, 10); ctx.lineTo(w - 4, h - 8); ctx.lineTo(4, h - 8);
      ctx.closePath(); ctx.fill();
    });

    // garland
    make('garland-marigold', 200, 40, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 20; i++) {
        const x = 10 + (i / 19) * (w - 20);
        const y = h / 2 + Math.sin((i / 19) * Math.PI) * 10 - 4;
        const g = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 7);
        g.addColorStop(0, '#ffe27a'); g.addColorStop(0.6, '#f0a030'); g.addColorStop(1, '#b86a14');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
      }
    });

    // diya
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

    // petal
    make('petal', 14, 10, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.4, h * 0.4, 1, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#ffe684'); g.addColorStop(0.7, '#f0b038'); g.addColorStop(1, '#c87e1a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 1, h / 2 - 1, 0.4, 0, Math.PI * 2); ctx.fill();
    });

    // tabla
    make('tabla', 160, 90, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(10, 0, 60, 0);
      bg.addColorStop(0, '#6a3e1a'); bg.addColorStop(0.5, '#d4944e'); bg.addColorStop(1, '#4e260e');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.ellipse(36, h - 26, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0e2bc';
      ctx.beginPath(); ctx.ellipse(36, h - 46, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
      const dg = ctx.createLinearGradient(100, 0, 150, 0);
      dg.addColorStop(0, '#5a2e12'); dg.addColorStop(0.5, '#b46830'); dg.addColorStop(1, '#3e1e0a');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(100, h - 30); ctx.lineTo(148, h - 36); ctx.lineTo(144, h - 64); ctx.lineTo(104, h - 58);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f6e6be';
      ctx.beginPath(); ctx.ellipse(124, h - 62, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
    });

    // taal
    make('taal', 80, 60, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (const cx of [26, 54]) {
        const g = ctx.createRadialGradient(cx - 4, h / 2 - 4, 2, cx, h / 2, 22);
        g.addColorStop(0, '#fff2b0'); g.addColorStop(0.6, '#d4a53a'); g.addColorStop(1, '#8a6418');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, h / 2, 22, 18, 0, 0, Math.PI * 2); ctx.fill();
      }
    });

    // harmonium
    make('harmonium', 200, 130, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#9a562a'); g.addColorStop(0.5, '#70381a'); g.addColorStop(1, '#46200c');
      ctx.fillStyle = g;
      ctx.fillRect(14, 30, w - 28, h - 40);
      ctx.fillStyle = '#fbf8f0';
      ctx.fillRect(24, 42, w - 48, 20);
      ctx.fillStyle = '#180c06';
      for (let i = 0; i < 14; i++) {
        const x = 24 + i * 11;
        if ([1, 2, 4, 5, 6].includes(i % 7)) ctx.fillRect(x, 42, 7, 12);
      }
    });
  }
}