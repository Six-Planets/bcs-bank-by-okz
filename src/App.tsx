import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BottomFloatingNav, NavDestination } from './components/layout/BottomFloatingNav';
import { MotionBackdrop } from './components/common/MotionBackdrop';
import { UpdateBanner } from './components/common/UpdateBanner';
import type { ActiveView } from './components/screens/DestinationViews';
import { LoginScreen } from './components/screens/LoginScreen';
import {
  AuthUser,
  consumeAuthRedirectHash,
  getStoredUser,
  logoutUser,
  subscribeUser
} from './auth';
import { flushAttempts } from './lib/api';
import { APP_VERSION_LABEL } from './lib/updater';
import { getActiveView, goBack, navigate, useActiveView } from './router';
import { prefetchBCSQuestionBank } from './data/questionBank';

declare global {
  interface Window {
    __ozHandleHardwareBack?: () => void;
    OZNative?: {
      exitApp: () => void;
    };
  }
}

const HomeScreen = lazy(() =>
  import('./components/screens/HomeScreen').then((m) => ({ default: m.HomeScreen }))
);
const DestinationView = lazy(() =>
  import('./components/screens/DestinationViews').then((m) => ({ default: m.DestinationView }))
);

/**
 * BCS Bank by OKZ (BBBOKZ) App Shell
 * Full BCS-Monster-style Auth + Living 3D Sanctuary Backdrop + In-App Updater + Version Tag on every page.
 */
export function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getStoredUser());
  const [showQuitModal, setShowQuitModal] = useState(false);
  const view = useActiveView();
  const isHome = view === 'home';
  const homeScroll = useRef(0);
  const prevView = useRef<ActiveView>(view);
  const quitModalOpenRef = useRef(false);
  quitModalOpenRef.current = showQuitModal;

  useEffect(() => {
    window.__ozHandleHardwareBack = () => {
      if (quitModalOpenRef.current) {
        setShowQuitModal(false);
        return;
      }
      if (!getStoredUser()) {
        setShowQuitModal(true);
        return;
      }
      const movedBack = goBack();
      if (!movedBack) {
        setShowQuitModal(true);
      }
    };
    return () => {
      delete window.__ozHandleHardwareBack;
    };
  }, []);

  useEffect(() => {
    const unsub = subscribeUser(setCurrentUser);
    const checkHash = () => {
      void consumeAuthRedirectHash().then((kind) => {
        if (kind === 'recovery') navigate('settings');
      });
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => {
      unsub();
      window.removeEventListener('hashchange', checkHash);
    };
  }, []);

  useEffect(() => {
    if (currentUser && !currentUser.isGuest) void flushAttempts();
  }, [currentUser]);

  // Idle-prefetch the 5,655-question classified bank once signed in so Topic Master, Mock Test & Question Bank open instantly.
  useEffect(() => {
    if (!currentUser) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(() => prefetchBCSQuestionBank(), { timeout: 2200 });
    } else {
      const t = window.setTimeout(() => prefetchBCSQuestionBank(), 900);
      return () => window.clearTimeout(t);
    }
  }, [currentUser]);

  useEffect(() => {
    const onScroll = () => {
      if (getActiveView() === 'home') homeScroll.current = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    if (prevView.current === view) return;
    prevView.current = view;
    window.scrollTo({
      top: view === 'home' ? homeScroll.current : 0,
      behavior: 'instant' as ScrollBehavior
    });
  }, [view]);

  const handleOpenDestination = useCallback((dest: ActiveView) => navigate(dest), []);
  const handleBackHome = useCallback(() => {
    if (!goBack()) navigate('home');
  }, []);
  const handleConfirmQuit = useCallback(() => {
    setShowQuitModal(false);
    if (window.OZNative && typeof window.OZNative.exitApp === 'function') {
      window.OZNative.exitApp();
    } else {
      window.close();
    }
  }, []);
  const handleLogout = useCallback(() => {
    logoutUser();
    setCurrentUser(null);
    navigate('home');
  }, []);

  const handleSelectBottomNav = useCallback((dest: NavDestination) => {
    if (dest === 'arena') {
      navigate('home');
    } else {
      navigate(getActiveView() === dest ? 'home' : dest);
    }
  }, []);

  if (!currentUser) {
    return (
      <>
        <LoginScreen onLoginSuccess={setCurrentUser} />
        <UpdateBanner />
      </>
    );
  }

  const activeNav: NavDestination =
    view === 'progress' || view === 'profile' || view === 'settings' || view === 'leaderboard'
      ? view
      : 'arena';

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col justify-between">
      <MotionBackdrop />

      <main className="relative z-10 flex-1 w-full">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center font-rounded font-bold text-sm theme-text-secondary">
              Loading OZ&apos;s BCS Bank...
            </div>
          }
        >
          <div className={isHome ? 'screen-enter' : 'screen-hidden'}>
            <HomeScreen onOpen={handleOpenDestination} />
          </div>

          {!isHome && (
            <div key={view} className="screen-enter">
              <DestinationView
                view={view}
                onBackHome={handleBackHome}
                currentUser={currentUser}
                onLogout={handleLogout}
              />
            </div>
          )}
        </Suspense>
      </main>

      {/* Subtle small-font version & build tag on EVERY page (Homepage + every subpage + APK) */}
      <footer
        className={`relative z-10 w-full text-center font-rounded text-[10px] tracking-wide theme-text-muted/85 select-none ${
          isHome ? 'pb-24 sm:pb-28 -mt-20 sm:-mt-24 pointer-events-none' : 'pb-5 pt-1'
        }`}
      >
        OZ&apos;s BCS Bank {APP_VERSION_LABEL} · Obide Zihad
      </footer>

      {isHome && (
        <BottomFloatingNav activeNav={activeNav} onSelectNav={handleSelectBottomNav} />
      )}

      <UpdateBanner />

      {showQuitModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quit-dialog-title"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 px-5"
          onClick={() => setShowQuitModal(false)}
        >
          <div
            className="w-full max-w-xs rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-white/15 shadow-2xl p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h2
                id="quit-dialog-title"
                className="font-rounded font-extrabold text-lg theme-text-primary"
              >
                Do you want to quit?
              </h2>
              <p className="font-bangla text-xs sm:text-sm theme-text-secondary">
                আপনি কি OZ&apos;s BCS Bank অ্যাপ থেকে বের হতে চান?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowQuitModal(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-300/70 dark:border-white/15 font-rounded font-bold text-sm theme-text-primary active:scale-95 transition-transform cursor-pointer"
              >
                No
              </button>
              <button
                type="button"
                onClick={handleConfirmQuit}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 text-white font-rounded font-bold text-sm shadow-md active:scale-95 transition-transform cursor-pointer"
              >
                Yes, Quit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
