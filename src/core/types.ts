export type ShapeKind =
  | 'triangle'
  | 'rectangle'
  | 'pentagon'
  | 'hexagon'
  | 'circle'
  | 'ellipse'
  | 'irregular';

export interface Point2D {
  x: number;
  y: number;
}

export interface BoundsData {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
}

export interface ShapeDescriptorBase {
  kind: ShapeKind;
  color: number;
  area: number;
  bounds: BoundsData;
}

export interface PolygonShapeDescriptor extends ShapeDescriptorBase {
  renderType: 'polygon';
  points: Point2D[];
}

export interface CircleShapeDescriptor extends ShapeDescriptorBase {
  renderType: 'circle';
  radius: number;
}

export interface EllipseShapeDescriptor extends ShapeDescriptorBase {
  renderType: 'ellipse';
  radiusX: number;
  radiusY: number;
}

export type ShapeDescriptor =
  | PolygonShapeDescriptor
  | CircleShapeDescriptor
  | EllipseShapeDescriptor;

export interface AreaSize {
  width: number;
  height: number;
}

export interface VisibleMetrics {
  visibleCount: number;
  totalVisibleArea: number;
}

export interface SpawnConfig {
  areaWidth: number;
}
