import type { Direction } from './types';

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'UP',
  ArrowDown: 'DOWN',
  ArrowLeft: 'LEFT',
  ArrowRight: 'RIGHT',
  KeyW: 'UP',
  KeyS: 'DOWN',
  KeyA: 'LEFT',
  KeyD: 'RIGHT',
};

interface InputHandlers {
  onDirection: (direction: Direction) => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onStart: () => void;
}

interface InputOptions {
  keyboardTarget: Window;
  swipeTarget: HTMLElement;
  buttonsRoot: HTMLElement;
  handlers: InputHandlers;
  swipeThreshold: number;
}

function isDirection(value: string): value is Direction {
  return value === 'UP' || value === 'DOWN' || value === 'LEFT' || value === 'RIGHT';
}

export function setupInput(options: InputOptions): () => void {
  const { keyboardTarget, swipeTarget, buttonsRoot, handlers, swipeThreshold } = options;

  let startX = 0;
  let startY = 0;

  const onKeyDown = (event: KeyboardEvent): void => {
    const mapped = KEY_TO_DIRECTION[event.code];
    if (mapped) {
      event.preventDefault();
      handlers.onDirection(mapped);
      handlers.onStart();
      return;
    }

    if (event.code === 'Space') {
      event.preventDefault();
      handlers.onTogglePause();
      return;
    }

    if (event.code === 'KeyR') {
      event.preventDefault();
      handlers.onRestart();
      return;
    }

    if (event.code === 'Enter') {
      event.preventDefault();
      handlers.onStart();
    }
  };

  const onTouchStart = (event: TouchEvent): void => {
    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }
    startX = touch.clientX;
    startY = touch.clientY;
  };

  const onTouchEnd = (event: TouchEvent): void => {
    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }

    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;

    if (Math.abs(dx) < swipeThreshold && Math.abs(dy) < swipeThreshold) {
      return;
    }

    let direction: Direction;
    if (Math.abs(dx) > Math.abs(dy)) {
      direction = dx > 0 ? 'RIGHT' : 'LEFT';
    } else {
      direction = dy > 0 ? 'DOWN' : 'UP';
    }

    handlers.onDirection(direction);
    handlers.onStart();
  };

  const onButtonsClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const button = target.closest<HTMLButtonElement>('button[data-dir]');
    if (!button) {
      return;
    }

    const dir = button.dataset.dir;
    if (!dir || !isDirection(dir)) {
      return;
    }

    handlers.onDirection(dir);
    handlers.onStart();
  };

  keyboardTarget.addEventListener('keydown', onKeyDown);
  swipeTarget.addEventListener('touchstart', onTouchStart, { passive: true });
  swipeTarget.addEventListener('touchend', onTouchEnd, { passive: true });
  buttonsRoot.addEventListener('click', onButtonsClick);

  return () => {
    keyboardTarget.removeEventListener('keydown', onKeyDown);
    swipeTarget.removeEventListener('touchstart', onTouchStart);
    swipeTarget.removeEventListener('touchend', onTouchEnd);
    buttonsRoot.removeEventListener('click', onButtonsClick);
  };
}
