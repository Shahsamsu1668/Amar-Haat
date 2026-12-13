import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import {
  Sprout,
  Briefcase,
  Store,
  ShoppingCart,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Language } from '../../types';
import {
  FarmerCharacter,
  WholesalerCharacter,
  RetailerCharacter,
  ConsumerCharacter,
} from './RoleCharacters';
import { ROLE_WAVE_THEMES, PublicAuthRole } from './LiquidAuthWavePanel';

interface RoleCopy {
  id: PublicAuthRole;
  en: string;
  bn: string;
  titleEn: string;
  titleBn: string;
  bulletsEn: [string, string, string];
  bulletsBn: [string, string, string];
  ctaEn: string;
  ctaBn: string;
  btnClass: string;
}

const ROLE_SHOWCASE_DATA: Record<PublicAuthRole, RoleCopy> = {
  farmer: {
    id: 'farmer',
    en: 'Farmer',
    bn: 'কৃষক',
    titleEn: 'For Farmers',
    titleBn: 'কৃষক (Farmer)',
    bulletsEn: [
      'Sell harvests directly to wholesalers',
      'Zero middleman deductions or commissions',
      'AI Crop Doctor & farm revenue ledger',
    ],
    bulletsBn: [
      'মাঠের ফসল সরাসরি পাইকারের কাছে বিক্রয়',
      'আড়ত সিন্ডিকেটের কমিশন ছাড়াই ন্যায্য লাভ',
      'এআই ক্রপ ডক্টর ও খামার খতিয়ান হিসাব',
    ],
    ctaEn: 'Register as Farmer',
    ctaBn: 'কৃষক হিসেবে শুরু করুন',
    btnClass: 'bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500',
  },
  wholesaler: {
    id: 'wholesaler',
    en: 'Wholesaler',
    bn: 'পাইকার',
    titleEn: 'For Wholesalers',
    titleBn: 'পাইকার (Wholesaler)',
    bulletsEn: [
      'Procure bulk fresh crops at origin',
      'Broadcast procurement demand contracts',
      'Supply verified stock to retailers',
    ],
    bulletsBn: [
      'সরাসরি কৃষকের জমি থেকে তাজা ফসল সংগ্রহ',
      'চাহিদা অনুযায়ী ক্রয় প্রস্তাব পোস্ট করার সুবিধা',
      'খুচরা বিক্রেতাদের কাছে নিরাপদ চালান সরবরাহ',
    ],
    ctaEn: 'Register as Wholesaler',
    ctaBn: 'পাইকার হিসেবে শুরু করুন',
    btnClass: 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500',
  },
  retailer: {
    id: 'retailer',
    en: 'Retailer',
    bn: 'খুচরা বিক্রেতা',
    titleEn: 'For Retailers',
    titleBn: 'খুচরা বিক্রেতা (Retailer)',
    bulletsEn: [
      'Source top-grade produce at wholesale',
      'Reliable inventory replenishment',
      'Sell fresh goods to consumers',
    ],
    bulletsBn: [
      'পাইকারি মূল্যে উন্নত মানের কৃষিপণ্য সংগ্রহ',
      'নিয়মিত নির্ভরযোগ্য চালান ও স্টক প্রাপ্তি',
      'ভোক্তাদের কাছে সহজে তাজা পণ্য বিক্রয়',
    ],
    ctaEn: 'Register as Retailer',
    ctaBn: 'খুচরা বিক্রেতা হিসেবে শুরু',
    btnClass: 'bg-amber-600 hover:bg-amber-700 dark:hover:bg-amber-500',
  },
  consumer: {
    id: 'consumer',
    en: 'Consumer',
    bn: 'ভোক্তা',
    titleEn: 'For Consumers',
    titleBn: 'ভোক্তা (Consumer)',
    bulletsEn: [
      'Fresh, chemical-free farm produce',
      'Affordable direct door delivery',
      'Support local growers directly',
    ],
    bulletsBn: [
      'রাসায়নিক ও ফরমালিনমুক্ত তাজা সবজি',
      'সাশ্রয়ী খুচরা মূল্যে সরাসরি ডেলিভারি',
      'স্থানীয় কৃষকদের সরাসরি সমর্থন',
    ],
    ctaEn: 'Register as Consumer',
    ctaBn: 'ভোক্তা হিসেবে শুরু করুন',
    btnClass: 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500',
  },
};

const ROLES_ORDER: PublicAuthRole[] = ['farmer', 'wholesaler', 'retailer', 'consumer'];

function buildShowcaseDesktopWave(surge: number): string {
  const bulge = surge * 18;
  const rTop = 88;
  const rMid1 = 100 + bulge;
  const rMid2 = 76 - bulge * 0.6;
  const rBot = 90;
  return `M 0 0 L ${rTop} 0 C ${rMid1.toFixed(1)} 32, ${rMid2.toFixed(1)} 68, ${rBot} 100 L 0 100 Z`;
}

function buildShowcaseMobileWave(surge: number): string {
  const drop = surge * 18;
  const yBase = 84 + drop * 0.35;
  return `M 0 0 L 100 0 L 100 ${yBase.toFixed(1)} C 70 ${(yBase + 14 + drop).toFixed(1)}, 30 ${(yBase - 12 + drop * 0.6).toFixed(1)}, 0 ${yBase.toFixed(1)} Z`;
}

interface LiquidRoleShowcaseProps {
  language: Language;
  onOpenAuth: (mode?: 'login' | 'register', role?: PublicAuthRole) => void;
}

export const LiquidRoleShowcase: React.FC<LiquidRoleShowcaseProps> = ({
  language,
  onOpenAuth,
}) => {
  const isBn = language === 'bn';
  const prefersReduced = useReducedMotion();
  const [activeRole, setActiveRole] = useState<PublicAuthRole>('farmer');
  const [userInteracted, setUserInteracted] = useState(false);
  const [waveSurge, setWaveSurge] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);

  // Subtle auto-advance that pauses permanently on user interaction
  useEffect(() => {
    if (userInteracted || prefersReduced) return;
    const timer = setInterval(() => {
      setActiveRole((prev) => {
        const idx = ROLES_ORDER.indexOf(prev);
        return ROLES_ORDER[(idx + 1) % ROLES_ORDER.length];
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [userInteracted, prefersReduced]);

  // 550ms liquid wave ripple when activeRole changes
  useEffect(() => {
    setRippleKey((k) => k + 1);
    if (prefersReduced) return;
    const duration = 550;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const pulse = Math.sin(t * Math.PI) * (1 - t * 0.3);
      setWaveSurge(pulse);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setWaveSurge(0);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeRole, prefersReduced]);

  const selectRole = (role: PublicAuthRole) => {
    setUserInteracted(true);
    setActiveRole(role);
  };

  const theme = ROLE_WAVE_THEMES[activeRole];
  const copy = ROLE_SHOWCASE_DATA[activeRole];

  const renderCharacter = (role: PublicAuthRole) => {
    if (role === 'farmer') return <FarmerCharacter language={language} size="md" />;
    if (role === 'wholesaler') return <WholesalerCharacter language={language} size="md" />;
    if (role === 'retailer') return <RetailerCharacter language={language} size="md" />;
    return <ConsumerCharacter language={language} size="md" />;
  };

  const RoleBadgeIcon =
    activeRole === 'farmer'
      ? Sprout
      : activeRole === 'wholesaler'
      ? Briefcase
      : activeRole === 'retailer'
      ? Store
      : ShoppingCart;

  return (
    <div
      className="space-y-5"
      onMouseEnter={() => setUserInteracted(true)}
    >
      {/* Sleek 4-Role Liquid Pill Selector Bar */}
      <div className="max-w-2xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl glass-nested bg-white/65 dark:bg-[#051610]/70 backdrop-blur-xl border border-emerald-900/15 dark:border-emerald-400/20 shadow-md">
        {([
          { id: 'farmer', en: 'Farmer', bn: 'কৃষক', Icon: Sprout },
          { id: 'wholesaler', en: 'Wholesaler', bn: 'পাইকার', Icon: Briefcase },
          { id: 'retailer', en: 'Retailer', bn: 'খুচরা বিক্রেতা', Icon: Store },
          { id: 'consumer', en: 'Consumer', bn: 'ভোক্তা', Icon: ShoppingCart },
        ] as const).map(({ id, en, bn, Icon }) => {
          const isSelected = activeRole === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectRole(id)}
              className={`relative flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isSelected
                  ? 'text-white font-black'
                  : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="landingRoleLiquidPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className={`absolute inset-0 rounded-xl bg-gradient-to-br ${theme.pillGradient} ${theme.pillGlow}`}
                />
              )}
              <Icon className="relative z-10 w-4 h-4 shrink-0" />
              <span className="relative z-10 truncate">{isBn ? bn : en}</span>
            </button>
          );
        })}
      </div>

      {/* Liquid Wave Split Showcase Card (38% curved emerald-glass visual | 62% frosted details) */}
      <div className="glass-luxury bg-[#f6fbf8]/78 dark:bg-[#051610]/68 backdrop-blur-2xl backdrop-saturate-150 rounded-3xl overflow-hidden transition-all duration-300">
        <div className="relative flex flex-col md:flex-row md:min-h-[340px]">
          {/* LEFT / TOP: Curved Emerald-Glass Liquid Visual Panel */}
          <div className="relative w-full md:w-[38%] min-h-[210px] md:min-h-[340px] flex items-center justify-center p-6 text-white overflow-hidden">
            {/* Desktop Organic S-Curve SVG Fill */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
            >
              <defs>
                <linearGradient id="nb-showcase-emerald-desktop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={theme.baseFrom} style={{ transition: 'stop-color 500ms ease' }} />
                  <stop offset="100%" stopColor={theme.baseTo} style={{ transition: 'stop-color 500ms ease' }} />
                </linearGradient>
              </defs>
              <path d={buildShowcaseDesktopWave(waveSurge)} fill="url(#nb-showcase-emerald-desktop)" />
              <path
                d={buildShowcaseDesktopWave(waveSurge)}
                fill="none"
                stroke="rgba(167, 243, 208, 0.32)"
                strokeWidth="1"
              />
            </svg>

            {/* Mobile Curved Top Wave Fill */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="md:hidden absolute inset-0 w-full h-full pointer-events-none"
            >
              <defs>
                <linearGradient id="nb-showcase-emerald-mobile" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={theme.baseFrom} />
                  <stop offset="100%" stopColor={theme.baseTo} />
                </linearGradient>
              </defs>
              <path d={buildShowcaseMobileWave(waveSurge)} fill="url(#nb-showcase-emerald-mobile)" />
            </svg>

            {/* Ambient Aurora Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -left-10 w-48 h-48 rounded-full blur-2xl transition-all duration-500"
              style={{ background: `radial-gradient(circle, ${theme.auroraPrimary} 0%, transparent 70%)` }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 right-2 w-44 h-44 rounded-full blur-2xl transition-all duration-500"
              style={{ background: `radial-gradient(circle, ${theme.auroraSecondary} 0%, transparent 70%)` }}
            />

            {/* Liquid Ripple Pulse on Role Switch */}
            <AnimatePresence mode="popLayout">
              <motion.span
                key={rippleKey}
                aria-hidden="true"
                initial={{ scale: 0.2, opacity: 0.6 }}
                animate={{ scale: 2.3, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full"
                style={{ background: `radial-gradient(circle, ${theme.auroraSecondary} 0%, transparent 70%)` }}
              />
            </AnimatePresence>

            {/* Floating 3D Glass Orbs */}
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, -8, 0], x: [0, 4, 0] }}
              transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute top-5 right-7 w-11 h-11 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.45), rgba(255,255,255,0.08) 50%, rgba(0,0,0,0.18) 100%)',
              }}
            />

            {/* Character inside Glowing Liquid Halo */}
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={activeRole}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="relative z-10 flex flex-col items-center gap-2 pt-4 pb-2"
              >
                <div className="p-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/25 shadow-lg">
                  {renderCharacter(activeRole)}
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-white">
                  <RoleBadgeIcon className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isBn ? theme.badgeBn : theme.badgeEn}</span>
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* RIGHT / BOTTOM: Frosted Glass Details Panel (62%) */}
          <div className="w-full md:w-[62%] p-6 sm:p-8 flex flex-col justify-between">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={activeRole}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    {isBn ? copy.titleBn : copy.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {isBn ? theme.taglineBn : theme.taglineEn}
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium">
                  {(isBn ? copy.bulletsBn : copy.bulletsEn).map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="pt-6 flex flex-wrap items-center justify-between gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                onClick={() => onOpenAuth('register', activeRole)}
                className={`cta-shimmer px-6 py-3 ${copy.btnClass} text-white rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer inline-flex items-center gap-2 shadow-md`}
              >
                <span>{isBn ? copy.ctaBn : copy.ctaEn}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <span className="text-[11px] text-slate-500 dark:text-slate-300 font-semibold">
                {isBn ? 'যেকোনো ভূমিকা নির্বাচন করে বিস্তারিত দেখুন' : 'Select any role above to explore'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Ambient Floating 3D Glass Orbs with lightweight GPU scroll parallax (-22px to +22px)
 */
export const FloatingGlassOrbs: React.FC<{ variant?: 'hero' | 'cta' }> = ({ variant = 'hero' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const ySlow = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  const yReverse = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
      <motion.div
        style={{ y: ySlow }}
        animate={{ x: [0, 8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute ${
          variant === 'hero' ? '-top-8 -left-6 w-36 h-36 sm:w-44 sm:h-44' : '-top-10 right-8 w-32 h-32'
        } rounded-full opacity-75 dark:opacity-55`}
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(167, 243, 208, 0.55), rgba(16, 185, 129, 0.16) 52%, rgba(6, 78, 59, 0.08) 100%)',
          }}
        />
      </motion.div>

      <motion.div
        style={{ y: yReverse }}
        animate={{ x: [0, -10, 0] }}
        transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className={`absolute ${
          variant === 'hero' ? 'bottom-4 -right-8 w-28 h-28 sm:w-36 sm:h-36' : '-bottom-8 left-10 w-28 h-28'
        } rounded-full opacity-70 dark:opacity-50`}
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(253, 230, 138, 0.52), rgba(245, 158, 11, 0.14) 55%, rgba(6, 78, 59, 0.06) 100%)',
          }}
        />
      </motion.div>
    </div>
  );
};

/**
 * Sleek, semi-transparent, slowly undulating SVG liquid wave divider between sections
 */
export const LiquidSectionWaveDivider: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <div
    aria-hidden="true"
    className={`relative z-10 w-full h-8 sm:h-10 overflow-hidden pointer-events-none ${
      flip ? 'rotate-180' : ''
    }`}
  >
    <motion.svg
      viewBox="0 0 1200 60"
      preserveAspectRatio="none"
      className="w-[115%] -ml-[7.5%] h-full opacity-60 dark:opacity-45"
      animate={{ x: ['0%', '4%', '0%'] }}
      transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M0,30 C240,58 480,2 720,30 C960,58 1080,12 1200,30 L1200,60 L0,60 Z"
        className="fill-emerald-200/40 dark:fill-emerald-500/15"
      />
      <path
        d="M0,38 C300,12 600,58 900,28 C1050,14 1140,34 1200,38"
        fill="none"
        className="stroke-emerald-400/45 dark:stroke-emerald-300/30"
        strokeWidth="1.5"
      />
    </motion.svg>
  </div>
);
