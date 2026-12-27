// DialogueBox.tsx
// Realistic cinematic dialogue box with internal CSS.
// Preserves Marathi/English settings, auto-dismiss, and click/Enter/Space.

import React, { useEffect, useRef, useState } from 'react';
import { EventBus, EVENTS } from '../game/systems/EventBus';
import { store } from '../game/state/store';

interface Dialogue {
  speaker: string;
  mr: string;
  en?: string;
}

const DIALOGUE_CSS = `
/* ---------- Backdrop wrapper ---------- */
.db-root{
  position: fixed; inset: 0; z-index: 60;
  pointer-events: none;
  display: flex; align-items: flex-end; justify-content: center;
  padding: 0 24px 42px;
  font-family: 'Georgia','Times New Roman',serif;
  animation: dbFadeIn .28s ease both;
}
@keyframes dbFadeIn{ from{opacity:0;} to{opacity:1;} }

/* Dimmed vignette behind the box for cinematic focus */
.db-backdrop{
  position: absolute; inset: 0;
  background: linear-gradient(180deg,
    rgba(4,2,1,0) 40%,
    rgba(4,2,1,.35) 70%,
    rgba(4,2,1,.72) 100%);
  pointer-events: auto;
  cursor: pointer;
}

/* ---------- Box ---------- */
.db-box{
  position: relative; z-index: 2;
  width: min(820px, 92vw);
  pointer-events: auto;
  cursor: pointer;
  padding: 20px 30px 22px 34px;
  border-radius: 16px;
  border: 1px solid rgba(246,196,83,.45);
  background:
    radial-gradient(circle at 12% 12%, rgba(246,196,83,.12) 0%, transparent 45%),
    linear-gradient(180deg, rgba(30,18,11,.96), rgba(12,7,4,.98));
  box-shadow:
    0 24px 60px rgba(0,0,0,.85),
    0 0 0 1px rgba(255,235,190,.06),
    inset 0 1px 0 rgba(255,236,190,.22),
    inset 0 -2px 0 rgba(0,0,0,.55);
  color: #f5e6c8;
  animation: dbRise .35s cubic-bezier(.2,.9,.3,1.1) both;
  transform-origin: bottom center;
}
@keyframes dbRise{
  from{ opacity:0; transform: translateY(20px) scale(.97); }
  to{ opacity:1; transform: translateY(0) scale(1); }
}

/* Decorative gold corner ornaments */
.db-box::before,
.db-box::after{
  content: '';
  position: absolute; width: 26px; height: 26px;
  border: 2px solid rgba(246,196,83,.55);
  pointer-events: none;
}
.db-box::before{
  top: 8px; left: 8px;
  border-right: 0; border-bottom: 0;
  border-top-left-radius: 8px;
}
.db-box::after{
  bottom: 8px; right: 8px;
  border-left: 0; border-top: 0;
  border-bottom-right-radius: 8px;
}

/* Small diya glow accent at top-left of speaker plaque */
.db-glow{
  position: absolute; left: 12px; top: -18px;
  width: 80px; height: 80px;
  background: radial-gradient(circle, rgba(246,196,83,.35) 0%, transparent 65%);
  border-radius: 50%;
  filter: blur(6px);
  pointer-events: none;
  animation: dbGlowPulse 2.6s ease-in-out infinite;
}
@keyframes dbGlowPulse{
  0%,100%{ opacity:.55; transform: scale(1); }
  50%{ opacity:.95; transform: scale(1.1); }
}

/* ---------- Speaker plaque ---------- */
.db-speaker{
  display: inline-flex; align-items: center; gap: 8px;
  padding: 6px 16px 6px 12px;
  margin-bottom: 12px;
  border-radius: 30px;
  background: linear-gradient(180deg, #f6c453, #d4962a);
  color: #1a0e06;
  font-size: .82rem;
  letter-spacing: .22em;
  text-transform: uppercase;
  font-weight: 700;
  box-shadow:
    0 6px 16px rgba(0,0,0,.55),
    inset 0 1px 0 rgba(255,255,255,.4),
    inset 0 -2px 0 rgba(120,70,10,.45);
  text-shadow: 0 1px 0 rgba(255,255,255,.25);
  position: relative;
}
.db-speaker::before{
  content: '🪔';
  font-size: .95rem;
  filter: drop-shadow(0 0 6px rgba(246,196,83,.9));
}

/* ---------- Text ---------- */
.db-mr{
  margin: 0 0 8px 0;
  font-size: 1.15rem;
  line-height: 1.55;
  color: #fff2cf;
  letter-spacing: .01em;
  text-shadow: 0 2px 6px rgba(0,0,0,.7);
}
.db-en{
  margin: 0;
  font-size: .96rem;
  line-height: 1.55;
  font-style: italic;
  color: #d8c8a6;
  letter-spacing: .01em;
  text-shadow: 0 1px 4px rgba(0,0,0,.7);
}

/* Cursor blink after typewriter reveal */
.db-caret{
  display: inline-block;
  width: 8px; height: 1.1em;
  vertical-align: text-bottom;
  margin-left: 2px;
  background: #f6c453;
  animation: dbCaretBlink .9s steps(1) infinite;
}
@keyframes dbCaretBlink{
  0%,50%{ opacity: 1; }
  50.01%,100%{ opacity: 0; }
}

/* ---------- Continue hint ---------- */
.db-next{
  display: inline-flex; align-items: center; gap: 8px;
  margin-top: 16px;
  font-size: .74rem;
  letter-spacing: .22em;
  text-transform: uppercase;
  color: rgba(246,196,83,.85);
  text-shadow: 0 2px 6px rgba(0,0,0,.75);
}
.db-next .arrow{
  display: inline-block;
  width: 0; height: 0;
  border-left: 7px solid #f6c453;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  animation: dbArrowBob 1.2s ease-in-out infinite;
}
.db-next kbd{
  display: inline-block;
  padding: 1px 7px; margin: 0 2px;
  border-radius: 5px;
  background: rgba(246,196,83,.16);
  border: 1px solid rgba(246,196,83,.45);
  color: #f6c453;
  font-weight: 600;
  font-size: .72rem;
  letter-spacing: 0;
  text-transform: none;
}
@keyframes dbArrowBob{
  0%,100%{ transform: translateX(0); }
  50%{ transform: translateX(4px); }
}

/* ---------- Responsive ---------- */
@media (max-width: 640px){
  .db-root{ padding: 0 14px 26px; }
  .db-box{ padding: 16px 20px 18px 24px; }
  .db-mr{ font-size: 1rem; }
  .db-en{ font-size: .88rem; }
  .db-speaker{ font-size: .74rem; padding: 5px 12px; }
}
`;

export const DialogueBox: React.FC = () => {
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [marathiShown, setMarathiShown] = useState('');
  const [englishShown, setEnglishShown] = useState('');
  const [done, setDone] = useState(false);

  const mrTimer = useRef<number | null>(null);
  const enTimer = useRef<number | null>(null);

  /* Subscribe to EventBus dialogue events */
  useEffect(() => {
    const off = EventBus.on(EVENTS.DIALOGUE, (d: Dialogue) => {
      setDialogue(d);
      setMarathiShown('');
      setEnglishShown('');
      setDone(false);
    });
    return () => { off?.(); };
  }, []);

  /* Typewriter reveal + auto-dismiss + key handling */
  useEffect(() => {
    if (!dialogue) return;
    const settings = store.get().settings;

    // clear any previous typewriter timers
    if (mrTimer.current) window.clearInterval(mrTimer.current);
    if (enTimer.current) window.clearInterval(enTimer.current);

    const mrText = settings.showMarathi ? dialogue.mr : '';
    const enText = settings.showEnglish && dialogue.en ? dialogue.en : '';

    let i = 0;
    const mrStepMs = mrText.length > 0 ? Math.max(12, 520 / mrText.length) : 0;
    if (mrText.length > 0) {
      mrTimer.current = window.setInterval(() => {
        i++;
        setMarathiShown(mrText.slice(0, i));
        if (i >= mrText.length) {
          if (mrTimer.current) { window.clearInterval(mrTimer.current); mrTimer.current = null; }
          // start English after Marathi finishes
          if (enText.length > 0) {
            let j = 0;
            const enStepMs = Math.max(12, 480 / enText.length);
            enTimer.current = window.setInterval(() => {
              j++;
              setEnglishShown(enText.slice(0, j));
              if (j >= enText.length) {
                if (enTimer.current) { window.clearInterval(enTimer.current); enTimer.current = null; }
                setDone(true);
              }
            }, enStepMs);
          } else {
            setDone(true);
          }
        }
      }, mrStepMs);
    } else if (enText.length > 0) {
      let j = 0;
      const enStepMs = Math.max(12, 480 / enText.length);
      enTimer.current = window.setInterval(() => {
        j++;
        setEnglishShown(enText.slice(0, j));
        if (j >= enText.length) {
          if (enTimer.current) { window.clearInterval(enTimer.current); enTimer.current = null; }
          setDone(true);
        }
      }, enStepMs);
    } else {
      setDone(true);
    }

    // auto-dismiss after 5s from open
    const t = window.setTimeout(() => setDialogue(null), 5000);
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setDialogue(null);
      }
    };
    window.addEventListener('keydown', handler);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', handler);
      if (mrTimer.current) { window.clearInterval(mrTimer.current); mrTimer.current = null; }
      if (enTimer.current) { window.clearInterval(enTimer.current); enTimer.current = null; }
    };
  }, [dialogue]);

  if (!dialogue) return null;
  const settings = store.get().settings;

  return (
    <>
      <style>{DIALOGUE_CSS}</style>
      <div className="db-root" aria-live="polite">
        <div className="db-backdrop" onClick={() => setDialogue(null)} />
        <div
          className="db-box"
          onClick={() => setDialogue(null)}
          role="dialog"
          aria-label={`Dialogue from ${dialogue.speaker}`}
        >
          <span className="db-glow" />
          <div className="db-speaker">{dialogue.speaker}</div>

          {settings.showMarathi && (
            <p className="db-mr">
              {marathiShown}
              {!done && marathiShown.length < dialogue.mr.length && <span className="db-caret" />}
            </p>
          )}

          {settings.showEnglish && dialogue.en && (
            <p className="db-en">
              {englishShown}
              {done === false && (englishShown.length > 0 || !settings.showMarathi) && (
                <span className="db-caret" />
              )}
            </p>
          )}

          <div className="db-next">
            <span className="arrow" />
            Click or press <kbd>Enter</kbd> / <kbd>Space</kbd> to continue
          </div>
        </div>
      </div>
    </>
  );
};