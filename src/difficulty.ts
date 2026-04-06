import { DIFFICULTY_INTERVAL_MAP, LEVEL_STEP_SCORE } from './constants';
import type { DifficultyLevel } from './types';

export function calcDifficulty(score: number): DifficultyLevel {
  const level = Math.floor(score / LEVEL_STEP_SCORE) + 1;
  return Math.min(5, level) as DifficultyLevel;
}

export function calcTickInterval(level: DifficultyLevel): number {
  return DIFFICULTY_INTERVAL_MAP[level];
}
