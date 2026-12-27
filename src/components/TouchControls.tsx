import React from 'react';
import { input } from '../game/systems/InputSystem';

interface Props {
  onInteract: () => void;
  visible: boolean;
}

export const TouchControls: React.FC<Props> = ({ onInteract, visible }) => {
  if (!visible) return null;
  const set = (x: number, y: number) => () => input.setTouchDir(x, y);
  const clear = () => input.setTouchDir(0, 0);

  return (
    <>
      <div className="touch-controls" onPointerUp={clear} onPointerLeave={clear}>
        <button className="tc-up" onPointerDown={set(0, -1)} onPointerUp={clear} aria-label="Up">▲</button>
        <button className="tc-left" onPointerDown={set(-1, 0)} onPointerUp={clear} aria-label="Left">◀</button>
        <button className="tc-right" onPointerDown={set(1, 0)} onPointerUp={clear} aria-label="Right">▶</button>
        <button className="tc-down" onPointerDown={set(0, 1)} onPointerUp={clear} aria-label="Down">▼</button>
      </div>
      <button className="touch-action" onPointerDown={onInteract} aria-label="Interact">E</button>
    </>
  );
};