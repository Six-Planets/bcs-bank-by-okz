import React from 'react';
import { useTheme, toggleTheme } from '../../theme';
import { ThemePicker } from './ThemePicker';

export type { ThemeMode } from '../../theme';

/**
 * Compact brand header: logo + "BCS Bank / by Obide Zihad" on the left,
 * Theme picker + Light/Dark switch on the right. Built to never overlap on
 * narrow phones (brand text truncates; controls keep a fixed size).
 */
const BrandingBarBase: React.FC = () => {
  const theme = useTheme();
  const isDark = theme === 'dark';

  return (
    <section
      aria-label="BCS Bank header"
      className="relative rounded-[1.5rem] sm:rounded-[1.9rem] section-card-branding px-3 py-2.5 sm:px-5 sm:py-3 overflow-hidden select-none"
    >
      <div className="pointer-events-none absolute -left-12 -top-12 w-40 h-40 rounded-full bg-gradient-to-br from-amber-400/20 via-emerald-400/10 to-transparent glow-orb" />

      <div className="relative z-10 flex items-center gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[0.85rem] bg-gradient-to-br from-amber-300 via-amber-500 to-violet-700 p-[1.5px] shadow-[0_6px_16px_-6px_rgba(245,158,11,0.6)] shrink-0">
            <img
              src="./icons/icon-192.png"
              alt=""
              width={44}
              height={44}
              className="w-full h-full rounded-[0.75rem] object-cover bg-slate-950"
            />
          </div>

          <div className="min-w-0 leading-none">
            <div className="font-royal font-extrabold text-[15px] sm:text-xl tracking-[0.06em] truncate bg-gradient-to-r from-amber-700 via-amber-600 to-indigo-700 dark:from-amber-200 dark:via-yellow-300 dark:to-amber-100 bg-clip-text text-transparent">
              BCS BANK
            </div>
            <div className="mt-1 text-[11px] sm:text-xs font-rounded font-semibold theme-text-muted truncate">
              by{' '}
              <span className="font-bold text-amber-700 dark:text-amber-300">Obide Zihad</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ThemePicker />

          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            onClick={toggleTheme}
            aria-label={isDark ? 'Dark mode on. Switch to light mode' : 'Light mode on. Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`theme-switch relative shrink-0 w-[52px] h-[30px] rounded-full border cursor-pointer select-none transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent after:absolute after:-inset-2 after:content-[''] ${
              isDark
                ? 'bg-indigo-950/90 border-indigo-400/40 shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]'
                : 'bg-amber-100 border-amber-400/50 shadow-[inset_0_1px_3px_rgba(0,0,0,0.12)]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`theme-toggle-thumb absolute top-[2px] left-[2px] w-6 h-6 rounded-full flex items-center justify-center ${
                isDark
                  ? 'translate-x-[22px] bg-gradient-to-br from-indigo-400 via-violet-500 to-purple-600 shadow-[0_2px_8px_rgba(99,102,241,0.6)]'
                  : 'translate-x-0 bg-gradient-to-br from-amber-300 via-orange-400 to-rose-400 shadow-[0_2px_6px_rgba(245,158,11,0.55)]'
              }`}
            >
              {isDark ? (
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-amber-100" fill="currentColor">
                  <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                >
                  <circle cx="12" cy="12" r="4" fill="currentColor" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              )}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};

export const BCSBankBrandingBar = React.memo(BrandingBarBase);
