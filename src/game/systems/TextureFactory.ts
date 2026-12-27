import Phaser from 'phaser';

/**
 * Generates ALL textures procedurally at runtime using Canvas.
 * Enhanced for real-world feeling: cinematic lighting, PBR-like shading,
 * warm golden-hour sky, aged plaster, wet puddles, metallic brass, and glowing diyas.
 */
export class TextureFactory {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  private make(
    key: string,
    w: number,
    h: number,
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  ): void {
    if (this.scene.textures.exists(key)) return;
    const tex = this.scene.textures.createCanvas(key, w, h);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = true;
    draw(ctx, w, h);
    tex.refresh();
  }

  // ------------------------------------------------------------
  generateAll(): void {
    this.genGround();
    this.genSky();
    this.genHouse();
    this.genRoof();
    this.genTree();
    this.genPalm();
    this.genPath();
    this.genPuddle();
    this.genCharacter();
    this.genPlayer();
    this.genPlayerWalkFrames();
    this.genIdol();
    this.genMakhar();
    this.genVrindavan();
    this.genUtensils();
    this.genCoconut();
    this.genJaggery();
    this.genRiceFlour();
    this.genModak();
    this.genModakPlate();
    this.genGarland();
    this.genToran();
    this.genRangoliBase();
    this.genLamp();
    this.genTabla();
    this.genTaal();
    this.genHarmonium();
    this.genDhol();
    this.genThali();
    this.genWaterfront();
    this.genRainDrop();
    this.genPetal();
    this.genCloud();
    this.genDustPatch();
    this.genBroom();
    this.genNeighbour();
    this.genTray();
    this.genFlowers();
  }

  // ------------------------------------------------------------
  private genGround() {
    this.make('ground', 256, 256, (ctx, w, h) => {
      // Rich wet earth + mossy grass gradient
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#4f6b3a');
      g.addColorStop(0.45, '#3d542c');
      g.addColorStop(1, '#2a3b1e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Soft dappled sunlight patches
      for (let i = 0; i < 28; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = 18 + Math.random() * 34;
        const sun = ctx.createRadialGradient(x, y, 0, x, y, r);
        sun.addColorStop(0, 'rgba(235, 200, 110, 0.14)');
        sun.addColorStop(1, 'rgba(235, 200, 110, 0)');
        ctx.fillStyle = sun;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Organic soil / grass speckles
      for (let i = 0; i < 1600; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const green = 90 + Math.random() * 70;
        ctx.fillStyle = `rgba(${50 + Math.random() * 40},${green},${35 + Math.random() * 30},${0.3 + Math.random() * 0.4})`;
        ctx.fillRect(x, y, 1.5 + Math.random() * 2, 1.5 + Math.random() * 2);
      }

      // Individual grass blades
      for (let i = 0; i < 260; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.strokeStyle = `rgba(${80 + Math.random() * 40}, ${120 + Math.random() * 50}, 50, 0.45)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + (Math.random() - 0.5) * 5, y - 4, x + (Math.random() - 0.5) * 8, y - 7 - Math.random() * 4);
        ctx.stroke();
      }
    });
  }

  private genSky() {
    this.make('sky', 512, 256, (ctx, w, h) => {
      // Golden-hour / monsoon clearing sky
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#1e3348');
      g.addColorStop(0.28, '#3d5c78');
      g.addColorStop(0.52, '#7a96a8');
      g.addColorStop(0.74, '#d9a773');
      g.addColorStop(0.9, '#f2c98a');
      g.addColorStop(1.0, '#e8b06e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Warm sun glow near horizon
      const sun = ctx.createRadialGradient(w * 0.68, h * 0.78, 8, w * 0.68, h * 0.78, 150);
      sun.addColorStop(0, 'rgba(255, 235, 180, 0.55)');
      sun.addColorStop(0.4, 'rgba(246, 196, 83, 0.25)');
      sun.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      // Distant layered hills (atmospheric perspective)
      ctx.fillStyle = 'rgba(52, 74, 78, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) {
        const y = h * 0.68 + Math.sin(x * 0.018) * 16 + Math.sin(x * 0.045) * 6;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(38, 56, 54, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) {
        const y = h * 0.8 + Math.sin(x * 0.028 + 1.2) * 11 + Math.cos(x * 0.06) * 4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    });
  }

  private genCloud() {
    this.make('cloud', 256, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Layered volumetric cloud puffs with warm underlight
      for (let i = 0; i < 18; i++) {
        const x = 26 + Math.random() * (w - 52);
        const y = 34 + Math.random() * (h - 68);
        const r = 20 + Math.random() * 30;
        const g = ctx.createRadialGradient(x, y - r * 0.2, 2, x, y, r);
        g.addColorStop(0, 'rgba(255, 248, 232, 0.72)');
        g.addColorStop(0.55, 'rgba(235, 220, 200, 0.38)');
        g.addColorStop(1, 'rgba(200, 190, 180, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Warm golden rim light on bottom of cloud
      for (let i = 0; i < 8; i++) {
        const x = 40 + Math.random() * (w - 80);
        const y = 72 + Math.random() * 26;
        const r = 16 + Math.random() * 18;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(246, 196, 83, 0.25)');
        g.addColorStop(1, 'rgba(246, 196, 83, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  private genHouse() {
    // Aged Konkani laterite / lime-plaster house wall
    this.make('house-wall', 256, 160, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#e6d5b8');
      g.addColorStop(0.55, '#d4be98');
      g.addColorStop(1, '#b89e76');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Subtle vertical plaster streaks / weathering
      for (let i = 0; i < 60; i++) {
        const x = Math.random() * w;
        const len = 30 + Math.random() * 90;
        const grad = ctx.createLinearGradient(x, 0, x, len);
        grad.addColorStop(0, 'rgba(90, 70, 45, 0.12)');
        grad.addColorStop(1, 'rgba(90, 70, 45, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, 2 + Math.random() * 3, len);
      }

      // Damp moss at the base
      const moss = ctx.createLinearGradient(0, h * 0.78, 0, h);
      moss.addColorStop(0, 'rgba(65, 85, 45, 0)');
      moss.addColorStop(0.7, 'rgba(55, 78, 38, 0.35)');
      moss.addColorStop(1, 'rgba(42, 62, 28, 0.65)');
      ctx.fillStyle = moss;
      ctx.fillRect(0, h * 0.78, w, h * 0.22);

      // Plinth / brick base
      const plinth = ctx.createLinearGradient(0, h * 0.72, 0, h);
      plinth.addColorStop(0, '#8a4a32');
      plinth.addColorStop(1, '#5e2e1e');
      ctx.fillStyle = plinth;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      for (let y = h * 0.72; y < h; y += 16) {
        for (let x = 0; x < w; x += 32) {
          const off = Math.floor((y - h * 0.72) / 16) % 2 === 0 ? 0 : 16;
          ctx.strokeStyle = 'rgba(40, 18, 10, 0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + off, y, 31, 15);
          // Slight brick highlight
          ctx.fillStyle = 'rgba(255, 210, 170, 0.08)';
          ctx.fillRect(x + off + 1, y + 1, 29, 4);
        }
      }

      // Fine plaster speckle
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = `rgba(${180 + Math.random() * 50},${165 + Math.random() * 40},${130 + Math.random() * 40},0.35)`;
        ctx.fillRect(Math.random() * w, Math.random() * h * 0.72, 2, 2);
      }

      // Warm top-down ambient occlusion under eaves
      const shade = ctx.createLinearGradient(0, 0, 0, 38);
      shade.addColorStop(0, 'rgba(20, 12, 6, 0.42)');
      shade.addColorStop(1, 'rgba(20, 12, 6, 0)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, w, 38);
    });

    // Carved wooden veranda pillar
    this.make('veranda-pillar', 40, 220, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#4e2c16');
      g.addColorStop(0.3, '#7a4a26');
      g.addColorStop(0.55, '#966038');
      g.addColorStop(0.8, '#6a3e1e');
      g.addColorStop(1, '#3d210e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Wood grain
      for (let i = 0; i < 30; i++) {
        const x = Math.random() * w;
        ctx.strokeStyle = `rgba(40, 20, 8, ${0.15 + Math.random() * 0.2})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 2, h * 0.3, x - 2, h * 0.7, x, h);
        ctx.stroke();
      }
      // Turned ring grooves
      for (let y = 24; y < h - 24; y += 36) {
        ctx.fillStyle = 'rgba(30, 14, 6, 0.55)';
        ctx.fillRect(2, y, w - 4, 3);
        ctx.fillStyle = 'rgba(255, 220, 170, 0.12)';
        ctx.fillRect(2, y + 3, w - 4, 2);
      }
      // Base & capital
      ctx.fillStyle = '#3a1e0c';
      ctx.fillRect(0, 0, w, 14);
      ctx.fillRect(0, h - 14, w, 14);
    });

    // Traditional carved teak door
    this.make('door', 90, 160, (ctx, w, h) => {
      // Outer frame
      ctx.fillStyle = '#3c1e0c';
      ctx.fillRect(0, 0, w, h);

      // Two door leaves with wood gradient
      const leafW = (w - 16) / 2;
      for (let leaf = 0; leaf < 2; leaf++) {
        const lx = 6 + leaf * (leafW + 4);
        const g = ctx.createLinearGradient(lx, 6, lx + leafW, h - 6);
        g.addColorStop(0, '#7c4822');
        g.addColorStop(0.5, '#5a3016');
        g.addColorStop(1, '#3f1f0c');
        ctx.fillStyle = g;
        ctx.fillRect(lx, 6, leafW, h - 12);

        // Recessed panels
        ctx.strokeStyle = 'rgba(25, 10, 4, 0.7)';
        ctx.lineWidth = 2;
        ctx.strokeRect(lx + 6, 14, leafW - 12, h * 0.38);
        ctx.strokeRect(lx + 6, h * 0.48, leafW - 12, h * 0.42);

        // Inner highlight bevel
        ctx.strokeStyle = 'rgba(255, 200, 140, 0.15)';
        ctx.lineWidth = 1;
        ctx.strokeRect(lx + 7, 15, leafW - 14, h * 0.38 - 2);
      }

      // Brass door ring & studs
      ctx.fillStyle = '#d4a53a';
      ctx.beginPath();
      ctx.arc(w / 2 - 10, h / 2, 4, 0, Math.PI * 2);
      ctx.arc(w / 2 + 10, h / 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b88628';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2 - 10, h / 2 + 6, 6, 0, Math.PI * 2);
      ctx.stroke();

      // Top ambient shadow
      const topShade = ctx.createLinearGradient(0, 0, 0, 26);
      topShade.addColorStop(0, 'rgba(0,0,0,0.5)');
      topShade.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topShade;
      ctx.fillRect(0, 0, w, 26);
    });
  }

  private genRoof() {
    this.make('roof-tiles', 256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#5a2616';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const cols = 16;
      const rh = h / rows;
      const cw = w / cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cw + (r % 2 === 0 ? 0 : cw / 2);
          const y = r * rh;
          const g = ctx.createLinearGradient(x, y, x, y + rh);
          g.addColorStop(0, '#c85a34');
          g.addColorStop(0.45, '#a44328');
          g.addColorStop(1, '#6e2c18');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + cw, y);
          ctx.lineTo(x + cw * 0.85, y + rh);
          ctx.lineTo(x + cw * 0.15, y + rh);
          ctx.closePath();
          ctx.fill();

          // Tile highlight & edge shadow
          ctx.strokeStyle = 'rgba(40, 14, 6, 0.65)';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Moss / weather spots on some tiles
          if (Math.random() < 0.18) {
            ctx.fillStyle = 'rgba(75, 105, 55, 0.35)';
            ctx.beginPath();
            ctx.ellipse(x + cw * 0.5, y + rh * 0.6, cw * 0.25, rh * 0.22, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // Warm sun sheen across roof
      const sheen = ctx.createLinearGradient(0, 0, w, 0);
      sheen.addColorStop(0, 'rgba(255, 220, 160, 0)');
      sheen.addColorStop(0.5, 'rgba(255, 220, 160, 0.14)');
      sheen.addColorStop(1, 'rgba(255, 220, 160, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);
    });
  }

  private genTree() {
    this.make('mango-tree', 220, 260, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      // Trunk with bark texture
      const trunk = ctx.createLinearGradient(w * 0.4, 0, w * 0.6, 0);
      trunk.addColorStop(0, '#2e1c0e');
      trunk.addColorStop(0.5, '#5a3a1e');
      trunk.addColorStop(1, '#2a180a');
      ctx.fillStyle = trunk;
      ctx.beginPath();
      ctx.moveTo(w * 0.41, h);
      ctx.quadraticCurveTo(w * 0.43, h * 0.6, w * 0.45, h * 0.35);
      ctx.lineTo(w * 0.55, h * 0.35);
      ctx.quadraticCurveTo(w * 0.57, h * 0.6, w * 0.59, h);
      ctx.closePath();
      ctx.fill();

      // Bark lines
      for (let i = 0; i < 16; i++) {
        const y = h * 0.42 + Math.random() * h * 0.52;
        ctx.strokeStyle = 'rgba(20, 10, 4, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.43, y);
        ctx.quadraticCurveTo(w * 0.5, y + 4, w * 0.57, y - 2);
        ctx.stroke();
      }

      // Main branches
      ctx.strokeStyle = '#3a2212';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.38); ctx.quadraticCurveTo(w * 0.4, h * 0.3, w * 0.28, h * 0.22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.38); ctx.quadraticCurveTo(w * 0.62, h * 0.3, w * 0.74, h * 0.23); ctx.stroke();

      // Canopy blobs with deep sunlit shading
      const blobs: Array<[number, number, number]> = [
        [w * 0.28, h * 0.22, 60],
        [w * 0.5, h * 0.13, 74],
        [w * 0.72, h * 0.22, 62],
        [w * 0.38, h * 0.3, 56],
        [w * 0.62, h * 0.3, 56],
        [w * 0.5, h * 0.36, 46],
      ];
      for (const [x, y, r] of blobs) {
        const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.05, x, y, r);
        g.addColorStop(0, '#8ab85a');
        g.addColorStop(0.45, '#588a38');
        g.addColorStop(0.8, '#345e22');
        g.addColorStop(1, '#1e3c12');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Individual sunlit leaves
      for (let i = 0; i < 160; i++) {
        const x = w * 0.24 + Math.random() * w * 0.52;
        const y = h * 0.06 + Math.random() * h * 0.34;
        const lit = Math.random() < 0.4;
        ctx.fillStyle = lit
          ? `rgba(${140 + Math.random() * 50},${185 + Math.random() * 40},${85 + Math.random() * 35},0.75)`
          : `rgba(${65 + Math.random() * 40},${115 + Math.random() * 40},${55 + Math.random() * 30},0.65)`;
        ctx.beginPath();
        ctx.ellipse(x, y, 6, 2.8, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ripe mangoes with highlight
      for (let i = 0; i < 8; i++) {
        const x = w * 0.32 + Math.random() * w * 0.36;
        const y = h * 0.22 + Math.random() * h * 0.2;
        const mg = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 9);
        mg.addColorStop(0, '#ffd45a');
        mg.addColorStop(0.6, '#e89a2a');
        mg.addColorStop(1, '#b86a1a');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(x, y, 6.5, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  private genPalm() {
    this.make('coconut-palm', 180, 300, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      // Curved textured trunk
      ctx.strokeStyle = '#5a3e22';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h);
      ctx.quadraticCurveTo(w * 0.4, h * 0.52, w * 0.5, h * 0.22);
      ctx.stroke();

      // Trunk rings
      ctx.strokeStyle = '#8a6a44';
      ctx.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const t = i / 16;
        const x = w * 0.5 + Math.sin(t * Math.PI) * -12;
        const y = h - t * h * 0.78;
        ctx.beginPath();
        ctx.moveTo(x - 7, y);
        ctx.lineTo(x + 7, y + 2);
        ctx.stroke();
      }

      // Fronds
      const cx = w * 0.5;
      const cy = h * 0.2;
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI * 0.95 + (i / 9) * Math.PI * 1.5;
        const len = 82 + Math.random() * 34;
        const ex = cx + Math.cos(ang) * len;
        const ey = cy + Math.sin(ang) * len * 0.7;
        const fg = ctx.createLinearGradient(cx, cy, ex, ey);
        fg.addColorStop(0, '#2e6622');
        fg.addColorStop(1, '#6aa43e');
        ctx.strokeStyle = fg;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo((cx + ex) / 2, (cy + ey) / 2 - 20, ex, ey);
        ctx.stroke();

        for (let j = 0; j < 9; j++) {
          const t = 0.18 + (j / 9) * 0.74;
          const px = cx + (ex - cx) * t;
          const py = cy + (ey - cy) * t - 18 * Math.sin(t * Math.PI);
          ctx.strokeStyle = 'rgba(110, 170, 75, 0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(ang + 1.1) * 15, py + Math.sin(ang + 1.1) * 15);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(ang - 1.1) * 15, py + Math.sin(ang - 1.1) * 15);
          ctx.stroke();
        }
      }

      // Coconuts
      for (const [ox, oy] of [[-8, 8], [8, 10], [0, 14]]) {
        const cg = ctx.createRadialGradient(cx + ox - 2, cy + oy - 2, 1, cx + ox, cy + oy, 8);
        cg.addColorStop(0, '#8a6a3a');
        cg.addColorStop(1, '#3e2410');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  private genPath() {
    this.make('path', 256, 64, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(140,105,68,0)');
      g.addColorStop(0.25, 'rgba(155,118,78,0.72)');
      g.addColorStop(0.75, 'rgba(145,108,70,0.72)');
      g.addColorStop(1, 'rgba(130,95,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Wet earth texture & pebbles
      for (let i = 0; i < 280; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.fillStyle = `rgba(${95 + Math.random() * 55},${70 + Math.random() * 40},${45 + Math.random() * 30},0.45)`;
        ctx.beginPath();
        ctx.arc(x, y, 1 + Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle puddle sheen
      for (let i = 0; i < 5; i++) {
        const x = Math.random() * w;
        const y = h * 0.5 + (Math.random() - 0.5) * 14;
        const sg = ctx.createRadialGradient(x, y, 1, x, y, 26);
        sg.addColorStop(0, 'rgba(210, 225, 235, 0.22)');
        sg.addColorStop(1, 'rgba(210, 225, 235, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(x, y, 26, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  private genPuddle() {
    this.make('puddle', 110, 46, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Outer wet ring
      const g = ctx.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(155, 195, 215, 0.82)');
      g.addColorStop(0.65, 'rgba(110, 150, 175, 0.55)');
      g.addColorStop(1, 'rgba(70, 100, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sky reflection highlight
      const refl = ctx.createRadialGradient(w * 0.42, h * 0.36, 2, w * 0.45, h * 0.42, w * 0.3);
      refl.addColorStop(0, 'rgba(255, 238, 200, 0.55)');
      refl.addColorStop(1, 'rgba(255, 238, 200, 0)');
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.ellipse(w * 0.45, h * 0.4, w * 0.24, h * 0.18, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Ripple rings
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(w * 0.55, h * 0.55, 10, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(w * 0.55, h * 0.55, 18, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  private drawPerson(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    opts: {
      skin: string;
      cloth: string;
      cloth2?: string;
      hair: string;
      female?: boolean;
      turban?: boolean;
      legL?: number;
      legR?: number;
      armL?: number;
      armR?: number;
      bob?: number;
    }
  ) {
    ctx.clearRect(0, 0, w, h);
    const bob = opts.bob ?? 0;
    const legL = opts.legL ?? -13;
    const legR = opts.legR ?? 3;
    const armL = opts.armL ?? -24;
    const armR = opts.armR ?? 24;
    const cx = w / 2;

    // Grounded contact shadow
    const sh = ctx.createRadialGradient(cx, h - 6, 2, cx, h - 6, w * 0.38);
    sh.addColorStop(0, 'rgba(0,0,0,0.42)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(cx, h - 6, w * 0.36, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = opts.cloth2 ?? '#3a2a1a';
    ctx.fillRect(cx + legL, h - 44 + bob, 10, 34);
    ctx.fillRect(cx + legR, h - 44 + bob, 10, 34);

    // Feet
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(cx + legL - 1, h - 12, 12, 6);
    ctx.fillRect(cx + legR - 1, h - 12, 12, 6);

    // Draped torso with shading
    const torso = ctx.createLinearGradient(cx - 18, h - 88, cx + 18, h - 44);
    torso.addColorStop(0, opts.cloth);
    torso.addColorStop(0.7, opts.cloth);
    torso.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = torso;
    ctx.beginPath();
    ctx.moveTo(cx - 18, h - 44);
    ctx.lineTo(cx - 16, h - 88 + bob);
    ctx.lineTo(cx + 16, h - 88 + bob);
    ctx.lineTo(cx + 18, h - 44);
    ctx.closePath();
    ctx.fill();

    if (opts.female) {
      // Sari pallu / drape
      const pallu = ctx.createLinearGradient(cx - 18, h - 90, cx + 18, h - 44);
      pallu.addColorStop(0, opts.cloth2 ?? '#b23a3a');
      pallu.addColorStop(1, 'rgba(0,0,0,0.3)');
      ctx.fillStyle = pallu;
      ctx.beginPath();
      ctx.moveTo(cx - 18, h - 44);
      ctx.lineTo(cx - 16, h - 88 + bob);
      ctx.lineTo(cx + 10, h - 90 + bob);
      ctx.lineTo(cx + 18, h - 44);
      ctx.closePath();
      ctx.fill();

      // Gold sari border
      ctx.strokeStyle = '#f0c860';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 17, h - 60 + bob);
      ctx.lineTo(cx + 17, h - 60 + bob);
      ctx.stroke();
    }

    // Arms
    ctx.strokeStyle = opts.skin;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 16, h - 84 + bob);
    ctx.lineTo(cx + armL, h - 58 + bob);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 16, h - 84 + bob);
    ctx.lineTo(cx + armR, h - 58 + bob);
    ctx.stroke();

    // Neck
    ctx.fillStyle = opts.skin;
    ctx.fillRect(cx - 5, h - 96 + bob, 10, 10);

    // Head with soft shading
    const headGrad = ctx.createRadialGradient(cx - 4, h - 108 + bob, 2, cx, h - 104 + bob, 15);
    headGrad.addColorStop(0, opts.skin);
    headGrad.addColorStop(1, 'rgba(40, 20, 10, 0.5)');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(cx, h - 104 + bob, 14, 0, Math.PI * 2);
    ctx.fill();

    // Hair / Turban
    ctx.fillStyle = opts.hair;
    if (opts.female) {
      ctx.beginPath();
      ctx.arc(cx, h - 110 + bob, 14, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 12, h - 106 + bob, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (opts.turban) {
      ctx.beginPath();
      ctx.arc(cx, h - 110 + bob, 15, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#f0b040';
      ctx.beginPath();
      ctx.arc(cx, h - 116 + bob, 12, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(cx, h - 110 + bob, 14, Math.PI, 0);
      ctx.fill();
    }

    // Eyes & mouth
    ctx.fillStyle = '#1a0e08';
    ctx.beginPath(); ctx.arc(cx - 5, h - 104 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 5, h - 104 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6a2a1a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, h - 98 + bob, 4, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }

  private genCharacter() {
    this.make('npc-female', 64, 120, (ctx, w, h) => {
      this.drawPerson(ctx, w, h, {
        skin: '#c48458', cloth: '#c84636', cloth2: '#e8a13a', hair: '#1a0e08', female: true,
      });
    });
    this.make('npc-male', 64, 120, (ctx, w, h) => {
      this.drawPerson(ctx, w, h, {
        skin: '#b47a48', cloth: '#f4ead2', cloth2: '#d4c09a', hair: '#1a0e08',
      });
    });
    this.make('npc-elder', 64, 120, (ctx, w, h) => {
      this.drawPerson(ctx, w, h, {
        skin: '#b47a48', cloth: '#e8dcc2', cloth2: '#f4ead2', hair: '#d0c8b8', turban: true,
      });
    });
  }

  private genPlayer() {
    this.make('player', 64, 120, (ctx, w, h) => {
      this.drawPerson(ctx, w, h, {
        skin: '#c48458', cloth: '#2d706a', cloth2: '#1b4844', hair: '#1a0e08',
      });
    });
  }

  private genPlayerWalkFrames(): void {
    const frames = [
      { legL: -14, legR: 2, armL: -24, armR: 24, bob: 0 },
      { legL: -19, legR: 6, armL: -29, armR: 19, bob: -3 },
      { legL: -14, legR: 2, armL: -24, armR: 24, bob: 0 },
      { legL: -9, legR: -2, armL: -19, armR: 29, bob: -3 },
    ];
    frames.forEach((f, i) => {
      this.make(`player-walk-${i}`, 64, 120, (ctx, w, h) => {
        this.drawPerson(ctx, w, h, {
          skin: '#c48458',
          cloth: '#2d706a',
          cloth2: '#1b4844',
          hair: '#1a0e08',
          legL: f.legL,
          legR: f.legR,
          armL: f.armL,
          armR: f.armR,
          bob: f.bob,
        });
      });
    });
  }

  private genIdol() {
    this.make('ganpati', 140, 180, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;

      // Divine golden aura halo
      const aura = ctx.createRadialGradient(cx, h * 0.42, 8, cx, h * 0.42, w * 0.58);
      aura.addColorStop(0, 'rgba(255, 220, 120, 0.45)');
      aura.addColorStop(0.6, 'rgba(246, 196, 83, 0.15)');
      aura.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // Wooden pedestal
      ctx.fillStyle = '#5e2c12';
      ctx.beginPath();
      ctx.moveTo(cx - 54, h - 22);
      ctx.lineTo(cx + 54, h - 22);
      ctx.lineTo(cx + 46, h - 8);
      ctx.lineTo(cx - 46, h - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d4a53a';
      ctx.fillRect(cx - 50, h - 16, 100, 5);

      // Lotus seat
      const seat = ctx.createLinearGradient(cx, h - 54, cx, h - 20);
      seat.addColorStop(0, '#f6c453');
      seat.addColorStop(0.5, '#e8962a');
      seat.addColorStop(1, '#b86a1a');
      ctx.fillStyle = seat;
      ctx.beginPath();
      ctx.ellipse(cx, h - 36, 44, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Torso (metallic gold sheen)
      const torso = ctx.createLinearGradient(cx - 36, h - 104, cx + 36, h - 40);
      torso.addColorStop(0, '#fff0b0');
      torso.addColorStop(0.35, '#f6c453');
      torso.addColorStop(0.75, '#d48e28');
      torso.addColorStop(1, '#9a5e14');
      ctx.fillStyle = torso;
      ctx.beginPath();
      ctx.ellipse(cx, h - 70, 36, 32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Silk dhoti / stole
      const dhoti = ctx.createLinearGradient(cx - 34, h - 52, cx + 34, h - 26);
      dhoti.addColorStop(0, '#fbf3e4');
      dhoti.addColorStop(1, '#cbb894');
      ctx.fillStyle = dhoti;
      ctx.beginPath();
      ctx.moveTo(cx - 34, h - 52);
      ctx.quadraticCurveTo(cx, h - 40, cx + 34, h - 52);
      ctx.lineTo(cx + 30, h - 34);
      ctx.quadraticCurveTo(cx, h - 24, cx - 30, h - 34);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d4a53a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Arms
      ctx.strokeStyle = '#e8a13a';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 32, h - 88);
      ctx.quadraticCurveTo(cx - 56, h - 74, cx - 44, h - 50);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 32, h - 88);
      ctx.quadraticCurveTo(cx + 58, h - 104, cx + 50, h - 70);
      ctx.stroke();

      // Hands
      ctx.fillStyle = '#f6c453';
      ctx.beginPath(); ctx.arc(cx - 44, h - 50, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 50, h - 70, 8, 0, Math.PI * 2); ctx.fill();

      // Modak in left hand
      ctx.fillStyle = '#f8e6b8';
      ctx.beginPath();
      ctx.moveTo(cx - 44, h - 64);
      ctx.quadraticCurveTo(cx - 36, h - 50, cx - 44, h - 42);
      ctx.quadraticCurveTo(cx - 52, h - 50, cx - 44, h - 64);
      ctx.fill();

      // Head
      const head = ctx.createRadialGradient(cx - 8, h - 124, 4, cx, h - 114, 40);
      head.addColorStop(0, '#fff2b8');
      head.addColorStop(0.45, '#f6c453');
      head.addColorStop(0.85, '#d48820');
      head.addColorStop(1, '#9a5e14');
      ctx.fillStyle = head;
      ctx.beginPath();
      ctx.ellipse(cx, h - 116, 32, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      // Large ears
      const earL = ctx.createLinearGradient(cx - 62, h - 134, cx - 32, h - 86);
      earL.addColorStop(0, '#f6c453');
      earL.addColorStop(1, '#b86e1a');
      ctx.fillStyle = earL;
      ctx.beginPath();
      ctx.ellipse(cx - 42, h - 116, 18, 24, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a3e14';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const earR = ctx.createLinearGradient(cx + 32, h - 134, cx + 62, h - 86);
      earR.addColorStop(0, '#f6c453');
      earR.addColorStop(1, '#b86e1a');
      ctx.fillStyle = earR;
      ctx.beginPath();
      ctx.ellipse(cx + 42, h - 116, 18, 24, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Trunk (curved gracefully)
      ctx.strokeStyle = '#e8a13a';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx, h - 100);
      ctx.quadraticCurveTo(cx - 8, h - 74, cx - 20, h - 66);
      ctx.quadraticCurveTo(cx - 30, h - 62, cx - 26, h - 50);
      ctx.stroke();
      ctx.strokeStyle = '#ffe28a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 2, h - 98);
      ctx.quadraticCurveTo(cx - 9, h - 74, cx - 21, h - 66);
      ctx.stroke();

      // Tusks
      ctx.fillStyle = '#fbf3e4';
      ctx.beginPath();
      ctx.moveTo(cx - 6, h - 98);
      ctx.quadraticCurveTo(cx - 14, h - 92, cx - 8, h - 86);
      ctx.lineTo(cx - 2, h - 94);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 6, h - 98);
      ctx.quadraticCurveTo(cx + 14, h - 92, cx + 8, h - 86);
      ctx.lineTo(cx + 2, h - 94);
      ctx.fill();

      // Eyes with specular highlight
      ctx.fillStyle = '#2a1206';
      ctx.beginPath(); ctx.arc(cx - 12, h - 118, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 12, h - 118, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx - 11, h - 119, 1.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 13, h - 119, 1.2, 0, Math.PI * 2); ctx.fill();

      // Red tilak
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.arc(cx, h - 132, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f6c453';
      ctx.beginPath(); ctx.arc(cx, h - 132, 1.5, 0, Math.PI * 2); ctx.fill();

      // Jewelled golden crown
      const crown = ctx.createLinearGradient(cx, h - 178, cx, h - 138);
      crown.addColorStop(0, '#fff3b8');
      crown.addColorStop(0.5, '#f6c453');
      crown.addColorStop(1, '#c47e20');
      ctx.fillStyle = crown;
      ctx.beginPath();
      ctx.moveTo(cx - 30, h - 142);
      ctx.lineTo(cx - 34, h - 158);
      ctx.lineTo(cx - 22, h - 152);
      ctx.lineTo(cx - 18, h - 168);
      ctx.lineTo(cx - 6, h - 158);
      ctx.lineTo(cx, h - 178);
      ctx.lineTo(cx + 6, h - 158);
      ctx.lineTo(cx + 18, h - 168);
      ctx.lineTo(cx + 22, h - 152);
      ctx.lineTo(cx + 34, h - 158);
      ctx.lineTo(cx + 30, h - 142);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a4a1e';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Crown jewels
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.arc(cx, h - 158, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2f6f6a';
      ctx.beginPath(); ctx.arc(cx - 18, h - 150, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 18, h - 150, 2, 0, Math.PI * 2); ctx.fill();

      // Marigold garland
      for (let i = 0; i < 12; i++) {
        const t = i / 12;
        const ang = Math.PI * 0.15 + t * Math.PI * 0.7;
        const gx = cx + Math.cos(ang) * 34;
        const gy = h - 82 + Math.sin(ang) * 22;
        ctx.fillStyle = i % 2 === 0 ? '#ffd05a' : '#f0a030';
        ctx.beginPath(); ctx.arc(gx, gy, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c86e14';
        ctx.beginPath(); ctx.arc(gx, gy, 2, 0, Math.PI * 2); ctx.fill();
      }

      // Lotus petals around base
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2;
        const px = cx + Math.cos(ang) * 48;
        const py = h - 18 + Math.sin(ang) * 10;
        ctx.fillStyle = '#f8d0d8';
        ctx.beginPath();
        ctx.ellipse(px, py, 8, 5, ang, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d47a8a';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
  }

  private genMakhar() {
    this.make('makhar', 160, 60, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#b46830');
      g.addColorStop(0.5, '#8a4a1e');
      g.addColorStop(1, '#5a2c10');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(12, 10);
      ctx.lineTo(w - 12, 10);
      ctx.lineTo(w - 4, h - 8);
      ctx.lineTo(4, h - 8);
      ctx.closePath();
      ctx.fill();

      // Carved brass inlay circles
      ctx.strokeStyle = '#f0c860';
      ctx.lineWidth = 2;
      for (let x = 24; x < w - 20; x += 24) {
        ctx.beginPath();
        ctx.arc(x, h / 2, 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Legs
      ctx.fillStyle = '#4a220c';
      ctx.fillRect(14, h - 12, 12, 10);
      ctx.fillRect(w - 26, h - 12, 12, 10);
    });
  }

  private genVrindavan() {
    this.make('vrindavan', 80, 130, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;

      // Stepped tulsi pedestal
      const g = ctx.createLinearGradient(0, h - 46, 0, h);
      g.addColorStop(0, '#d4ae52');
      g.addColorStop(1, '#8a6420');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 26, h - 22, 52, 18);
      ctx.fillStyle = '#b08834';
      ctx.fillRect(cx - 22, h - 34, 44, 14);
      ctx.fillStyle = '#d4ae52';
      ctx.fillRect(cx - 18, h - 46, 36, 14);

      // Tulsi plant stem & leaves
      ctx.strokeStyle = '#3a6e24';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(cx, h - 46); ctx.lineTo(cx, h - 88); ctx.stroke();

      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const x = cx + Math.cos(ang) * 16;
        const y = h - 84 + Math.sin(ang) * 18;
        ctx.fillStyle = i % 2 === 0 ? '#4e8e30' : '#396e1e';
        ctx.beginPath();
        ctx.ellipse(x, y, 7.5, 4.2, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = '#62a842';
        ctx.beginPath();
        ctx.ellipse(cx + (i - 2.5) * 4, h - 98 - i * 3, 3.2, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  private genUtensils() {
    this.make('steel-plate', 80, 30, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.4, 4, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#f0f6fa');
      g.addColorStop(0.6, '#b8c2ca');
      g.addColorStop(1, '#78828a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 3, 0, 0, Math.PI * 2); ctx.fill();
    });

    this.make('brass-plate', 90, 34, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.4, 4, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#fff2b0');
      g.addColorStop(0.55, '#d8a83c');
      g.addColorStop(1, '#8a6418');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6420';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 6, h / 2 - 6, 0, 0, Math.PI * 2); ctx.stroke();
    });

    this.make('grater', 70, 50, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#c8d0d8');
      g.addColorStop(0.5, '#98a0a8');
      g.addColorStop(1, '#687078');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(10, h - 8);
      ctx.lineTo(w - 10, h - 8);
      ctx.lineTo(w - 14, 8);
      ctx.lineTo(14, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#505860';
      ctx.lineWidth = 1;
      for (let x = 18; x < w - 14; x += 8) {
        ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, h - 12); ctx.stroke();
      }
      for (let y = 14; y < h - 10; y += 8) {
        ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(w - 14, y); ctx.stroke();
      }
    });
  }

  private genCoconut() {
    this.make('coconut', 44, 36, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.35, h * 0.35, 3, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#d49654');
      g.addColorStop(0.65, '#8a5a2a');
      g.addColorStop(1, '#4e3014');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2010';
      ctx.beginPath(); ctx.arc(w / 2 - 5, h / 2 - 3, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w / 2 + 5, h / 2 - 3, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w / 2, h / 2 + 5, 2, 0, Math.PI * 2); ctx.fill();
    });
  }

  private genJaggery() {
    this.make('jaggery', 44, 36, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#b87424');
      g.addColorStop(0.5, '#8a4a12');
      g.addColorStop(1, '#4e2606');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(8, h - 6);
      ctx.lineTo(w - 8, h - 8);
      ctx.lineTo(w - 6, 12);
      ctx.lineTo(12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3e1e06';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  }

  private genRiceFlour() {
    this.make('rice-flour', 70, 50, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#6e2a1c';
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 12, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbf8f0';
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 18, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8e0d0';
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 22, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    this.make('steamer', 90, 70, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 20, 0, h);
      g.addColorStop(0, '#c8d0d8');
      g.addColorStop(1, '#6e767e');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(14, h - 8);
      ctx.lineTo(w - 14, h - 8);
      ctx.lineTo(w - 10, 20);
      ctx.lineTo(10, 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5a6268';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#88929a';
      ctx.beginPath();
      ctx.ellipse(w / 2, 20, w / 2 - 8, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Steam wisps
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(28 + i * 10, 14);
        ctx.quadraticCurveTo(22 + i * 10, 2, 28 + i * 10, -8);
        ctx.stroke();
      }
    });
  }

  private genModak() {
    this.make('modak', 30, 34, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#fff0c4');
      g.addColorStop(0.55, '#edd28a');
      g.addColorStop(1, '#cfa248');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(w / 2, 2);
      ctx.quadraticCurveTo(w - 4, h * 0.45, w - 6, h - 4);
      ctx.quadraticCurveTo(w / 2, h + 2, 6, h - 4);
      ctx.quadraticCurveTo(4, h * 0.45, w / 2, 2);
      ctx.fill();
      ctx.strokeStyle = '#a88028';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(170,130,50,0.55)';
      ctx.lineWidth = 1;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2, 4);
        ctx.quadraticCurveTo(w / 2 + i * 5, h * 0.5, w / 2 + i * 6, h - 6);
        ctx.stroke();
      }
    });
  }

  private genModakPlate() {
    this.make('modak-plate', 110, 70, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.7, 6, w / 2, h * 0.7, w / 2);
      g.addColorStop(0, '#fff0b0');
      g.addColorStop(0.55, '#d4a53a');
      g.addColorStop(1, '#7e5a18');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h - 14, w / 2 - 6, 16, 0, 0, Math.PI * 2); ctx.fill();

      const positions = [
        [w / 2 - 22, h - 26],
        [w / 2, h - 28],
        [w / 2 + 22, h - 26],
        [w / 2 - 11, h - 40],
        [w / 2 + 11, h - 40],
      ];
      for (const [x, y] of positions) {
        this.drawMiniModak(ctx, x, y);
      }
    });
  }

  private drawMiniModak(ctx: CanvasRenderingContext2D, x: number, y: number) {
    const g = ctx.createLinearGradient(x, y - 12, x, y + 6);
    g.addColorStop(0, '#fff0c4');
    g.addColorStop(1, '#cfa248');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.quadraticCurveTo(x + 8, y - 2, x + 6, y + 6);
    ctx.quadraticCurveTo(x, y + 9, x - 6, y + 6);
    ctx.quadraticCurveTo(x - 8, y - 2, x, y - 12);
    ctx.fill();
    ctx.strokeStyle = '#a88028';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  private genGarland() {
    this.make('garland-marigold', 200, 40, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 20; i++) {
        const x = 10 + (i / 19) * (w - 20);
        const y = h / 2 + Math.sin((i / 19) * Math.PI) * 10 - 4;
        const g = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 7);
        g.addColorStop(0, '#ffe27a');
        g.addColorStop(0.6, '#f0a030');
        g.addColorStop(1, '#b86a14');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c86e14';
        ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    });

    this.make('garland-rose', 200, 40, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 20; i++) {
        const x = 10 + (i / 19) * (w - 20);
        const y = h / 2 + Math.sin((i / 19) * Math.PI) * 10 - 4;
        const g = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 7);
        g.addColorStop(0, '#ff7888');
        g.addColorStop(0.65, '#d43848');
        g.addColorStop(1, '#8a1e28');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6e141c';
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    });

    this.make('garland-lotus', 200, 40, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 20; i++) {
        const x = 10 + (i / 19) * (w - 20);
        const y = h / 2 + Math.sin((i / 19) * Math.PI) * 10 - 4;
        const g = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 7);
        g.addColorStop(0, '#fff0f4');
        g.addColorStop(0.65, '#f0b0c0');
        g.addColorStop(1, '#b86e80');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#a85a6c';
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  private genToran() {
    this.make('toran', 240, 60, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Hanging string
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, 6);
      ctx.quadraticCurveTo(w / 2, 14, w - 4, 6);
      ctx.stroke();

      const count = 24;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const x = 8 + t * (w - 16);
        const y = 8 + Math.sin(t * Math.PI) * 10;
        if (i % 3 === 0) {
          const g = ctx.createRadialGradient(x - 2, y + 6, 1, x, y + 8, 8);
          g.addColorStop(0, '#ffe27a');
          g.addColorStop(1, '#c86e14');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x, y + 8, 7, 0, Math.PI * 2); ctx.fill();
        } else {
          const g = ctx.createLinearGradient(x, y, x, y + 34);
          g.addColorStop(0, '#6aa83a');
          g.addColorStop(1, '#2e5a14');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(x, y + 16, 6.5, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#1e3e0a';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    });
  }

  private genRangoliBase() {
    this.make('rangoli-base', 160, 160, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;

      // Saffron radial halo
      const halo = ctx.createRadialGradient(cx, cy, 16, cx, cy, w / 2);
      halo.addColorStop(0, 'rgba(255, 215, 100, 0.4)');
      halo.addColorStop(0.6, 'rgba(246, 196, 83, 0.15)');
      halo.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, Math.PI * 2); ctx.fill();

      // Outer saffron ring
      ctx.strokeStyle = '#f6c453';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 12, 0, Math.PI * 2); ctx.stroke();

      // Inner cream dashed ring
      ctx.strokeStyle = '#fbf3e4';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 26, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // Marigold & kumkum dots
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const px = cx + Math.cos(ang) * (w / 2 - 12);
        const py = cy + Math.sin(ang) * (w / 2 - 12);
        ctx.fillStyle = '#ffcc50';
        ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b83224';
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  private genLamp() {
    this.make('diya', 40, 44, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Terracotta bowl
      const bowl = ctx.createLinearGradient(0, h - 20, 0, h - 4);
      bowl.addColorStop(0, '#cc7832');
      bowl.addColorStop(1, '#7a3c14');
      ctx.fillStyle = bowl;
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 12, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a4a1a';
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 10, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flame
      const g = ctx.createRadialGradient(w / 2, h - 26, 2, w / 2, h - 22, 13);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, '#ffe070');
      g.addColorStop(0.75, '#f09820');
      g.addColorStop(1, 'rgba(232,150,42,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(w / 2, h - 38);
      ctx.quadraticCurveTo(w / 2 + 9, h - 22, w / 2, h - 14);
      ctx.quadraticCurveTo(w / 2 - 9, h - 22, w / 2, h - 38);
      ctx.fill();

      // Ambient glow
      ctx.globalAlpha = 0.42;
      const glow = ctx.createRadialGradient(w / 2, h - 22, 4, w / 2, h - 22, 24);
      glow.addColorStop(0, '#f6c453');
      glow.addColorStop(1, 'rgba(246,196,83,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(w / 2, h - 22, 24, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    });
  }

  private genTabla() {
    this.make('tabla', 160, 90, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(10, 0, 60, 0);
      bg.addColorStop(0, '#6a3e1a');
      bg.addColorStop(0.5, '#d4944e');
      bg.addColorStop(1, '#4e260e');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(36, h - 26, 26, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0e2bc';
      ctx.beginPath(); ctx.ellipse(36, h - 46, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241408';
      ctx.beginPath(); ctx.ellipse(36, h - 46, 9, 4, 0, 0, Math.PI * 2); ctx.fill();

      const dg = ctx.createLinearGradient(100, 0, 150, 0);
      dg.addColorStop(0, '#5a2e12');
      dg.addColorStop(0.5, '#b46830');
      dg.addColorStop(1, '#3e1e0a');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(100, h - 30);
      ctx.lineTo(148, h - 36);
      ctx.lineTo(144, h - 64);
      ctx.lineTo(104, h - 58);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f6e6be';
      ctx.beginPath(); ctx.ellipse(124, h - 62, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241408';
      ctx.beginPath(); ctx.ellipse(124, h - 62, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3e2410';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const t = i / 6;
        ctx.beginPath();
        ctx.moveTo(100 + t * 44, h - 30 - t * 6);
        ctx.lineTo(104 + t * 40, h - 58 - t * 6);
        ctx.stroke();
      }
    });
  }

  private genTaal() {
    this.make('taal', 80, 60, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (const cx of [26, 54]) {
        const g = ctx.createRadialGradient(cx - 4, h / 2 - 4, 2, cx, h / 2, 22);
        g.addColorStop(0, '#fff2b0');
        g.addColorStop(0.6, '#d4a53a');
        g.addColorStop(1, '#8a6418');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, h / 2, 22, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7a5818';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#f6d76a';
        ctx.beginPath(); ctx.arc(cx, h / 2, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7a5818';
        ctx.beginPath(); ctx.arc(cx, h / 2, 2, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  private genHarmonium() {
    this.make('harmonium', 200, 130, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#9a562a');
      g.addColorStop(0.5, '#70381a');
      g.addColorStop(1, '#46200c');
      ctx.fillStyle = g;
      ctx.fillRect(14, 30, w - 28, h - 40);

      ctx.fillStyle = '#341608';
      ctx.beginPath();
      ctx.moveTo(10, 30);
      ctx.lineTo(w - 10, 30);
      ctx.lineTo(w - 20, 12);
      ctx.lineTo(20, 12);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#b86e34';
      ctx.lineWidth = 1.5;
      for (let x = 24; x < w - 20; x += 8) {
        ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x + 2, 30); ctx.stroke();
      }

      // Keys
      ctx.fillStyle = '#fbf8f0';
      ctx.fillRect(24, 42, w - 48, 20);
      ctx.fillStyle = '#180c06';
      for (let i = 0; i < 14; i++) {
        const x = 24 + i * 11;
        if ([1, 2, 4, 5, 6].includes(i % 7)) {
          ctx.fillRect(x, 42, 7, 12);
        }
      }

      // Brass knobs
      ctx.fillStyle = '#e8b848';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(30 + i * 20, 76, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#e8b848';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(w / 2, 86, 18, 0, Math.PI * 2); ctx.stroke();
    });
  }

  private genDhol() {
    this.make('dhol', 140, 90, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 20, 0, h - 10);
      g.addColorStop(0, '#b46830');
      g.addColorStop(0.5, '#70381a');
      g.addColorStop(1, '#341608');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(20, 20);
      ctx.quadraticCurveTo(w / 2, 6, w - 20, 20);
      ctx.lineTo(w - 20, h - 20);
      ctx.quadraticCurveTo(w / 2, h - 6, 20, h - 20);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f6e6be';
      ctx.beginPath(); ctx.ellipse(20, h / 2, 10, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241408';
      ctx.beginPath(); ctx.ellipse(20, h / 2, 4, 12, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#e8b848';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        const y = 22 + i * 8;
        ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(w - 20, y); ctx.stroke();
      }
    });
  }

  private genThali() {
    this.make('aarti-thali', 140, 100, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.75, 8, w / 2, h * 0.75, w / 2);
      g.addColorStop(0, '#fff0b0');
      g.addColorStop(0.55, '#d8a83c');
      g.addColorStop(1, '#7e5a18');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h - 20, w / 2 - 10, 20, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#8a6420';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(w / 2, h - 20, w / 2 - 16, 14, 0, 0, Math.PI * 2); ctx.stroke();

      // Central diya
      ctx.fillStyle = '#c8742e';
      ctx.beginPath(); ctx.arc(w / 2, h - 32, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a4a1a';
      ctx.beginPath(); ctx.arc(w / 2, h - 32, 10, 0, Math.PI * 2); ctx.fill();

      // Flame + bright glow
      const flame = ctx.createRadialGradient(w / 2, h - 58, 3, w / 2, h - 52, 28);
      flame.addColorStop(0, '#ffffff');
      flame.addColorStop(0.3, '#ffe074');
      flame.addColorStop(0.7, '#f09820');
      flame.addColorStop(1, 'rgba(232,150,42,0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(w / 2, h - 76);
      ctx.quadraticCurveTo(w / 2 + 17, h - 50, w / 2, h - 34);
      ctx.quadraticCurveTo(w / 2 - 17, h - 50, w / 2, h - 76);
      ctx.fill();

      ctx.globalAlpha = 0.5;
      const glow = ctx.createRadialGradient(w / 2, h - 50, 6, w / 2, h - 50, 48);
      glow.addColorStop(0, '#f6c453');
      glow.addColorStop(1, 'rgba(246,196,83,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(w / 2, h - 50, 48, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;

      // Offerings (flowers & kumkum)
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const x = w / 2 + Math.cos(ang) * 40;
        const y = h - 22 + Math.sin(ang) * 8;
        ctx.fillStyle = i % 2 === 0 ? '#e44a5a' : '#ffcc50';
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  private genWaterfront() {
    this.make('water', 512, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#2a4860');
      g.addColorStop(0.45, '#3e6a7c');
      g.addColorStop(1, '#1e3a48');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Gentle ripples
      for (let i = 0; i < 90; i++) {
        ctx.strokeStyle = `rgba(230, 245, 255, ${0.04 + Math.random() * 0.12})`;
        ctx.lineWidth = 1 + Math.random();
        const y = Math.random() * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.3, y - 4, w * 0.6, y + 4, w, y);
        ctx.stroke();
      }

      // Golden sunset reflection
      const refl = ctx.createRadialGradient(w * 0.5, h * 0.3, 20, w * 0.5, h * 0.3, w * 0.45);
      refl.addColorStop(0, 'rgba(255, 215, 110, 0.42)');
      refl.addColorStop(0.5, 'rgba(246, 196, 83, 0.15)');
      refl.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.fillStyle = refl;
      ctx.fillRect(0, 0, w, h);
    });
  }

  private genRainDrop() {
    this.make('raindrop', 3, 16, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(210, 228, 245, 0)');
      g.addColorStop(0.5, 'rgba(210, 228, 245, 0.68)');
      g.addColorStop(1, 'rgba(210, 228, 245, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
  }

  private genPetal() {
    this.make('petal', 14, 10, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.4, h * 0.4, 1, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#ffe684');
      g.addColorStop(0.7, '#f0b038');
      g.addColorStop(1, '#c87e1a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 1, h / 2 - 1, 0.4, 0, Math.PI * 2); ctx.fill();
    });
  }

  private genDustPatch() {
    this.make('dust-patch', 60, 30, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(170,140,98,0.78)');
      g.addColorStop(0.6, 'rgba(155,125,85,0.48)');
      g.addColorStop(1, 'rgba(140,110,75,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = 'rgba(110,82,52,0.55)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 2);
      }
    });
  }

  private genBroom() {
    this.make('broom', 80, 40, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#7a4e22';
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(6, 8); ctx.lineTo(w - 22, h / 2); ctx.stroke();

      ctx.fillStyle = '#d4aa58';
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.moveTo(w - 24, h / 2 - 2);
        ctx.lineTo(w - 4, h / 2 - 7 + i * 1.4);
        ctx.lineTo(w - 4, h / 2 + 2 + i * 1.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = '#8a6a2a';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(w - 24, h / 2 - 2); ctx.lineTo(w - 24, h / 2 + 7); ctx.stroke();
    });
  }

  private genNeighbour() {
    this.make('neighbour-lady', 64, 120, (ctx, w, h) => {
      this.drawPerson(ctx, w, h, {
        skin: '#c48458', cloth: '#e8a13a', cloth2: '#c84636', hair: '#1a0e08', female: true,
      });
    });
  }

  private genTray() {
    this.make('tray', 120, 70, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h - 16;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 8, 48, 12, 0, 0, Math.PI * 2); ctx.fill();

      // Brass tray rim
      const rim = ctx.createLinearGradient(0, cy - 20, 0, cy + 16);
      rim.addColorStop(0, '#fff0b0');
      rim.addColorStop(0.5, '#d4a53a');
      rim.addColorStop(1, '#7e5a18');
      ctx.fillStyle = rim;
      ctx.beginPath(); ctx.ellipse(cx, cy, 50, 18, 0, 0, Math.PI * 2); ctx.fill();

      // Inner dish
      ctx.fillStyle = '#fbf3e4';
      ctx.beginPath(); ctx.ellipse(cx, cy - 3, 40, 12, 0, 0, Math.PI * 2); ctx.fill();

      // 3 prasad modaks
      const positions: Array<[number, number]> = [
        [cx - 22, cy - 14],
        [cx, cy - 20],
        [cx + 22, cy - 14],
      ];
      for (const [mx, my] of positions) {
        const g = ctx.createLinearGradient(mx, my - 10, mx, my + 4);
        g.addColorStop(0, '#fff0c4');
        g.addColorStop(1, '#cfa248');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(mx, my - 12);
        ctx.quadraticCurveTo(mx + 9, my - 2, mx + 7, my + 4);
        ctx.quadraticCurveTo(mx, my + 7, mx - 7, my + 4);
        ctx.quadraticCurveTo(mx - 9, my - 2, mx, my - 12);
        ctx.fill();
        ctx.strokeStyle = '#a88028';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Marigold flowers around rim
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const fx = cx + Math.cos(ang) * 36;
        const fy = cy + Math.sin(ang) * 10;
        ctx.fillStyle = '#e44a5a';
        ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffcc50';
        ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  private genFlowers() {
    this.make('flower', 18, 18, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        ctx.fillStyle = '#e44a5a';
        ctx.beginPath();
        ctx.ellipse(w / 2 + Math.cos(ang) * 5, h / 2 + Math.sin(ang) * 5, 4, 3, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffcc50';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 2.5, 0, Math.PI * 2); ctx.fill();
    });
  }
}