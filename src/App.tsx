import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createGame } from './game/Game';
import { store } from './game/state/store';
import { clearSave, hasSave } from './game/state/save';
import { EventBus, EVENTS } from './game/systems/EventBus';
import { audio } from './game/systems/AudioSystem';
import { GameState, OBJECTIVES, DayNumber } from './game/state/types';
import { TitleScreen } from './components/TitleScreen';
import { HUD } from './components/HUD';
import { PauseMenu } from './components/PauseMenu';
import { SettingsModal } from './components/SettingsModal';
import { DialogueBox } from './components/DialogueBox';
import { DayTransition } from './components/DayTransition';
import { MemoryAlbum } from './components/MemoryAlbum';
import { TouchControls } from './components/TouchControls';
import { RhythmUI } from './components/RhythmUI';
import { input } from './game/systems/InputSystem';

type Screen = 'title' | 'playing' | 'album';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const [screen, setScreen] = useState<Screen>('title');
  const [paused, setPaused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [objective, setObjective] = useState('');
  const [prompt, setPrompt] = useState('');
  const [dayTransition, setDayTransition] = useState<DayNumber | null>(null);
  const [rhythmVisible, setRhythmVisible] = useState(false);
  const [gameReady, setGameReady] = useState(false);

  // Init Phaser once when entering playing screen
  const mountGame = useCallback(() => {
    if (gameRef.current || !containerRef.current) return;
    gameRef.current = createGame(containerRef.current);
    setGameReady(true);
  }, []);

  useEffect(() => {
    if (screen === 'playing') mountGame();
  }, [screen, mountGame]);

  // Listen to game events
  useEffect(() => {
    const offs = [
      EventBus.on(EVENTS.OBJECTIVE, (text: string) => setObjective(text)),
      EventBus.on(EVENTS.PROMPT, (p: { text: string }) => setPrompt(p?.text ?? '')),
      EventBus.on(EVENTS.DAY_COMPLETE, ({ day }: { day: number }) => {
        // advance to next day after transition
        setDayTransition(Math.min(5, day + 1) as DayNumber);
        // update store so next day's scene loads correctly
        const nextDay = Math.min(5, day + 1) as DayNumber;
        store.set({ day: nextDay, scene: 'Courtyard' });
        // stop gameplay input while transition shown
        setPaused(true);
      }),
      EventBus.on(EVENTS.RHYTHM_START, () => setRhythmVisible(true)),
      EventBus.on(EVENTS.RHYTHM_END, () => setTimeout(() => setRhythmVisible(false), 1800)),
      EventBus.on(EVENTS.RHYTHM_EXIT, () => setRhythmVisible(false)),
      EventBus.on(EVENTS.SHOW_ALBUM, () => setScreen('album')),
    ];
    return () => offs.forEach((o) => o());
  }, []);

  // Advance day
  const continueDay = () => {
    if (dayTransition === null) return;
    setDayTransition(null);
    setPaused(false);
    // Restart Courtyard with new day
    const game = gameRef.current;
    if (game) {
      const scene = game.scene.getScene('Courtyard');
      if (scene) {
        game.scene.stop('Village');
        game.scene.stop('Kitchen');
        game.scene.stop('Bhajan');
        game.scene.stop('Waterfront');
        game.scene.start('Courtyard', { day: dayTransition });
      }
    }
  };

  // New game
  const startNewGame = async () => {
    clearSave();
    store.reset();
    setObjective(OBJECTIVES[1][0]);
    setScreen('playing');
    await audio.resume();
    // ensure scene is day 1
    setTimeout(() => {
      const game = gameRef.current;
      if (game) {
        game.scene.stop('Courtyard');
        game.scene.start('Courtyard', { day: 1 });
      }
    }, 300);
  };

  // Continue
  const continueGame = async () => {
    setObjective(OBJECTIVES[store.get().day][0]);
    setScreen('playing');
    await audio.resume();
  };

  // Pause handling
  const togglePause = () => {
    if (screen !== 'playing') return;
    setPaused((p) => !p);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && screen === 'playing') {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [screen]);

  // Pause music on pause
  useEffect(() => {
    if (paused) audio.stopMusic();
    else if (screen === 'playing') {
      const s = store.get();
      const mood = s.day <= 2 ? 'morning' : s.day === 3 ? 'bhajan' : s.day === 4 ? 'evening' : 'festive';
      audio.startMusic(mood);
    }
  }, [paused, screen]);

  const restartDay = () => {
    setConfirmRestart(false);
    setPaused(false);
    const game = gameRef.current;
    if (game) {
      const day = store.get().day;
      game.scene.stop('Village');
      game.scene.stop('Kitchen');
      game.scene.stop('Bhajan');
      game.scene.stop('Waterfront');
      game.scene.stop('Courtyard');
      game.scene.start('Courtyard', { day });
    }
  };

  const goTitle = () => {
    setPaused(false);
    setSettingsOpen(false);
    setHowToOpen(false);
    if (gameRef.current) {
      gameRef.current.scene.getScenes(true).forEach((s) => {
        try { gameRef.current!.scene.stop(s.scene.key); } catch {}
      });
    }
    audio.stopMusic();
    audio.stopAmbience();
    setScreen('title');
  };

  const playAgain = () => {
    clearSave();
    store.reset();
    setScreen('title');
    setTimeout(() => startNewGame(), 100);
  };

  // Rhythm UI: bridge to scene
  const handlePlayPad = (inst: 'tabla' | 'taal' | 'harmonium') => {
    const game = gameRef.current;
    if (!game) return;
    const bhajan = game.scene.getScene('Bhajan') as any;
    if (bhajan && bhajan.sys.isActive()) {
      bhajan.handlePlay?.(inst);
    }
  };

  const handleInteract = () => {
    // simulate E press for touch
    const ev = new KeyboardEvent('keydown', { key: 'e' });
    window.dispatchEvent(ev);
    window.setTimeout(() => {
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'e' }));
    }, 80);
  };

  return (
    <>
      {screen === 'title' && (
        <TitleScreen
          onNew={startNewGame}
          onContinue={continueGame}
          onHowTo={() => setHowToOpen(true)}
          onSettings={() => setSettingsOpen(true)}
        />
      )}

      {screen === 'playing' && (
        <>
          <div id="game-root" ref={containerRef} />
          {gameReady && (
            <>
              <HUD onPause={togglePause} objective={objective} prompt={prompt} />
              <DialogueBox />
              <TouchControls onInteract={handleInteract} visible={!paused && dayTransition === null} />
              <RhythmUI onPlay={handlePlayPad} visible={rhythmVisible} />
            </>
          )}
          {paused && !dayTransition && (
            <PauseMenu
              onResume={() => setPaused(false)}
              onSettings={() => setSettingsOpen(true)}
              onRestartDay={() => setConfirmRestart(true)}
              onTitle={goTitle}
              confirmingRestart={confirmRestart}
              onConfirmRestart={restartDay}
              onCancelConfirm={() => setConfirmRestart(false)}
            />
          )}
          {dayTransition !== null && (
            <DayTransition day={dayTransition} onContinue={continueDay} />
          )}
        </>
      )}

      {screen === 'album' && (
        <MemoryAlbum onPlayAgain={playAgain} onTitle={goTitle} />
      )}

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}

      {howToOpen && (
        <div className="modal-backdrop" onClick={() => setHowToOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>How to Play</h2>
            <div style={{ color: '#2b1a12', fontSize: '0.92rem', lineHeight: 1.6 }}>
              <p><strong>Move:</strong> WASD / Arrow keys, or the on-screen pad on touch devices.</p>
              <p><strong>Interact:</strong> Press <kbd>E</kbd> or Space when near a glowing object, or tap the E button.</p>
              <p><strong>Bhajan:</strong> Press <kbd>1</kbd> (Tabla), <kbd>2</kbd> (Taal), <kbd>3</kbd> (Harmonium) — or the three large pads — to repeat the musical phrase.</p>
              <p><strong>Aarti:</strong> Circle the brass thali with the mouse or touch, or tap the thali to advance.</p>
              <p><strong>Drag:</strong> Drag ingredients into bowls and onto plates in the kitchen.</p>
              <p><strong>Pause:</strong> <kbd>Esc</kbd> or the pause button.</p>
              <p style={{ marginTop: 12, fontStyle: 'italic' }}>
                Your rangoli colours, garlands, modak plate and bhajan rhythm persist
                and appear in the final memory album.
              </p>
            </div>
            <div style={{ marginTop: 16 }}>
              <button className="btn" onClick={() => setHowToOpen(false)} style={{ width: '100%' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}