import type { Direction, Point, Snake } from './types';

const DIRECTION_VECTOR: Record<Direction, Point> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

export function calcNextHead(snake: Snake): Point {
  const head = snake.body[0];
  const vector = DIRECTION_VECTOR[snake.direction];
  return {
    x: head.x + vector.x,
    y: head.y + vector.y,
  };
}

export function canTurn(current: Direction, next: Direction): boolean {
  return OPPOSITE_DIRECTION[current] !== next;
}

export function queueDirection(snake: Snake, nextDirection: Direction): void {
  if (canTurn(snake.direction, nextDirection)) {
    snake.nextDirection = nextDirection;
  }
}

export function isSamePoint(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}
