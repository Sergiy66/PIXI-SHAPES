import { GameController } from './GameController';
import { GameStateModel } from '../models/GameStateModel';
import { GameView } from '../views/GameView';
import { UiView } from '../views/UiView';

export class InputController {
  private readonly gameState: GameStateModel;
  private readonly gameView: GameView;
  private readonly uiView: UiView;
  private readonly gameController: GameController;

  public constructor(
    gameState: GameStateModel,
    gameView: GameView,
    uiView: UiView,
    gameController: GameController,
  ) {
    this.gameState = gameState;
    this.gameView = gameView;
    this.uiView = uiView;
    this.gameController = gameController;
  }

  public bind(): void {
    this.gameView.bindAreaPointerDown((x, y) => {
      const areaSize = this.gameView.getAreaSize();

      if (x < 0 || y < 0 || x > areaSize.width || y > areaSize.height) {
        return;
      }

      this.gameController.spawnRandomShapeAt(x, y);
    });

    this.gameView.bindShapePointerDown((shapeId) => {
      if (!this.gameState.getShape(shapeId)) {
        return;
      }

      this.gameController.removeShape(shapeId);
    });

    this.uiView.bindAction('spawn-rate-decrease', () => {
      this.gameController.decreaseSpawnRate();
    });
    this.uiView.bindAction('spawn-rate-increase', () => {
      this.gameController.increaseSpawnRate();
    });
    this.uiView.bindAction('gravity-decrease', () => {
      this.gameController.decreaseGravity();
    });
    this.uiView.bindAction('gravity-increase', () => {
      this.gameController.increaseGravity();
    });
  }
}
