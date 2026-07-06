import { UI_VALUE_PRECISION } from '../core/constants';

type UiAction =
  | 'spawn-rate-decrease'
  | 'spawn-rate-increase'
  | 'gravity-decrease'
  | 'gravity-increase';

export class UiView {
  private readonly visibleCountValue: HTMLElement;
  private readonly visibleAreaValue: HTMLElement;
  private readonly spawnRateValue: HTMLOutputElement;
  private readonly gravityValue: HTMLOutputElement;
  private readonly buttons = new Map<UiAction, HTMLButtonElement>();

  public constructor(root: ParentNode) {
    this.visibleCountValue = this.getElement<HTMLElement>(root, '[data-role="visible-count"]');
    this.visibleAreaValue = this.getElement<HTMLElement>(root, '[data-role="visible-area"]');
    this.spawnRateValue = this.getElement<HTMLOutputElement>(root, '[data-role="spawn-rate"]');
    this.gravityValue = this.getElement<HTMLOutputElement>(root, '[data-role="gravity"]');

    this.buttons.set(
      'spawn-rate-decrease',
      this.getElement<HTMLButtonElement>(root, '[data-action="spawn-rate-decrease"]'),
    );
    this.buttons.set(
      'spawn-rate-increase',
      this.getElement<HTMLButtonElement>(root, '[data-action="spawn-rate-increase"]'),
    );
    this.buttons.set(
      'gravity-decrease',
      this.getElement<HTMLButtonElement>(root, '[data-action="gravity-decrease"]'),
    );
    this.buttons.set(
      'gravity-increase',
      this.getElement<HTMLButtonElement>(root, '[data-action="gravity-increase"]'),
    );
  }

  public updateVisibleMetrics(shapeCount: number, totalArea: number): void {
    this.visibleCountValue.textContent = String(shapeCount);
    this.visibleAreaValue.textContent = `${Math.round(totalArea).toLocaleString()} px^2`;
  }

  public updateSpawnRate(value: number): void {
    this.spawnRateValue.value = formatDecimal(value);
    this.spawnRateValue.textContent = formatDecimal(value);
  }

  public updateGravity(value: number): void {
    this.gravityValue.value = `${Math.round(value)}`;
    this.gravityValue.textContent = `${Math.round(value)}`;
  }

  public bindAction(action: UiAction, callback: () => void): void {
    const button = this.buttons.get(action);

    if (!button) {
      return;
    }

    button.addEventListener('click', callback);
  }

  private getElement<T extends Element>(root: ParentNode, selector: string): T {
    const element = root.querySelector<T>(selector);

    if (!element) {
      throw new Error(`UI element "${selector}" was not found.`);
    }

    return element;
  }
}

const formatDecimal = (value: number): string => value.toFixed(UI_VALUE_PRECISION);
