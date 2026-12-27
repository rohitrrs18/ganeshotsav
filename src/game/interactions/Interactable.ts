import Phaser from 'phaser';
import { EventBus, EVENTS } from '../systems/EventBus';

export interface InteractableOptions {
  x: number;
  y: number;
  texture: string;
  promptText: string;
  radius?: number;
  scale?: number;
  onInteract: () => void;
  highlightTint?: number;
  once?: boolean;
}

/**
 * A world object the player can approach and interact with.
 * Highlights when player is within range; emits prompt to HUD.
 */
export class Interactable {
  public sprite: Phaser.GameObjects.Image;
  public interactionRadius: number;
  public promptText: string;
  public onInteract: () => void;
  public done = false;
  private once: boolean;
  private scene: Phaser.Scene;
  private highlightTint: number;
  private baseTint: number;
  private pulse?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, opts: InteractableOptions) {
    this.scene = scene;
    this.sprite = scene.add.image(opts.x, opts.y, opts.texture).setScale(opts.scale ?? 1);
    this.interactionRadius = opts.radius ?? 80;
    this.promptText = opts.promptText;
    this.onInteract = opts.onInteract;
    this.once = opts.once ?? false;
    this.highlightTint = opts.highlightTint ?? 0xfff0c0;
    this.baseTint = 0xffffff;

    // start subtle pulse so interactive objects are discoverable
    this.pulse = scene.tweens.add({
      targets: this.sprite,
      alpha: { from: 1, to: 0.86 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  get x(): number { return this.sprite.x; }
  get y(): number { return this.sprite.y; }

  isInRange(px: number, py: number): boolean {
    if (this.done) return false;
    return Phaser.Math.Distance.Between(px, py, this.x, this.y) <= this.interactionRadius;
  }

  setHighlighted(on: boolean): void {
    if (this.done) return;
    this.sprite.setTint(on ? this.highlightTint : this.baseTint);
  }

  trigger(): void {
    if (this.done) return;
    if (this.once) this.done = true;
    this.onInteract();
  }

  destroy(): void {
    this.pulse?.stop();
    this.sprite.destroy();
  }
}