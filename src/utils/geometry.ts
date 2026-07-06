import {
  IRREGULAR_MAX_POINTS,
  IRREGULAR_MIN_POINTS,
  SHAPE_MAX_SIZE,
  SHAPE_MIN_SIZE,
  SHAPE_SPAWN_MARGIN,
} from '../core/constants';
import type {
  BoundsData,
  CircleShapeDescriptor,
  EllipseShapeDescriptor,
  Point2D,
  PolygonShapeDescriptor,
  ShapeDescriptor,
  ShapeKind,
} from '../core/types';
import { pickRandom, randomBetween, randomColor, randomInt } from './random';

const POLYGON_KINDS: readonly ShapeKind[] = ['triangle', 'rectangle', 'pentagon', 'hexagon'];
const ALL_KINDS: readonly ShapeKind[] = [...POLYGON_KINDS, 'circle', 'ellipse', 'irregular'];

export const createRandomShapeDescriptor = (): ShapeDescriptor => {
  const kind = pickRandom(ALL_KINDS);

  return createShapeDescriptor(kind);
};

export const createShapeDescriptor = (kind: ShapeKind): ShapeDescriptor => {
  const color = randomColor();

  switch (kind) {
    case 'circle':
      return createCircleDescriptor(color);
    case 'ellipse':
      return createEllipseDescriptor(color);
    case 'irregular':
      return createIrregularDescriptor(color);
    default:
      return createRegularPolygonDescriptor(kind, color);
  }
};

export const createAutoSpawnPosition = (
  areaWidth: number,
  areaHeight: number,
  bounds: BoundsData,
): Point2D => {
  const topOffset = randomBetween(14, Math.min(SHAPE_SPAWN_MARGIN, Math.max(36, areaHeight * 0.16)));

  return {
    x: clampToRange(randomBetween(-bounds.minX, areaWidth - bounds.maxX), -bounds.minX, areaWidth - bounds.maxX),
    y: -bounds.maxY - topOffset,
  };
};

export const clampShapePositionToArea = (
  position: Point2D,
  areaWidth: number,
  areaHeight: number,
  bounds: BoundsData,
): Point2D => ({
  x: clampToRange(position.x, -bounds.minX, areaWidth - bounds.maxX),
  y: clampToRange(position.y, -bounds.minY, areaHeight - bounds.maxY),
});

export const calculatePolygonArea = (points: readonly Point2D[]): number => {
  let total = 0;

  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];

    total += current.x * next.y - next.x * current.y;
  }

  return Math.abs(total) * 0.5;
};

export const calculateBounds = (points: readonly Point2D[]): BoundsData => {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const point of points) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }

  return {
    minX,
    maxX,
    minY,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
};

const createRegularPolygonDescriptor = (kind: ShapeKind, color: number): PolygonShapeDescriptor => {
  if (!POLYGON_KINDS.includes(kind)) {
    throw new Error(`Unsupported polygon kind: ${kind}`);
  }

  if (kind === 'rectangle') {
    const width = randomBetween(SHAPE_MIN_SIZE * 1.1, SHAPE_MAX_SIZE * 1.25);
    const height = randomBetween(SHAPE_MIN_SIZE, SHAPE_MAX_SIZE * 1.1);
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const points: Point2D[] = [
      { x: -halfWidth, y: -halfHeight },
      { x: halfWidth, y: -halfHeight },
      { x: halfWidth, y: halfHeight },
      { x: -halfWidth, y: halfHeight },
    ];

    return {
      kind,
      color,
      renderType: 'polygon',
      points,
      area: width * height,
      bounds: calculateBounds(points),
    };
  }

  const sides = getPolygonSides(kind);
  const radius = randomBetween(SHAPE_MIN_SIZE / 2, SHAPE_MAX_SIZE / 2);
  const rotation = randomBetween(-Math.PI / 6, Math.PI / 6);
  const points = createRegularPolygonPoints(sides, radius, rotation);

  return {
    kind,
    color,
    renderType: 'polygon',
    points,
    area: calculatePolygonArea(points),
    bounds: calculateBounds(points),
  };
};

const createCircleDescriptor = (color: number): CircleShapeDescriptor => {
  const radius = randomBetween(SHAPE_MIN_SIZE / 2, SHAPE_MAX_SIZE / 2);

  return {
    kind: 'circle',
    color,
    renderType: 'circle',
    radius,
    area: Math.PI * radius * radius,
    bounds: {
      minX: -radius,
      maxX: radius,
      minY: -radius,
      maxY: radius,
      width: radius * 2,
      height: radius * 2,
    },
  };
};

const createEllipseDescriptor = (color: number): EllipseShapeDescriptor => {
  const radiusX = randomBetween(SHAPE_MIN_SIZE / 2, SHAPE_MAX_SIZE / 1.8);
  const radiusY = randomBetween(SHAPE_MIN_SIZE / 2, SHAPE_MAX_SIZE / 2.2);

  return {
    kind: 'ellipse',
    color,
    renderType: 'ellipse',
    radiusX,
    radiusY,
    area: Math.PI * radiusX * radiusY,
    bounds: {
      minX: -radiusX,
      maxX: radiusX,
      minY: -radiusY,
      maxY: radiusY,
      width: radiusX * 2,
      height: radiusY * 2,
    },
  };
};

const createIrregularDescriptor = (color: number): PolygonShapeDescriptor => {
  const pointCount = randomInt(IRREGULAR_MIN_POINTS, IRREGULAR_MAX_POINTS);
  const baseRadius = randomBetween(SHAPE_MIN_SIZE / 2, SHAPE_MAX_SIZE / 2);
  const angleSteps = createNormalizedAngleSteps(pointCount);
  const angleOffset = randomBetween(0, Math.PI * 2);
  const stretchX = randomBetween(0.82, 1.18);
  const stretchY = randomBetween(0.8, 1.16);
  const points: Point2D[] = [];

  let angle = angleOffset;

  for (let index = 0; index < pointCount; index += 1) {
    const radius = baseRadius * randomBetween(0.58, 1.2);

    points.push({
      x: Math.cos(angle) * radius * stretchX,
      y: Math.sin(angle) * radius * stretchY,
    });

    angle += angleSteps[index];
  }

  return {
    kind: 'irregular',
    color,
    renderType: 'polygon',
    points,
    area: calculatePolygonArea(points),
    bounds: calculateBounds(points),
  };
};

const createRegularPolygonPoints = (
  sides: number,
  radius: number,
  rotation: number,
): Point2D[] => {
  const points: Point2D[] = [];

  for (let index = 0; index < sides; index += 1) {
    const angle = rotation + (Math.PI * 2 * index) / sides - Math.PI / 2;

    points.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    });
  }

  return points;
};

const getPolygonSides = (kind: ShapeKind): number => {
  switch (kind) {
    case 'triangle':
      return 3;
    case 'pentagon':
      return 5;
    case 'hexagon':
      return 6;
    default:
      return 4;
  }
};

const createNormalizedAngleSteps = (pointCount: number): number[] => {
  const weights: number[] = [];
  let weightSum = 0;

  for (let index = 0; index < pointCount; index += 1) {
    const weight = randomBetween(0.72, 1.3);

    weights.push(weight);
    weightSum += weight;
  }

  return weights.map((weight) => (weight / weightSum) * Math.PI * 2);
};

const clampToRange = (value: number, min: number, max: number): number => {
  if (min > max) {
    return (min + max) / 2;
  }

  return Math.min(max, Math.max(min, value));
};
