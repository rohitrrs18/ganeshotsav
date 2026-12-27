// TitleScreen.tsx
// Cinematic Ganesh Utsav title screen with internal CSS,
// animated sunset, diyas, petals, and a glowing Ganpati silhouette.

import React, { useEffect, useRef } from 'react';
import { hasSave } from '../game/state/save';

interface Props {
  onNew: () => void;
  onContinue: () => void;
  onHowTo: () => void;
  onSettings: () => void;
}

const TITLE_CSS = `
/* ---------- Root ---------- */
.ts-root{
  position: fixed; inset: 0; overflow: hidden;
  font-family: 'Georgia','Times New Roman',serif;
  color: #fbe9c4;
  background: #0a0604;
  user-select: none;
  display: flex; align-items: center; justify-content: center;
}
.ts-root *{ box-sizing: border-box; }

/* ---------- Sky gradient ---------- */
.ts-sky{
  position: absolute; inset: 0; z-index: 0;
  background:
    radial-gradient(ellipse at 50% 78%, rgba(255,190,90,.35) 0%, transparent 55%),
    linear-gradient(180deg,
      #1a1030 0%,
      #3a1a3a 18%,
      #7a2e3e 34%,
      #c2562c 52%,
      #e88a3a 66%,
      #f2b56a 78%,
      #2a1610 100%);
}
/* sun */
.ts-sun{
  position: absolute; left: 50%; top: 62%;
  width: 420px; height: 420px; margin-left: -210px; margin-top: -210px;
  border-radius: 50%;
  background: radial-gradient(circle,
    rgba(255,235,170,.95) 0%,
    rgba(255,200,110,.75) 22%,
    rgba(246,160,70,.35) 46%,
    transparent 70%);
  filter: blur(2px);
  z-index: 1;
  animation: tsSunPulse 6s ease-in-out infinite;
}
@keyframes tsSunPulse{
  0%,100%{ transform: scale(1); opacity:.95; }
  50%{ transform: scale(1.06); opacity:1; }
}

/* distant hills */
.ts-hills{
  position: absolute; left: 0; right: 0; bottom: 0;
  height: 46%; z-index: 2;
  background:
    radial-gradient(ellipse at 20% 100%, #0c0806 0 58%, transparent 60%),
    radial-gradient(ellipse at 80% 100%, #0c0806 0 56%, transparent 58%),
    radial-gradient(ellipse at 50% 100%, #160c08 0 62%, transparent 64%);
  pointer-events: none;
}

/* ground / courtyard floor */
.ts-ground{
  position: absolute; left: 0; right: 0; bottom: 0;
  height: 34%; z-index: 3;
  background:
    linear-gradient(180deg, rgba(26,14,8,0) 0%, rgba(26,14,8,.85) 40%, #120a06 100%);
}

/* stars */
.ts-star{
  position: absolute; z-index: 1; border-radius: 50%;
  background: #fff4d0;
  animation: tsTwinkle 3.2s ease-in-out infinite;
}
@keyframes tsTwinkle{
  0%,100%{ opacity:.25; transform: scale(1); }
  50%{ opacity:.9; transform: scale(1.15); }
}

/* glowing diyas row */
.ts-diya{
  position: absolute; z-index: 6;
  width: 34px; height: 40px;
  pointer-events: none;
  animation: tsDiyaFloat 4.4s ease-in-out infinite;
}
.ts-diya .flame{
  position: absolute; left: 50%; top: 0;
  width: 14px; height: 20px; margin-left: -7px;
  background: radial-gradient(circle at 50% 70%,
    #fffbe6 0%,
    #ffe070 34%,
    #f6a030 68%,
    rgba(246,160,48,0) 100%);
  border-radius: 50% 50% 45% 45% / 65% 65% 35% 35%;
  filter: blur(.4px);
  animation: tsFlameFlicker 1.1s ease-in-out infinite alternate;
}
.ts-diya .bowl{
  position: absolute; left: 50%; bottom: 0;
  width: 26px; height: 11px; margin-left: -13px;
  background: linear-gradient(180deg,#d07c32,#7a3c14);
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
  box-shadow: 0 4px 10px rgba(0,0,0,.5);
}
.ts-diya .halo{
  position: absolute; left: 50%; top: 50%;
  width: 90px; height: 90px; margin: -45px 0 0 -45px;
  background: radial-gradient(circle, rgba(246,196,83,.32) 0%, transparent 65%);
  border-radius: 50%;
  filter: blur(4px);
  animation: tsHaloPulse 2.4s ease-in-out infinite;
}
@keyframes tsFlameFlicker{
  from{ transform: scaleY(.92) scaleX(1.04) translateY(1px); opacity:.92; }
  to{ transform: scaleY(1.08) scaleX(.94) translateY(-1px); opacity:1; }
}
@keyframes tsHaloPulse{
  0%,100%{ opacity:.55; transform: scale(1); }
  50%{ opacity:.95; transform: scale(1.12); }
}
@keyframes tsDiyaFloat{
  0%,100%{ transform: translateY(0); }
  50%{ transform: translateY(-3px); }
}

/* floating marigold petals */
.ts-petal{
  position: absolute; z-index: 5;
  width: 14px; height: 10px;
  border-radius: 60% 40% 60% 40% / 55% 55% 45% 45%;
  background: radial-gradient(circle at 35% 35%, #ffe684 0%, #f0b038 60%, #c87e1a 100%);
  box-shadow: 0 2px 6px rgba(0,0,0,.35);
  opacity: .85;
  pointer-events: none;
  will-change: transform, opacity;
  animation: tsPetalFall linear infinite;
}
@keyframes tsPetalFall{
  0%{ transform: translate3d(0, -20px, 0) rotate(0deg); opacity: 0; }
  10%{ opacity: .9; }
  100%{ transform: translate3d(var(--drift, 60px), 110vh, 0) rotate(540deg); opacity: 0; }
}

/* subtle grain & vignette overlays */
.ts-grain{
  position: absolute; inset: 0; z-index: 9; pointer-events: none;
  opacity: .26; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.09 0'/></filter><rect width='180' height='180' filter='url(%23n)'/></svg>");
  background-repeat: repeat;
}
.ts-vignette{
  position: absolute; inset: 0; z-index: 10; pointer-events: none;
  background: radial-gradient(ellipse at 50% 48%,
    transparent 40%, rgba(10,5,2,.55) 76%, rgba(4,2,1,.92) 100%);
}

/* ---------- Foreground content ---------- */
.ts-content{
  position: relative; z-index: 20;
  display: flex; flex-direction: column; align-items: center;
  text-align: center;
  padding: 24px 32px 40px;
  max-width: 720px;
  animation: tsFadeUp 1.1s ease both;
}
@keyframes tsFadeUp{
  from{ opacity: 0; transform: translateY(18px); }
  to{ opacity: 1; transform: translateY(0); }
}

/* Om / decorative glyph above title */
.ts-om{
  font-size: 2.2rem; letter-spacing: .1em;
  color: #f6c453;
  text-shadow: 0 0 22px rgba(246,196,83,.65), 0 2px 6px rgba(0,0,0,.8);
  margin-bottom: 4px;
  animation: tsOmGlow 3.4s ease-in-out infinite;
}
@keyframes tsOmGlow{
  0%,100%{ text-shadow: 0 0 16px rgba(246,196,83,.5), 0 2px 6px rgba(0,0,0,.8); }
  50%{ text-shadow: 0 0 30px rgba(255,210,110,.9), 0 2px 8px rgba(0,0,0,.9); }
}

/* main title */
.ts-title{
  margin: 0;
  font-size: clamp(2.6rem, 7vw, 4.6rem);
  letter-spacing: .16em;
  font-weight: 700;
  color: #ffe8b6;
  text-transform: uppercase;
  text-shadow:
    0 2px 0 #7a3a12,
    0 4px 0 #5a280c,
    0 8px 20px rgba(0,0,0,.9),
    0 0 30px rgba(246,196,83,.55);
  line-height: 1;
}
.ts-title .sub{
  display: block;
  margin-top: 8px;
  font-size: clamp(.85rem, 1.6vw, 1.05rem);
  letter-spacing: .5em;
  color: #f6c453;
  font-weight: 400;
  text-transform: uppercase;
  text-shadow: 0 2px 8px rgba(0,0,0,.8);
}

/* tagline */
.ts-tagline{
  margin: 18px 0 0;
  font-size: clamp(.95rem, 1.6vw, 1.12rem);
  font-style: italic;
  color: #f0dab0;
  letter-spacing: .04em;
  text-shadow: 0 2px 8px rgba(0,0,0,.85);
  max-width: 520px;
  line-height: 1.55;
}

/* divider ornament */
.ts-divider{
  display: flex; align-items: center; gap: 12px;
  margin: 22px 0 26px;
  color: rgba(246,196,83,.8);
  font-size: .9rem;
  letter-spacing: .3em;
}
.ts-divider::before,
.ts-divider::after{
  content: '';
  width: 64px; height: 1px;
  background: linear-gradient(90deg, transparent, rgba(246,196,83,.85), transparent);
}

/* menu */
.ts-menu{
  display: flex; flex-direction: column; gap: 12px;
  width: min(320px, 82vw);
  margin-top: 4px;
}

.ts-btn{
  position: relative;
  cursor: pointer;
  padding: 14px 26px;
  border-radius: 12px;
  border: 1px solid rgba(246,196,83,.5);
  background: linear-gradient(180deg, rgba(34,20,12,.88), rgba(16,9,5,.94));
  color: #ffe8b6;
  font-family: inherit;
  font-size: 1rem;
  letter-spacing: .16em;
  text-transform: uppercase;
  font-weight: 600;
  box-shadow:
    0 10px 26px rgba(0,0,0,.55),
    inset 0 1px 0 rgba(255,236,190,.2),
    inset 0 -1px 0 rgba(0,0,0,.4);
  transition: transform .15s ease, box-shadow .2s ease, border-color .2s ease, background .2s ease;
  text-shadow: 0 2px 4px rgba(0,0,0,.8);
  overflow: hidden;
}
.ts-btn::after{
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(120deg, transparent 30%, rgba(255,235,190,.16) 50%, transparent 70%);
  transform: translateX(-120%);
  transition: transform .55s ease;
}
.ts-btn:hover{
  transform: translateY(-2px);
  border-color: rgba(246,196,83,.95);
  background: linear-gradient(180deg, rgba(56,32,18,.95), rgba(24,13,7,.98));
  box-shadow:
    0 14px 32px rgba(0,0,0,.65),
    0 0 22px rgba(246,196,83,.28),
    inset 0 1px 0 rgba(255,236,190,.28);
}
.ts-btn:hover::after{ transform: translateX(120%); }
.ts-btn:active{ transform: translateY(0) scale(.98); }

.ts-btn.primary{
  background: linear-gradient(180deg, #f6c453, #d4962a);
  color: #1a0e06;
  border-color: #f6c453;
  font-weight: 700;
  box-shadow:
    0 12px 30px rgba(246,196,83,.35),
    inset 0 1px 0 rgba(255,255,255,.35),
    inset 0 -2px 0 rgba(120,70,10,.5);
}
.ts-btn.primary:hover{
  background: linear-gradient(180deg, #ffd66a, #e2a236);
  box-shadow:
    0 16px 36px rgba(246,196,83,.5),
    0 0 26px rgba(246,196,83,.45);
}

.ts-btn.secondary{
  background: rgba(26,16,10,.72);
  border-color: rgba(246,196,83,.3);
  font-size: .88rem;
  letter-spacing: .14em;
  padding: 11px 22px;
}

.ts-btn:disabled{
  opacity: .4;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* footer */
.ts-footer{
  margin-top: 28px;
  font-size: .78rem;
  letter-spacing: .18em;
  text-transform: uppercase;
  color: rgba(240,220,180,.6);
  text-shadow: 0 2px 6px rgba(0,0,0,.8);
}

/* corner ornaments */
.ts-corner{
  position: absolute; width: 96px; height: 96px; z-index: 15; pointer-events: none;
  border-color: rgba(246,196,83,.32); border-style: solid;
}
.ts-corner.tl{ top: 18px; left: 18px; border-width: 2px 0 0 2px; border-top-left-radius: 8px; }
.ts-corner.tr{ top: 18px; right: 18px; border-width: 2px 2px 0 0; border-top-right-radius: 8px; }
.ts-corner.bl{ bottom: 18px; left: 18px; border-width: 0 0 2px 2px; border-bottom-left-radius: 8px; }
.ts-corner.br{ bottom: 18px; right: 18px; border-width: 0 2px 2px 0; border-bottom-right-radius: 8px; }

/* responsive */
@media (max-width: 640px){
  .ts-title{ letter-spacing: .12em; }
  .ts-divider::before, .ts-divider::after{ width: 40px; }
  .ts-corner{ width: 60px; height: 60px; }
}
`;

export const TitleScreen: React.FC<Props> = ({ onNew, onContinue, onHowTo, onSettings }) => {
  const saveExists = hasSave();
  const petalsRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);

  /* Generate random stars and petals once on mount */
  useEffect(() => {
    // Stars
    const stars = starsRef.current;
    if (stars && stars.childElementCount === 0) {
      for (let i = 0; i < 70; i++) {
        const s = document.createElement('div');
        s.className = 'ts-star';
        const size = 1 + Math.random() * 2;
        s.style.width = `${size}px`;
        s.style.height = `${size}px`;
        s.style.left = `${Math.random() * 100}%`;
        s.style.top = `${Math.random() * 45}%`;
        s.style.animationDelay = `${Math.random() * 3}s`;
        s.style.animationDuration = `${2.2 + Math.random() * 2.4}s`;
        stars.appendChild(s);
      }
    }

    // Petals
    const petals = petalsRef.current;
    if (petals && petals.childElementCount === 0) {
      for (let i = 0; i < 18; i++) {
        const p = document.createElement('div');
        p.className = 'ts-petal';
        const size = 10 + Math.random() * 8;
        p.style.width = `${size}px`;
        p.style.height = `${size * 0.7}px`;
        p.style.left = `${Math.random() * 100}%`;
        p.style.animationDuration = `${9 + Math.random() * 9}s`;
        p.style.animationDelay = `${Math.random() * 8}s`;
        p.style.setProperty('--drift', `${(Math.random() - 0.5) * 220}px`);
        petals.appendChild(p);
      }
    }
  }, []);

  return (
    <>
      <style>{TITLE_CSS}</style>
      <div className="ts-root">
        {/* Sky, sun, hills, ground */}
        <div className="ts-sky" />
        <div className="ts-sun" />
        <div ref={starsRef} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
        <div className="ts-hills" />
        <div className="ts-ground" />

        {/* Floating petals */}
        <div ref={petalsRef} style={{ position: 'absolute', inset: 0, zIndex: 5, overflow: 'hidden' }}>
        </div>

        {/* Glowing diyas along the ground */}
        {[10, 22, 34, 66, 78, 90].map((left, i) => (
          <div
            key={i}
            className="ts-diya"
            style={{
              left: `${left}%`,
              bottom: `${12 + (i % 2) * 4}%`,
              animationDelay: `${i * 0.4}s`,
            }}
          >
            <div className="halo" />
            <div className="flame" />
            <div className="bowl" />
          </div>
        ))}

        {/* Vignette & grain */}
        <div className="ts-grain" />
        <div className="ts-vignette" />

        {/* Corner ornaments */}
        <div className="ts-corner tl" />
        <div className="ts-corner tr" />
        <div className="ts-corner bl" />
        <div className="ts-corner br" />

        {/* Foreground content */}
        <div className="ts-content">
          <div className="ts-om">ॐ</div>
          <h1 className="ts-title">
            Ganeshotsav
            <span className="sub">A Festival Journey</span>
          </h1>
          <p className="ts-tagline">
            Five days. One home. A village of memories.
          </p>
          <div className="ts-divider">✦ ✦ ✦</div>

          <div className="ts-menu">
            <button className="ts-btn primary" onClick={onNew}>New Journey</button>
            <button className="ts-btn" onClick={onContinue} disabled={!saveExists}>
              Continue
            </button>
            <button className="ts-btn secondary" onClick={onHowTo}>How to Play</button>
            <button className="ts-btn secondary" onClick={onSettings}>Settings</button>
          </div>

          <div className="ts-footer">Ganpati Bappa Morya</div>
        </div>
      </div>
    </>
  );
};