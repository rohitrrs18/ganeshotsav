# Asset Credits

## All runtime assets are original and generated in-code.

### Art
- Every visual is generated procedurally at runtime via `src/game/systems/TextureFactory.ts` using the HTML Canvas 2D API.
- No external images, no hotlinks, no third-party art assets.
- The visual style is an original interpretation of Konkan Maharashtrian village architecture and Ganeshotsav decor.

### Audio
- Every sound is synthesized at runtime via the Web Audio API in `src/game/systems/AudioSystem.ts`.
- Instruments are approximations built from oscillators, noise buffers and filters:
  - **Tabla** — sine + triangle with pitch slide and bandpass noise transient.
  - **Taal / manjira** — high triangle + sine partials with metallic noise burst.
  - **Harmonium** — detuned sawtooth + square through a resonant lowpass.
  - **Dhol** — low sine with pitch drop + bandpass noise.
  - **Temple bell** — inharmonic partials.
  - **Conch** — gliding sine + triangle.
  - **Rain ambience** — brown-noise buffer through a lowpass.
- No commercial recordings, no sampled audio, no external audio files.

### Cultural notes
- The game treats the Ganpati idol and rituals with respect.
- The farewell is depicted as a gentle, eco-friendly immersion setting at a designated waterfront.
- The bhajan phrase is an original, respectful devotional refrain. It is **not** claimed to be an authentic traditional composition.
- Marathi terms are used with English subtitles so players unfamiliar with the language can follow.

### Fonts
- System serif font stack (`Georgia`, `Iowan Old Style`, `Times New Roman`). No bundled webfonts.

### Libraries
- Phaser 3 — MIT License — https://phaser.io
- React — MIT License — https://react.dev
- Vite — MIT License — https://vitejs.dev
- TypeScript — Apache 2.0 — https://www.typescriptlang.org