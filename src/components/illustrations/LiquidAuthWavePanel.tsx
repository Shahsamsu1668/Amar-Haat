import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sprout, Briefcase, Store, ShoppingCart } from 'lucide-react';
import { Language } from '../../types';
import {
  FarmerCharacter,
  WholesalerCharacter,
  RetailerCharacter,
  ConsumerCharacter,
} from './RoleCharacters';

export type PublicAuthRole = 'farmer' | 'wholesaler' | 'retailer' | 'consumer';

export interface RoleThemeConfig {
  from: string;
  to: string;
  orbTint: string;
  badgeEn: string;
  badgeBn: string;
  taglineEn: string;
  taglineBn: string;
}

export const ROLE_WAVE_THEMES: Record<PublicAuthRole, RoleThemeConfig> = {
  farmer: {
    from: '#059669',
    to: '#065f46',
    orbTint: 'rgba(167, 243, 208, 0.45)',
    badgeEn: 'Farmer Portal',
    badgeBn: 'কৃষক পোর্টাল',
    taglineEn: 'Sell your harvest directly to verified wholesalers at fair market rates.',
    taglineBn: 'কোনো মধ্যস্বত্বভোগী ছাড়াই সরাসরি পাইকারের কাছে ন্যায্য দামে ফসল বিক্রি করুন।',
  },
  wholesaler: {
    from: '#0284c7',
    to: '#0f766e',
    orbTint: 'rgba(125, 211, 252, 0.45)',
    badgeEn: 'Wholesaler Hub',
    badgeBn: 'পাইকার হাব',
    taglineEn: 'Source bulk fresh crops directly from farms across 64 districts.',
    taglineBn: 'সারা দেশের ৬৪ জেলার কৃষকদের কাছ থেকে সরাসরি পাইকারি দরে তাজা ফসল সংগ্রহ করুন।',
  },
  retailer: {
    from: '#d97706',
    to: '#047857',
    orbTint: 'rgba(253, 224, 71, 0.42)',
    badgeEn: 'Retailer Network',
    badgeBn: 'খুচরা বিক্রেতা',
    taglineEn: 'Replenish your shop inventory from trusted arats and deliver to local homes.',
    taglineBn: 'নির্ভরযোগ্য আড়ত থেকে পণ্য সংগ্রহ করে এলাকার ভোক্তাদের কাছে তাজা পণ্য পৌঁছে দিন।',
  },
  consumer: {
    from: '#16a34a',
    to: '#0d9488',
    orbTint: 'rgba(134, 239, 172, 0.45)',
    badgeEn: 'Consumer Fresh',
    badgeBn: 'ভোক্তা বাজার',
    taglineEn: 'Order farm-fresh, traceable produce from verified local retail shops.',
    taglineBn: 'যাচাইকৃত খুচরা দোকান থেকে টাটকা ও ভেজালমুক্ত দেশি কৃষিপণ্য ঘরে বসেই অর্ডার করুন।',
  },
};

function easeWave(x: number): number {
  const base = Math.sin(x * Math.PI * 0.5);
  const ripple = Math.sin(x * Math.PI * 3) * 0.06 * (1 - x);
  return Math.min(1, Math.max(0, base + ripple));
}

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

/**
 * Computes an SVG path in a 1000x600 viewBox for the desktop liquid wave.
 * p = 0 -> settled on LEFT (0..440 with curved right edge)
 * 0 < p < 1 -> fluidly sweeps across the entire card with a bulging cubic-bezier leading edge
 * p = 1 -> settled on RIGHT (560..1000 with curved left edge)
 */
function buildDesktopWavePath(p: number): string {
  const rightLead = 440 + clamp01(p / 0.65) * 620; // 440 -> 1060
  const leftTrail = clamp01((p - 0.25) / 0.75) * 560; // 0 -> 560

  const sweepBulge = Math.sin(p * Math.PI) * 115;
  const sCurve = 32;

  const rTop = Math.min(1000, rightLead);
  const rMid1 = Math.min(1040, rightLead + sCurve + sweepBulge * 0.65);
  const rMid2 = Math.min(1040, rightLead - sCurve + sweepBulge);
  const rBot = Math.min(1000, rightLead);

  const lTop = leftTrail;
  const lMid1 = leftTrail - sCurve + sweepBulge * 0.4;
  const lMid2 = leftTrail + sCurve - sweepBulge * 0.25;
  const lBot = leftTrail;

  if (leftTrail <= 1) {
    return `M 0 0 L ${rTop.toFixed(1)} 0 C ${rMid1.toFixed(1)} 190, ${rMid2.toFixed(1)} 410, ${rBot.toFixed(1)} 600 L 0 600 Z`;
  }
  if (rightLead >= 999) {
    return `M ${lTop.toFixed(1)} 0 L 1000 0 L 1000 600 L ${lBot.toFixed(1)} 600 C ${lMid2.toFixed(1)} 410, ${lMid1.toFixed(1)} 190, ${lTop.toFixed(1)} 0 Z`;
  }

  return `M ${lTop.toFixed(1)} 0 L ${rTop.toFixed(1)} 0 C ${rMid1.toFixed(1)} 190, ${rMid2.toFixed(1)} 410, ${rBot.toFixed(1)} 600 L ${lBot.toFixed(1)} 600 C ${lMid2.toFixed(1)} 410, ${lMid1.toFixed(1)} 190, ${lTop.toFixed(1)} 0 Z`;
}

/**
 * Computes a vertical mobile wave header path in a 400x160 viewBox
 * that surges downward and rebounds smoothly on mode/role switches.
 */
function buildMobileWavePath(surge: number): string {
  const drop = surge * 34;
  const yBase = 132 + drop * 0.45;
  const c1 = 152 + drop;
  const c2 = 112 + drop * 0.7;
  return `M 0 0 L 400 0 L 400 ${yBase.toFixed(1)} C 280 ${c1.toFixed(1)}, 120 ${c2.toFixed(1)}, 0 ${yBase.toFixed(1)} Z`;
}

interface LiquidAuthWaveOverlayProps {
  mode: 'login' | 'register';
  role: PublicAuthRole;
}

/**
 * Full-card SVG liquid wave layer for Desktop (md+):
 * Sweeps fluidly left-to-right when switching Login -> Register and reverses Register -> Login.
 */
export const DesktopLiquidWaveBackground: React.FC<LiquidAuthWaveOverlayProps> = ({
  mode,
  role,
}) => {
  const prefersReduced = useReducedMotion();
  const target = mode === 'register' ? 1 : 0;
  const [progress, setProgress] = useState(target);
  const progressRef = useRef(target);

  useEffect(() => {
    if (prefersReduced) {
      progressRef.current = target;
      setProgress(target);
      return;
    }

    const startVal = progressRef.current;
    if (Math.abs(startVal - target) < 0.001) return;

    const duration = 680;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = easeWave(elapsed);
      const next = startVal + (target - startVal) * eased;
      progressRef.current = next;
      setProgress(next);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        progressRef.current = target;
        setProgress(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, prefersReduced]);

  const theme = ROLE_WAVE_THEMES[role];
  const pathD = buildDesktopWavePath(progress);

  return (
    <svg
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-20"
    >
      <defs>
        <linearGradient id={`nb-liquid-grad-${role}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={theme.from} style={{ transition: 'stop-color 450ms ease' }} />
          <stop offset="100%" stopColor={theme.to} style={{ transition: 'stop-color 450ms ease' }} />
        </linearGradient>
      </defs>
      <path d={pathD} fill={`url(#nb-liquid-grad-${role})`} />
    </svg>
  );
};

interface WelcomeContentProps {
  mode: 'login' | 'register';
  role: PublicAuthRole;
  language: Language;
  onSwitchMode: (nextMode: 'login' | 'register') => void;
}

export const LiquidWelcomePanelContent: React.FC<WelcomeContentProps> = ({
  mode,
  role,
  language,
  onSwitchMode,
}) => {
  const isBn = language === 'bn';
  const theme = ROLE_WAVE_THEMES[role];
  const [rippleKey, setRippleKey] = useState(0);

  useEffect(() => {
    setRippleKey((k) => k + 1);
  }, [role, mode]);

  const RoleIcon =
    role === 'farmer'
      ? Sprout
      : role === 'wholesaler'
      ? Briefcase
      : role === 'retailer'
      ? Store
      : ShoppingCart;

  const renderCharacter = () => {
    if (role === 'farmer') return <FarmerCharacter language={language} size="sm" showSpeechOnHover={false} />;
    if (role === 'wholesaler') return <WholesalerCharacter language={language} size="sm" showSpeechOnHover={false} />;
    if (role === 'retailer') return <RetailerCharacter language={language} size="sm" showSpeechOnHover={false} />;
    return <ConsumerCharacter language={language} size="sm" showSpeechOnHover={false} />;
  };

  return (
    <div className="relative h-full w-full flex flex-col justify-between p-6 sm:p-8 text-white overflow-hidden">
      {/* Liquid Role-Change Ripple */}
      <AnimatePresence mode="popLayout">
        <motion.span
          key={rippleKey}
          aria-hidden="true"
          initial={{ scale: 0.15, opacity: 0.55 }}
          animate={{ scale: 2.6, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full pointer-events-none z-0"
          style={{
            background: `radial-gradient(circle, ${theme.orbTint} 0%, transparent 70%)`,
          }}
        />
      </AnimatePresence>

      {/* Floating 3D-Shaded Glossy Spheres (behind text, pointer-events-none) */}
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, -12, 0], x: [0, 6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-6 -right-6 w-28 h-28 rounded-full z-0"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), rgba(255,255,255,0.12) 45%, rgba(0,0,0,0.22) 100%)',
        }}
      />
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, 10, 0], x: [0, -8, 0] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className="pointer-events-none absolute bottom-10 -left-8 w-24 h-24 rounded-full z-0"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.48), rgba(255,255,255,0.1) 45%, rgba(0,0,0,0.2) 100%)',
        }}
      />
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, -8, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
        className="pointer-events-none absolute top-1/2 right-6 w-14 h-14 rounded-full z-0"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.5), rgba(255,255,255,0.1) 50%, rgba(0,0,0,0.18) 100%)',
        }}
      />

      {/* Top Brand Header */}
      <div className="relative z-10 flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-inner">
          <Sprout className="w-5 h-5 text-emerald-200" />
        </div>
        <div>
          <p className="text-sm font-black tracking-tight text-white">
            {isBn ? 'আমার হাট' : 'Amar Haat'}
          </p>
          <p className="text-[10px] text-white/80 font-medium">
            {isBn ? 'ডিজিটাল কৃষি সরবরাহ প্ল্যাটফর্ম' : 'Digital Agri Supply Chain'}
          </p>
        </div>
      </div>

      {/* Center Animated Role Character + Tagline */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${role}-${mode}`}
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="relative z-10 my-auto py-4 space-y-4 text-center"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-bold text-white shadow-xs">
            <RoleIcon className="w-3.5 h-3.5" />
            <span>{isBn ? theme.badgeBn : theme.badgeEn}</span>
          </div>

          <div className="flex justify-center">
            <div className="p-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg">
              {renderCharacter()}
            </div>
          </div>

          <div className="space-y-2 max-w-xs mx-auto">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
              {mode === 'login'
                ? isBn
                  ? 'আবারও স্বাগতম!'
                  : 'Welcome Back!'
                : isBn
                ? 'আমার হাটে যুক্ত হোন!'
                : 'Join Amar Haat!'}
            </h2>
            <p className="text-xs text-white/90 leading-relaxed font-medium">
              {isBn ? theme.taglineBn : theme.taglineEn}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom Mode Switch CTA */}
      <div className="relative z-10 text-center space-y-2">
        <p className="text-[11px] text-white/80 font-medium">
          {mode === 'login'
            ? isBn
              ? 'নতুন অ্যাকাউন্ট তৈরি করতে চান?'
              : "Don't have an account yet?"
            : isBn
            ? 'ইতিমধ্যেই আপনার অ্যাকাউন্ট আছে?'
            : 'Already have an account?'}
        </p>
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}
          className="px-5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white border border-white/35 backdrop-blur-md text-xs font-extrabold tracking-wide shadow-md transition-colors cursor-pointer"
        >
          {mode === 'login'
            ? isBn
              ? 'নতুন অ্যাকাউন্ট খুলুন →'
              : 'Create Account →'
            : isBn
            ? '← লগইন করুন'
            : '← Sign In'}
        </motion.button>
      </div>
    </div>
  );
};

/**
 * Mobile (< md) Curved Liquid Wave Header that surges downward & rebounds when switching modes/roles.
 */
export const MobileLiquidWaveHeader: React.FC<{
  mode: 'login' | 'register';
  role: PublicAuthRole;
  language: Language;
}> = ({ mode, role, language }) => {
  const prefersReduced = useReducedMotion();
  const [surge, setSurge] = useState(0);
  const isBn = language === 'bn';
  const theme = ROLE_WAVE_THEMES[role];

  useEffect(() => {
    if (prefersReduced) return;
    const duration = 560;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Elastic downward surge & smooth rebound to 0
      const pulse = Math.sin(t * Math.PI) * (1 - t * 0.35);
      setSurge(pulse);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setSurge(0);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, role, prefersReduced]);

  const pathD = buildMobileWavePath(surge);

  return (
    <div className="md:hidden relative h-44 w-full overflow-hidden text-white">
      <svg
        viewBox="0 0 400 160"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id={`nb-mobile-liquid-${role}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.from} />
            <stop offset="100%" stopColor={theme.to} />
          </linearGradient>
        </defs>
        <path d={pathD} fill={`url(#nb-mobile-liquid-${role})`} />
      </svg>

      {/* Floating 3D glossy orb */}
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-4 -right-4 w-20 h-20 rounded-full"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.5), rgba(255,255,255,0.08) 50%, rgba(0,0,0,0.2) 100%)',
        }}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={`${mode}-${role}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 h-full px-5 pt-4 pb-8 flex items-center justify-between gap-3"
        >
          <div className="space-y-1 text-left">
            <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25">
              {isBn ? theme.badgeBn : theme.badgeEn}
            </span>
            <h1 className="text-lg font-black tracking-tight text-white">
              {mode === 'login'
                ? isBn
                  ? 'আমার হাটে লগইন করুন'
                  : 'Sign In to Amar Haat'
                : isBn
                ? 'নতুন অ্যাকাউন্ট খুলুন'
                : 'Create Amar Haat Account'}
            </h1>
            <p className="text-[11px] text-white/85 line-clamp-2 max-w-[230px]">
              {isBn ? theme.taglineBn : theme.taglineEn}
            </p>
          </div>
          <div className="shrink-0">
            {role === 'farmer' ? (
              <FarmerCharacter language={language} size="sm" showSpeechOnHover={false} />
            ) : role === 'wholesaler' ? (
              <WholesalerCharacter language={language} size="sm" showSpeechOnHover={false} />
            ) : role === 'retailer' ? (
              <RetailerCharacter language={language} size="sm" showSpeechOnHover={false} />
            ) : (
              <ConsumerCharacter language={language} size="sm" showSpeechOnHover={false} />
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
