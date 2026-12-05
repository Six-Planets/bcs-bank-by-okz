import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'bbbokz-theme';

const listeners = new Set<() => void>();

function readTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

let current: ThemeMode = readTheme();

function writeDom(next: ThemeMode) {
  const root = document.documentElement;
  root.setAttribute('data-theme', next);
  root.classList.toggle('dark', next === 'dark');
  root.style.colorScheme = next;
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

/**
 * Smooth theme switch:
 *  - Where supported (Chrome/Edge/Android WebView 111+, Safari 18+), the browser takes one
 *    snapshot and cross-fades old → new on the GPU, while the toggle knob slides via its own
 *    view-transition-name. No per-element transitions, so no full-page repaint storm.
 *  - Elsewhere the switch is instant (transitions are suppressed for one frame).
 */
function commit(next: ThemeMode) {
  writeDom(next);
  listeners.forEach((l) => l());
}

function applyTheme(next: ThemeMode) {
  const root = document.documentElement;
  const doc = document as ViewTransitionDoc;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (!reduce && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(() => {
      flushSync(() => commit(next));
    });
  } else {
    root.classList.add('theme-switching');
    commit(next);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove('theme-switching'))
    );
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage write errors
  }
}

export function setTheme(next: ThemeMode) {
  if (next === current) return;
  current = next;
  applyTheme(next);
}

export function toggleTheme() {
  setTheme(current === 'dark' ? 'light' : 'dark');
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => current;
const getServerSnapshot = (): ThemeMode => 'dark';

export function useTheme(): ThemeMode {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
