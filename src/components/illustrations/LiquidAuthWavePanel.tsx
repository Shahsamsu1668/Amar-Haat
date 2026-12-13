import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sprout, Briefcase, Store, ShoppingCart, CheckCircle2 } from 'lucide-react';
import { Language } from '../../types';
import {
  FarmerCharacter,
  WholesalerCharacter,
  RetailerCharacter,
  ConsumerCharacter,
} from './RoleCharacters';

export type PublicAuthRole = 'farmer' | 'wholesaler' | 'retailer' | 'consumer';

export interface RoleThemeConfig {
  baseFrom: string;
  baseTo: string;
  auroraPrimary: string;
  auroraSecondary: string;
  pillGradient: string;
  pillGlow: string;
  badgeEn: string;
  badgeBn: string;
  taglineEn: string;
  taglineBn: string;
  featuresEn: [string, string];
  featuresBn: [string, string];
}

export const ROLE_WAVE_THEMES: Record<PublicAuthRole, RoleThemeConfig> = {
  farmer: {
    baseFrom: 'rgba(6, 78, 59, 0.9)',
    baseTo: 'rgba(6, 95, 70, 0.86)',
    auroraPrimary: 'rgba(16, 185, 129, 0.42)',
    auroraSecondary: 'rgba(245, 158, 11, 0.28)',
    pillGradient: 'from-emerald-600 to-teal-700',
    pillGlow: 'shadow-[0_4px_16px_rgba(16,185,129,0.4)]',
    badgeEn: 'Farmer Portal',
    badgeBn: 'কৃষক পোর্টাল',
    taglineEn: 'Sell your harvest directly to verified wholesalers at fair prices.',
    taglineBn: 'কোনো মধ্যস্বত্বভোগী ছাড়াই সরাসরি পাইকারের কাছে ন্যায্য দামে ফসল বিক্রি করুন।',
    featuresEn: ['0% Syndicate Commission', 'AI Crop Doctor & Rates'],
    featuresBn: ['০% সিন্ডিকেট কমিশন', 'এআই ক্রপ ডক্টর ও বাজার দর'],
  },
  wholesaler: {
    baseFrom: 'rgba(6, 78, 59, 0.9)',
    baseTo: 'rgba(15, 118, 110, 0.86)',
    auroraPrimary: 'rgba(13, 148, 136, 0.45)',
    auroraSecondary: 'rgba(34, 211, 238, 0.25)',
    pillGradient: 'from-emerald-600 to-cyan-700',
    pillGlow: 'shadow-[0_4px_16px_rgba(13,148,136,0.4)]',
    badgeEn: 'Wholesaler Hub',
    badgeBn: 'পাইকার হাব',
    taglineEn: 'Source bulk fresh crops directly from farms across 64 districts.',
    taglineBn: 'সারা দেশের ৬৪ জেলার কৃষকদের কাছ থেকে সরাসরি পাইকারি দরে ফসল সংগ্রহ করুন।',
    featuresEn: ['64-District Farm Lots', 'Verified Origin Traceability'],
    featuresBn: ['৬৪ জেলার তাজা ফসল', 'সরাসরি খামার ট্রেসেবিলিটি'],
  },
  retailer: {
    baseFrom: 'rgba(6, 95, 70, 0.9)',
    baseTo: 'rgba(4, 120, 87, 0.86)',
    auroraPrimary: 'rgba(16, 185, 129, 0.36)',
    auroraSecondary: 'rgba(217, 119, 6, 0.32)',
    pillGradient: 'from-emerald-600 to-amber-600',
    pillGlow: 'shadow-[0_4px_16px_rgba(217,119,6,0.35)]',
    badgeEn: 'Retailer Network',
    badgeBn: 'খুচরা বিক্রেতা',
    taglineEn: 'Replenish stock from trusted arats and deliver fresh to homes.',
    taglineBn: 'নির্ভরযোগ্য আড়ত থেকে পণ্য সংগ্রহ করে এলাকার ভোক্তাদের কাছে পৌঁছে দিন।',
    featuresEn: ['Trusted Arat Supply', 'Fast Van Fulfillment'],
    featuresBn: ['বিশ্বস্ত আড়ত সরবরাহ', 'দ্রুত হোম ডেলিভারি সুবিধা'],
  },
  consumer: {
    baseFrom: 'rgba(4, 120, 87, 0.9)',
    baseTo: 'rgba(13, 148, 136, 0.86)',
    auroraPrimary: 'rgba(52, 211, 153, 0.42)',
    auroraSecondary: 'rgba(110, 231, 183, 0.28)',
    pillGradient: 'from-emerald-600 to-teal-600',
    pillGlow: 'shadow-[0_4px_16px_rgba(52,211,153,0.4)]',
    badgeEn: 'Consumer Fresh',
    badgeBn: 'ভোক্তা বাজার',
    taglineEn: 'Order farm-fresh, traceable produce from verified local shops.',
    taglineBn: 'যাচাইকৃত খুচরা দোকান থেকে টাটকা ও ভেজালমুক্ত দেশি কৃষিপণ্য অর্ডার করুন।',
    featuresEn: ['100% Formalin-Free', 'Direct Doorstep Delivery'],
    featuresBn: ['১০০% ফরমালিনমুক্ত পণ্য', 'সরাসরি ডেলিভারি ও ট্র্যাকিং'],
  },
};

/**
 * Smooth cubic-bezier(0.65, 0, 0.35, 1) ease-in-out curve for liquid wave choreography.
 */
function easeInOutLiquid(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

/**
 * Computes an SVG path in a 1000x600 viewBox for the 38%/62% desktop split card:
 * - p = 0 (Login): settled on LEFT (0..380) with a permanent organic S-curve edge.
 * - 0 < p < 1: leading edge surges smoothly across the card with an elastic bulge.
 * - p = 1 (Register): settled on RIGHT (620..1000) with a mirrored permanent S-curve edge.
 */
function buildDesktopWavePath(p: number): string {
  const rightLead = 380 + clamp01(p / 0.68) * 660; // 380 -> 1040
  const leftTrail = clamp01((p - 0.24) / 0.76) * 620; // 0 -> 620

  const sweepBulge = Math.sin(p * Math.PI) * 125;
  const sCurve = 44;

  // Settled / sweeping right edge
  const rTop = Math.min(1000, rightLead - 6);
  const rMid1 = Math.min(1050, rightLead + sCurve + sweepBulge * 0.65);
  const rMid2 = Math.min(1050, rightLead - sCurve + sweepBulge);
  const rBot = Math.min(1000, rightLead + 6);

  // Settled / sweeping left edge
  const lTop = leftTrail + 6;
  const lMid1 = leftTrail - sCurve + sweepBulge * 0.4;
  const lMid2 = leftTrail + sCurve - sweepBulge * 0.25;
  const lBot = leftTrail - 6;

  if (leftTrail <= 1) {
    return `M 0 0 L ${rTop.toFixed(1)} 0 C ${rMid1.toFixed(1)} 185, ${rMid2.toFixed(1)} 415, ${rBot.toFixed(1)} 600 L 0 600 Z`;
  }
  if (rightLead >= 999) {
    return `M ${lTop.toFixed(1)} 0 L 1000 0 L 1000 600 L ${lBot.toFixed(1)} 600 C ${lMid2.toFixed(1)} 415, ${lMid1.toFixed(1)} 185, ${lTop.toFixed(1)} 0 Z`;
  }

  return `M ${lTop.toFixed(1)} 0 L ${rTop.toFixed(1)} 0 C ${rMid1.toFixed(1)} 185, ${rMid2.toFixed(1)} 415, ${rBot.toFixed(1)} 600 L ${lBot.toFixed(1)} 600 C ${lMid2.toFixed(1)} 415, ${lMid1.toFixed(1)} 185, ${lTop.toFixed(1)} 0 Z`;
}

function buildMobileWavePath(surge: number): string {
  const drop = surge * 26;
  const yBase = 132 + drop * 0.4;
  const c1 = 152 + drop;
  const c2 = 114 + drop * 0.7;
  return `M 0 0 L 400 0 L 400 ${yBase.toFixed(1)} C 280 ${c1.toFixed(1)}, 120 ${c2.toFixed(1)}, 0 ${yBase.toFixed(1)} Z`;
}

export const DesktopLiquidWaveBackground: React.FC<{
  mode: 'login' | 'register';
  role: PublicAuthRole;
}> = ({ mode, role }) => {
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

    const duration = 650;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = easeInOutLiquid(elapsed);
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
        <linearGradient id="nb-emerald-glass-wave" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={theme.baseFrom} style={{ transition: 'stop-color 500ms ease' }} />
          <stop offset="100%" stopColor={theme.baseTo} style={{ transition: 'stop-color 500ms ease' }} />
        </linearGradient>
      </defs>
      <path d={pathD} fill="url(#nb-emerald-glass-wave)" />
      {/* Subtle inner luminous rim highlight along the wave */}
      <path
        d={pathD}
        fill="none"
        stroke="rgba(167, 243, 208, 0.28)"
        strokeWidth="2"
      />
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
  }, [role]);

  const RoleIcon =
    role === 'farmer'
      ? Sprout
      : role === 'wholesaler'
      ? Briefcase
      : role === 'retailer'
      ? Store
      : ShoppingCart;

  const features = isBn ? theme.featuresBn : theme.featuresEn;

  const renderCharacter = () => {
    if (role === 'farmer') return <FarmerCharacter language={language} size="sm" showSpeechOnHover={false} />;
    if (role === 'wholesaler') return <WholesalerCharacter language={language} size="sm" showSpeechOnHover={false} />;
    if (role === 'retailer') return <RetailerCharacter language={language} size="sm" showSpeechOnHover={false} />;
    return <ConsumerCharacter language={language} size="sm" showSpeechOnHover={false} />;
  };

  return (
    <motion.div
      key={`panel-side-${mode}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-full w-full flex flex-col justify-between p-6 text-white overflow-hidden"
    >
      {/* Ambient Mesh-Aurora Glow (smooth 500ms CSS color transition) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -left-12 w-64 h-64 rounded-full blur-3xl transition-all duration-500 z-0"
        style={{ background: `radial-gradient(circle, ${theme.auroraPrimary} 0%, transparent 70%)` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -right-10 w-60 h-60 rounded-full blur-3xl transition-all duration-500 z-0"
        style={{ background: `radial-gradient(circle, ${theme.auroraSecondary} 0%, transparent 70%)` }}
      />

      {/* Soft Circular Liquid Ripple Pulse on Role Change */}
      <AnimatePresence mode="popLayout">
        <motion.span
          key={rippleKey}
          aria-hidden="true"
          initial={{ scale: 0.2, opacity: 0.6 }}
          animate={{ scale: 2.5, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full z-0"
          style={{
            background: `radial-gradient(circle, ${theme.auroraSecondary} 0%, transparent 70%)`,
          }}
        />
      </AnimatePresence>

      {/* Subtle Floating 3D Glass Orbs (behind text, pointer-events-none) */}
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, -10, 0], x: [0, 5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-14 right-5 w-16 h-16 rounded-full z-0"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.42), rgba(255,255,255,0.08) 48%, rgba(0,0,0,0.18) 100%)',
        }}
      />
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, 9, 0], x: [0, -6, 0] }}
        transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
        className="pointer-events-none absolute bottom-20 left-5 w-12 h-12 rounded-full z-0"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.38), rgba(255,255,255,0.06) 50%, rgba(0,0,0,0.16) 100%)',
        }}
      />

      {/* Top Amar Haat Mini-Logo Badge */}
      <div className="relative z-10 flex items-center gap-2.5 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-inner">
          <Sprout className="w-5 h-5 text-emerald-200" />
        </div>
        <div>
          <p className="text-sm font-black tracking-tight text-white leading-none">
            {isBn ? 'আমার হাট' : 'Amar Haat'}
          </p>
          <p className="text-[10px] text-emerald-100/80 font-medium mt-0.5">
            {isBn ? 'কৃষি বাণিজ্য প্ল্যাটফর্ম' : 'Digital Agri Platform'}
          </p>
        </div>
      </div>

      {/* Center Content: Overlapping Crossfade (zero blank flash on role switch) */}
      <div className="relative z-10 my-auto py-3">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={role}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="space-y-3.5 text-center"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-bold text-white shadow-xs">
              <RoleIcon className="w-3.5 h-3.5 text-amber-300" />
              <span>{isBn ? theme.badgeBn : theme.badgeEn}</span>
            </div>

            {/* Role Character inside Soft Glowing Halo */}
            <div className="flex justify-center">
              <div className="relative p-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/25 shadow-lg">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl blur-md opacity-60 pointer-events-none transition-colors duration-500"
                  style={{ background: theme.auroraSecondary }}
                />
                <div className="relative z-10">{renderCharacter()}</div>
              </div>
            </div>

            <div className="space-y-1.5 max-w-[260px] mx-auto">
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight leading-snug">
                {mode === 'login'
                  ? isBn
                    ? 'আবারও স্বাগতম!'
                    : 'Welcome Back!'
                  : isBn
                  ? 'আমার হাটে যুক্ত হোন!'
                  : 'Join Amar Haat!'}
              </h2>
              <p className="text-[11px] text-emerald-50/90 leading-relaxed font-medium">
                {isBn ? theme.taglineBn : theme.taglineEn}
              </p>
            </div>

            {/* 2 Compact Glass Feature Pills tailored to role */}
            <div className="flex flex-col items-center gap-1.5 pt-1">
              {features.map((feat) => (
                <div
                  key={feat}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-bold text-emerald-50"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Mode Switch Button (never clips) */}
      <div className="relative z-10 text-center space-y-2 shrink-0 pt-2">
        <p className="text-[11px] text-emerald-100/80 font-medium">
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
          className="px-5 py-2 rounded-xl bg-white/18 hover:bg-white/28 text-white border border-white/35 backdrop-blur-md text-xs font-extrabold tracking-wide shadow-md transition-colors cursor-pointer"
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
    </motion.div>
  );
};

/**
 * Compact Mobile (< md) Curved Emerald-Glass Wave Top Banner (~24% viewport height max)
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
    const duration = 520;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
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
    <div className="md:hidden relative h-36 w-full overflow-hidden text-white">
      <svg
        viewBox="0 0 400 160"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="nb-mobile-emerald-wave" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.baseFrom} />
            <stop offset="100%" stopColor={theme.baseTo} />
          </linearGradient>
        </defs>
        <path d={pathD} fill="url(#nb-mobile-emerald-wave)" />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-6 w-28 h-28 rounded-full blur-2xl transition-all duration-500"
        style={{ background: theme.auroraSecondary }}
      />

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={`${mode}-${role}`}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="relative z-10 h-full px-5 pt-3 pb-6 flex items-center justify-between gap-3"
        >
          <div className="space-y-1 text-left">
            <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25">
              {isBn ? theme.badgeBn : theme.badgeEn}
            </span>
            <h1 className="text-base font-black tracking-tight text-white">
              {mode === 'login'
                ? isBn
                  ? 'আমার হাটে লগইন করুন'
                  : 'Sign In to Amar Haat'
                : isBn
                ? 'নতুন অ্যাকাউন্ট খুলুন'
                : 'Create Amar Haat Account'}
            </h1>
            <p className="text-[11px] text-emerald-50/85 line-clamp-1 max-w-[225px]">
              {isBn ? theme.taglineBn : theme.taglineEn}
            </p>
          </div>
          <div className="shrink-0 scale-90">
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
