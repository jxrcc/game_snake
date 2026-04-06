import type { GamePhase, GameState } from './types';

export interface HudElements {
  scoreValue: HTMLElement;
  highScoreValue: HTMLElement;
  levelValue: HTMLElement;
  statusValue: HTMLElement;
  pauseButton: HTMLButtonElement;
}

function getPhaseText(phase: GamePhase): string {
  if (phase === 'IDLE') {
    return '待开始';
  }
  if (phase === 'RUNNING') {
    return '进行中';
  }
  if (phase === 'PAUSED') {
    return '已暂停';
  }
  return '已结束';
}

export function createHud(root: ParentNode): HudElements {
  const scoreValue = root.querySelector<HTMLElement>('#score-value');
  const highScoreValue = root.querySelector<HTMLElement>('#high-score-value');
  const levelValue = root.querySelector<HTMLElement>('#level-value');
  const statusValue = root.querySelector<HTMLElement>('#status-value');
  const pauseButton = root.querySelector<HTMLButtonElement>('#pause-btn');

  if (!scoreValue || !highScoreValue || !levelValue || !statusValue || !pauseButton) {
    throw new Error('HUD elements not found');
  }

  return {
    scoreValue,
    highScoreValue,
    levelValue,
    statusValue,
    pauseButton,
  };
}

export function updateHud(hud: HudElements, state: GameState): void {
  hud.scoreValue.textContent = String(state.score);
  hud.highScoreValue.textContent = String(state.highScore);
  hud.levelValue.textContent = String(state.difficultyLevel);
  hud.statusValue.textContent = getPhaseText(state.phase);
  hud.pauseButton.textContent = state.phase === 'PAUSED' ? '继续' : '暂停';
}
