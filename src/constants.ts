export const GRID_SIZE = 20;
export const GRID_COLS = 30;
export const GRID_ROWS = 20;

export const DIFFICULTY_INTERVAL_MAP = {
  1: 200,
  2: 160,
  3: 130,
  4: 100,
  5: 80,
} as const;

export const SCORE_PER_FOOD = 10;
export const LEVEL_STEP_SCORE = 50;

export const HIGH_SCORE_KEY = 'snake_high_score';

export const SWIPE_THRESHOLD = 20;

export const COLORS = {
  board: '#0f172a',
  grid: '#1e293b',
  snakeHead: '#22c55e',
  snakeBody: '#16a34a',
  food: '#ef4444',
  text: '#e2e8f0',
  accent: '#38bdf8',
} as const;
