import { Application, Container, Graphics, Rectangle, type FederatedPointerEvent } from 'pixi.js';
import {
  AREA_ASPECT_RATIO,
  AREA_BORDER_COLOR,
  AREA_FILL_COLOR,
  AREA_MAX_HEIGHT,
  AREA_MAX_WIDTH,
  AREA_MIN_HEIGHT,
  AREA_MIN_WIDTH,
  AREA_PADDING,
  AREA_SHADOW_COLOR,
  BACKGROUND_COLOR,
  DEBUG_LAYER_ALPHA,
} from '../core/constants';
import type { AreaSize } from '../core/types';
import { ShapeModel } from '../models/ShapeModel';
import { ShapeView } from './ShapeView';

export class GameView {
  private readonly host: HTMLElement;
  private readonly app = new Application();
  private readonly stageRoot = new Container();
  private readonly areaContainer = new Container();
  private readonly backgroundLayer = new Container();
  private readonly shapesLayer = new Container();
  private readonly debugLayer = new Container();
  private readonly areaGraphic = new Graphics();
  private readonly areaShadow = new Graphics();
  private readonly areaMask = new Graphics();
  private readonly resizeObserver: ResizeObserver;
  private readonly shapeViews = new Map<string, ShapeView>();

  private areaPointerDownHandler: ((x: number, y: number) => void) | null = null;
  private shapePointerDownHandler: ((shapeId: string) => void) | null = null;
  private areaSize: AreaSize = { width: AREA_MIN_WIDTH, height: AREA_MIN_HEIGHT };

  public constructor(host: HTMLElement) {
    this.host = host;
    this.resizeObserver = new ResizeObserver(() => this.resize());
  }

  public async init(): Promise<void> {
    await this.app.init({
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
    });

    this.host.append(this.app.canvas);

    this.app.stage.addChild(this.stageRoot);
    this.stageRoot.addChild(this.areaShadow, this.areaContainer);
    this.areaContainer.addChild(this.backgroundLayer, this.shapesLayer, this.debugLayer, this.areaMask);
    this.backgroundLayer.addChild(this.areaGraphic);
    this.shapesLayer.mask = this.areaMask;
    this.debugLayer.mask = this.areaMask;

    this.app.canvas.classList.add('pixi-canvas');

    this.areaGraphic.eventMode = 'static';
    this.areaGraphic.cursor = 'crosshair';
    this.areaGraphic.on('pointerdown', (event: FederatedPointerEvent) => {
      if (!this.areaPointerDownHandler) {
        return;
      }

      const localPosition = event.getLocalPosition(this.areaContainer);

      this.areaPointerDownHandler(localPosition.x, localPosition.y);
    });

    this.debugLayer.alpha = DEBUG_LAYER_ALPHA;

    this.resizeObserver.observe(this.host);
    this.resize();
  }

  public bindAreaPointerDown(callback: (x: number, y: number) => void): void {
    this.areaPointerDownHandler = callback;
  }

  public bindShapePointerDown(callback: (shapeId: string) => void): void {
    this.shapePointerDownHandler = callback;
  }

  public getTicker() {
    return this.app.ticker;
  }

  public getAreaSize(): AreaSize {
    return this.areaSize;
  }

  public syncShape(shape: ShapeModel): void {
    const existingView = this.shapeViews.get(shape.id);

    if (existingView) {
      existingView.syncPosition(shape);
      return;
    }

    const shapeView = new ShapeView(shape, (shapeId) => {
      this.shapePointerDownHandler?.(shapeId);
    });

    this.shapeViews.set(shape.id, shapeView);
    this.shapesLayer.addChild(shapeView.graphics);
  }

  public removeShape(shapeId: string): void {
    const shapeView = this.shapeViews.get(shapeId);

    if (!shapeView) {
      return;
    }

    this.shapeViews.delete(shapeId);
    this.shapesLayer.removeChild(shapeView.graphics);
    shapeView.destroy();
  }

  public destroy(): void {
    this.resizeObserver.disconnect();
    this.areaGraphic.removeAllListeners();

    for (const shapeId of this.shapeViews.keys()) {
      this.removeShape(shapeId);
    }

    this.app.destroy(true, { children: true });
  }

  private resize(): void {
    const width = Math.max(this.host.clientWidth, 1);
    const height = Math.max(this.host.clientHeight, 1);

    this.app.renderer.resize(width, height);

    const availableWidth = Math.max(width - AREA_PADDING * 2, AREA_MIN_WIDTH);
    const availableHeight = Math.max(height - AREA_PADDING * 2, AREA_MIN_HEIGHT);

    let areaWidth = clamp(availableWidth, AREA_MIN_WIDTH, AREA_MAX_WIDTH);
    let areaHeight = areaWidth / AREA_ASPECT_RATIO;

    if (areaHeight > availableHeight) {
      areaHeight = clamp(availableHeight, AREA_MIN_HEIGHT, AREA_MAX_HEIGHT);
      areaWidth = areaHeight * AREA_ASPECT_RATIO;
    }

    areaHeight = clamp(areaHeight, AREA_MIN_HEIGHT, AREA_MAX_HEIGHT);
    areaWidth = clamp(areaWidth, AREA_MIN_WIDTH, AREA_MAX_WIDTH);

    this.areaSize = { width: areaWidth, height: areaHeight };
    this.stageRoot.position.set((width - areaWidth) / 2, (height - areaHeight) / 2);
    this.drawArea();
  }

  private drawArea(): void {
    const { width, height } = this.areaSize;

    this.areaShadow
      .clear()
      .rect(16, 18, width, height)
      .fill({ color: AREA_SHADOW_COLOR, alpha: 0.18 });

    this.areaGraphic
      .clear()
      .rect(0, 0, width, height)
      .fill({ color: AREA_FILL_COLOR, alpha: 1 })
      .stroke({ color: AREA_BORDER_COLOR, width: 3, alpha: 0.95 });

    this.areaMask.clear().rect(0, 0, width, height).fill(0xffffff);

    this.backgroundLayer.eventMode = 'passive';
    this.backgroundLayer.hitArea = new Rectangle(0, 0, width, height);
    this.shapesLayer.hitArea = new Rectangle(0, 0, width, height);
    this.app.renderer.background.color = BACKGROUND_COLOR;
  }
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
