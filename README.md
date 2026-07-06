# PIXI Shapes

`PIXI Shapes` is a small PixiJS test task project built with TypeScript and structured around MVC. The app renders a responsive falling-shapes scene, keeps HTML stats in sync with the Pixi state, and exposes live controls for spawn rate and gravity.

## Stack

- PixiJS 8
- TypeScript
- Vite
- HTML + CSS UI shell
- MVC + OOP structure

## Features

- Responsive Pixi generation area rendered inside a styled HTML layout
- Automatic random shape spawning above the top border
- Supported shapes: triangle, rectangle, pentagon, hexagon, circle, ellipse, irregular polygon
- Click inside the area to spawn a random shape at the pointer position
- Click a shape to remove only that shape
- Proper shape cleanup with `destroy()`
- Live HTML counters for visible shape count and total visible area
- Live controls for shapes-per-second and gravity
- Clean separation between state, rendering, and interaction logic

## Project Structure

```text
src/
  main.ts
  core/
    App.ts
    constants.ts
    types.ts
  models/
    GameStateModel.ts
    ShapeModel.ts
  views/
    GameView.ts
    ShapeView.ts
    UiView.ts
  controllers/
    GameController.ts
    InputController.ts
  utils/
    geometry.ts
    random.ts
```

## Getting Started

### Install

```bash
npm install
```

### Run in development

```bash
npm run dev
```

Vite will print the local development URL in the terminal, usually `http://localhost:5173`.

### Production build

```bash
npm run build
```

The compiled output is generated in `dist/`.

### Preview production build

```bash
npm run preview
```

## Deployment

This project is static and can be deployed to any static hosting provider:

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages

Typical deployment flow:

1. Run `npm run build`.
2. Upload the contents of `dist/` to your hosting provider.
3. If deploying to a subpath, configure the Vite `base` option before building.

## Architecture Notes

- `models/` contains shape data, physics-related state, spawn rate, gravity, and visible-metric calculations.
- `views/` contains Pixi rendering, shape graphics, stage layers, and HTML UI bindings.
- `controllers/` coordinates the ticker loop, spawning, pointer interactions, and control buttons.
- `utils/geometry.ts` handles area and polygon calculations, including the shoelace formula for polygon area.

## Screenshots

Add project screenshots here after running the app locally:

```text
docs/screenshots/
```

Suggested files:

- `docs/screenshots/main-scene.png`
- `docs/screenshots/mobile-layout.png`

Then reference them in this section, for example:

```md
![Main scene](docs/screenshots/main-scene.png)
![Mobile layout](docs/screenshots/mobile-layout.png)
```
