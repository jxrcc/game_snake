import './style.css';

import { GameAudio, type AudioPreset } from './audio';
import { GRID_COLS, GRID_ROWS, GRID_SIZE, SWIPE_THRESHOLD } from './constants';
import { SnakeGame } from './game';
import { createHud, updateHud } from './hud';
import { setupInput } from './input';
import { renderGame } from './renderer';
import type { GamePhase } from './types';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('App root not found');
}

app.innerHTML = `
  <main class="game-shell">
    <header class="hud-bar">
      <div>分数: <strong id="score-value">0</strong></div>
      <div>最高分: <strong id="high-score-value">0</strong></div>
      <div>难度: <strong id="level-value">1</strong></div>
      <div>状态: <strong id="status-value">待开始</strong></div>
    </header>

    <section class="board-wrapper">
      <canvas id="game-canvas"></canvas>
      <div id="overlay" class="overlay">按方向键 / WASD 开始</div>
    </section>

    <section id="controls" class="touch-controls" aria-label="方向键">
      <button type="button" data-dir="UP" aria-label="向上">↑</button>
      <button type="button" data-dir="LEFT" aria-label="向左">←</button>
      <button type="button" data-dir="DOWN" aria-label="向下">↓</button>
      <button type="button" data-dir="RIGHT" aria-label="向右">→</button>
    </section>

    <section class="actions">
      <button id="start-btn" type="button">开始</button>
      <button id="pause-btn" type="button">暂停</button>
      <button id="restart-btn" type="button">重开</button>
      <button id="mute-btn" type="button">静音：关</button>
      <button id="audio-style-btn" type="button">音色：复古</button>
    </section>

    <p class="tips">操作：方向键/WASD 移动，空格暂停，R 重开。</p>
  </main>
`;

const canvas = app.querySelector<HTMLCanvasElement>('#game-canvas');
const overlay = app.querySelector<HTMLElement>('#overlay');
const controls = app.querySelector<HTMLElement>('#controls');
const startBtn = app.querySelector<HTMLButtonElement>('#start-btn');
const pauseBtn = app.querySelector<HTMLButtonElement>('#pause-btn');
const restartBtn = app.querySelector<HTMLButtonElement>('#restart-btn');
const muteBtn = app.querySelector<HTMLButtonElement>('#mute-btn');
const audioStyleBtn = app.querySelector<HTMLButtonElement>('#audio-style-btn');

if (
  !canvas ||
  !overlay ||
  !controls ||
  !startBtn ||
  !pauseBtn ||
  !restartBtn ||
  !muteBtn ||
  !audioStyleBtn
) {
  throw new Error('Required elements not found');
}

canvas.width = GRID_COLS * GRID_SIZE;
canvas.height = GRID_ROWS * GRID_SIZE;

const ctx = canvas.getContext('2d');
if (!ctx) {
  throw new Error('2d context not available');
}

const hud = createHud(app);
const audio = new GameAudio();
const audioPresetOrder: AudioPreset[] = ['retro', 'soft', 'fast'];
const audioPresetText: Record<AudioPreset, string> = {
  retro: '复古',
  soft: '柔和',
  fast: '快速',
};
let prevPhase: GamePhase = 'IDLE';
let prevScore = 0;

const game = new SnakeGame({
  onStateChange: (state) => {
    renderGame(ctx, state);
    updateHud(hud, state);

    if (state.phase === 'RUNNING' && state.countdownMs > 0) {
      overlay.textContent = String(Math.ceil(state.countdownMs / 1000));
      overlay.classList.remove('end-shake');
      overlay.classList.add('show', 'countdown');
    } else if (state.phase === 'IDLE') {
      overlay.textContent = '按方向键 / WASD 开始';
      overlay.classList.remove('countdown', 'end-shake');
      overlay.classList.add('show');
    } else if (state.phase === 'PAUSED') {
      overlay.textContent = '已暂停（空格继续）';
      overlay.classList.remove('countdown', 'end-shake');
      overlay.classList.add('show');
    } else if (state.phase === 'OVER') {
      overlay.textContent = `游戏结束，得分 ${state.score}（按 R 或重开）`;
      overlay.classList.remove('countdown', 'end-shake');
      void overlay.offsetWidth;
      overlay.classList.add('show', 'end-shake');
    } else {
      overlay.classList.remove('show', 'countdown', 'end-shake');
    }

    if (state.score > prevScore) {
      audio.playFood();
    }

    if (prevPhase !== state.phase) {
      if (state.phase === 'RUNNING') {
        if (prevPhase === 'PAUSED') {
          audio.playResume();
        } else {
          audio.playStart();
        }
        if (!audio.isMuted()) {
          audio.startBgm();
        }
      } else if (state.phase === 'PAUSED') {
        audio.playPause();
        audio.stopBgm();
      } else if (state.phase === 'OVER') {
        audio.playGameOver();
        audio.stopBgm();
      } else {
        audio.stopBgm();
      }
    } else if (state.phase !== 'RUNNING') {
      audio.stopBgm();
    }

    prevPhase = state.phase;
    prevScore = state.score;
  },
});

const cleanupInput = setupInput({
  keyboardTarget: window,
  swipeTarget: canvas,
  buttonsRoot: controls,
  swipeThreshold: SWIPE_THRESHOLD,
  handlers: {
    onDirection: (direction) => {
      audio.unlock();
      game.setDirection(direction);
    },
    onTogglePause: () => {
      audio.unlock();
      const phase = game.getState().phase;
      if (phase === 'IDLE') {
        game.start();
        return;
      }
      game.togglePause();
    },
    onRestart: () => {
      audio.unlock();
      game.restart();
    },
    onStart: () => {
      audio.unlock();
      game.start();
    },
  },
});

startBtn.addEventListener('click', () => {
  audio.unlock();
  game.start();
});

pauseBtn.addEventListener('click', () => {
  audio.unlock();
  const phase = game.getState().phase;
  if (phase === 'IDLE') {
    game.start();
    return;
  }
  game.togglePause();
});

restartBtn.addEventListener('click', () => {
  audio.unlock();
  game.restart();
});

muteBtn.addEventListener('click', () => {
  audio.unlock();
  const muted = audio.toggleMute();
  muteBtn.textContent = muted ? '静音：开' : '静音：关';

  if (muted) {
    audio.stopBgm();
    return;
  }

  if (game.getState().phase === 'RUNNING') {
    audio.startBgm();
  }
});

audioStyleBtn.addEventListener('click', () => {
  audio.unlock();
  const current = audio.getPreset();
  const currentIndex = audioPresetOrder.indexOf(current);
  const nextIndex = (currentIndex + 1) % audioPresetOrder.length;
  const nextPreset = audioPresetOrder[nextIndex] ?? 'retro';
  const appliedPreset = audio.setPreset(nextPreset);
  audioStyleBtn.textContent = `音色：${audioPresetText[appliedPreset]}`;
});

window.addEventListener('beforeunload', () => {
  cleanupInput();
  audio.destroy();
  game.destroy();
});
