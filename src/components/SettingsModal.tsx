import React, { useEffect, useState } from 'react';
import { store } from '../game/state/store';
import { GameState } from '../game/state/types';
import { audio } from '../game/systems/AudioSystem';

interface Props {
  onClose: () => void;
}

export const SettingsModal: React.FC<Props> = ({ onClose }) => {
  const [state, setState] = useState<GameState>(store.get());
  useEffect(() => store.subscribe(setState), []);

  const upd = (patch: Partial<GameState['settings']>) => {
    store.update((s) => ({ settings: { ...s.settings, ...patch } }));
    audio.applyVolumes();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Settings</h2>
        <div className="setting-row">
          <label>Music Volume</label>
          <input type="range" min={0} max={1} step={0.05}
            value={state.settings.musicVolume}
            onChange={(e) => upd({ musicVolume: Number(e.target.value) })} />
        </div>
        <div className="setting-row">
          <label>Effects Volume</label>
          <input type="range" min={0} max={1} step={0.05}
            value={state.settings.sfxVolume}
            onChange={(e) => upd({ sfxVolume: Number(e.target.value) })} />
        </div>
        <div className="setting-row">
          <label>Mute All</label>
          <input type="checkbox" checked={state.settings.muted}
            onChange={(e) => upd({ muted: e.target.checked })} />
        </div>
        <div className="setting-row">
          <label>Reduced Motion</label>
          <input type="checkbox" checked={state.settings.reducedMotion}
            onChange={(e) => upd({ reducedMotion: e.target.checked })} />
        </div>
        <div className="setting-row">
          <label>Show Marathi</label>
          <input type="checkbox" checked={state.settings.showMarathi}
            onChange={(e) => upd({ showMarathi: e.target.checked })} />
        </div>
        <div className="setting-row">
          <label>Show English Subtitles</label>
          <input type="checkbox" checked={state.settings.showEnglish}
            onChange={(e) => upd({ showEnglish: e.target.checked })} />
        </div>
        <div style={{ marginTop: 16 }}>
          <button className="btn" onClick={onClose} style={{ width: '100%' }}>Close</button>
        </div>
      </div>
    </div>
  );
};