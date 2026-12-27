// WaterfrontScene.ts
// Day 5: respectful, cinematic farewell to Bappa at the village waterfront.
// Sunset sky, shimmering water, floating diyas, silhouettes, slow dissolve.

import Phaser from 'phaser';
import { store } from '../state/store';
import { EventBus, EVENTS } from '../systems/EventBus';
import { audio } from '../systems/AudioSystem';

export class WaterfrontScene extends Phaser.Scene {
  private finished = false;
  private ripples: Phaser.GameObjects.Arc[] = [];
  private diyas: Phaser.GameObjects.Image[] = [];
  private narration!: Phaser.GameObjects.Text;

  constructor() { super('Waterfront'); }

  create(): void {
    const { width, height } = this.scale;
    this.finished = false;
    this.ripples = [];
    this.diyas = [];

    this.ensureWaterfrontTextures();

    /* --- Sky (deep sunset gradient) --- */
    const sky = this.add.graphics();
    const skyTop = { r: 28, g: 16, b: 34 };
    const skyMid = { r: 120, g: 52, b: 58 };
    const skyLow = { r: 232, g: 130, b: 60 };
    const skySteps = 60;
    for (let i = 0; i < skySteps; i++) {
      const t = i / (skySteps - 1);
      let c;
      if (t < 0.55) {
        c = Phaser.Display.Color.Interpolate.ColorWithColor(
          new Phaser.Display.Color(skyTop.r, skyTop.g, skyTop.b),
          new Phaser.Display.Color(skyMid.r, skyMid.g, skyMid.b),
          100, (t / 0.55) * 100
        );
      } else {
        c = Phaser.Display.Color.Interpolate.ColorWithColor(
          new Phaser.Display.Color(skyMid.r, skyMid.g, skyMid.b),
          new Phaser.Display.Color(skyLow.r, skyLow.g, skyLow.b),
          100, ((t - 0.55) / 0.45) * 100
        );
      }
      sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      sky.fillRect(0, i * (height * 0.62 / skySteps), width, height * 0.62 / skySteps + 1);
    }

    /* --- Setting sun on the horizon --- */
    const sunY = height * 0.6;
    const sunGlow = this.add.circle(width * 0.5, sunY, 190, 0xf6a04a, 0.24)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: sunGlow, alpha: 0.42, duration: 3600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const sunCore = this.add.circle(width * 0.5, sunY, 68, 0xffd27a, 0.92);
    this.tweens.add({ targets: sunCore, y: sunY + 8, duration: 5000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    /* --- Stars --- */
    for (let i = 0; i < 50; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height * 0.35;
      const s = this.add.circle(sx, sy, 0.8 + Math.random() * 1.4, 0xfff4d0, 0.35 + Math.random() * 0.5);
      this.tweens.add({
        targets: s, alpha: 0.1, duration: 1400 + Math.random() * 2400,
        yoyo: true, repeat: -1, delay: Math.random() * 1600,
      });
    }

    /* --- Distant hills silhouette --- */
    const hills = this.add.graphics();
    hills.fillStyle(0x1c120c, 0.92);
    hills.beginPath();
    hills.moveTo(0, height * 0.62);
    for (let x = 0; x <= width; x += 20) {
      const y = height * 0.58 + Math.sin(x * 0.014) * 12 + Math.sin(x * 0.033) * 5;
      hills.lineTo(x, y);
    }
    hills.lineTo(width, height * 0.62);
    hills.closePath();
    hills.fillPath();

    /* --- Water plane with animated shimmer --- */
    const water = this.add.image(width / 2, height * 0.78, 'water')
      .setDisplaySize(width * 1.6, height * 0.44);
    this.tweens.add({
      targets: water, scaleX: 1.62,
      duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    // Shimmering sun reflection on water
    const refl = this.add.graphics();
    for (let i = 0; i < 28; i++) {
      const y = height * 0.64 + i * (height * 0.012);
      const w = 220 - i * 6 + Math.random() * 24;
      refl.fillStyle(0xffe0a0, 0.14 + Math.random() * 0.14);
      refl.fillEllipse(width * 0.5 + (Math.random() - 0.5) * 40, y, w, 4 + Math.random() * 3);
    }
    refl.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: refl, alpha: 0.55, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    /* --- Silhouetted trees on the banks --- */
    const treeL = this.add.image(width * 0.1, height * 0.6, 'mango-tree')
      .setDisplaySize(180, 210).setTint(0x1e1410);
    const treeR = this.add.image(width * 0.92, height * 0.58, 'coconut-palm')
      .setDisplaySize(140, 230).setTint(0x1e1410);
    this.tweens.add({ targets: treeL, angle: { from: -1, to: 1 }, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: treeR, angle: { from: -1.2, to: 1.2 }, duration: 5200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    /* --- Shoreline bank --- */
    const bank = this.add.graphics();
    bank.fillStyle(0x2a1a10, 1);
    bank.fillRect(0, height * 0.66, width, height * 0.08);
    for (let x = 0; x < width; x += 40) {
      bank.fillStyle(0x3a2418, 0.6);
      bank.fillEllipse(x + 20, height * 0.66 + 6, 42, 10);
    }

    /* --- Family & village silhouettes on the bank --- */
    const silhouette = (x: number, tex: string, size = 60) => {
      const s = this.add.image(x, height * 0.68, tex)
        .setDisplaySize(size, size * 1.9)
        .setTint(0x1c120a)
        .setAlpha(0.96);
      this.tweens.add({
        targets: s, angle: { from: -1.2, to: 1.2 },
        duration: 2600 + Math.random() * 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
      return s;
    };
    silhouette(width * 0.32, 'npc-female', 58);
    silhouette(width * 0.39, 'npc-male', 60);
    silhouette(width * 0.46, 'npc-elder', 56);
    silhouette(width * 0.58, 'npc-female', 56);
    silhouette(width * 0.65, 'npc-male', 58);

    /* --- Bappa on a wooden palanquin at the water's edge --- */
    const palanquin = this.add.graphics();
    palanquin.fillStyle(0x4e2612, 1);
    palanquin.fillRoundedRect(width * 0.5 - 90, height * 0.62, 180, 14, 6);
    palanquin.fillStyle(0x6e3a1a, 1);
    palanquin.fillRoundedRect(width * 0.5 - 70, height * 0.6, 140, 8, 4);
    const idol = this.add.image(width * 0.5, height * 0.56, 'ganpati')
      .setDisplaySize(120, 150).setDepth(10);
    // Halo glow behind idol
    const halo = this.add.circle(width * 0.5, height * 0.56, 88, 0xf6c453, 0.22)
      .setDepth(9).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: halo, scale: 1.1, alpha: 0.32, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: idol, y: idol.y - 4, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    /* --- Floating diyas on the water --- */
    const diyaPositions = [0.16, 0.28, 0.4, 0.6, 0.72, 0.84];
    diyaPositions.forEach((fx, i) => {
      const x = width * fx;
      const y = height * 0.74 + (i % 2) * 18;
      const d = this.add.image(x, y, 'diya').setDisplaySize(30, 34).setDepth(12);
      const glow = this.add.circle(x, y - 8, 44, 0xf6c453, 0.16)
        .setDepth(11).setBlendMode(Phaser.BlendModes.ADD);
      this.diyas.push(d);
      this.tweens.add({
        targets: [d, glow],
        y: y + (i % 2 === 0 ? 10 : -8),
        x: x + (Math.random() - 0.5) * 24,
        duration: 4800 + i * 500,
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: i * 200,
      });
      this.tweens.add({
        targets: [d, glow],
        alpha: { from: 1, to: 0.65 },
        duration: 900 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    });

    /* --- Narration text (internal, top-center) --- */
    this.narration = this.add.text(width / 2, 74, '', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '20px',
      color: '#fbe9c4',
      align: 'center',
      stroke: '#1a0e06',
      strokeThickness: 4,
      wordWrap: { width: Math.min(700, width - 80) },
    }).setOrigin(0.5).setAlpha(0).setDepth(50);

    /* --- Audio --- */
    audio.resume().then(() => {
      audio.startAmbience();
      audio.startMusic('evening');
      audio.conchShort();
    });

    /* --- Cinematic sequence --- */
    this.playNarration([
      { text: 'The village walks slowly to the water’s edge.', delay: 400, hold: 2400 },
      { text: 'A gentle farewell — with gratitude and love.', delay: 2600, hold: 2600 },
      { text: 'Ganpati Bappa Morya… Pudhchya Varshi Lavkar Ya!', delay: 5200, hold: 3000 },
    ]);

    // Slow respectful dissolve of Bappa into the light of the water
    this.time.delayedCall(6400, () => this.beginDissolve(idol, halo, palanquin));

    EventBus.emit(EVENTS.OBJECTIVE, 'Say goodbye to Bappa');

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.ripples.forEach((r) => r.destroy());
      this.ripples = [];
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Narration                                                          */
  /* ------------------------------------------------------------------ */
  private playNarration(lines: Array<{ text: string; delay: number; hold: number }>): void {
    lines.forEach((l) => {
      this.time.delayedCall(l.delay, () => {
        this.narration.setText(l.text);
        this.tweens.add({ targets: this.narration, alpha: 1, duration: 700 });
      });
      this.time.delayedCall(l.delay + l.hold, () => {
        this.tweens.add({ targets: this.narration, alpha: 0, duration: 600 });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Gentle dissolve: idol + halo + palanquin fade into the water       */
  /* ------------------------------------------------------------------ */
  private beginDissolve(
    idol: Phaser.GameObjects.Image,
    halo: Phaser.GameObjects.Arc,
    palanquin: Phaser.GameObjects.Graphics
  ): void {
    audio.bell();
    audio.softChime();

    const idolBaseY = idol.y;

    // Gentle rise then dissolve
    this.tweens.add({
      targets: [idol, halo],
      y: '-=24',
      duration: 2200,
      ease: 'Sine.easeInOut',
      yoyo: true,
    });

    this.tweens.add({
      targets: idol,
      alpha: 0,
      duration: 5200,
      delay: 1600,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: halo,
      alpha: 0,
      scale: 2.4,
      duration: 5200,
      delay: 1400,
      ease: 'Sine.easeInOut',
      onComplete: () => halo.destroy(),
    });

    this.tweens.add({
      targets: palanquin,
      alpha: 0,
      y: palanquin.y + 40,
      duration: 4200,
      delay: 2400,
      ease: 'Sine.easeInOut',
      onComplete: () => palanquin.destroy(),
    });

    // Water ripples where Bappa dissolves
    const rippleStart = this.time.now + 3600;
    this.time.addEvent({
      delay: 320,
      repeat: 10,
      callback: () => {
        if (this.time.now < rippleStart) return;
        this.spawnRipple(idol.x, idolBaseY + 46);
      },
    });

    // Final bell & camera fade
    this.time.delayedCall(6800, () => {
      audio.conch();
      audio.bell();
      this.cameras.main.fadeOut(2200, 26, 18, 16);
      this.cameras.main.once('camerafadeoutcomplete', () => this.showFinale());
    });
  }

  private spawnRipple(x: number, y: number): void {
    const ring = this.add.circle(x, y, 10, 0x000000, 0).setDepth(15);
    ring.setStrokeStyle(2, 0xffe6b0, 0.75);
    this.ripples.push(ring);
    this.tweens.add({
      targets: ring,
      radius: 80 + Math.random() * 60,
      alpha: 0,
      duration: 2000,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.ripples = this.ripples.filter((r) => r !== ring);
        ring.destroy();
      },
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Finale                                                             */
  /* ------------------------------------------------------------------ */
  private showFinale(): void {
    if (this.finished) return;
    this.finished = true;

    // Mark the festival as complete & remember the journey
    store.setFlag('farewellDone', true);
    store.update((s) => ({ day: 5 }));

    audio.stopMusic();
    audio.stopAarti();

    EventBus.emit(EVENTS.DAY_COMPLETE, { day: 5 });
    EventBus.emit(EVENTS.SHOW_ALBUM);
  }

  /* ------------------------------------------------------------------ */
  /*  Fallback textures (in case Waterfront opens standalone)            */
  /* ------------------------------------------------------------------ */
  private ensureWaterfrontTextures(): void {
    const make = (key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, w, h);
      if (!tex) return;
      const ctx = tex.getContext();
      draw(ctx, w, h);
      tex.refresh();
    };

    make('water', 512, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#2a4860');
      g.addColorStop(0.45, '#3e6a7c');
      g.addColorStop(1, '#1e3a48');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        ctx.strokeStyle = `rgba(230, 245, 255, ${0.04 + Math.random() * 0.12})`;
        ctx.lineWidth = 1 + Math.random();
        const y = Math.random() * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.3, y - 4, w * 0.6, y + 4, w, y);
        ctx.stroke();
      }
      const refl = ctx.createRadialGradient(w * 0.5, h * 0.3, 20, w * 0.5, h * 0.3, w * 0.45);
      refl.addColorStop(0, 'rgba(255, 215, 110, 0.42)');
      refl.addColorStop(0.5, 'rgba(246, 196, 83, 0.15)');
      refl.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.fillStyle = refl;
      ctx.fillRect(0, 0, w, h);
    });

    make('sky', 512, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#1e3348');
      g.addColorStop(0.28, '#3d5c78');
      g.addColorStop(0.52, '#7a96a8');
      g.addColorStop(0.74, '#d9a773');
      g.addColorStop(0.9, '#f2c98a');
      g.addColorStop(1, '#e8b06e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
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

    make('mango-tree', 220, 260, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#3a2416';
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h);
      ctx.quadraticCurveTo(w * 0.44, h * 0.6, w * 0.46, h * 0.35);
      ctx.lineTo(w * 0.54, h * 0.35);
      ctx.quadraticCurveTo(w * 0.56, h * 0.6, w * 0.58, h);
      ctx.closePath(); ctx.fill();
      const blobs: Array<[number, number, number]> = [
        [w * 0.3, h * 0.22, 62], [w * 0.5, h * 0.14, 74], [w * 0.7, h * 0.22, 62],
        [w * 0.4, h * 0.3, 56], [w * 0.6, h * 0.3, 56], [w * 0.5, h * 0.36, 44],
      ];
      for (const [x, y, r] of blobs) {
        ctx.fillStyle = '#1e3c12';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    });

    make('coconut-palm', 180, 300, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#3a2a18';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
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
        ctx.strokeStyle = '#1e4a16';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo((cx + ex) / 2, (cy + ey) / 2 - 20, ex, ey);
        ctx.stroke();
      }
    });
  }
}