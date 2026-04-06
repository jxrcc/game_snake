import { isSamePoint } from './snake';
import type { Point } from './types';

export function isOutOfBounds(head: Point, gridCols: number, gridRows: number): boolean {
  return head.x < 0 || head.y < 0 || head.x >= gridCols || head.y >= gridRows;
}

export function isBodyCollision(head: Point, body: Point[]): boolean {
  return body.some((segment) => isSamePoint(head, segment));
}

export function checkCollision(head: Point, body: Point[], gridCols: number, gridRows: number): boolean {
  return isOutOfBounds(head, gridCols, gridRows) || isBodyCollision(head, body);
}
