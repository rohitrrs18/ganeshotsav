import React from 'react';

interface Props {
  onResume: () => void;
  onSettings: () => void;
  onRestartDay: () => void;
  onTitle: () => void;
  confirmingRestart: boolean;
  onConfirmRestart: () => void;
  onCancelConfirm: () => void;
}

export const PauseMenu: React.FC<Props> = ({
  onResume, onSettings, onRestartDay, onTitle,
  confirmingRestart, onConfirmRestart, onCancelConfirm,
}) => {
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>Paused</h2>
        <div className="menu-col">
          <button className="btn" onClick={onResume}>Resume</button>
          <button className="btn secondary" onClick={onSettings}>Settings</button>
          <button className="btn secondary" onClick={onRestartDay}>Restart Day</button>
          <button className="btn secondary" onClick={onTitle}>Return to Title</button>
        </div>
        {confirmingRestart && (
          <div className="modal-backdrop" style={{ zIndex: 70 }}>
            <div className="modal">
              <h2>Restart day?</h2>
              <p style={{ textAlign: 'center', color: '#5a1e1e' }}>
                Progress for this day will be lost.
              </p>
              <div className="menu-col">
                <button className="btn" onClick={onConfirmRestart}>Yes, restart</button>
                <button className="btn secondary" onClick={onCancelConfirm}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};