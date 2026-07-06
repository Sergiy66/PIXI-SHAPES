import { Graphics, type FederatedPointerEvent } from 'pixi.js';
import { SHAPE_STROKE_COLOR, SHAPE_STROKE_WIDTH } from '../core/constants';
import type { Point2D } from '../core/types';
import { ShapeModel } from '../models/ShapeModel';

export class ShapeView {
  public readonly shapeId: string;
  public readonly graphics: Graphics;

  public constructor(shape: ShapeModel, onPointerDown: (shapeId: string) => void) {
    this.shapeId = shape.id;
    this.graphics = new Graphics();
    this.graphics.eventMode = 'static';
    this.graphics.cursor = 'pointer';

    this.draw(shape);
    this.graphics.on('pointerdown', (event: FederatedPointerEvent) => {
      event.stopPropagation();
      onPointerDown(this.shapeId);
    });
  }

  public syncPosition(shape: ShapeModel): void {
    this.graphics.position.set(shape.x, shape.y);
  }

  public destroy(): void {
    this.graphics.removeAllListeners();
    this.graphics.destroy({ children: true });
  }

  private draw(shape: ShapeModel): void {
    const { descriptor } = shape;
    const graphics = this.graphics;

    graphics.clear();
    graphics.setStrokeStyle({
      color: SHAPE_STROKE_COLOR,
      width: SHAPE_STROKE_WIDTH,
      alpha: 0.35,
      join: 'round',
    });

    switch (descriptor.renderType) {
      case 'circle':
        graphics.circle(0, 0, descriptor.radius);
        break;
      case 'ellipse':
        graphics.ellipse(0, 0, descriptor.radiusX, descriptor.radiusY);
        break;
      case 'polygon':
        graphics.poly(flattenPoints(descriptor.points), true);
        break;
    }

    graphics.fill({ color: descriptor.color, alpha: 0.94 });
    graphics.stroke();
    graphics.position.set(shape.x, shape.y);
  }
}

const flattenPoints = (points: readonly Point2D[]): number[] => {
  const flattened = new Array<number>(points.length * 2);

  for (let index = 0; index < points.length; index += 1) {
    const offset = index * 2;
    const point = points[index];

    flattened[offset] = point.x;
    flattened[offset + 1] = point.y;
  }

  return flattened;
};
