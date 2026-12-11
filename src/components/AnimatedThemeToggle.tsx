import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { Theme } from '../types';

interface AnimatedThemeToggleProps {
  theme: Theme;
  onToggle?: () => void;
  label?: string;
  className?: string;
}

const STARS = [
  { top: '18%', left: '16%', delay: 0 },
  { top: '60%', left: '28%', delay: 0.4 },
  { top: '30%', left: '40%', delay: 0.8 },
];

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45);

/**
 * Pill-shaped animated Dark/Light switch.
 * Persistence (localStorage) is handled by ThemeStore.toggle() via the `onToggle`
 * callback; this component also keeps the Tailwind `dark` class on <html> in sync.
 */
export const AnimatedThemeToggle: React.FC<AnimatedThemeToggleProps> = ({
  theme,
  onToggle,
  label = 'Toggle theme',
  className = '',
}) => {
  const isDark = theme === 'dark';

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      onClick={onToggle}
      className={`relative shrink-0 w-14 h-8 rounded-full cursor-pointer overflow-hidden border shadow-inner focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500 ${className}`}
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
      {/* Animated track */}
      <motion.span
        aria-hidden
        className="absolute inset-0"
        initial={false}
        animate={{
          background: isDark
            ? 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)'
            : 'linear-gradient(135deg, #7dd3fc 0%, #fde68a 100%)',
          borderColor: isDark ? '#4338ca' : '#fcd34d',
        }}
        transition={{ duration: 0.4 }}
      />

      {/* Starry particles (dark mode) */}
      <AnimatePresence>
        {isDark &&
          STARS.map((s, i) => (
            <motion.span
              key={i}
              aria-hidden
              className="absolute w-1 h-1 rounded-full bg-white"
              style={{ top: s.top, left: s.left }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, delay: s.delay }}
            />
          ))}
      </AnimatePresence>

      {/* Sliding handle */}
      <motion.span
        className="absolute top-1 left-1 w-6 h-6 rounded-full flex items-center justify-center shadow-md"
        initial={false}
        animate={{
          x: isDark ? 24 : 0,
          backgroundColor: isDark ? '#e0e7ff' : '#fffbeb',
          boxShadow: isDark
            ? '0 0 10px 2px rgba(199,210,254,0.55)'
            : '0 0 12px 3px rgba(251,191,36,0.6)',
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        whileTap={{ scale: 0.9 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="moon"
              className="relative flex items-center justify-center"
              initial={{ rotate: -90, scale: 0, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 90, scale: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full bg-indigo-300/40 blur-[3px]"
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              />
              <Moon className="relative w-3.5 h-3.5 text-indigo-700" fill="currentColor" />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              className="relative flex items-center justify-center"
              initial={{ rotate: 90, scale: 0, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: -90, scale: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {/* Expanding rays */}
              <motion.span
                aria-hidden
                className="absolute w-6 h-6"
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              >
                {RAYS.map((deg) => (
                  <motion.span
                    key={deg}
                    className="absolute left-1/2 top-1/2 w-0.5 h-1 -ml-px -mt-0.5 rounded-full bg-amber-400"
                    style={{ transform: `rotate(${deg}deg) translateY(-11px)` }}
                    animate={{ opacity: [0.4, 1, 0.4], scaleY: [0.8, 1.4, 0.8] }}
                    transition={{ duration: 1.6, repeat: Infinity, delay: deg / 360 }}
                  />
                ))}
              </motion.span>
              <Sun className="relative w-3.5 h-3.5 text-amber-500" fill="currentColor" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </button>
  );
};

export default AnimatedThemeToggle;
