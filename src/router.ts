import { useCallback, useSyncExternalStore } from 'react';
import type { ActiveView } from './components/screens/DestinationViews';

const HASH_BY_VIEW: Record<ActiveView, string> = {
  home: '#/',
  'topic-master': '#/topic-master',
  'mock-test': '#/mock-test',
  'question-bank': '#/question-bank',
  'study-materials': '#/study-materials',
  'bcs-updates': '#/bcs-updates',
  progress: '#/progress',
  profile: '#/profile',
  settings: '#/settings',
  leaderboard: '#/leaderboard'
};

const VIEW_BY_HASH = new Map<string, ActiveView>(
  (Object.keys(HASH_BY_VIEW) as ActiveView[]).map((v) => [HASH_BY_VIEW[v], v])
);

function viewFromLocation(): ActiveView {
  if (typeof window === 'undefined') return 'home';
  const rawHash = window.location.hash.replace(/\/+$/, '');
  const normalized = rawHash === '' || rawHash === '#' ? '#/' : rawHash;
  return VIEW_BY_HASH.get(normalized) ?? 'home';
}

const listeners = new Set<() => void>();
let currentView: ActiveView = viewFromLocation();
let viewStack: ActiveView[] = currentView === 'home' ? ['home'] : ['home', currentView];
let isInternalHashChange = false;

function emit() {
  const next = viewFromLocation();
  if (!isInternalHashChange && next !== currentView) {
    if (next === 'home') {
      viewStack = ['home'];
    } else if (viewStack.length >= 2 && viewStack[viewStack.length - 2] === next) {
      viewStack = viewStack.slice(0, -1);
    } else {
      viewStack = [...viewStack.slice(-24), next];
    }
  }
  currentView = next;
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', emit);
  window.addEventListener('popstate', emit);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function navigate(view: ActiveView) {
  if (view === currentView) return;
  if (view === 'home') {
    viewStack = ['home'];
  } else {
    viewStack = [...viewStack.slice(-24), view];
  }
  isInternalHashChange = true;
  window.location.hash = HASH_BY_VIEW[view];
  emit();
  isInternalHashChange = false;
}

/**
 * Navigates to the previous view in the in-app stack.
 * Returns true if navigation happened, or false if already at Home (triggering quit confirmation).
 */
export function goBack(): boolean {
  if (viewStack.length > 1) {
    viewStack = viewStack.slice(0, -1);
    const prev = viewStack[viewStack.length - 1] ?? 'home';
    isInternalHashChange = true;
    window.location.hash = HASH_BY_VIEW[prev];
    emit();
    isInternalHashChange = false;
    return true;
  }
  if (currentView !== 'home') {
    navigate('home');
    return true;
  }
  return false;
}

export function useActiveView(): ActiveView {
  return useSyncExternalStore(subscribe, () => currentView, () => 'home' as ActiveView);
}

export function useNavigate() {
  return useCallback((view: ActiveView) => navigate(view), []);
}

export const getActiveView = (): ActiveView => currentView;
