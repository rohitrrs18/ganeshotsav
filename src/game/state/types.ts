export type DayNumber = 1 | 2 | 3 | 4 | 5;

export type SceneKey = 'Village' | 'Courtyard' | 'Kitchen' | 'Bhajan' | 'Waterfront';

export interface RangoliChoice {
  palette: string; // 'marigold' | 'rose' | 'lotus' | 'royal'
  shape: string;   // 'lotus' | 'star' | 'circle'
}

export interface GameState {
  // progression
  day: DayNumber;
  scene: SceneKey;
  tutorialSeen: boolean;

  // per-day completion flags
  flags: {
    swept: boolean;
    rangoliDone: boolean;
    garlandsPlaced: boolean;
    modakDone: boolean;
    bappaArrived: boolean;
    naivedyaDone: boolean;
    prasadDelivered: number; // 0..3
    bhajanDone: boolean;
    aartiDone: boolean;
    farewellDone: boolean;
  };

  // persistent choices that appear in finale
  rangoli: RangoliChoice;
  garlandColor: string; // 'orange' | 'yellow' | 'white'
  modakCount: number;
  bhajanRhythm: 'slow' | 'medium' | 'joyful';
  bhajanAccuracy: number;

  // inventory-ish
  flowersCollected: number;
  lampsLit: number;

  // settings
  settings: {
    musicVolume: number;
    sfxVolume: number;
    muted: boolean;
    reducedMotion: boolean;
    showEnglish: boolean;
    showMarathi: boolean;
  };
}

export const defaultState = (): GameState => ({
  day: 1,
  scene: 'Courtyard',
  tutorialSeen: false,
  flags: {
    swept: false,
    rangoliDone: false,
    garlandsPlaced: false,
    modakDone: false,
    bappaArrived: false,
    naivedyaDone: false,
    prasadDelivered: 0,
    bhajanDone: false,
    aartiDone: false,
    farewellDone: false,
  },
  rangoli: { palette: 'marigold', shape: 'lotus' },
  garlandColor: 'orange',
  modakCount: 0,
  bhajanRhythm: 'medium',
  bhajanAccuracy: 0,
  flowersCollected: 0,
  lampsLit: 0,
  settings: {
    musicVolume: 0.5,
    sfxVolume: 0.7,
    muted: false,
    reducedMotion: false,
    showEnglish: true,
    showMarathi: true,
  },
});

export const DAY_TITLES: Record<DayNumber, { title: string; subtitle: string }> = {
  1: { title: 'Preparation & Arrival', subtitle: 'The village wakes. Bappa is coming home.' },
  2: { title: 'Naivedya & Neighbours', subtitle: 'Prasad travels lane to lane.' },
  3: { title: 'Bhajan & Kirtan', subtitle: 'Drums, cymbals, and a shared song.' },
  4: { title: 'Evening Aarti', subtitle: 'Lamps lifted, hearts still.' },
  5: { title: 'Farewell & Memories', subtitle: 'Until next year, Bappa.' },
};

export const OBJECTIVES: Record<DayNumber, string[]> = {
  1: [
    'Sweep the courtyard dust',
    'Create a rangoli',
    'Hang garlands & toran',
    'Make ukadiche modak in the kitchen',
    'Welcome Bappa home',
  ],
  2: [
    'Arrange the naivedya plate',
    'Greet the visiting neighbours',
    'Deliver prasad to three homes',
  ],
  3: ['Join the bhajan — follow the rhythm'],
  4: [
    'Gather fresh flowers',
    'Refresh the rangoli & light lamps',
    'Perform the aarti',
  ],
  5: ['Make the final offering', 'Walk the farewell path', 'Remember the week'],
};