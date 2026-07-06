import {
  DEFAULT_GRAVITY,
  DEFAULT_SPAWN_RATE,
  GRAVITY_STEP,
  MAX_GRAVITY,
  MAX_SPAWN_RATE,
  MIN_GRAVITY,
  MIN_SPAWN_RATE,
  SPAWN_RATE_STEP,
} from '../core/constants';
import type { AreaSize, VisibleMetrics } from '../core/types';
import { ShapeModel } from './ShapeModel';

export class GameStateModel {
  private readonly shapes = new Map<string, ShapeModel>();

  public gravity = DEFAULT_GRAVITY;
  public spawnRate = DEFAULT_SPAWN_RATE;

  public addShape(shape: ShapeModel): void {
    this.shapes.set(shape.id, shape);
  }

  public removeShape(shapeId: string): ShapeModel | null {
    const shape = this.shapes.get(shapeId) ?? null;

    if (!shape) {
      return null;
    }

    this.shapes.delete(shapeId);

    return shape;
  }

  public getShape(shapeId: string): ShapeModel | null {
    return this.shapes.get(shapeId) ?? null;
  }

  public getShapeIterator(): IterableIterator<ShapeModel> {
    return this.shapes.values();
  }

  public calculateVisibleMetrics(areaSize: AreaSize): VisibleMetrics {
    let visibleCount = 0;
    let totalVisibleArea = 0;

    for (const shape of this.shapes.values()) {
      if (!shape.isVisibleInArea(areaSize)) {
        continue;
      }

      visibleCount += 1;
      totalVisibleArea += shape.area;
    }

    return { visibleCount, totalVisibleArea };
  }

  public increaseSpawnRate(): void {
    this.spawnRate = Math.min(MAX_SPAWN_RATE, this.spawnRate + SPAWN_RATE_STEP);
  }

  public decreaseSpawnRate(): void {
    this.spawnRate = Math.max(MIN_SPAWN_RATE, this.spawnRate - SPAWN_RATE_STEP);
  }

  public increaseGravity(): void {
    this.gravity = Math.min(MAX_GRAVITY, this.gravity + GRAVITY_STEP);
  }

  public decreaseGravity(): void {
    this.gravity = Math.max(MIN_GRAVITY, this.gravity - GRAVITY_STEP);
  }
}
