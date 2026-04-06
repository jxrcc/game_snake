export type Point = { x: number; y: number };

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type GamePhase = 'IDLE' | 'RUNNING' | 'PAUSED' | 'OVER';

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export interface Snake {
  body: Point[];
  direction: Direction;
  nextDirection: Direction;
}

export interface Food {
  position: Point;
}

export interface GameState {
  phase: GamePhase;
  snake: Snake;
  food: Food;
  score: number;
  highScore: number;
  difficultyLevel: DifficultyLevel;
  tickInterval: number;
  gridCols: number;
  gridRows: number;
  countdownMs: number;
}
