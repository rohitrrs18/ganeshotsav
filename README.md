# 🪔 Ganeshotsav – A 2D Village Festival Experience

**Experience the spirit of Maharashtra's Ganeshotsav through an interactive 2D village adventure.**

Ganeshotsav is a festival-themed 2D game inspired by the traditional celebrations of Konkan and Maharashtrian villages. Players become part of a five-day Ganpati celebration, exploring the village, participating in cultural activities, preparing traditional food, enjoying devotional music, and experiencing the final visarjan.

Rather than simply watching the celebrations, players actively participate in the festival through character movement, interactions, mini-games, and storytelling.

---

## 🎮 Game Overview

- **Game Title:** Ganeshotsav
- **Genre:** 2D Cultural Adventure / Simulation
- **Theme:** Ganeshotsav – Maharashtra's Festival of Lord Ganesha
- **Game Engine:** Phaser 3
- **Frontend:** React + TypeScript
- **Build Tool:** Vite
- **Platform:** Web Browser
- **Gameplay:** Single-player
- **Deployment:** Vercel

---

## ✨ Key Features

### 🧑 Character Selection
- Choose a boy or girl character.
- Explore the festival environment as your selected character.

### 🚶 2D Character Movement
- Move using WASD or arrow keys.
- Mobile-friendly touch controls.
- Directional character movement.
- Character positioning and environmental interaction.

### 🏡 Village Exploration
- Explore a traditional village environment.
- Discover festival locations and interactive objects.
- Experience the main courtyard as the central hub.

### 🌺 Festival Activities
- Participate in mandap decoration.
- Prepare traditional ukadiche modak.
- Welcome Lord Ganesha.
- Experience bhajan and musical activities.
- Participate in aarti and prasad celebrations.
- Complete the visarjan journey.

### 🎵 Musical Experience
- Interactive rhythm-based gameplay.
- Traditional musical instrument activities.
- Bhajan-inspired devotional atmosphere.

### 💾 Game Progress
- Maintain game state and progress.
- Save supported gameplay information locally.
- Revisit the festival experience through the memory album.

### 📱 Responsive Gameplay
- Keyboard controls for desktop.
- Touch controls for mobile devices.
- Responsive interface elements.

---

## 🏘️ Game Scenes

The game uses a scene-based architecture powered by Phaser 3.

### 1. Boot Scene
Initializes the game environment and prepares the game systems.

### 2. Preload Scene
Handles game initialization and prepares the required resources.

### 3. Village Scene
Provides the village environment and procession experience.

Players can explore the surroundings and participate in the Ganpati arrival celebration.

### 4. Courtyard Scene
The main gameplay hub and central location of the five-day festival.

Activities include:
- Character movement and exploration.
- Interacting with festival objects.
- Participating in courtyard activities.
- Progressing through the festival days.

### 5. Kitchen Scene
An interactive cooking experience based on traditional ukadiche modak preparation.

Activities include:
- Dragging ingredients.
- Stirring and tapping interactions.
- Completing cooking-related tasks.

### 6. Bhajan Scene
A devotional music experience with rhythm-based interactions.

Activities include:
- Participating in bhajan activities.
- Playing rhythm-based musical interactions.
- Exploring traditional instruments such as tabla, taal/manjira, and peti/harmonium.

### 7. Waterfront Scene
The final festival experience representing the visarjan celebration.

Activities include:
- Experiencing the waterfront environment.
- Participating in the final farewell.
- Completing the festival journey.

---

## 🕹️ Controls

| Action | Control |
|---|---|
| Move Up | W / Arrow Up |
| Move Down | S / Arrow Down |
| Move Left | A / Arrow Left |
| Move Right | D / Arrow Right |
| Interact | Available interaction controls |
| Pause | Pause menu |
| Mobile Movement | On-screen touch controls |

*Some scenes use dedicated interactions instead of free movement.*

---

## 🛠️ Technology Stack

| Technology | Usage |
|---|---|
| React | User interface |
| TypeScript | Type-safe application and game logic |
| Phaser 3 | 2D game engine |
| Vite | Development server and build system |
| HTML5 Canvas | 2D game rendering |
| CSS | Interface and visual styling |
| Local Storage | Local game progress persistence |
| Web Audio APIs | Browser-based audio functionality |

---

## 🏗️ Project Architecture

The application combines React for interface management and Phaser for the actual 2D gameplay.

**React handles:**
- Title screen.
- HUD and pause menu.
- Settings modal.
- Dialogue boxes.
- Day transitions.
- Rhythm interface.
- Memory album.
- Touch controls.

**Phaser handles:**
- Game rendering.
- Character movement.
- Scene management.
- Environment interactions.
- Game events.
- Gameplay systems.

### Architecture Overview

```text
                 GANESHOTSAV
                      |
             React Application
                      |
       ┌──────────────┴──────────────┐
       |                             |
   React UI                    Phaser Game
       |                             |
  Title Screen                 Game Manager
  HUD                                |
  Pause Menu              ┌──────────┴──────────┐
  Settings                |                     |
  Dialogue              Systems               Scenes
  Day Transition          |                     |
  Rhythm UI          Input System          Boot Scene
  Memory Album       Audio System          Preload Scene
  Touch Controls     Event Bus             Village Scene
                     Texture Factory       Courtyard Scene
                                           Kitchen Scene
                                           Bhajan Scene
                                           Waterfront Scene
```

---

## 📂 Project Structure

```text
ganeshotsav/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── index.html
├── vercel.json
├── README.md
├── LICENSE
│
├── docs/
│   ├── GAME_DESIGN.md
│   ├── ASSET_CREDITS.md
│   └── ASSET_REPLACEMENT_GUIDE.md
│
├── public/
│   └── favicon.svg
│
└── src/
    ├── main.tsx
    ├── App.tsx
    │
    ├── styles/
    │   └── global.css
    │
    ├── components/
    │   ├── TitleScreen.tsx
    │   ├── HUD.tsx
    │   ├── PauseMenu.tsx
    │   ├── SettingsModal.tsx
    │   ├── DialogueBox.tsx
    │   ├── DayTransition.tsx
    │   ├── RhythmUI.tsx
    │   ├── MemoryAlbum.tsx
    │   └── TouchControls.tsx
    │
    └── game/
        ├── Game.ts
        │
        ├── state/
        │   ├── types.ts
        │   ├── store.ts
        │   └── save.ts
        │
        ├── systems/
        │   ├── EventBus.ts
        │   ├── AudioSystem.ts
        │   ├── InputSystem.ts
        │   └── TextureFactory.ts
        │
        ├── interactions/
        │   ├── Interactable.ts
        │   └── DragManager.ts
        │
        └── scenes/
            ├── BootScene.ts
            ├── PreloadScene.ts
            ├── VillageScene.ts
            ├── CourtyardScene.ts
            ├── KitchenScene.ts
            ├── BhajanScene.ts
            └── WaterfrontScene.ts
```

---

## 🚀 Getting Started

### Prerequisites

Install the following before running the project:

- Node.js (LTS recommended)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/rohitrrs18/ganeshotsav.git
```

### 2. Navigate to the Project

```bash
cd ganeshotsav
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Development Server

```bash
npm run dev
```

Open the local development URL shown in your terminal.

### 5. Build for Production

```bash
npm run build
```

### 6. Preview Production Build

```bash
npm run preview
```

---

## 🌐 Deployment

The project is configured for deployment using Vercel.

1. Push the project to a GitHub repository.
2. Import the repository into Vercel.
3. Configure the build command as `npm run build`.
4. Set the output directory to `dist`.
5. Deploy the application.

**Live Game:** [Add your deployed URL]

**GitHub Repository:** (https://github.com/rohitrrs18/ganeshotsav)

---
## 📸 Game Screenshots

Explore the different stages of the Ganeshotsav experience.

### 🪔 Title Screen
![Ganeshotsav Title Screen](https://raw.githubusercontent.com/rohitrrs18/ganeshotsav/main/docs/screenshots/title-screen.png)

### 🏡 Village Courtyard
![Village Courtyard](https://raw.githubusercontent.com/rohitrrs18/ganeshotsav/main/docs/screenshots/village-courtyard.png)

### 🥟 Modak Preparation
![Modak Making](https://raw.githubusercontent.com/rohitrrs18/ganeshotsav/main/docs/screenshots/modak-making.png)

### 🌺 Ganpati Arrival
![Ganpati Arrival](https://raw.githubusercontent.com/rohitrrs18/ganeshotsav/main/docs/screenshots/ganpati-arrival.png)

### 🎵 Bhajan Experience
![Bhajan Gameplay](https://raw.githubusercontent.com/rohitrrs18/ganeshotsav/main/docs/screenshots/bhajan.png)

### 🌊 Visarjan Celebration
![Visarjan](https://raw.githubusercontent.com/rohitrrs18/ganeshotsav/main/docs/screenshots/visarjan.png)

---

**Gameplay Demo:** [Play Ganeshotsav](YOUR_DEPLOYED_GAME_URL)

---

## 🎯 Project Objectives

- Celebrate Maharashtra's cultural traditions through technology.
- Introduce players to the traditions and activities of Ganeshotsav.
- Build an interactive 2D experience rather than a passive festival presentation.
- Encourage exploration and participation through gameplay.
- Make traditional celebrations accessible through a browser-based game.

---

## 🔮 Future Enhancements

- More detailed character walking and interaction animations.
- Additional village locations and interactive NPCs.
- Expanded festival activities and mini-games.
- More regional Marathi conversations and dialogues.
- Additional character customization.
- Enhanced musical interactions.
- More environmental animations and sound effects.
- Improved mobile gameplay.

---

## 🧪 Testing

The game should be verified across:

- Desktop browsers.
- Different screen resolutions.
- Keyboard movement.
- Mobile touch controls.
- Scene transitions.
- Cooking and rhythm interactions.
- Local progress saving and restoration.
- Production deployment.

Only verified functionality should be described as completed in the final submission.

---

## 📜 License

This project is distributed under the terms specified in the `LICENSE` file.

---

## 🙏 Acknowledgements

Inspired by the traditions, devotion, music, food, and community spirit of Ganeshotsav in Maharashtra.

Built with the aim of bringing the joy of a traditional village Ganpati celebration into an interactive digital experience.

**Ganpati Bappa Morya! 🌺**

---

## 👨‍💻 Developer

**Project:** Ganeshotsav – A 2D Village Festival Experience

**Developer:** Rohit Sawant

**Built With:** React · TypeScript · Phaser 3 · Vite

