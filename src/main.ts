import './style.css';
import { App } from './core/App';

const bootstrap = async (): Promise<void> => {
  const appRoot = document.querySelector<HTMLElement>('#app');

  if (!appRoot) {
    throw new Error('App root element "#app" was not found.');
  }

  const app = new App(appRoot);

  await app.init();
};

void bootstrap();
