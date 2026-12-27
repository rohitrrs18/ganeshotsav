// RhythmUI.tsx
// Realistic Bhajan rhythm pad overlay with internal CSS:
// animated diya glow, bokeh, pressure-sensitive pads, pulse feedback.

import React, { useEffect, useRef, useState } from 'react';

interface Props {
  onPlay: (inst: 'tabla' | 'taal' | 'harmonium') => void;
  visible: boolean;
}

const RHYTHM_CSS = `
/* ---------- Root overlay ---------- */
.rh-root{
  position: absolute; inset: 0; z-index: 35;
  pointer-events: none;
  font-family: 'Georgia','Times New Roman',serif;
  overflow: hidden;
  animation: rhFadeIn .35s ease both;
}
@keyframes rhFadeIn{ from{opacity:0;} to{opacity:1;} }
.rh-root *{ box-sizing: border-box; }

/* ---------- Bokeh & vignette layers ---------- */
.rh-vignette{
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse at 50% 46%,
    transparent 46%, rgba(10,5,2,.45) 78%, rgba(4,2,1,.85) 100%);
  z-index: 1;
}
.rh-bokeh{
  position: absolute; inset: 0; pointer-events: none; z-index: 2;
  background:
    radial-gradient(circle at 12% 22%, rgba(246,196,83,.16) 0, transparent 16%),
    radial-gradient(circle at 84% 18%, rgba(246,160,60,.14) 0, transparent 18%),
    radial-gradient(circle at 72% 78%, rgba(246,196,83,.12) 0, transparent 22%),
    radial-gradient(circle at 24% 82%, rgba(232,120,60,.12) 0, transparent 20%);
  animation: rhBokehDrift 14s ease-in-out infinite alternate;
}
@keyframes rhBokehDrift{
  from{ transform: translate3d(-8px, 0, 0); }
  to{ transform: translate3d(8px, -6px, 0); }
}

/* ---------- Pads container ---------- */
.rh-pads{
  position: absolute; left: 50%; bottom: 20px;
  transform: translateX(-50%);
  display: flex; gap: 18px; align-items: flex-end;
  pointer-events: auto;
  z-index: 10;
}

/* ---------- Individual pad ---------- */
.rh-pad{
  position: relative;
  width: 104px; height: 118px;
  border-radius: 16px;
  border: 1px solid rgba(246,196,83,.5);
  background:
    radial-gradient(circle at 50% 22%, rgba(246,196,83,.16) 0%, transparent 55%),
    linear-gradient(180deg, rgba(34,20,12,.92), rgba(16,9,5,.96));
  color: #ffe8b6;
  font-family: inherit;
  font-size: .78rem;
  letter-spacing: .14em;
  text-transform: uppercase;
  font-weight: 600;
  cursor: pointer;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 6px;
  padding: 10px 6px 14px;
  box-shadow:
    0 12px 26px rgba(0,0,0,.6),
    0 0 0 1px rgba(255,235,190,.05),
    inset 0 1px 0 rgba(255,236,190,.22),
    inset 0 -2px 0 rgba(0,0,0,.45);
  transition: transform .1s ease, box-shadow .18s ease, border-color .18s ease;
  user-select: none;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.rh-pad:hover{
  border-color: rgba(246,196,83,.95);
  box-shadow:
    0 14px 30px rgba(0,0,0,.68),
    0 0 22px rgba(246,196,83,.28),
    inset 0 1px 0 rgba(255,236,190,.3);
}
.rh-pad:active,
.rh-pad.hit{
  transform: translateY(2px) scale(.98);
  border-color: #f6c453;
  background:
    radial-gradient(circle at 50% 22%, rgba(255,220,120,.38) 0%, transparent 60%),
    linear-gradient(180deg, rgba(56,32,18,.95), rgba(24,13,7,.98));
  box-shadow:
    0 6px 16px rgba(0,0,0,.55),
    0 0 28px rgba(246,196,83,.55),
    inset 0 1px 0 rgba(255,240,200,.4);
}

/* hotkey badge */
.rh-kbd{
  position: absolute; top: 8px; left: 10px;
  font-size: .68rem; letter-spacing: 0;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(20,12,8,.75);
  border: 1px solid rgba(246,196,83,.45);
  color: #f6c453;
  font-family: 'Georgia',serif;
  text-shadow: 0 1px 2px rgba(0,0,0,.85);
  pointer-events: none;
}

/* icon */
.rh-icon{
  font-size: 1.7rem;
  line-height: 1;
  filter: drop-shadow(0 2px 5px rgba(0,0,0,.8))
          drop-shadow(0 0 10px rgba(246,196,83,.35));
  transform: translateY(1px);
}

/* label */
.rh-label{
  font-size: .82rem;
  letter-spacing: .14em;
  color: #f6e4be;
  text-shadow: 0 2px 4px rgba(0,0,0,.85);
}

/* pulse ring on hit */
.rh-pad .rh-ring{
  position: absolute; inset: -6px;
  border-radius: 20px;
  border: 2px solid rgba(246,196,83,0);
  pointer-events: none;
  transition: border-color .25s ease, transform .35s ease, opacity .35s ease;
}
.rh-pad.hit .rh-ring{
  border-color: rgba(246,196,83,.85);
  transform: scale(1.15);
  opacity: 0;
}

/* glowing base under each pad */
.rh-glow{
  position: absolute; left: 50%; bottom: -14px;
  width: 120%; height: 30px; margin-left: -60%;
  background: radial-gradient(ellipse at 50% 0%, rgba(246,196,83,.45) 0%, transparent 70%);
  border-radius: 50%;
  filter: blur(6px);
  pointer-events: none;
  opacity: .55;
  animation: rhGlowPulse 2.6s ease-in-out infinite;
}
@keyframes rhGlowPulse{
  0%,100%{ opacity:.45; transform: scale(1); }
  50%{ opacity:.85; transform: scale(1.08); }
}

/* ---------- Status strip ---------- */
.rh-status{
  position: absolute; left: 50%; bottom: 160px;
  transform: translateX(-50%);
  z-index: 12;
  background: rgba(18,10,6,.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(246,196,83,.45);
  border-radius: 30px;
  padding: 9px 26px;
  color: #fbe9c4;
  font-size: .92rem;
  letter-spacing: .5px;
  text-align: center;
  box-shadow:
    0 12px 30px rgba(0,0,0,.72),
    inset 0 1px 0 rgba(255,236,190,.22);
  white-space: nowrap;
  max-width: 88vw;
}
.rh-status strong{ color: #f6c453; }
.rh-status .rh-hint-key{
  display: inline-block;
  padding: 1px 7px; margin: 0 3px;
  border-radius: 5px;
  background: rgba(246,196,83,.16);
  border: 1px solid rgba(246,196,83,.45);
  color: #f6c453;
  font-weight: 600;
  font-size: .82rem;
}

/* ---------- Soft diya glow at bottom center ---------- */
.rh-diya{
  position: absolute; left: 50%; bottom: -18px;
  width: 140px; height: 140px; margin-left: -70px;
  pointer-events: none;
  z-index: 5;
  background: radial-gradient(circle at 50% 60%,
    rgba(246,196,83,.28) 0%,
    rgba(246,160,60,.12) 40%,
    transparent 70%);
  border-radius: 50%;
  filter: blur(6px);
  animation: rhDiyaFlicker 2.4s ease-in-out infinite;
}
@keyframes rhDiyaFlicker{
  0%,100%{ opacity:.7; transform: scale(1); }
  50%{ opacity:1; transform: scale(1.08); }
}

/* responsive */
@media (max-width: 560px){
  .rh-pad{ width: 88px; height: 104px; font-size: .7rem; }
  .rh-icon{ font-size: 1.45rem; }
  .rh-status{ font-size: .82rem; padding: 7px 18px; bottom: 148px; }
  .rh-pads{ gap: 10px; }
}
`;

export const RhythmUI: React.FC<Props> = ({ onPlay, visible }) => {
  const padsRef = useRef<Record<'tabla' | 'taal' | 'harmonium', HTMLButtonElement | null>>({
    tabla: null,
    taal: null,
    harmonium: null,
  });
  const [lastHit, setLastHit] = useState<'tabla' | 'taal' | 'harmonium' | null>(null);
  const [keyMap, setKeyMap] = useState<Record<string, 'tabla' | 'taal' | 'harmonium'>>({});

  /* Keyboard support (1/2/3) */
  useEffect(() => {
    if (!visible) return;
    const keyToInst: Record<string, 'tabla' | 'taal' | 'harmonium'> = {
      '1': 'tabla',
      '2': 'taal',
      '3': 'harmonium',
    };
    setKeyMap(keyToInst);

    const onKeyDown = (e: KeyboardEvent) => {
      const inst = keyToInst[e.key];
      if (inst) {
        e.preventDefault();
        triggerPad(inst);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible]);

  const triggerPad = (inst: 'tabla' | 'taal' | 'harmonium') => {
    onPlay(inst);
    setLastHit(inst);
    const el = padsRef.current[inst];
    if (el) {
      el.classList.remove('hit');
      // force reflow to restart animation
      void el.offsetWidth;
      el.classList.add('hit');
      window.setTimeout(() => el.classList.remove('hit'), 260);
    }
    window.setTimeout(() => {
      setLastHit((cur) => (cur === inst ? null : cur));
    }, 260);
  };

  if (!visible) return null;

  return (
    <>
      <style>{RHYTHM_CSS}</style>

      <div className="rh-root">
        {/* Atmospheric layers */}
        <div className="rh-vignette" />
        <div className="rh-bokeh" />

        {/* Diya glow at bottom center */}
        <div className="rh-diya" />

        {/* Status strip */}
        <div className="rh-status">
          Tap the pads or press
          <span className="rh-hint-key">1</span>
          <span className="rh-hint-key">2</span>
          <span className="rh-hint-key">3</span>
          to repeat the phrase
          {lastHit && (
            <>
              {' '}•{' '}
              <strong style={{ textTransform: 'capitalize' }}>{lastHit}</strong>
            </>
          )}
        </div>

        {/* Pads */}
        <div className="rh-pads">
          <button
            ref={(el) => { padsRef.current.tabla = el; }}
            className="rh-pad"
            onPointerDown={(e) => { e.preventDefault(); triggerPad('tabla'); }}
            aria-label="Tabla (press 1)"
          >
            <span className="rh-ring" />
            <span className="rh-kbd">1</span>
            <span className="rh-icon">🥁</span>
            <span className="rh-label">Tabla</span>
            <span className="rh-glow" />
          </button>

          <button
            ref={(el) => { padsRef.current.taal = el; }}
            className="rh-pad"
            onPointerDown={(e) => { e.preventDefault(); triggerPad('taal'); }}
            aria-label="Taal (press 2)"
          >
            <span className="rh-ring" />
            <span className="rh-kbd">2</span>
            <span className="rh-icon">🎵</span>
            <span className="rh-label">Taal</span>
            <span className="rh-glow" />
          </button>

          <button
            ref={(el) => { padsRef.current.harmonium = el; }}
            className="rh-pad"
            onPointerDown={(e) => { e.preventDefault(); triggerPad('harmonium'); }}
            aria-label="Harmonium (press 3)"
          >
            <span className="rh-ring" />
            <span className="rh-kbd">3</span>
            <span className="rh-icon">🎹</span>
            <span className="rh-label">Harmonium</span>
            <span className="rh-glow" />
          </button>
        </div>
      </div>
    </>
  );
};