import { APP_TITLE } from './constants';
import { GameController } from '../controllers/GameController';
import { InputController } from '../controllers/InputController';
import { GameStateModel } from '../models/GameStateModel';
import { GameView } from '../views/GameView';
import { UiView } from '../views/UiView';

export class App {
  private readonly root: HTMLElement;

  public constructor(root: HTMLElement) {
    this.root = root;
  }

  public async init(): Promise<void> {
    this.root.innerHTML = `
      <div class="app-shell">
        <header class="top-panel">
          <div class="info-card">
            <span class="info-card__label">Visible Shapes</span>
            <strong class="info-card__value" data-role="visible-count">0</strong>
          </div>
          <div class="info-card">
            <span class="info-card__label">Visible Area</span>
            <strong class="info-card__value" data-role="visible-area">0 px^2</strong>
          </div>
        </header>

        <main class="stage-panel">
          <div class="stage-panel__header">
            <div>
              <h1>${APP_TITLE}</h1>
            </div>
            <p class="stage-panel__hint">
              Click inside the white area to spawn a shape. Click a shape to remove it.
            </p>
          </div>
          <div class="canvas-frame" data-role="canvas-arena">
            <div class="canvas-stage" data-role="canvas-stage">
              <div class="canvas-host" data-role="canvas-host"></div>
            </div>
          </div>
        </main>

        <footer class="controls-panel">
          <section class="control-group" aria-label="Shapes per second controls">
            <span class="control-group__label">Shapes / second</span>
            <div class="control-group__actions">
              <button type="button" class="control-button" data-action="spawn-rate-decrease">-</button>
              <output class="control-value" data-role="spawn-rate">0</output>
              <button type="button" class="control-button" data-action="spawn-rate-increase">+</button>
            </div>
          </section>

          <section class="control-group" aria-label="Gravity controls">
            <span class="control-group__label">Gravity</span>
            <div class="control-group__actions">
              <button type="button" class="control-button" data-action="gravity-decrease">-</button>
              <output class="control-value" data-role="gravity">0</output>
              <button type="button" class="control-button" data-action="gravity-increase">+</button>
            </div>
          </section>
        </footer>
      </div>
    `;

    const canvasHost = this.root.querySelector<HTMLElement>('[data-role="canvas-host"]');

    if (!canvasHost) {
      throw new Error('Canvas host element was not found.');
    }

    const uiView = new UiView(this.root);
    const gameState = new GameStateModel();
    const gameView = new GameView(canvasHost);

    await gameView.init();

    const gameController = new GameController(gameState, gameView, uiView);
    const inputController = new InputController(gameState, gameView, uiView, gameController);

    inputController.bind();
    gameController.start();
  }
}
