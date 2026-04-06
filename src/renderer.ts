import { COLORS, GRID_SIZE } from './constants';
import type { Direction, GameState, Point } from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;

  for (let x = 0; x <= width; x += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y <= height; y += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function toPixel(point: Point): { x: number; y: number } {
  return {
    x: point.x * GRID_SIZE,
    y: point.y * GRID_SIZE,
  };
}

function drawFood(ctx: CanvasRenderingContext2D, point: Point): void {
  const px = toPixel(point);
  const centerX = px.x + GRID_SIZE / 2;
  const centerY = px.y + GRID_SIZE / 2;
  const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 180);

  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.shadowColor = COLORS.food;
  ctx.shadowBlur = 10;
  ctx.fillStyle = COLORS.food;
  ctx.beginPath();
  ctx.arc(centerX, centerY, GRID_SIZE * 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fecaca';
  ctx.beginPath();
  ctx.arc(centerX - 2.5, centerY - 2.5, GRID_SIZE * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSnakeEyes(
  ctx: CanvasRenderingContext2D,
  headPixel: { x: number; y: number },
  direction: Direction,
): void {
  const cx = headPixel.x + GRID_SIZE / 2;
  const cy = headPixel.y + GRID_SIZE / 2;

  const eyeOffsetMap: Record<Direction, [Point, Point]> = {
    UP: [
      { x: -4, y: -3 },
      { x: 4, y: -3 },
    ],
    DOWN: [
      { x: -4, y: 3 },
      { x: 4, y: 3 },
    ],
    LEFT: [
      { x: -3, y: -4 },
      { x: -3, y: 4 },
    ],
    RIGHT: [
      { x: 3, y: -4 },
      { x: 3, y: 4 },
    ],
  };

  const pupilShiftMap: Record<Direction, Point> = {
    UP: { x: 0, y: -0.8 },
    DOWN: { x: 0, y: 0.8 },
    LEFT: { x: -0.8, y: 0 },
    RIGHT: { x: 0.8, y: 0 },
  };

  const eyes = eyeOffsetMap[direction];
  const pupilShift = pupilShiftMap[direction];

  ctx.fillStyle = '#f8fafc';
  for (const offset of eyes) {
    ctx.beginPath();
    ctx.arc(cx + offset.x, cy + offset.y, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(
      cx + offset.x + pupilShift.x,
      cy + offset.y + pupilShift.y,
      1,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
  }
}

function drawSnake(ctx: CanvasRenderingContext2D, body: Point[], direction: Direction): void {
  body.forEach((segment, index) => {
    const px = toPixel(segment);
    ctx.fillStyle = index === 0 ? COLORS.snakeHead : COLORS.snakeBody;
    drawRoundedRect(ctx, px.x + 2, px.y + 2, GRID_SIZE - 4, GRID_SIZE - 4, 5);
    ctx.fill();

    if (index === 0) {
      drawSnakeEyes(ctx, px, direction);
    }
  });
}

export function renderGame(ctx: CanvasRenderingContext2D, state: GameState): void {
  const width = state.gridCols * GRID_SIZE;
  const height = state.gridRows * GRID_SIZE;

  ctx.fillStyle = COLORS.board;
  ctx.fillRect(0, 0, width, height);

  drawGrid(ctx, width, height);
  drawFood(ctx, state.food.position);
  drawSnake(ctx, state.snake.body, state.snake.direction);
}
