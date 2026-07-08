import { Application, Container, Graphics, Rectangle, type FederatedPointerEvent } from 'pixi.js';
import {
  AREA_ASPECT_RATIO,
  AREA_BORDER_COLOR,
  AREA_FRAME_PADDING,
  AREA_FILL_COLOR,
  AREA_MAX_HEIGHT,
  AREA_MAX_WIDTH,
  AREA_PARENT_WIDTH_RATIO,
  AREA_SHADOW_COLOR,
  BACKGROUND_COLOR,
  DEBUG_LAYER_ALPHA,
} from '../core/constants';
import type { AreaSize } from '../core/types';
import { ShapeModel } from '../models/ShapeModel';
import { ShapeView } from './ShapeView';

export class GameView {
  private readonly host: HTMLElement;
  private readonly arenaHost: HTMLElement;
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
  private areaSize: AreaSize = { width: AREA_MAX_WIDTH, height: AREA_MAX_HEIGHT };

  public constructor(host: HTMLElement) {
    this.host = host;
    const stageHost = host.closest<HTMLElement>('[data-role="canvas-stage"]') ?? host;

    this.arenaHost = host.closest<HTMLElement>('[data-role="canvas-arena"]') ?? stageHost;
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
    this.app.renderer.background.color = BACKGROUND_COLOR;

    this.resizeObserver.observe(this.arenaHost);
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
    const availableWidth = Math.max(this.arenaHost.clientWidth, 1);
    const availableHeight = Math.max(this.arenaHost.clientHeight, 1);
    const maxContentWidth = Math.max(availableWidth - AREA_FRAME_PADDING * 2, 1);
    const maxContentHeight = Math.max(availableHeight - AREA_FRAME_PADDING * 2, 1);
    const areaWidth = clamp(
      Math.floor(
        Math.min(
          maxContentWidth * AREA_PARENT_WIDTH_RATIO,
          maxContentWidth,
          maxContentHeight * AREA_ASPECT_RATIO,
          AREA_MAX_WIDTH,
          AREA_MAX_HEIGHT * AREA_ASPECT_RATIO,
        ),
      ),
      1,
      AREA_MAX_WIDTH,
    );
    const areaHeight = clamp(Math.floor(areaWidth / AREA_ASPECT_RATIO), 1, AREA_MAX_HEIGHT);

    this.areaSize = { width: areaWidth, height: areaHeight };

    this.arenaHost.style.setProperty('--play-area-width', `${areaWidth}px`);
    this.arenaHost.style.setProperty('--play-area-height', `${areaHeight}px`);
    this.arenaHost.style.setProperty('--play-stage-width', `${areaWidth + AREA_FRAME_PADDING * 2}px`);
    this.arenaHost.style.setProperty('--play-stage-height', `${areaHeight + AREA_FRAME_PADDING * 2}px`);
    this.arenaHost.style.setProperty('--play-stage-padding', `${AREA_FRAME_PADDING}px`);

    this.app.renderer.resize(areaWidth, areaHeight);
    this.stageRoot.position.set(0, 0);
    this.drawArea();
  }

  private drawArea(): void {
    const { width, height } = this.areaSize;

    this.areaShadow
      .clear()
      .rect(0, 0, width, height)
      .stroke({ color: AREA_SHADOW_COLOR, width: 1, alpha: 0.2 });

    this.areaGraphic
      .clear()
      .rect(0, 0, width, height)
      .fill({ color: AREA_FILL_COLOR, alpha: 1 })
      .stroke({ color: AREA_BORDER_COLOR, width: 3, alpha: 0.95 });

    this.areaMask.clear().rect(0, 0, width, height).fill(0xffffff);

    this.backgroundLayer.eventMode = 'passive';
    this.backgroundLayer.hitArea = new Rectangle(0, 0, width, height);
    this.shapesLayer.hitArea = new Rectangle(0, 0, width, height);
  }
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
