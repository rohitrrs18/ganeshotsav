// DayTransition.tsx
// Cinematic Day Transition screen with internal CSS.
// Auto-continues after 2.6s; Enter/Space or click also continues.

import React, { useEffect, useRef } from 'react';
import { DAY_TITLES, DayNumber } from '../game/state/types';

interface Props {
  day: DayNumber;
  onContinue: () => void;
}

const TRANSITION_CSS = `
.dt-root{
  position: fixed; inset: 0; overflow: hidden;
  font-family: 'Georgia','Times New Roman',serif;
  color: #fbe9c4;
  background: #0a0604;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; user-select: none;
  animation: dtFadeIn .55s ease both;
}
.dt-root *{ box-sizing: border-box; }
@keyframes dtFadeIn{ from{opacity:0;} to{opacity:1;} }

/* ---------- Sky (theme changes per day) ---------- */
.dt-sky{
  position: absolute; inset: 0; z-index: 0;
  transition: background 1.4s ease;
}
.dt-sky.day1{
  background:
    radial-gradient(ellipse at 50% 78%, rgba(255,205,120,.35) 0%, transparent 55%),
    linear-gradient(180deg,
      #24163a 0%, #4a2148 18%, #82334a 34%,
      #c25a2c 52%, #e8963e 68%, #f4bb76 80%, #2a1610 100%);
}
.dt-sky.day2{
  background:
    radial-gradient(ellipse at 50% 76%, rgba(255,220,140,.4) 0%, transparent 58%),
    linear-gradient(180deg,
      #263a4a 0%, #3e5a6a 22%, #7a8a7a 42%,
      #d0a262 62%, #f2c27a 78%, #2a1610 100%);
}
.dt-sky.day3{
  background:
    radial-gradient(ellipse at 50% 74%, rgba(255,200,120,.42) 0%, transparent 60%),
    linear-gradient(180deg,
      #1e1030 0%, #3e1a3a 22%, #7a2e3e 40%,
      #c2562c 58%, #e88a3a 74%, #f2b56a 86%, #2a1610 100%);
}
.dt-sky.day4{
  background:
    radial-gradient(ellipse at 50% 72%, rgba(255,180,90,.45) 0%, transparent 62%),
    linear-gradient(180deg,
      #160a1e 0%, #341430 22%, #6a2338 42%,
      #b24a28 60%, #e28038 78%, #2a1610 100%);
}
.dt-sky.day5{
  background:
    radial-gradient(ellipse at 50% 78%, rgba(255,205,120,.42) 0%, transparent 60%),
    linear-gradient(180deg,
      #2a1a3a 0%, #4a2a3e 20%, #8a3a34 40%,
      #d06a2e 60%, #f2a45a 80%, #2a1610 100%);
}

/* pulsing sun */
.dt-sun{
  position: absolute; left: 50%; top: 66%;
  width: 360px; height: 360px; margin-left: -180px; margin-top: -180px;
  border-radius: 50%;
  background: radial-gradient(circle,
    rgba(255,235,170,.95) 0%,
    rgba(255,200,110,.7) 22%,
    rgba(246,160,70,.35) 46%,
    transparent 70%);
  filter: blur(2px);
  z-index: 1;
  animation: dtSunPulse 5.6s ease-in-out infinite;
}
@keyframes dtSunPulse{
  0%,100%{ transform: scale(1); opacity:.95; }
  50%{ transform: scale(1.06); opacity:1; }
}

/* stars */
.dt-star{
  position: absolute; z-index: 1; border-radius: 50%;
  background: #fff4d0;
  animation: dtTwinkle 3s ease-in-out infinite;
}
@keyframes dtTwinkle{
  0%,100%{ opacity:.2; transform: scale(1); }
  50%{ opacity:.9; transform: scale(1.15); }
}

/* hills */
.dt-hills{
  position: absolute; left: 0; right: 0; bottom: 0;
  height: 42%; z-index: 2;
  background:
    radial-gradient(ellipse at 18% 100%, #0c0806 0 58%, transparent 60%),
    radial-gradient(ellipse at 82% 100%, #0c0806 0 56%, transparent 58%),
    radial-gradient(ellipse at 50% 100%, #160c08 0 62%, transparent 64%);
  pointer-events: none;
}

/* ground */
.dt-ground{
  position: absolute; left: 0; right: 0; bottom: 0;
  height: 30%; z-index: 3;
  background: linear-gradient(180deg, rgba(26,14,8,0) 0%, rgba(26,14,8,.85) 42%, #120a06 100%);
}

/* diyas */
.dt-diya{
  position: absolute; z-index: 6; width: 32px; height: 38px;
  pointer-events: none;
  animation: dtDiyaFloat 4.4s ease-in-out infinite;
}
.dt-diya .flame{
  position: absolute; left: 50%; top: 0;
  width: 13px; height: 19px; margin-left: -6.5px;
  background: radial-gradient(circle at 50% 70%,
    #fffbe6 0%, #ffe070 34%, #f6a030 68%, rgba(246,160,48,0) 100%);
  border-radius: 50% 50% 45% 45% / 65% 65% 35% 35%;
  animation: dtFlameFlicker 1.1s ease-in-out infinite alternate;
}
.dt-diya .bowl{
  position: absolute; left: 50%; bottom: 0;
  width: 24px; height: 10px; margin-left: -12px;
  background: linear-gradient(180deg,#d07c32,#7a3c14);
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
  box-shadow: 0 4px 10px rgba(0,0,0,.5);
}
.dt-diya .halo{
  position: absolute; left: 50%; top: 50%;
  width: 86px; height: 86px; margin: -43px 0 0 -43px;
  background: radial-gradient(circle, rgba(246,196,83,.32) 0%, transparent 65%);
  border-radius: 50%; filter: blur(4px);
  animation: dtHaloPulse 2.4s ease-in-out infinite;
}
@keyframes dtFlameFlicker{
  from{ transform: scaleY(.92) scaleX(1.04) translateY(1px); opacity:.92; }
  to{ transform: scaleY(1.08) scaleX(.94) translateY(-1px); opacity:1; }
}
@keyframes dtHaloPulse{
  0%,100%{ opacity:.55; transform: scale(1); }
  50%{ opacity:.95; transform: scale(1.12); }
}
@keyframes dtDiyaFloat{
  0%,100%{ transform: translateY(0); }
  50%{ transform: translateY(-3px); }
}

/* petals */
.dt-petal{
  position: absolute; z-index: 5;
  width: 13px; height: 9px;
  border-radius: 60% 40% 60% 40% / 55% 55% 45% 45%;
  background: radial-gradient(circle at 35% 35%, #ffe684 0%, #f0b038 60%, #c87e1a 100%);
  box-shadow: 0 2px 6px rgba(0,0,0,.35);
  opacity: .85; pointer-events: none;
  will-change: transform, opacity;
  animation: dtPetalFall linear infinite;
}
@keyframes dtPetalFall{
  0%{ transform: translate3d(0, -20px, 0) rotate(0deg); opacity: 0; }
  10%{ opacity: .9; }
  100%{ transform: translate3d(var(--drift, 60px), 110vh, 0) rotate(540deg); opacity: 0; }
}

/* grain + vignette */
.dt-grain{
  position: absolute; inset: 0; z-index: 9; pointer-events: none;
  opacity: .24; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.09 0'/></filter><rect width='180' height='180' filter='url(%23n)'/></svg>");
  background-repeat: repeat;
}
.dt-vignette{
  position: absolute; inset: 0; z-index: 10; pointer-events: none;
  background: radial-gradient(ellipse at 50% 48%,
    transparent 42%, rgba(10,5,2,.55) 76%, rgba(4,2,1,.9) 100%);
}

/* corner ornaments */
.dt-corner{
  position: absolute; width: 92px; height: 92px; z-index: 15; pointer-events: none;
  border-color: rgba(246,196,83,.32); border-style: solid;
}
.dt-corner.tl{ top: 18px; left: 18px; border-width: 2px 0 0 2px; border-top-left-radius: 8px; }
.dt-corner.tr{ top: 18px; right: 18px; border-width: 2px 2px 0 0; border-top-right-radius: 8px; }
.dt-corner.bl{ bottom: 18px; left: 18px; border-width: 0 0 2px 2px; border-bottom-left-radius: 8px; }
.dt-corner.br{ bottom: 18px; right: 18px; border-width: 0 2px 2px 0; border-bottom-right-radius: 8px; }

/* foreground content */
.dt-content{
  position: relative; z-index: 20;
  display: flex; flex-direction: column; align-items: center;
  text-align: center; max-width: 680px;
  padding: 24px 32px;
  animation: dtFadeUp 1.0s ease both;
}
@keyframes dtFadeUp{
  from{ opacity: 0; transform: translateY(18px); }
  to{ opacity: 1; transform: translateY(0); }
}

/* day badge */
.dt-badge{
  display: inline-flex; align-items: center; gap: 10px;
  padding: 8px 22px;
  border-radius: 40px;
  background: linear-gradient(180deg, rgba(34,20,12,.9), rgba(16,9,5,.96));
  border: 1px solid rgba(246,196,83,.55);
  color: #f6c453;
  font-size: .82rem;
  letter-spacing: .32em;
  text-transform: uppercase;
  font-weight: 600;
  box-shadow:
    0 8px 22px rgba(0,0,0,.6),
    inset 0 1px 0 rgba(255,236,190,.22);
  margin-bottom: 18px;
  text-shadow: 0 2px 6px rgba(0,0,0,.85);
}
.dt-badge::before{
  content: '🪔';
  font-size: 1rem;
  filter: drop-shadow(0 0 8px rgba(246,196,83,.9));
}

/* day title */
.dt-title{
  margin: 0;
  font-size: clamp(2rem, 5vw, 3.2rem);
  letter-spacing: .12em;
  color: #ffe8b6;
  font-weight: 700;
  text-shadow:
    0 2px 0 #7a3a12,
    0 4px 0 #5a280c,
    0 8px 24px rgba(0,0,0,.9),
    0 0 34px rgba(246,196,83,.55);
  text-transform: uppercase;
  line-height: 1.05;
}

/* subtitle */
.dt-sub{
  margin: 16px 0 0;
  font-size: clamp(.95rem, 1.7vw, 1.12rem);
  font-style: italic;
  color: #f0dab0;
  letter-spacing: .04em;
  text-shadow: 0 2px 8px rgba(0,0,0,.85);
  line-height: 1.55;
  max-width: 520px;
}

/* divider */
.dt-divider{
  display: flex; align-items: center; gap: 12px;
  margin: 22px 0 26px;
  color: rgba(246,196,83,.85);
  font-size: .88rem;
  letter-spacing: .35em;
}
.dt-divider::before, .dt-divider::after{
  content: ''; width: 62px; height: 1px;
  background: linear-gradient(90deg, transparent, rgba(246,196,83,.85), transparent);
}

/* continue button */
.dt-btn{
  position: relative;
  cursor: pointer;
  padding: 14px 44px;
  border-radius: 12px;
  border: 1px solid #f6c453;
  background: linear-gradient(180deg, #f6c453, #d4962a);
  color: #1a0e06;
  font-family: inherit;
  font-size: 1rem;
  letter-spacing: .18em;
  text-transform: uppercase;
  font-weight: 700;
  box-shadow:
    0 12px 30px rgba(246,196,83,.35),
    inset 0 1px 0 rgba(255,255,255,.4),
    inset 0 -2px 0 rgba(120,70,10,.5);
  transition: transform .15s ease, box-shadow .2s ease, background .2s ease;
  overflow: hidden;
}
.dt-btn::after{
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(120deg, transparent 30%, rgba(255,255,255,.35) 50%, transparent 70%);
  transform: translateX(-120%);
  transition: transform .55s ease;
}
.dt-btn:hover{
  transform: translateY(-2px);
  background: linear-gradient(180deg, #ffd66a, #e2a236);
  box-shadow:
    0 16px 36px rgba(246,196,83,.5),
    0 0 26px rgba(246,196,83,.45);
}
.dt-btn:hover::after{ transform: translateX(120%); }
.dt-btn:active{ transform: translateY(0) scale(.98); }

/* footer hint */
.dt-hint{
  margin-top: 18px;
  font-size: .78rem;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: rgba(240,220,180,.65);
  text-shadow: 0 2px 6px rgba(0,0,0,.8);
}
.dt-hint kbd{
  display: inline-block;
  padding: 1px 7px; margin: 0 3px;
  border-radius: 5px;
  background: rgba(246,196,83,.16);
  border: 1px solid rgba(246,196,83,.45);
  color: #f6c453;
  font-weight: 600;
  font-size: .78rem;
}

/* auto-progress bar */
.dt-progress{
  position: absolute; left: 50%; bottom: 26px;
  width: min(420px, 68vw); height: 3px;
  transform: translateX(-50%);
  background: rgba(255,235,190,.15);
  border-radius: 2px;
  overflow: hidden;
  z-index: 21;
}
.dt-progress::after{
  content: '';
  position: absolute; left: 0; top: 0; bottom: 0;
  width: 100%;
  background: linear-gradient(90deg, #f6c453, #e8962a);
  box-shadow: 0 0 12px rgba(246,196,83,.85);
  transform-origin: left center;
  animation: dtProgressFill 2.6s linear forwards;
}
@keyframes dtProgressFill{
  from{ transform: scaleX(0); }
  to{ transform: scaleX(1); }
}

/* responsive */
@media (max-width: 640px){
  .dt-title{ letter-spacing: .1em; }
  .dt-divider::before, .dt-divider::after{ width: 40px; }
  .dt-corner{ width: 60px; height: 60px; }
}
`;

export const DayTransition: React.FC<Props> = ({ day, onContinue }) => {
  const petalsRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);

  /* Auto-continue + Enter/Space */
  useEffect(() => {
    const t = window.setTimeout(onContinue, 2600);
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', handler);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', handler);
    };
  }, [onContinue]);

  /* Generate stars + petals once */
  useEffect(() => {
    const stars = starsRef.current;
    if (stars && stars.childElementCount === 0) {
      for (let i = 0; i < 60; i++) {
        const s = document.createElement('div');
        s.className = 'dt-star';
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

    const petals = petalsRef.current;
    if (petals && petals.childElementCount === 0) {
      for (let i = 0; i < 16; i++) {
        const p = document.createElement('div');
        p.className = 'dt-petal';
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

  const meta = DAY_TITLES[day];

  return (
    <>
      <style>{TRANSITION_CSS}</style>
      <div className="dt-root" onClick={onContinue} role="button" aria-label={`Continue to Day ${day}`}>
        {/* Theme sky */}
        <div className={`dt-sky day${day}`} />
        <div className="dt-sun" />
        <div ref={starsRef} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
        <div className="dt-hills" />
        <div className="dt-ground" />

        {/* Petals */}
        <div ref={petalsRef} style={{ position: 'absolute', inset: 0, zIndex: 5, overflow: 'hidden' }} />

        {/* Diyas row */}
        {[12, 26, 40, 60, 74, 88].map((left, i) => (
          <div
            key={i}
            className="dt-diya"
            style={{
              left: `${left}%`,
              bottom: `${11 + (i % 2) * 4}%`,
              animationDelay: `${i * 0.4}s`,
            }}
          >
            <div className="halo" />
            <div className="flame" />
            <div className="bowl" />
          </div>
        ))}

        {/* Grain & vignette */}
        <div className="dt-grain" />
        <div className="dt-vignette" />

        {/* Ornaments */}
        <div className="dt-corner tl" />
        <div className="dt-corner tr" />
        <div className="dt-corner bl" />
        <div className="dt-corner br" />

        {/* Content */}
        <div className="dt-content">
          <div className="dt-badge">Day {day}</div>
          <h2 className="dt-title">{meta.title}</h2>
          <p className="dt-sub">{meta.subtitle}</p>
          <div className="dt-divider">✦ ✦ ✦</div>
          <button
            className="dt-btn"
            onClick={(e) => { e.stopPropagation(); onContinue(); }}
          >
            Continue
          </button>
          <div className="dt-hint">
            Press <kbd>Enter</kbd> or <kbd>Space</kbd> to continue
          </div>
        </div>

        {/* Auto-progress bar */}
        <div className="dt-progress" />
      </div>
    </>
  );
};