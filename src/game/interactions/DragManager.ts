import Phaser from 'phaser';

export interface DraggableOptions {
  onDrop?: (x: number, y: number) => void;
  onDragStart?: () => void;
  onDrag?: (x: number, y: number) => void;
  snapBack?: { x: number; y: number };
}

/**
 * Wraps a Phaser Image into a drag-and-drop handle with pointer events.
 * Works with mouse + touch. Optional snap-back.
 */
export class DragManager {
  public image: Phaser.GameObjects.Image;
  private startX: number;
  private startY: number;
  private opts: DraggableOptions;

  constructor(scene: Phaser.Scene, image: Phaser.GameObjects.Image, opts: DraggableOptions = {}) {
    this.image = image;
    this.startX = image.x;
    this.startY = image.y;
    this.opts = opts;
    image.setInteractive({ useHandCursor: true, draggable: true });
    scene.input.setDraggable(image);

    image.on('dragstart', () => {
      this.image.setDepth(1000);
      this.opts.onDragStart?.();
    });
    image.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => {
      this.image.x = x;
      this.image.y = y;
      this.opts.onDrag?.(x, y);
    });
    image.on('dragend', () => {
      this.opts.onDrop?.(this.image.x, this.image.y);
    });
  }

  resetPosition(): void {
    this.image.x = this.opts.snapBack?.x ?? this.startX;
    this.image.y = this.opts.snapBack?.y ?? this.startY;
    this.image.setDepth(this.startX % 10);
  }

  destroy(): void {
    this.image.removeAllListeners();
    this.image.destroy();
  }
}