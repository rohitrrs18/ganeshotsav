import Phaser from 'phaser';
import { TextureFactory } from '../systems/TextureFactory';
import { store } from '../state/store';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create(): void {
    // Generate all procedural textures once
    const factory = new TextureFactory(this);
    factory.generateAll();

    // Decide starting scene
    const state = store.get();
    this.scene.start('Courtyard', { fromBoot: true, day: state.day });
  }
}