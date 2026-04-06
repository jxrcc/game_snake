import { isSamePoint } from './snake';
import type { Point } from './types';

export function generateFood(gridCols: number, gridRows: number, snakeBody: Point[]): Point | null {
  const maxCells = gridCols * gridRows;
  if (snakeBody.length >= maxCells) {
    return null;
  }

  const occupied = new Set(snakeBody.map((p) => `${p.x},${p.y}`));
  const available: Point[] = [];

  for (let y = 0; y < gridRows; y += 1) {
    for (let x = 0; x < gridCols; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        available.push({ x, y });
      }
    }
  }

  const randomIndex = Math.floor(Math.random() * available.length);
  return available[randomIndex] ?? null;
}

export function isFoodEaten(head: Point, food: Point): boolean {
  return isSamePoint(head, food);
}
