import type { AreaSize, BoundsData, ShapeDescriptor } from '../core/types';

export class ShapeModel {
  public readonly id: string;
  public readonly descriptor: ShapeDescriptor;

  public x: number;
  public y: number;
  public velocityY: number;

  public constructor(id: string, descriptor: ShapeDescriptor, x: number, y: number) {
    this.id = id;
    this.descriptor = descriptor;
    this.x = x;
    this.y = y;
    this.velocityY = 0;
  }

  public update(deltaSeconds: number, gravity: number): void {
    this.velocityY += gravity * deltaSeconds;
    this.y += this.velocityY * deltaSeconds;
  }

  public get area(): number {
    return this.descriptor.area;
  }

  public get bounds(): BoundsData {
    return this.descriptor.bounds;
  }

  public isVisibleInArea(areaSize: AreaSize): boolean {
    const left = this.x + this.bounds.minX;
    const right = this.x + this.bounds.maxX;
    const top = this.y + this.bounds.minY;
    const bottom = this.y + this.bounds.maxY;

    return right >= 0 && left <= areaSize.width && bottom >= 0 && top <= areaSize.height;
  }

  public isBelowArea(areaSize: AreaSize): boolean {
    return this.y + this.bounds.minY > areaSize.height;
  }
}
