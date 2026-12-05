import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Palette } from 'lucide-react';
import { useBackdrop, setBackdropScene, type BackdropScene } from '../../backdrop';

interface SceneInfo {
  id: BackdropScene;
  name: string;
  hint: string;
  swatch: string; // CSS gradient preview of the scene's palette
}

const SCENES: SceneInfo[] = [
  {
    id: 'emerald-sanctuary',
    name: 'Pond Sanctuary',
    hint: 'Emerald lake & fireflies',
    swatch: 'linear-gradient(135deg,#065f46 0%,#10b981 45%,#fbbf24 100%)'
  },
  {
    id: 'royal-observatory',
    name: 'Observatory',
    hint: 'Indigo night sky & gold',
    swatch: 'linear-gradient(135deg,#1e1b4b 0%,#6366f1 50%,#f59e0b 100%)'
  },
  {
    id: 'royal-aurora',
    name: 'Silk Aurora',
    hint: 'Pink–violet aurora glow',
    swatch: 'linear-gradient(135deg,#7c3aed 0%,#ec4899 50%,#22d3ee 100%)'
  },
  {
    id: 'calm-minimal',
    name: 'Minimal',
    hint: 'Calm, distraction-free',
    swatch: 'linear-gradient(135deg,#334155 0%,#94a3b8 55%,#e2e8f0 100%)'
  }
];

const CUSTOM: SceneInfo = {
  id: 'custom-video',
  name: 'Custom 4K',
  hint: 'Your own video/image',
  swatch: 'conic-gradient(from 90deg,#f43f5e,#f59e0b,#10b981,#3b82f6,#a855f7,#f43f5e)'
};

/** Clear, labelled "Theme" button that opens a visual picker of background themes. */
export const ThemePicker: React.FC = () => {
  const backdrop = useBackdrop();
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });

  const current =
    SCENES.find((s) => s.id === backdrop.scene) ?? (backdrop.scene === 'custom-video' ? CUSTOM : SCENES[0]);
  const options = backdrop.scene === 'custom-video' ? [...SCENES, CUSTOM] : SCENES;

  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const place = () => {
      const r = btnRef.current!.getBoundingClientRect();
      setPos({ top: r.bottom + 8, right: Math.max(8, window.innerWidth - r.right) });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Change background theme. Current: ${current.name}`}
        title="Change background theme"
        className="theme-picker-btn group inline-flex items-center gap-1.5 sm:gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-full theme-subcard border border-violet-400/40 hover:border-violet-400/80 active:scale-95 transition-[transform,border-color] duration-150 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
      >
        <span
          className="relative w-[25px] h-[25px] sm:w-[29px] sm:h-[29px] rounded-full flex items-center justify-center shadow-[0_2px_8px_rgba(124,58,237,0.45)] ring-2 ring-white/70 dark:ring-white/25"
          style={{ background: current.swatch }}
        >
          <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" />
        </span>
        <span className="flex flex-col items-start leading-none">
          <span className="text-[11px] sm:text-xs font-rounded font-extrabold theme-text-primary">Theme</span>
          <span className="hidden sm:block text-[9px] font-rounded font-semibold theme-text-muted mt-0.5 max-w-[78px] truncate">
            {current.name}
          </span>
        </span>
        <ChevronDown
          className={`w-3 h-3 theme-text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            role="listbox"
            aria-label="Background themes"
            className="theme-picker-panel fixed z-[1000] w-[232px] p-2 rounded-2xl border border-white/15 bg-white/95 dark:bg-slate-900/95 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.55)]"
            style={{ top: pos.top, right: pos.right }}
          >
            <div className="px-2 pt-1 pb-2 flex items-center gap-1.5 text-[11px] font-rounded font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              <Palette className="w-3.5 h-3.5" /> Choose a theme
            </div>
            {options.map((s) => {
              const active = s.id === backdrop.scene;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    if (s.id !== 'custom-video') setBackdropScene(s.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-violet-500/15 ring-1 ring-violet-400/60'
                      : 'hover:bg-slate-500/10'
                  }`}
                >
                  <span
                    className="w-10 h-10 rounded-xl shrink-0 shadow-inner ring-1 ring-black/10"
                    style={{ background: s.swatch }}
                  />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[13px] font-rounded font-bold text-slate-900 dark:text-slate-100 truncate">
                      {s.name}
                    </span>
                    <span className="block text-[11px] font-rounded text-slate-500 dark:text-slate-400 truncate">
                      {s.hint}
                    </span>
                  </span>
                  {active && <Check className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};

export default ThemePicker;
