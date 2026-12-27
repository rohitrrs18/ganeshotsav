// VillageScene.ts
// Realistic Bappa arrival procession through a Konkan village.
// Internal CSS HUD, dhol-synced villagers, petals, conch finale.

import Phaser from 'phaser';
import { store } from '../state/store';
import { EventBus, EVENTS } from '../systems/EventBus';
import { input } from '../systems/InputSystem';
import { audio } from '../systems/AudioSystem';

interface VillageData { mode: 'arrival' | 'explore'; }

/* ------------------------------------------------------------------ */
/*  INTERNAL CSS                                                       */
/* ------------------------------------------------------------------ */
const VILLAGE_STYLE_ID = 'village-ui-style';
const VILLAGE_CSS = `
.village-ui{position:absolute;inset:0;pointer-events:none;z-index:30;
  font-family:'Georgia','Times New Roman',serif;overflow:hidden;}
.village-ui .v-vignette{position:absolute;inset:0;z-index:1;
  background:radial-gradient(ellipse at 50% 46%,transparent 48%,rgba(10,5,2,.5) 78%,rgba(4,2,1,.86) 100%);}
.village-ui .v-grain{position:absolute;inset:0;z-index:2;opacity:.24;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.09 0'/></filter><rect width='180' height='180' filter='url(%23n)'/></svg>");
  background-repeat:repeat;}
.village-ui .v-warm{position:absolute;inset:0;z-index:3;
  background:radial-gradient(circle at 50% 66%,rgba(246,196,83,.10) 0%,transparent 62%);}
.village-ui .v-corner{position:absolute;width:74px;height:74px;z-index:6;
  border-color:rgba(246,196,83,.24);border-style:solid;}
.v-corner.tl{top:12px;left:12px;border-width:2px 0 0 2px;border-top-left-radius:6px;}
.v-corner.tr{top:12px;right:12px;border-width:2px 2px 0 0;border-top-right-radius:6px;}
.v-corner.bl{bottom:12px;left:12px;border-width:0 0 2px 2px;border-bottom-left-radius:6px;}
.v-corner.br{bottom:12px;right:12px;border-width:0 2px 2px 0;border-bottom-right-radius:6px;}

.v-title-box{position:absolute;top:16px;left:20px;z-index:20;
  background:linear-gradient(180deg,rgba(26,15,9,.86),rgba(14,8,4,.92));
  backdrop-filter:blur(8px);border:1px solid rgba(246,196,83,.42);border-radius:12px;
  padding:9px 20px 10px 18px;color:#f6e2b4;box-shadow:0 10px 28px rgba(0,0,0,.68),
  inset 0 1px 0 rgba(255,236,190,.18);text-shadow:0 2px 6px rgba(0,0,0,.85);}
.v-title-box .v-title{font-size:1rem;letter-spacing:1.2px;color:#f6c453;font-weight:bold;
  display:flex;align-items:center;gap:8px;}
.v-title-box .v-title::before{content:'🪔';filter:drop-shadow(0 0 7px rgba(246,196,83,.9));}
.v-title-box .v-sub{font-size:.8rem;color:#d8c29a;font-style:italic;margin-top:2px;}

.v-objective{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);
  z-index:22;background:linear-gradient(180deg,rgba(26,15,9,.9),rgba(14,8,4,.94));
  backdrop-filter:blur(10px);border:1px solid rgba(246,196,83,.45);
  border-radius:12px;padding:10px 24px;color:#f6e8c8;font-size:.92rem;
  letter-spacing:.4px;box-shadow:0 12px 32px rgba(0,0,0,.72),
  inset 0 1px 0 rgba(255,240,200,.14);max-width:min(760px,80vw);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.v-objective strong{color:#f6c453;margin-right:8px;letter-spacing:.8px;}

.v-prompt{position:absolute;left:50%;bottom:82px;transform:translateX(-50%);
  z-index:22;background:rgba(18,10,6,.9);backdrop-filter:blur(8px);
  border:1px solid rgba(246,196,83,.55);border-radius:10px;
  padding:9px 24px;color:#fbe9c4;font-size:.95rem;letter-spacing:.6px;
  box-shadow:0 10px 30px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,235,190,.2);
  white-space:nowrap;opacity:0;transition:opacity .25s ease;}
.v-prompt.visible{opacity:1;}
.v-prompt::before{content:'❖';margin-right:9px;color:#f6c453;}

.v-toasts{position:absolute;top:88px;left:50%;transform:translateX(-50%);
  z-index:26;display:flex;flex-direction:column;gap:9px;align-items:center;}
.v-toast{background:rgba(20,12,8,.86);backdrop-filter:blur(10px);
  border-left:4px solid #f6c453;border-radius:6px;padding:8px 20px;
  color:#f6e8c8;font-size:.9rem;letter-spacing:.4px;
  box-shadow:0 10px 26px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,240,200,.12);
  animation:vToastIn .3s ease forwards;white-space:nowrap;}
@keyframes vToastIn{from{opacity:0;transform:translateY(-10px) scale(.96);}
  to{opacity:1;transform:translateY(0) scale(1);}}

.v-flash{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);
  z-index:28;font-size:clamp(1.6rem,4vw,2.6rem);font-weight:700;
  letter-spacing:.18em;color:#ffe8b6;text-transform:uppercase;
  text-shadow:0 2px 0 #7a3a12,0 4px 0 #5a280c,0 10px 30px rgba(0,0,0,.9),
  0 0 40px rgba(246,196,83,.55);opacity:0;pointer-events:none;}
.v-flash.show{animation:vFlash 1.8s ease forwards;}
@keyframes vFlash{
  0%{opacity:0;transform:translate(-50%,-50%) scale(.85);}
  20%{opacity:1;transform:translate(-50%,-50%) scale(1.04);}
  70%{opacity:1;transform:translate(-50%,-50%) scale(1);}
  100%{opacity:0;transform:translate(-50%,-50%) scale(1.06);}
}

.v-progress{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);
  width:min(460px,72vw);height:4px;z-index:21;
  background:rgba(255,235,190,.15);border-radius:3px;overflow:hidden;}
.v-progress-fill{height:100%;width:0%;
  background:linear-gradient(90deg,#f6c453,#e8962a);
  box-shadow:0 0 12px rgba(246,196,83,.75);transition:width .25s ease;}
`;

/* ------------------------------------------------------------------ */
/*  HUD controller                                                     */
/* ------------------------------------------------------------------ */
class VillageUI {
  private root!: HTMLDivElement;
  private titleEl!: HTMLElement;
  private objectiveEl!: HTMLElement;
  private promptEl!: HTMLElement;
  private toastsEl!: HTMLElement;
  private flashEl!: HTMLElement;
  private progressFill!: HTMLElement;

  mount(canvas: HTMLCanvasElement): void {
    if (this.root) return;
    if (!document.getElementById(VILLAGE_STYLE_ID)) {
      const s = document.createElement('style');
      s.id = VILLAGE_STYLE_ID;
      s.textContent = VILLAGE_CSS;
      document.head.appendChild(s);
    }
    const host = canvas.parentElement ?? document.body;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    this.root = document.createElement('div');
    this.root.className = 'village-ui';
    this.root.innerHTML = `
      <div class="v-vignette"></div>
      <div class="v-grain"></div>
      <div class="v-warm"></div>
      <div class="v-corner tl"></div>
      <div class="v-corner tr"></div>
      <div class="v-corner bl"></div>
      <div class="v-corner br"></div>
      <div class="v-title-box">
        <div class="v-title">Bappa's Arrival</div>
        <div class="v-sub">गणपती आगमन — Procession through the village</div>
      </div>
      <div class="v-toasts"></div>
      <div class="v-flash">Ganpati Bappa Morya!</div>
      <div class="v-prompt"></div>
      <div class="v-objective"><strong>Objective:</strong> <span class="v-obj-text"></span></div>
      <div class="v-progress"><div class="v-progress-fill"></div></div>
    `;
    host.appendChild(this.root);

    this.titleEl = this.root.querySelector('.v-title')!;
    this.objectiveEl = this.root.querySelector('.v-obj-text')!;
    this.promptEl = this.root.querySelector('.v-prompt')!;
    this.toastsEl = this.root.querySelector('.v-toasts')!;
    this.flashEl = this.root.querySelector('.v-flash')!;
    this.progressFill = this.root.querySelector('.v-progress-fill')!;
  }

  unmount(): void { this.root?.remove(); (this.root as any) = undefined; }

  setObjective(text: string): void {
    if (this.objectiveEl) this.objectiveEl.textContent = text;
  }

  setPrompt(text: string): void {
    if (!this.promptEl) return;
    if (text) {
      this.promptEl.textContent = text;
      this.promptEl.classList.add('visible');
    } else {
      this.promptEl.classList.remove('visible');
    }
  }

  setProgress(pct: number): void {
    if (this.progressFill) this.progressFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  }

  toast(message: string): void {
    if (!this.toastsEl) return;
    const el = document.createElement('div');
    el.className = 'v-toast';
    el.textContent = message;
    this.toastsEl.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .4s';
      setTimeout(() => el.remove(), 400);
    }, 2600);
  }

  flash(text: string): void {
    if (!this.flashEl) return;
    this.flashEl.textContent = text;
    this.flashEl.classList.remove('show');
    void this.flashEl.offsetWidth;
    this.flashEl.classList.add('show');
  }
}

/* ------------------------------------------------------------------ */
/*  SCENE                                                              */
/* ------------------------------------------------------------------ */
export class VillageScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private mode: 'arrival' | 'explore' = 'arrival';
  private idol!: Phaser.GameObjects.Image;
  private palanquin!: Phaser.GameObjects.Container;
  private processionX = 120;
  private arrived = false;
  private villagers: Array<{ img: Phaser.GameObjects.Image; bobPhase: number; baseY: number }> = [];
  private petals!: Phaser.GameObjects.Group;
  private dholRipple!: Phaser.GameObjects.Arc | null;
  private ui = new VillageUI();
  private lastStepAt = 0;
  private isWalking = false;
  private dholTimer: Phaser.Time.TimerEvent | null = null;

  constructor() { super('Village'); }

  init(data: VillageData): void {
    this.mode = data.mode ?? 'arrival';
  }

  create(): void {
    const { width, height } = this.scale;
    this.arrived = false;
    this.processionX = 120;
    this.villagers = [];
    this.lastStepAt = 0;
    this.isWalking = false;

    this.ensureVillageTextures();
    this.ui.mount(this.game.canvas);

    /* --- Backdrop --- */
    this.buildBackdrop(width, height);

    /* --- Village houses, trees, path --- */
    this.buildVillage(width, height);

    /* --- Bappa in procession on a palanquin --- */
    this.buildProcession(width, height);

    /* --- Player --- */
    this.playerShadow = this.add.ellipse(width * 0.5, height * 0.88, 44, 14, 0x000000, 0.3);
    this.player = this.add.sprite(width * 0.5, height * 0.86, 'player').setDisplaySize(64, 120);
    this.player.setDepth(Math.floor(height * 0.86));

    /* --- Petals / dust in the air --- */
    this.petals = this.add.group();
    if (!store.get().settings.reducedMotion) {
      this.time.addEvent({
        delay: 620,
        loop: true,
        callback: () => {
          const p = this.add.image(Math.random() * width, -10, 'petal')
            .setDisplaySize(12 + Math.random() * 8, 8 + Math.random() * 6)
            .setAlpha(0.85).setDepth(28);
          this.petals.add(p);
          this.tweens.add({
            targets: p,
            y: height + 20,
            x: p.x + (Math.random() - 0.5) * 160,
            angle: 360 * (Math.random() - 0.5),
            duration: 6000 + Math.random() * 3000,
            onComplete: () => p.destroy(),
          });
        },
      });
    }

    /* --- Input --- */
    input.attach();

    /* --- Audio: festive + ambience + dhol loop --- */
    audio.resume().then(() => {
      audio.startAmbience();
      audio.startMusic('festive');
    });
    if (!store.get().settings.reducedMotion) {
      this.dholTimer = this.time.addEvent({
        delay: 520,
        loop: true,
        callback: () => {
          if (this.arrived) return;
          audio.dhol();
          this.pulseProcession();
        },
      });
    }

    /* --- Camera --- */
    this.cameras.main.setBackgroundColor('#1a1210');
    this.cameras.main.fadeIn(600, 26, 18, 16);

    /* --- HUD state --- */
    this.ui.setObjective("Guide Bappa's procession to your home (walk right)");
    this.ui.setPrompt('Move with WASD / arrows / on-screen pad');
    this.ui.setProgress(0);

    EventBus.emit(EVENTS.OBJECTIVE, "Guide Bappa's procession to your home");

    /* --- Cleanup --- */
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      input.setTouchDir(0, 0);
      this.dholTimer?.remove(false);
      this.ui.unmount();
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Backdrop                                                           */
  /* ------------------------------------------------------------------ */
  private buildBackdrop(width: number, height: number): void {
    // Sky gradient (warm afternoon)
    const sky = this.add.graphics();
    const top = { r: 96, g: 124, b: 156 };
    const mid = { r: 200, g: 178, b: 140 };
    const low = { r: 244, g: 196, b: 118 };
    const steps = 50;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      let c;
      if (t < 0.55) {
        c = Phaser.Display.Color.Interpolate.ColorWithColor(
          new Phaser.Display.Color(top.r, top.g, top.b),
          new Phaser.Display.Color(mid.r, mid.g, mid.b),
          100, (t / 0.55) * 100
        );
      } else {
        c = Phaser.Display.Color.Interpolate.ColorWithColor(
          new Phaser.Display.Color(mid.r, mid.g, mid.b),
          new Phaser.Display.Color(low.r, low.g, low.b),
          100, ((t - 0.55) / 0.45) * 100
        );
      }
      sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      sky.fillRect(0, i * (height * 0.55 / steps), width, height * 0.55 / steps + 1);
    }

    // Sun glow
    const sun = this.add.circle(width * 0.72, height * 0.42, 130, 0xf6c453, 0.28)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: sun, alpha: 0.42, scale: 1.05, duration: 3600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Distant hills
    const hills = this.add.graphics();
    hills.fillStyle(0x3e4a3a, 0.85);
    hills.beginPath();
    hills.moveTo(0, height * 0.55);
    for (let x = 0; x <= width; x += 24) {
      const y = height * 0.5 + Math.sin(x * 0.012) * 12 + Math.sin(x * 0.03) * 4;
      hills.lineTo(x, y);
    }
    hills.lineTo(width, height * 0.55);
    hills.closePath();
    hills.fillPath();

    // Clouds
    for (let i = 0; i < 4; i++) {
      const c = this.add.image(width * (0.1 + i * 0.28), height * (0.12 + (i % 2) * 0.05), 'cloud')
        .setAlpha(0.6).setScale(1.3 + (i % 2) * 0.35);
      this.tweens.add({ targets: c, x: c.x + 40, duration: 20000 + i * 4000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    // Ground (grass)
    this.add.tileSprite(width / 2, height * 0.82, width * 3, height * 0.6, 'ground').setDepth(1);

    // Winding laterite path
    this.add.tileSprite(width / 2, height * 0.9, width * 3, 100, 'path').setAlpha(0.9).setDepth(2);

    // Puddles
    this.add.image(width * 0.36, height * 0.92, 'puddle').setDisplaySize(90, 36).setAlpha(0.8).setDepth(3);
    this.add.image(width * 0.7, height * 0.86, 'puddle').setDisplaySize(70, 30).setAlpha(0.75).setDepth(3);
  }

  /* ------------------------------------------------------------------ */
  /*  Village houses, trees, fences                                      */
  /* ------------------------------------------------------------------ */
  private buildVillage(width: number, height: number): void {
    // Row of village houses
    for (let i = 0; i < 5; i++) {
      const hx = width * (0.1 + i * 0.2);
      const hy = height * 0.55;

      const wall = this.add.image(hx, hy, 'house-wall').setDisplaySize(180, 130).setDepth(4);
      const roof = this.add.image(hx, hy - 60, 'roof-tiles').setDisplaySize(200, 90).setDepth(5);
      // Warm lit window
      const winGlow = this.add.circle(hx + 40, hy + 6, 18, 0xf6c453, 0.35).setDepth(6).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: winGlow, alpha: 0.16, duration: 2200 + i * 200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      // Doorway
      this.add.rectangle(hx - 40, hy + 32, 22, 44, 0x3a1a0c, 0.95).setDepth(6);
    }

    // Trees along path
    this.add.image(width * 0.06, height * 0.72, 'mango-tree').setDisplaySize(200, 250).setDepth(7);
    this.add.image(width * 0.94, height * 0.7, 'coconut-palm').setDisplaySize(160, 270).setDepth(7);
    this.add.image(width * 0.62, height * 0.6, 'mango-tree').setDisplaySize(140, 170).setDepth(4).setFlipX(true);

    // Low fences
    for (let i = 0; i < 10; i++) {
      const fx = width * (0.05 + i * 0.1);
      this.add.rectangle(fx, height * 0.72, 6, 44, 0x5a3a1e).setDepth(5);
      this.add.rectangle(fx + 20, height * 0.72, 6, 44, 0x5a3a1e).setDepth(5);
      this.add.rectangle(fx + 10, height * 0.68, 44, 4, 0x6a4522).setDepth(5);
      this.add.rectangle(fx + 10, height * 0.72, 44, 4, 0x6a4522).setDepth(5);
    }

    // Decorative torans over 2 houses
    this.add.image(width * 0.3, height * 0.55 - 4, 'garland-marigold').setDisplaySize(120, 22).setDepth(8);
    this.add.image(width * 0.7, height * 0.55 - 4, 'garland-marigold').setDisplaySize(120, 22).setDepth(8);
  }

  /* ------------------------------------------------------------------ */
  /*  Procession: palanquin + Bappa + villagers                         */
  /* ------------------------------------------------------------------ */
  private buildProcession(width: number, height: number): void {
    const baseY = height * 0.78;

    // Villagers walking with the procession — around the palanquin
    const villagersDef: Array<{ dx: number; tex: string; size: number; dy?: number }> = [
      { dx: -140, tex: 'npc-male', size: 60 },
      { dx: -90, tex: 'npc-female', size: 58, dy: 6 },
      { dx: 90, tex: 'npc-female', size: 58 },
      { dx: 140, tex: 'npc-male', size: 60, dy: 4 },
      { dx: -180, tex: 'npc-elder', size: 56, dy: 2 },
      { dx: 180, tex: 'npc-elder', size: 56, dy: 2 },
    ];
    villagersDef.forEach((v, i) => {
      const img = this.add.image(this.processionX + v.dx, baseY + (v.dy ?? 0), v.tex)
        .setDisplaySize(v.size, v.size * 1.9).setDepth(10);
      this.villagers.push({ img, bobPhase: i * 0.9, baseY: img.y });
      // subtle sway
      this.tweens.add({
        targets: img, angle: { from: -2, to: 2 },
        duration: 1700 + i * 140, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    });

    // Palanquin (makhar) container for Bappa
    const pal = this.add.container(this.processionX, baseY);
    pal.setDepth(12);

    // Wooden base
    const base = this.add.graphics();
    base.fillStyle(0x5a2e12, 1);
    base.fillRoundedRect(-70, -10, 140, 16, 6);
    base.fillStyle(0x8a4a26, 1);
    base.fillRoundedRect(-58, -18, 116, 10, 4);
    base.lineStyle(2, 0xe8c878, 0.85);
    base.strokeRoundedRect(-70, -10, 140, 16, 6);
    // Carrying poles
    base.fillStyle(0x3a1a0a, 1);
    base.fillRect(-110, -2, 220, 4);
    pal.add(base);

    // Decorative garlands wrapped on poles
    const garlandLeft = this.add.image(-70, -4, 'garland-marigold').setDisplaySize(46, 16).setAngle(-10);
    const garlandRight = this.add.image(70, -4, 'garland-marigold').setDisplaySize(46, 16).setAngle(10);
    pal.add(garlandLeft);
    pal.add(garlandRight);

    // Bappa idol (with gentle bob)
    this.idol = this.add.image(0, -70, 'ganpati').setDisplaySize(94, 118);
    pal.add(this.idol);

    // Halo behind idol
    const halo = this.add.circle(0, -70, 70, 0xf6c453, 0.22).setBlendMode(Phaser.BlendModes.ADD);
    pal.addAt(halo, 0);
    this.tweens.add({ targets: halo, scale: 1.12, alpha: 0.32, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Idle gentle bob of the idol
    this.tweens.add({
      targets: this.idol, y: -74,
      duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    // Palanquin sway
    this.tweens.add({
      targets: pal, angle: { from: -1.2, to: 1.2 },
      duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    this.palanquin = pal;
  }

  /* ------------------------------------------------------------------ */
  /*  Beat pulse                                                         */
  /* ------------------------------------------------------------------ */
  private pulseProcession(): void {
    // villagers bob up slightly in time with the dhol
    this.villagers.forEach((v, i) => {
      this.tweens.add({
        targets: v.img,
        y: v.baseY - 6,
        duration: 130,
        yoyo: true,
        ease: 'Sine.easeOut',
        delay: i * 20,
      });
    });
    // palanquin bounces slightly
    this.tweens.add({
      targets: this.palanquin,
      y: this.palanquin.y - 4,
      duration: 120,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
    // burst of petals
    if (!store.get().settings.reducedMotion) {
      for (let i = 0; i < 3; i++) {
        const p = this.add.image(
          this.palanquin.x + (Math.random() - 0.5) * 120,
          this.palanquin.y - 60,
          'petal'
        ).setDisplaySize(12 + Math.random() * 6, 8 + Math.random() * 4).setDepth(28).setAlpha(0.9);
        this.tweens.add({
          targets: p,
          x: p.x + (Math.random() - 0.5) * 80,
          y: p.y + 90 + Math.random() * 30,
          angle: 360 * (Math.random() - 0.5),
          alpha: 0,
          duration: 1400,
          onComplete: () => p.destroy(),
        });
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Update loop                                                        */
  /* ------------------------------------------------------------------ */
  update(_time: number, _delta: number): void {
    const { width, height } = this.scale;
    const dir = input.getDir();
    const moving = dir.x !== 0 || dir.y !== 0;

    // Player movement
    if (moving) {
      const nx = Phaser.Math.Clamp(this.player.x + dir.x * 2.6, 80, width - 80);
      const ny = Phaser.Math.Clamp(this.player.y + dir.y * 2.0, height * 0.62, height - 80);
      this.player.setPosition(nx, ny);
      this.playerShadow.setPosition(nx, ny + 38);
      this.player.setDepth(Math.floor(ny));
      this.player.setFlipX(dir.x < 0);
      if (this.time.now - this.lastStepAt > 340) {
        audio.step();
        this.lastStepAt = this.time.now;
      }
    }

    if (moving && !this.isWalking) {
      this.isWalking = true;
      if (this.anims.exists('player-walk')) this.player.anims.play('player-walk', true);
    } else if (!moving && this.isWalking) {
      this.isWalking = false;
      if (this.anims.exists('player-walk')) {
        this.player.anims.stop();
        this.player.setTexture('player');
      }
    }

    // Advance procession while the player is near the palanquin
    if (!this.arrived) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.palanquin.x, this.palanquin.y);
      if (dist < 180) {
        this.processionX += 1.4;
        this.palanquin.x = this.processionX;
        this.idol.x = 0; // stays inside palanquin
        this.villagers.forEach((v, i) => {
          const defX = [-140, -90, 90, 140, -180, 180][i] ?? 0;
          v.img.x = this.processionX + defX;
        });

        // progress bar
        const pct = Phaser.Math.Clamp((this.processionX / (width * 0.8)) * 100, 0, 100);
        this.ui.setProgress(pct);

        // reaching home
        if (this.processionX > width * 0.8) {
          this.arrived = true;
          this.ui.setProgress(100);
          this.ui.flash('Ganpati Bappa Morya!');
          this.ui.toast('Bappa has arrived at your home!');
          this.ui.setObjective('Bappa is home — returning to the courtyard');
          EventBus.emit(EVENTS.OBJECTIVE, 'Bappa is home!');
          EventBus.emit(EVENTS.DIALOGUE, {
            speaker: 'Bappa',
            mr: 'तुमच्या घरी बाप्पा आले! गणती बाप्पा मोरया!',
            en: 'Bappa has arrived at your home! Ganpati Bappa Morya!',
          });

          store.setFlag('bappaArrived', true);
          this.finishSequence();
        }
      }
    }
  }

  private finishSequence(): void {
    // Conch + bell + celebratory dhol roll
    audio.conch();
    audio.bell();
    audio.dholRoll(6);

    // subtle camera zoom
    this.cameras.main.zoomTo(1.08, 900, 'Sine.easeInOut');

    this.time.delayedCall(2400, () => {
      this.cameras.main.fadeOut(700, 26, 18, 16);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('Courtyard', { day: 1 });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Fallback textures                                                  */
  /* ------------------------------------------------------------------ */
  private ensureVillageTextures(): void {
    const make = (key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, w, h);
      if (!tex) return;
      const ctx = tex.getContext();
      draw(ctx, w, h);
      tex.refresh();
    };

    make('sky', 512, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#60809a');
      g.addColorStop(0.4, '#b8b08a');
      g.addColorStop(0.75, '#f4c476');
      g.addColorStop(1, '#e8a05a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    make('cloud', 256, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) {
        const x = 30 + Math.random() * (w - 60);
        const y = 40 + Math.random() * (h - 80);
        const r = 22 + Math.random() * 26;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,248,232,.72)');
        g.addColorStop(1, 'rgba(255,248,232,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    });

    make('ground', 256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#4f6b3a'); g.addColorStop(1, '#2a3b1e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        ctx.fillStyle = `rgba(${50 + Math.random() * 40},${90 + Math.random() * 60},${35 + Math.random() * 30},.4)`;
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    });

    make('path', 256, 64, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(140,105,68,0)');
      g.addColorStop(0.25, 'rgba(155,118,78,0.72)');
      g.addColorStop(0.75, 'rgba(145,108,70,0.72)');
      g.addColorStop(1, 'rgba(130,95,60,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle = `rgba(${95 + Math.random() * 55},${70 + Math.random() * 40},${45 + Math.random() * 30},.45)`;
        ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 0, Math.PI * 2); ctx.fill();
      }
    });

    make('puddle', 110, 46, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(155,195,215,.82)');
      g.addColorStop(0.65, 'rgba(110,150,175,.55)');
      g.addColorStop(1, 'rgba(70,100,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 0, 0, Math.PI * 2); ctx.fill();
    });

    // house-wall
    make('house-wall', 256, 160, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#e6d5b8'); g.addColorStop(1, '#b89e76');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const plinth = ctx.createLinearGradient(0, h * 0.72, 0, h);
      plinth.addColorStop(0, '#8a4a32'); plinth.addColorStop(1, '#5e2e1e');
      ctx.fillStyle = plinth; ctx.fillRect(0, h * 0.72, w, h * 0.28);
      for (let y = h * 0.72; y < h; y += 16) {
        for (let x = 0; x < w; x += 32) {
          ctx.strokeStyle = 'rgba(40,18,10,.45)';
          ctx.strokeRect(x + (Math.floor((y - h * 0.72) / 16) % 2 === 0 ? 0 : 16), y, 31, 15);
        }
      }
    });

    // roof-tiles
    make('roof-tiles', 256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#5a2616'; ctx.fillRect(0, 0, w, h);
      const rows = 8, cols = 16, rh = h / rows, cw = w / cols;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = c * cw + (r % 2 === 0 ? 0 : cw / 2), y = r * rh;
        const g = ctx.createLinearGradient(x, y, x, y + rh);
        g.addColorStop(0, '#c85a34'); g.addColorStop(0.5, '#a44328'); g.addColorStop(1, '#6e2c18');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + cw, y); ctx.lineTo(x + cw * 0.85, y + rh); ctx.lineTo(x + cw * 0.15, y + rh);
        ctx.closePath(); ctx.fill();
      }
    });

    // mango-tree
    make('mango-tree', 220, 260, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#3a2416';
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h); ctx.quadraticCurveTo(w * 0.44, h * 0.6, w * 0.46, h * 0.35);
      ctx.lineTo(w * 0.54, h * 0.35); ctx.quadraticCurveTo(w * 0.56, h * 0.6, w * 0.58, h);
      ctx.closePath(); ctx.fill();
      const blobs: Array<[number, number, number]> = [
        [w * 0.3, h * 0.22, 62], [w * 0.5, h * 0.14, 74], [w * 0.7, h * 0.22, 62],
        [w * 0.4, h * 0.3, 56], [w * 0.6, h * 0.3, 56], [w * 0.5, h * 0.36, 44],
      ];
      for (const [x, y, r] of blobs) {
        const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.05, x, y, r);
        g.addColorStop(0, '#8ab85a'); g.addColorStop(0.6, '#4d7d33'); g.addColorStop(1, '#1e3c12');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    });

    // coconut-palm
    make('coconut-palm', 180, 300, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#5a3e22'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h);
      ctx.quadraticCurveTo(w * 0.4, h * 0.52, w * 0.5, h * 0.22);
      ctx.stroke();
      const cx = w * 0.5, cy = h * 0.2;
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI * 0.95 + (i / 9) * Math.PI * 1.5;
        const len = 82 + Math.random() * 34;
        const ex = cx + Math.cos(ang) * len;
        const ey = cy + Math.sin(ang) * len * 0.7;
        ctx.strokeStyle = '#3e7a2e'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo((cx + ex) / 2, (cy + ey) / 2 - 20, ex, ey); ctx.stroke();
      }
    });

    // garland-marigold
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

    // petal
    make('petal', 14, 10, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.4, h * 0.4, 1, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#ffe684'); g.addColorStop(0.7, '#f0b038'); g.addColorStop(1, '#c87e1a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 1, h / 2 - 1, 0.4, 0, Math.PI * 2); ctx.fill();
    });

    // ganpati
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

    // person sprites
    const person = (key: string, cloth: string, cloth2: string, female = false) => make(key, 64, 120, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      ctx.fillStyle = cloth2;
      ctx.fillRect(cx - 15, h - 46, 10, 34);
      ctx.fillRect(cx + 5, h - 46, 10, 34);
      ctx.fillStyle = cloth;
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
    });
    person('npc-male', '#f4ead2', '#d8c8a8');
    person('npc-female', '#c44a3a', '#e8a13a', true);
    person('npc-elder', '#e8dcc2', '#f4ead2');
  }
}