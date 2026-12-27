import Phaser from 'phaser';
/**
 * Kept for asset-replacement workflow.
 * When replacing procedural art with PNGs, load them here using this.load.image(...)
 */
export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }
  preload(): void { /* future: this.load.image('my-asset', 'assets/...') */ }
  create(): void { this.scene.start('Courtyard'); }
}