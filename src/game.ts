import { SCORE_PER_FOOD } from './constants';
import { checkCollision } from './collision';
import { calcDifficulty, calcTickInterval } from './difficulty';
import { generateFood, isFoodEaten } from './food';
import { calcNextHead, queueDirection } from './snake';
import { createInitialState, resetState, updateFood, updateHighScore } from './state';
import type { Direction, GameState } from './types';

interface SnakeGameOptions {
  onStateChange: (state: GameState) => void;
}

export class SnakeGame {
  private state: GameState;

  private readonly onStateChange: (state: GameState) => void;

  private rafId = 0;

  private lastTickTime = 0;

  constructor(options: SnakeGameOptions) {
    this.state = createInitialState();
    this.onStateChange = options.onStateChange;

    this.emit();
    this.rafId = window.requestAnimationFrame(this.loop);
  }

  private emit(): void {
    this.onStateChange(this.state);
  }

  private readonly loop = (timestamp: number): void => {
    if (this.state.phase === 'RUNNING') {
      if (this.lastTickTime === 0) {
        this.lastTickTime = timestamp;
      }

      const elapsed = timestamp - this.lastTickTime;

      if (this.state.countdownMs > 0) {
        this.state.countdownMs = Math.max(0, this.state.countdownMs - elapsed);
        this.lastTickTime = timestamp;
        this.emit();
        this.rafId = window.requestAnimationFrame(this.loop);
        return;
      }

      if (elapsed >= this.state.tickInterval) {
        this.lastTickTime = timestamp;
        this.tick();
      }
    }

    this.rafId = window.requestAnimationFrame(this.loop);
  };

  private tick(): void {
    this.state.snake.direction = this.state.snake.nextDirection;
    const newHead = calcNextHead(this.state.snake);
    const ateFood = isFoodEaten(newHead, this.state.food.position);

    const bodyForCollision = ateFood
      ? this.state.snake.body
      : this.state.snake.body.slice(0, this.state.snake.body.length - 1);

    if (
      checkCollision(newHead, bodyForCollision, this.state.gridCols, this.state.gridRows)
    ) {
      this.state.phase = 'OVER';
      updateHighScore(this.state);
      this.emit();
      return;
    }

    this.state.snake.body.unshift(newHead);
    if (!ateFood) {
      this.state.snake.body.pop();
    } else {
      this.state.score += SCORE_PER_FOOD;
      const nextFood = generateFood(
        this.state.gridCols,
        this.state.gridRows,
        this.state.snake.body,
      );

      if (nextFood === null) {
        this.state.phase = 'OVER';
        updateHighScore(this.state);
        this.emit();
        return;
      }

      updateFood(this.state, nextFood);
      this.state.difficultyLevel = calcDifficulty(this.state.score);
      this.state.tickInterval = calcTickInterval(this.state.difficultyLevel);
      updateHighScore(this.state);
    }

    this.emit();
  }

  getState(): GameState {
    return this.state;
  }

  start(): void {
    if (this.state.phase === 'OVER') {
      this.restart();
      return;
    }

    if (this.state.phase === 'IDLE') {
      this.state.phase = 'RUNNING';
      this.state.countdownMs = 3000;
      this.lastTickTime = 0;
      this.emit();
      return;
    }

    if (this.state.phase === 'PAUSED') {
      this.togglePause();
    }
  }

  togglePause(): void {
    if (this.state.phase === 'RUNNING') {
      this.state.phase = 'PAUSED';
      this.emit();
      return;
    }

    if (this.state.phase === 'PAUSED') {
      this.state.phase = 'RUNNING';
      this.lastTickTime = 0;
      this.emit();
    }
  }

  restart(): void {
    this.state = resetState(this.state);
    this.state.phase = 'RUNNING';
    this.state.countdownMs = 3000;
    this.lastTickTime = 0;
    this.emit();
  }

  setDirection(direction: Direction): void {
    if (this.state.phase === 'OVER') {
      return;
    }
    queueDirection(this.state.snake, direction);
  }

  destroy(): void {
    window.cancelAnimationFrame(this.rafId);
  }
}
