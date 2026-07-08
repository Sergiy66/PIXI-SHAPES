import type { Ticker } from 'pixi.js';
import {
  clampShapePositionToArea,
  createAutoSpawnPosition,
  createRandomShapeDescriptor,
} from '../utils/geometry';
import { GameStateModel } from '../models/GameStateModel';
import { ShapeModel } from '../models/ShapeModel';
import { GameView } from '../views/GameView';
import { UiView } from '../views/UiView';

export class GameController {
  private readonly gameState: GameStateModel;
  private readonly gameView: GameView;
  private readonly uiView: UiView;

  private spawnAccumulator = 0;
  private nextShapeId = 1;
 
  public constructor(gameState: GameStateModel, gameView: GameView, uiView: UiView) {
    this.gameState = gameState;
    this.gameView = gameView;
    this.uiView = uiView;
  }

  public start(): void {
    this.syncUi();
    this.refreshVisibleMetrics();
    this.gameView.getTicker().add(this.handleTick, this);
  }

  public spawnRandomShapeAt(x: number, y: number): void {
    const descriptor = createRandomShapeDescriptor();
    const areaSize = this.gameView.getAreaSize();
    const clampedPosition = clampShapePositionToArea(xy(x, y), areaSize.width, areaSize.height, descriptor.bounds);
    const shape = new ShapeModel(this.createShapeId(), descriptor, clampedPosition.x, clampedPosition.y);

    this.gameState.addShape(shape);
    this.gameView.syncShape(shape);
    this.refreshVisibleMetrics();
  }

  public spawnRandomShapeAboveArea(): void {
    const descriptor = createRandomShapeDescriptor();
    const areaSize = this.gameView.getAreaSize();
    const spawnPosition = createAutoSpawnPosition(areaSize.width, areaSize.height, descriptor.bounds);
    const shape = new ShapeModel(this.createShapeId(), descriptor, spawnPosition.x, spawnPosition.y);

    this.gameState.addShape(shape);
    this.gameView.syncShape(shape);
  }

  public removeShape(shapeId: string): void {
    const removedShape = this.gameState.removeShape(shapeId);

    if (!removedShape) {
      return;
    }

    this.gameView.removeShape(shapeId);
    this.refreshVisibleMetrics();
  }

  public increaseSpawnRate(): void {
    this.gameState.increaseSpawnRate();
    this.uiView.updateSpawnRate(this.gameState.spawnRate);
  }

  public decreaseSpawnRate(): void {
    this.gameState.decreaseSpawnRate();
    this.uiView.updateSpawnRate(this.gameState.spawnRate);
  }

  public increaseGravity(): void {
    this.gameState.increaseGravity();
    this.uiView.updateGravity(this.gameState.gravity);
  }

  public decreaseGravity(): void {
    this.gameState.decreaseGravity();
    this.uiView.updateGravity(this.gameState.gravity);
  }

  private handleTick(ticker: Ticker): void {
    const deltaSeconds = ticker.deltaMS / 1000;
    const areaSize = this.gameView.getAreaSize();
    let visibleCount = 0;
    let totalVisibleArea = 0;

    this.spawnAccumulator += this.gameState.spawnRate * deltaSeconds;

    while (this.spawnAccumulator >= 1) {
      this.spawnAccumulator -= 1;
      this.spawnRandomShapeAboveArea();
    }

    for (const shape of this.gameState.getShapeIterator()) {
      shape.update(deltaSeconds, this.gameState.gravity);

      if (shape.isBelowArea(areaSize)) {
        this.gameState.removeShape(shape.id);
        this.gameView.removeShape(shape.id);
        continue;
      }

      this.gameView.syncShape(shape);

      if (!shape.isVisibleInArea(areaSize)) {
        continue;
      }

      visibleCount += 1;
      totalVisibleArea += shape.area;
    }

    this.uiView.updateVisibleMetrics(visibleCount, totalVisibleArea);
  }

  private refreshVisibleMetrics(): void {
    const metrics = this.gameState.calculateVisibleMetrics(this.gameView.getAreaSize());
    this.uiView.updateVisibleMetrics(metrics.visibleCount, metrics.totalVisibleArea);
  }

  private syncUi(): void {
    this.uiView.updateSpawnRate(this.gameState.spawnRate);
    this.uiView.updateGravity(this.gameState.gravity);
  }

  private createShapeId(): string {
    const id = `shape-${this.nextShapeId}`;

    this.nextShapeId += 1;

    return id;
  }
}

const xy = (x: number, y: number) => ({ x, y });
