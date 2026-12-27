import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { VillageScene } from './scenes/VillageScene';
import { CourtyardScene } from './scenes/CourtyardScene';
import { KitchenScene } from './scenes/KitchenScene';
import { BhajanScene } from './scenes/BhajanScene';
import { WaterfrontScene } from './scenes/WaterfrontScene';

export function createGame(parent: HTMLElement): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1a1210',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 }, debug: false },
    },
    scene: [
      BootScene,
      PreloadScene,
      CourtyardScene,
      VillageScene,
      KitchenScene,
      BhajanScene,
      WaterfrontScene,
    ],
    render: {
      antialias: true,
      pixelArt: false,
      roundPixels: false,
    },
    audio: { noAudio: true }, // we manage our own Web Audio
  };
  return new Phaser.Game(config);
}