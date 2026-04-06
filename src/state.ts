import {
  DIFFICULTY_INTERVAL_MAP,
  GRID_COLS,
  GRID_ROWS,
  HIGH_SCORE_KEY,
} from './constants';
import { generateFood } from './food';
import type { GameState, Point, Snake } from './types';

function readHighScore(): number {
  const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
  const score = Number(raw);
  return Number.isFinite(score) && score > 0 ? score : 0;
}

function createInitialSnake(gridCols: number, _gridRows: number): Snake {
  const centerX = Math.floor(gridCols / 2);
  const centerY = Math.floor(_gridRows / 2);
  return {
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    body: [
      { x: centerX, y: centerY },
      { x: centerX - 1, y: centerY },
      { x: centerX - 2, y: centerY },
    ],
  };
}

export function createInitialState(gridCols = GRID_COLS, gridRows = GRID_ROWS): GameState {
  const snake = createInitialSnake(gridCols, gridRows);
  const foodPosition = generateFood(gridCols, gridRows, snake.body) ?? { x: 2, y: 2 };

  return {
    phase: 'IDLE',
    snake,
    food: { position: foodPosition },
    score: 0,
    highScore: readHighScore(),
    difficultyLevel: 1,
    tickInterval: DIFFICULTY_INTERVAL_MAP[1],
    gridCols,
    gridRows,
    countdownMs: 0,
  };
}

export function resetState(state: GameState): GameState {
  const next = createInitialState(state.gridCols, state.gridRows);
  return {
    ...next,
    highScore: Math.max(state.highScore, next.highScore),
  };
}

export function persistHighScore(score: number): void {
  window.localStorage.setItem(HIGH_SCORE_KEY, String(score));
}

export function updateHighScore(state: GameState): void {
  if (state.score > state.highScore) {
    state.highScore = state.score;
    persistHighScore(state.highScore);
  }
}

export function updateFood(state: GameState, foodPosition: Point): void {
  state.food.position = foodPosition;
}
