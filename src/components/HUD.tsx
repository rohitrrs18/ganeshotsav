import React, { useEffect, useRef, useState } from 'react';
import { store } from '../game/state/store';
import { EventBus, EVENTS } from '../game/systems/EventBus';
import { DAY_TITLES, GameState } from '../game/state/types';
import { audio } from '../game/systems/AudioSystem';

interface Props {
  onPause: () => void;
  objective: string;
  prompt: string;
}

interface ToastItem {
  id: number;
  text: string;
}

interface DialogueItem {
  speaker: string;
  text: string;
}

const HUD_CSS = `
/* ================================================================
   REALISTIC CINEMATIC HUD — Ganesh Utsav Courtyard
   Internal CSS injected directly into the React component.
   ================================================================ */

.hud {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 40;
  font-family: 'Georgia', 'Times New Roman', serif;
  overflow: hidden;
  user-select: none;
}

.hud *, .hud *::before, .hud *::after {
  box-sizing: border-box;
}

/* ---------- Atmospheric Film Layers ---------- */
.hud-vignette {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: radial-gradient(
    ellipse at 50% 48%,
    transparent 46%,
    rgba(12, 6, 3, 0.42) 78%,
    rgba(6, 3, 1, 0.78) 100%
  );
}

.hud-grain {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  opacity: 0.26;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.09 0'/></filter><rect width='180' height='180' filter='url(%23n)'/></svg>");
  background-repeat: repeat;
}

.hud-mist {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: linear-gradient(
    180deg,
    rgba(180, 205, 225, 0.08) 0%,
    transparent 28%,
    transparent 68%,
    rgba(18, 12, 8, 0.32) 100%
  );
}

.hud-warm-glow {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  background: radial-gradient(
    circle at 50% 66%,
    rgba(246, 196, 83, 0.14) 0%,
    rgba(246, 196, 83, 0.04) 36%,
    transparent 64%
  );
}

/* ---------- Ornamental Corner Brackets ---------- */
.hud-corner {
  position: absolute;
  width: 72px;
  height: 72px;
  z-index: 6;
  pointer-events: none;
  border-color: rgba(246, 196, 83, 0.24);
  border-style: solid;
}
.hud-corner.tl { top: 12px; left: 12px; border-width: 2px 0 0 2px; border-top-left-radius: 6px; }
.hud-corner.tr { top: 12px; right: 12px; border-width: 2px 2px 0 0; border-top-right-radius: 6px; }
.hud-corner.bl { bottom: 12px; left: 12px; border-width: 0 0 2px 2px; border-bottom-left-radius: 6px; }
.hud-corner.br { bottom: 12px; right: 12px; border-width: 0 2px 2px 0; border-bottom-right-radius: 6px; }

/* ---------- Top Bar ---------- */
.hud-top {
  position: absolute;
  top: 16px;
  left: 20px;
  right: 20px;
  z-index: 20;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  pointer-events: none;
}

.hud-day {
  background: linear-gradient(180deg, rgba(26, 15, 9, 0.86), rgba(14, 8, 4, 0.92));
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(246, 196, 83, 0.42);
  border-radius: 12px;
  padding: 9px 20px 10px 18px;
  color: #f6e2b4;
  font-size: 0.92rem;
  letter-spacing: 0.6px;
  line-height: 1.3;
  box-shadow:
    0 10px 28px rgba(0, 0, 0, 0.68),
    inset 0 1px 0 rgba(255, 236, 190, 0.18),
    inset 0 -1px 0 rgba(0, 0, 0, 0.4);
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.85);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.hud-day strong {
  font-size: 0.7rem;
  letter-spacing: 2.2px;
  text-transform: uppercase;
  color: #f6c453;
  display: flex;
  align-items: center;
  gap: 7px;
}

.hud-day strong::before {
  content: '🪔';
  font-size: 0.95rem;
  filter: drop-shadow(0 0 7px rgba(246, 196, 83, 0.9));
}

.hud-controls {
  display: flex;
  gap: 10px;
  pointer-events: auto;
}

.hud-controls .icon-btn {
  width: 44px;
  height: 44px;
  border-radius: 11px;
  background: linear-gradient(180deg, rgba(26, 15, 9, 0.86), rgba(14, 8, 4, 0.92));
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(246, 196, 83, 0.35);
  color: #f6e2b4;
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow:
    0 8px 22px rgba(0, 0, 0, 0.65),
    inset 0 1px 0 rgba(255, 236, 190, 0.16);
  transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
}

.hud-controls .icon-btn:hover {
  transform: translateY(-1px);
  background: linear-gradient(180deg, rgba(42, 26, 15, 0.92), rgba(22, 13, 7, 0.95));
  border-color: rgba(246, 196, 83, 0.68);
}

.hud-controls .icon-btn:active {
  transform: translateY(0) scale(0.95);
}

/* ---------- Center-Bottom Prompt Tooltip ---------- */
.prompt {
  position: absolute;
  left: 50%;
  bottom: 118px;
  transform: translateX(-50%);
  z-index: 22;
  pointer-events: none;
  background: rgba(18, 10, 6, 0.92);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(246, 196, 83, 0.58);
  border-radius: 10px;
  padding: 10px 26px;
  color: #fbe9c4;
  font-size: 0.98rem;
  letter-spacing: 0.8px;
  box-shadow:
    0 12px 34px rgba(0, 0, 0, 0.75),
    inset 0 1px 0 rgba(255, 236, 190, 0.24);
  white-space: nowrap;
  animation: hudPromptIn 0.22s ease forwards;
}

.prompt::before {
  content: '❖';
  margin-right: 10px;
  color: #f6c453;
}

@keyframes hudPromptIn {
  from { opacity: 0; transform: translateX(-50%) translateY(8px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

/* ---------- Objective Pill ---------- */
.objective {
  position: absolute;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 22;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(26, 15, 9, 0.9), rgba(14, 8, 4, 0.94));
  backdrop-filter: blur(10px);
  border: 1px solid rgba(246, 196, 83, 0.45);
  border-radius: 12px;
  padding: 10px 24px;
  color: #f6e8c8;
  font-size: 0.92rem;
  letter-spacing: 0.4px;
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.72),
    inset 0 1px 0 rgba(255, 240, 200, 0.14);
  max-width: min(760px, 80vw);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.objective strong {
  color: #f6c453;
  margin-right: 8px;
  letter-spacing: 0.8px;
}

/* ---------- Toasts ---------- */
.hud-toasts {
  position: absolute;
  top: 90px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 26;
  display: flex;
  flex-direction: column;
  gap: 9px;
  align-items: center;
  pointer-events: none;
}

.hud-toast {
  background: rgba(20, 12, 8, 0.88);
  backdrop-filter: blur(10px);
  border-left: 4px solid #f6c453;
  border-radius: 6px;
  padding: 9px 22px;
  color: #f6e8c8;
  font-size: 0.9rem;
  letter-spacing: 0.4px;
  box-shadow:
    0 10px 26px rgba(0, 0, 0, 0.65),
    inset 0 1px 0 rgba(255, 240, 200, 0.12);
  animation: hudToastIn 0.3s ease forwards;
  white-space: nowrap;
}

@keyframes hudToastIn {
  from { opacity: 0; transform: translateY(-10px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* ---------- Dialogue Box ---------- */
.hud-dialogue {
  position: absolute;
  left: 50%;
  bottom: 96px;
  transform: translateX(-50%);
  width: min(740px, 76vw);
  z-index: 24;
  pointer-events: none;
  background: rgba(16, 10, 6, 0.93);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(246, 196, 83, 0.36);
  border-radius: 14px;
  padding: 16px 28px;
  color: #f5e6c8;
  line-height: 1.5;
  text-align: center;
  box-shadow:
    0 22px 58px rgba(0, 0, 0, 0.78),
    inset 0 1px 0 rgba(255, 235, 190, 0.15);
  animation: hudDialogueIn 0.28s ease forwards;
}

.hud-dialogue .speaker {
  font-weight: bold;
  color: #f6c453;
  margin-bottom: 6px;
  font-size: 1rem;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

.hud-dialogue .text {
  font-style: italic;
  color: #e8dcc0;
  font-size: 0.98rem;
}

@keyframes hudDialogueIn {
  from { opacity: 0; transform: translateX(-50%) translateY(10px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}
`;

export const HUD: React.FC<Props> = ({ onPause, objective, prompt }) => {
  const [state, setState] = useState<GameState>(store.get());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [dialogue, setDialogue] = useState<DialogueItem | null>(null);

  const dialogueTimer = useRef<number | null>(null);
  const toastId = useRef(0);

  useEffect(() => store.subscribe(setState), []);

  /* ---------- Wire EventBus -> HUD ---------- */
  useEffect(() => {
    const onToast = (msg: string) => {
      const id = ++toastId.current;
      setToasts((prev) => [...prev, { id, text: msg }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    };

    const onDialogue = (data: { speaker: string; mr?: string; en?: string }) => {
      setDialogue({ speaker: data.speaker, text: data.en ?? data.mr ?? '' });
      if (dialogueTimer.current) window.clearTimeout(dialogueTimer.current);
      dialogueTimer.current = window.setTimeout(() => {
        setDialogue(null);
      }, 5500);
    };

    EventBus.on(EVENTS.TOAST, onToast);
    EventBus.on(EVENTS.DIALOGUE, onDialogue);

    return () => {
      EventBus.off(EVENTS.TOAST, onToast);
      EventBus.off(EVENTS.DIALOGUE, onDialogue);
      if (dialogueTimer.current) window.clearTimeout(dialogueTimer.current);
    };
  }, []);

  const title = DAY_TITLES[state.day];

  const toggleMute = () => {
    store.update((s) => ({
      settings: { ...s.settings, muted: !s.settings.muted },
    }));
    audio.applyVolumes();
  };

  return (
    <>
      <style>{HUD_CSS}</style>

      <div className="hud">
        {/* Realistic Film Layers */}
        <div className="hud-vignette" />
        <div className="hud-grain" />
        <div className="hud-mist" />
        <div className="hud-warm-glow" />

        {/* Ornamental Corners */}
        <div className="hud-corner tl" />
        <div className="hud-corner tr" />
        <div className="hud-corner bl" />
        <div className="hud-corner br" />

        {/* Top Bar */}
        <div className="hud-top">
          <div className="hud-day">
            <strong>Day {state.day}</strong>
            {title.title}
          </div>
          <div className="hud-controls">
            <button className="icon-btn" onClick={toggleMute} aria-label="Mute">
              {state.settings.muted ? '🔇' : '🔊'}
            </button>
            <button className="icon-btn" onClick={onPause} aria-label="Pause">
              ⏸
            </button>
          </div>
        </div>

        {/* Toasts */}
        {toasts.length > 0 && (
          <div className="hud-toasts">
            {toasts.map((t) => (
              <div className="hud-toast" key={t.id}>
                {t.text}
              </div>
            ))}
          </div>
        )}

        {/* Dialogue */}
        {dialogue && (
          <div className="hud-dialogue">
            <div className="speaker">{dialogue.speaker}</div>
            <div className="text">{dialogue.text}</div>
          </div>
        )}

        {/* Prompt */}
        {prompt && <div className="prompt">{prompt}</div>}

        {/* Objective */}
        {objective && (
          <div className="objective">
            <strong>Objective:</strong> {objective}
          </div>
        )}
      </div>
    </>
  );
};