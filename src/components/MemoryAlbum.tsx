import React from 'react';
import { store } from '../game/state/store';

interface Props {
  onPlayAgain: () => void;
  onTitle: () => void;
}

export const MemoryAlbum: React.FC<Props> = ({ onPlayAgain, onTitle }) => {
  const s = store.get();

  const paletteColors: Record<string, string[]> = {
    marigold: ['#f6c453', '#e8a13a', '#c44a3a'],
    rose: ['#e44a5a', '#c8303e', '#f4c8d0'],
    lotus: ['#f4c8d0', '#e8a0b0', '#fbf3e4'],
    royal: ['#2f6f6a', '#c9a34a', '#c44a3a'],
  };
  const rangoliCols = paletteColors[s.rangoli.palette] ?? paletteColors.marigold;

  return (
    <div className="album">
      <h2>Memories of Ganeshotsav</h2>
      <p className="sub">Five days. One home. A village of memories.</p>
      <div className="album-grid">
        <div className="album-card">
          <div className="swatch" style={{
            background: `radial-gradient(circle at 50% 50%, ${rangoliCols[0]} 0 20%, ${rangoliCols[1]} 20% 40%, ${rangoliCols[2]} 40% 60%, ${rangoliCols[0]} 60% 80%)`,
          }} />
          <h3>Rangoli</h3>
          <p>{s.rangoli.shape} · {s.rangoli.palette}</p>
        </div>
        <div className="album-card">
          <div className="swatch" style={{
            background: s.garlandColor === 'rose'
              ? 'repeating-linear-gradient(90deg, #e44a5a 0 12px, #c8303e 12px 24px)'
              : s.garlandColor === 'white'
              ? 'repeating-linear-gradient(90deg, #fbf3e4 0 12px, #f4c8d0 12px 24px)'
              : 'repeating-linear-gradient(90deg, #f6c453 0 12px, #e8962a 12px 24px)',
          }} />
          <h3>Garlands</h3>
          <p>{s.garlandColor} tones</p>
        </div>
        <div className="album-card">
          <div className="swatch" style={{
            background: 'radial-gradient(circle at 30% 30%, #f8e6b8, #d4a850)',
            fontSize: '2rem',
          }}>🍥</div>
          <h3>Modak Plate</h3>
          <p>{s.modakCount} ukadiche modak offered</p>
        </div>
        <div className="album-card">
          <div className="swatch" style={{
            background: 'linear-gradient(135deg, #5a1e1e, #c9a34a)',
            fontSize: '2rem',
          }}>🎶</div>
          <h3>Bhajan</h3>
          <p>{s.bhajanRhythm} rhythm · {s.bhajanAccuracy}% accuracy</p>
        </div>
        <div className="album-card">
          <div className="swatch" style={{
            background: 'radial-gradient(circle at 50% 50%, #fffbe6, #f6c453, #e8962a)',
            fontSize: '2rem',
          }}>🪔</div>
          <h3>Aarti</h3>
          <p>{s.flags.aartiDone ? 'Lamps lifted, hearts still' : 'Not performed'}</p>
        </div>
        <div className="album-card">
          <div className="swatch" style={{
            background: 'linear-gradient(180deg, #f2d3a0, #4a7a8a)',
            fontSize: '2rem',
          }}>🌅</div>
          <h3>Farewell</h3>
          <p>Until next year, Bappa</p>
        </div>
      </div>
      <div className="album-actions">
        <button className="btn" onClick={onPlayAgain}>Play Again</button>
        <button className="btn secondary" onClick={onTitle}>Return to Title</button>
      </div>
    </div>
  );
};