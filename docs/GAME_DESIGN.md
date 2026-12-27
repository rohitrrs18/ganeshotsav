# GANESHOTSAV — A Village Homecoming
## Game Design

### Concept
A cozy five-day festival journey set in a Konkan village during Ganeshotsav. The player is Vasudev, a village resident preparing for Bappa's arrival with family and neighbours. Each day adds a new activity, new villagers, and new decorations — all of which persist into the final memory album.

### Core loop
1. **Move** through connected scenes (Courtyard, Village lane, Kitchen, Bhajan gathering, Waterfront).
2. **Interact** with highlighted objects (E / Space / tap).
3. **Complete** the day's objectives, each taking 1–2 minutes.
4. **Watch** the village change — lamps, neighbours, decorations, music.
5. **Repeat** for five days, ending with the memory album.

### Signature mechanic
Choices persist:
- Rangoli palette and shape
- Garland colour
- Modak count
- Bhajan rhythm (slow / medium / joyful based on accuracy)
- Aarti completion
- These appear in the finale memory album.

### Five days
1. **Preparation & Arrival** — sweep courtyard, rangoli, garlands/toran, ukadiche modak in the kitchen, welcome procession.
2. **Naivedya & Neighbours** — arrange naivedya plate, greet visitors, deliver prasad to three homes.
3. **Bhajan & Kirtan** — rhythm game with tabla / taal / harmonium, forgiving timing windows, visual beat cues, animated instruments.
4. **Evening Aarti** — gather flowers, perform circular aarti with mouse/touch or tap fallback, warm lamps, bells.
5. **Farewell & Memories** — final offering, cinematic respectful dissolve at the waterfront, memory album.

### Art direction
- Konkan Maharashtrian village: red Mangalore-tile roofs, laterite stone, limewashed walls, wooden veranda pillars, tulsi vrindavan, mango and coconut trees, monsoon puddles, distant hills.
- 2.5D diorama camera, layered parallax, procedural textures generated at runtime.
- Warm lamp lighting, soft morning light, sunset palette on Day 5.

### Audio
- Web Audio API synthesized instruments: tabla (na/tin), taal (brass cymbals), harmonium (detuned saw/square through lowpass), dhol, temple bell, conch, rain ambience.
- AudioContext starts only after first user gesture.
- Mute toggle, independent music and effects volumes.

### Accessibility
- Full keyboard controls.
- Touch d-pad and action button on mobile.
- Reduced-motion setting disables rain, petals, and heavy tweens.
- Marathi and English subtitles toggleable independently.
- Aarti has a tap fallback for users who cannot circle precisely.
- Bhajan timing window is generous (±700ms).

### Technical architecture
- **Phaser 3** for game world, scenes, input, animations.
- **React** for menus, HUD, dialogue, modals, memory album.
- **TypeScript** strict.
- **Vite** build, static deployment to Vercel.
- **localStorage** save schema with version and forward-compatible merge.
- **EventBus** for Phaser ↔ React communication.
- **Store** with subscribe + debounced save.
- **InputSystem** unifies keyboard and touch.
- **TextureFactory** generates all art at runtime via Canvas 2D — zero missing assets.
- **AudioSystem** synthesizes all sound via Web Audio.

### Limitations
- Art is procedural Canvas, not hand-painted PNGs. Quality is stylised rather than photoreal.
- Dialogue is short, scripted lines, not branching.
- No multiplayer.
- Bhajan phrase is fixed; the "rhythm" choice is derived from accuracy.
- No verified authentic traditional composition — the refrain is original and respectful.