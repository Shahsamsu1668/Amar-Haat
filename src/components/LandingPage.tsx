import React from 'react';
import { motion } from 'framer-motion';
import WindRippleBackground from './WindRippleBackground';
import paddyFieldHero from '../assets/paddy-field-hero.jpg';
import { Language } from '../types';
import {
  FarmerCharacter,
  WholesalerCharacter,
  RetailerCharacter,
  ConsumerCharacter,
} from './illustrations/RoleCharacters';
import {
  Sprout,
  Briefcase,
  Store,
  ShoppingCart,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Users,
  Award,
  PhoneCall,
  Sparkles,
  ChevronRight,
  LogIn,
  HeartHandshake,
} from 'lucide-react';

interface LandingPageProps {
  language: Language;
  onOpenAuth: (mode?: 'login' | 'register', role?: 'farmer' | 'wholesaler' | 'retailer' | 'consumer') => void;
}

const HERO_SPRING = { type: 'spring' as const, stiffness: 260, damping: 24 };
const CARD_VIEWPORT = { once: true, amount: 0.15 as const };
const ROLE_VIEWPORT = { once: true, amount: 0.2 as const };

const roleGridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
    },
  },
};

const roleCardVariants = {
  hidden: { opacity: 0, y: 26, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 270, damping: 22 },
  },
};

const ecosystemListVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.22,
    },
  },
};

const ecosystemItemVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 280, damping: 22 },
  },
};

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  onOpenAuth,
}) => {
  const isBn = language === 'bn';
  const bgContainerRef = React.useRef<HTMLDivElement | null>(null);

  return (
    <div className="relative isolate w-full overflow-x-hidden space-y-12 sm:space-y-16 pb-12 scroll-smooth">
      {/* ── FIXED GLOBAL PARALLAX PADDY-FIELD BACKGROUND (Visible in BOTH Light & Dark modes) ── */}
      <div
        ref={bgContainerRef}
        data-testid="landing-fixed-parallax-bg"
        className="fixed inset-0 -z-50 w-full h-full pointer-events-none overflow-hidden"
      >
        <WindRippleBackground
          containerRef={bgContainerRef}
          src={paddyFieldHero}
          perturbation={0.009}
          overlayClassName="bg-gradient-to-b from-black/10 via-emerald-950/10 to-black/20 dark:from-emerald-950/35 dark:via-black/30 dark:to-emerald-950/45"
        />
      </div>

      {/* ── HERO SECTION (Transparent over fixed paddy field, luxury frosted glass panels) ── */}
      <section className="relative z-10 pt-2 sm:pt-4">
        <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Core Value Proposition & Primary CTA in Frosted Glass */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={HERO_SPRING}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.99 }}
            className="lg:col-span-7 glass-luxury bg-[#f6fbf8]/75 dark:bg-[#051610]/65 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6 text-center lg:text-left transition-all duration-300"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-400/50 text-emerald-900 dark:bg-emerald-900/55 dark:border-emerald-400/35 dark:text-emerald-200 text-xs font-bold tracking-wide shadow-xs backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
              <span>{isBn ? 'ডিজিটাল কৃষি প্ল্যাটফর্ম • আমার হাট' : 'Digital Agri Platform • Amar Haat'}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight sm:leading-tight">
              {isBn ? (
                <>
                  মধ্যস্বত্বভোগী নয়, এবার ফসলের{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 via-teal-700 to-amber-600 dark:from-amber-300 dark:via-emerald-300 dark:to-teal-200">
                    ন্যায্য দাম
                  </span>{' '}
                  সরাসরি কৃষকের হাতে
                </>
              ) : (
                <>
                  Eliminating Middlemen Syndicates:{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 via-teal-700 to-amber-600 dark:from-amber-300 dark:via-emerald-300 dark:to-teal-200">
                    Fair Prices
                  </span>{' '}
                  Directly to Farmers
                </>
              )}
            </h1>

            <p className="text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {isBn
                ? 'আমার হাট — বাংলাদেশের কৃষক ও পাইকারদের সরাসরি সংযোগকারী প্রথম ডিজিটাল কৃষি প্ল্যাটফর্ম। কোনো অদৃশ্য কমিশন, সিন্ডিকেট বা ফড়িয়া ছাড়া নিজের উৎপাদিত ফসল সরাসরি পাইকারের কাছে বিক্রি করে সর্বোচ্চ ন্যায্য লাভ নিশ্চিত করুন।'
                : "Amar Haat is Bangladesh's premier digital agricultural platform connecting farmers directly to verified wholesalers. Trade transparently without exploitative syndicates, brokers, or hidden commissions."}
            </p>

            {/* Value bullets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium">
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{isBn ? '১০০% সিন্ডিকেট-মুক্ত সরাসরি কেনাবেচা' : '100% Direct, syndicate-free trade'}</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{isBn ? 'স্বচ্ছ ও উন্মুক্ত দরদাম নির্ধারণ' : 'Transparent, mutual price agreement'}</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{isBn ? 'কৃত্রিম বুদ্ধিমত্তা চালিত ফসলের ডাক্তার' : 'Smart AI Crop Doctor leaf diagnosis'}</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{isBn ? 'সরাসরি ভয়েস কল ও তাৎক্ষণিক যোগাযোগ' : 'Direct voice calls & real-time messaging'}</span>
              </div>
            </div>

            {/* ── PROMINENT "GET STARTED / নিবন্ধন করুন" CTA ── */}
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                onClick={() => onOpenAuth('register')}
                className="cta-shimmer w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white dark:from-emerald-500 dark:to-teal-500 dark:hover:from-emerald-400 dark:hover:to-teal-400 dark:text-slate-950 font-black text-base sm:text-lg rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-3 group border border-emerald-500/40 dark:border-emerald-300/40"
              >
                <span>{isBn ? 'নিবন্ধন করুন / শুরু করুন' : 'Get Started / Register Now'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                onClick={() => onOpenAuth('login')}
                className="w-full sm:w-auto px-6 py-4 bg-white/70 hover:bg-white/90 text-slate-900 border border-emerald-900/15 hover:border-emerald-500/40 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-white/25 dark:hover:border-emerald-300/50 backdrop-blur-md rounded-2xl font-bold text-sm sm:text-base transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <LogIn className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />
                <span>{isBn ? 'লগইন করুন (Sign In)' : 'Sign In'}</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Right Column: Clean Informational Value Overview in Frosted Glass */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...HERO_SPRING, delay: 0.15 }}
              whileHover={{ y: -5 }}
              className="glass-luxury bg-[#f6fbf8]/75 dark:bg-[#051610]/65 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-5 sm:p-6 space-y-4 transition-all duration-300"
            >
              <div className="flex items-center justify-between border-b border-emerald-900/15 dark:border-emerald-200/15 pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-100/85 text-emerald-800 border border-emerald-400/40 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-400/35">
                    <Sprout className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 uppercase tracking-wider">
                    {isBn ? 'আমার হাট ইকোসিস্টেম' : 'Amar Haat Ecosystem'}
                  </span>
                </div>
                <span className="text-[11px] bg-emerald-100/75 text-emerald-900 border border-emerald-400/40 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-400/25 px-2.5 py-0.5 rounded-full font-semibold">
                  {isBn ? 'কৃষি বাণিজ্য প্ল্যাটফর্ম' : 'Agri Trade Platform'}
                </span>
              </div>

              {/* Welcoming Animated Farmer Accent */}
              <div className="flex items-center gap-3 pt-4 pb-1 px-2 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/10 border border-emerald-500/15">
                <FarmerCharacter language={language} size="md" className="shrink-0" />
                <div className="text-left space-y-1">
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/60 px-2 py-0.5 rounded-full">
                    {isBn ? 'কৃষকের হাসি • সরাসরি বাজার' : 'Direct from Growers'}
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                    {isBn ? 'মাঠের ফসল এবার সরাসরি সঠিক দামে!' : 'Fresh harvests, fair value without middlemen!'}
                  </p>
                </div>
              </div>

              {/* Informational Pillars Showcase */}
              <motion.div
                variants={ecosystemListVariants}
                initial="hidden"
                animate="visible"
                className="space-y-3"
              >
                <motion.div
                  variants={ecosystemItemVariants}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className="group glass-nested flex items-start gap-3 p-3.5 rounded-xl bg-white/60 hover:bg-white/75 active:bg-white/80 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:active:bg-emerald-950/75 backdrop-blur-md border border-emerald-500/20 hover:border-emerald-500/50 dark:border-emerald-400/20 dark:hover:border-emerald-400/50 transition-all duration-300"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-100/90 border border-emerald-400/50 text-emerald-900 dark:bg-emerald-500/25 dark:border-emerald-400/40 dark:text-emerald-200 flex items-center justify-center shrink-0 font-bold text-sm transition-transform duration-300 group-hover:scale-110 group-hover:shadow-[0_0_12px_rgba(16,185,129,0.4)]">
                    ১
                  </div>
                  <div className="text-xs space-y-0.5">
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                      {isBn ? 'সরাসরি কৃষক-পাইকার ট্রেডিং' : 'Direct Farmer-Wholesaler Trading'}
                    </h4>
                    <p className="text-slate-700 dark:text-slate-200 text-[11px] leading-relaxed">
                      {isBn
                        ? 'মাঠের কৃষক সরাসরি পাইকারের সাথে যুক্ত হন। কোনো মধ্যস্বত্বভোগী সিন্ডিকেট বা অসাধু ফড়িয়া নেই।'
                        : 'Direct connection eliminates third-party commission and arat syndicate exploitation.'}
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  variants={ecosystemItemVariants}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className="group glass-nested flex items-start gap-3 p-3.5 rounded-xl bg-white/60 hover:bg-white/75 active:bg-white/80 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:active:bg-emerald-950/75 backdrop-blur-md border border-sky-500/20 hover:border-sky-500/50 dark:border-teal-400/20 dark:hover:border-teal-300/50 transition-all duration-300"
                >
                  <div className="w-8 h-8 rounded-lg bg-sky-100/90 border border-sky-400/50 text-sky-900 dark:bg-sky-500/25 dark:border-sky-400/40 dark:text-sky-200 flex items-center justify-center shrink-0 font-bold text-sm transition-transform duration-300 group-hover:scale-110 group-hover:shadow-[0_0_12px_rgba(56,189,248,0.4)]">
                    ২
                  </div>
                  <div className="text-xs space-y-0.5">
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                      {isBn ? 'উন্মুক্ত ও স্বচ্ছ দরদাম' : 'Fair & Transparent Pricing'}
                    </h4>
                    <p className="text-slate-700 dark:text-slate-200 text-[11px] leading-relaxed">
                      {isBn
                        ? 'কোনো গোপন সিন্ডিকেট ছাড়াই উভয় পক্ষের সম্মতিতে ন্যায্য ও স্বচ্ছ চুক্তি সম্পন্ন করার সুবিধা।'
                        : 'Open, mutually agreed pricing gives growers fair remuneration for their hard work.'}
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  variants={ecosystemItemVariants}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className="group glass-nested flex items-start gap-3 p-3.5 rounded-xl bg-white/60 hover:bg-white/75 active:bg-white/80 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:active:bg-emerald-950/75 backdrop-blur-md border border-amber-500/20 hover:border-amber-500/50 dark:border-amber-400/20 dark:hover:border-amber-300/50 transition-all duration-300"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-100/90 border border-amber-400/50 text-amber-900 dark:bg-amber-500/25 dark:border-amber-400/40 dark:text-amber-200 flex items-center justify-center shrink-0 font-bold text-sm transition-transform duration-300 group-hover:scale-110 group-hover:shadow-[0_0_12px_rgba(251,191,36,0.4)]">
                    ৩
                  </div>
                  <div className="text-xs space-y-0.5">
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                      {isBn ? 'স্মার্ট এআই কৃষি প্রযুক্তি' : 'Smart AI Agricultural Tech'}
                    </h4>
                    <p className="text-slate-700 dark:text-slate-200 text-[11px] leading-relaxed">
                      {isBn
                        ? 'আক্রান্ত পাতার ছবি দিয়ে এআই ক্রপ ডক্টরে ফসলের রোগ নির্ণয় ও পরামর্শের সুযোগ।'
                        : 'AI-assisted leaf disease diagnosis and treatment guidance whenever needed.'}
                    </p>
                  </div>
                </motion.div>
              </motion.div>

              {/* Informational Card CTA */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                onClick={() => onOpenAuth('register')}
                className="cta-shimmer w-full py-3 bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>{isBn ? 'বিনামূল্যে অ্যাকাউন্ট তৈরি করুন' : 'Create Free Account Today'}</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CORE VALUE PROPOSITIONS (কেন আমার হাট?) ── */}
      <motion.section
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={CARD_VIEWPORT}
        transition={HERO_SPRING}
        className="relative z-10 glass-luxury bg-[#f6fbf8]/75 dark:bg-[#051610]/65 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-6 sm:p-10 space-y-8 transition-all duration-300"
      >
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 bg-emerald-100/80 border border-emerald-400/50 dark:text-amber-200 dark:bg-emerald-900/55 dark:border-emerald-400/35 px-3.5 py-1 rounded-full backdrop-blur-md">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-amber-300" />
            <span>{isBn ? 'কৃষি বাণিজ্য সুরক্ষা' : 'Agri Trade Protection'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {isBn ? 'কেন আমার হাট আপনার জন্য সেরা?' : 'Why Choose Amar Haat for Agricultural Trade?'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {isBn
              ? 'কৃষকের উৎপাদিত ফসলের সঠিক মূল্য নিশ্চিত করা এবং পাইকারদের সহজে তাজা ফসল পৌঁছে দেওয়ার একটি সম্পূর্ণ উন্মুক্ত প্ল্যাটফর্ম।'
              : 'A secure, digital marketplace ensuring farmers receive fair prices while wholesale buyers secure fresh produce reliably.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Proposition 1 */}
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ ...HERO_SPRING, delay: 0.05 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-nested bg-white/60 hover:bg-white/75 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 backdrop-blur-md border border-emerald-500/20 hover:border-emerald-500/50 dark:border-emerald-400/20 dark:hover:border-emerald-400/50 rounded-2xl p-6 transition-all duration-300 space-y-3"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-100/90 border border-emerald-300/80 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-400/35 dark:text-emerald-300 flex items-center justify-center font-black">
              <Sprout className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              {isBn ? 'সরাসরি কৃষক-পাইকার ট্রেডিং' : 'Direct Farmer-Wholesaler Trade'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {isBn
                ? 'মাঠের কৃষক সরাসরি পাইকারের সাথে যুক্ত হন। কোনো মধ্যস্বত্বভোগী সিন্ডিকেট বা অসাধু ফড়িয়া নেই, ফলে কৃষক পান সর্বোচ্চ মুনাফা।'
                : 'Direct connection between cultivators and verified arat buyers eliminates extortionate third-party broker cuts.'}
            </p>
          </motion.div>

          {/* Proposition 2 */}
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ ...HERO_SPRING, delay: 0.13 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-nested bg-white/60 hover:bg-white/75 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 backdrop-blur-md border border-sky-500/20 hover:border-sky-500/50 dark:border-sky-400/20 dark:hover:border-sky-400/50 rounded-2xl p-6 transition-all duration-300 space-y-3"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-100/90 border border-blue-300/80 text-blue-700 dark:bg-blue-500/20 dark:border-blue-400/35 dark:text-blue-300 flex items-center justify-center font-black">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              {isBn ? 'ন্যায্য ও স্বচ্ছ বাণিজ্য' : 'Fair & Mutual Agreements'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {isBn
                ? 'কোনো জোরজবরদস্তি বা গোপন সিন্ডিকেট ছাড়াই উভয় পক্ষের সম্মতিতে ন্যায্য দর নির্ধারণের পূর্ণ স্বাধীনতা।'
                : 'Both parties negotiate openly and agree on mutually beneficial rates without syndicate pressure.'}
            </p>
          </motion.div>

          {/* Proposition 3 */}
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ ...HERO_SPRING, delay: 0.21 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-nested bg-white/60 hover:bg-white/75 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 backdrop-blur-md border border-amber-500/20 hover:border-amber-500/50 dark:border-amber-400/20 dark:hover:border-amber-400/50 rounded-2xl p-6 transition-all duration-300 space-y-3"
          >
            <div className="w-12 h-12 rounded-xl bg-rose-100/90 border border-rose-300/80 text-rose-700 dark:bg-rose-500/20 dark:border-rose-400/35 dark:text-rose-300 flex items-center justify-center font-black">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              {isBn ? 'এআই ফসলের ডাক্তার' : 'Smart AI Crop Doctor'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {isBn
                ? 'আক্রান্ত পাতার ছবি আপলোড করলেই কৃত্রিম বুদ্ধিমত্তা তাৎক্ষণিক রোগ নির্ণয় করে এবং সঠিক সমাধান বাতলে দেয়।'
                : 'Instant plant disease diagnosis and verified remedies powered by intelligent agronomy algorithms.'}
            </p>
          </motion.div>

          {/* Proposition 4 */}
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ ...HERO_SPRING, delay: 0.29 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-nested bg-white/60 hover:bg-white/75 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 backdrop-blur-md border border-purple-500/20 hover:border-purple-500/50 dark:border-purple-400/20 dark:hover:border-purple-400/50 rounded-2xl p-6 transition-all duration-300 space-y-3"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-100/90 border border-purple-300/80 text-purple-700 dark:bg-purple-500/20 dark:border-purple-400/35 dark:text-purple-300 flex items-center justify-center font-black">
              <PhoneCall className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              {isBn ? 'সরাসরি যোগাযোগ ও কল' : 'Direct Voice Calls & Chat'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {isBn
                ? 'অ্যাপের ভেতর থেকেই এক ক্লিকে পছন্দের পাইকার বা কৃষকের সাথে কথা বলুন এবং তাৎক্ষণিক চুক্তি নিশ্চিত করুন।'
                : 'Connect directly via instant phone calling or chat to negotiate terms and finalize procurement.'}
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* ── FOR EVERY ROLE SECTION (৪টি অনুমোদিত ভূমিকা) ── */}
      <section className="relative z-10 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={CARD_VIEWPORT}
          transition={HERO_SPRING}
          className="glass-luxury bg-[#f6fbf8]/75 dark:bg-[#051610]/65 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-6 sm:p-8 text-center max-w-2xl mx-auto space-y-2 transition-all duration-300"
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100/85 border border-amber-400/50 dark:text-amber-200 dark:bg-amber-950/55 dark:border-amber-400/35 px-3.5 py-1 rounded-full">
            <Users className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
            <span>{isBn ? 'সবার জন্য সহজ প্ল্যাটফর্ম' : 'Tailored Roles'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {isBn ? 'আমার হাটে কার কী সুবিধা?' : 'Value for Every Stakeholder'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {isBn ? 'কৃষক, পাইকার, খুচরা বিক্রেতা ও ভোক্তা — সবার জন্য রয়েছে সুনির্দিষ্ট সুযোগ।' : 'Empowering four authorized roles with dedicated tools and direct market access.'}
          </p>
        </motion.div>

        <motion.div
          variants={roleGridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={ROLE_VIEWPORT}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {/* Role 1: Farmer */}
          <motion.div
            variants={roleCardVariants}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-luxury bg-[#f6fbf8]/75 hover:bg-[#f6fbf8]/85 dark:bg-[#051610]/65 dark:hover:bg-[#051610]/75 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-xl bg-emerald-100/90 border border-emerald-300/80 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-400/30 dark:text-emerald-300">
                  <Sprout className="w-6 h-6" />
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/30">
                  {isBn ? 'কৃষক' : 'Farmer'}
                </span>
              </div>
              <div className="pt-7 pb-1 flex justify-center">
                <FarmerCharacter language={language} size="md" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-lg">
                {isBn ? 'কৃষক (Farmer)' : 'For Farmers'}
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 font-medium">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'মাঠের ফসল সরাসরি পাইকারের কাছে বিক্রয়' : 'Sell harvests directly to wholesalers'}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'আড়ত সিন্ডিকেটের কমিশন ছাড়াই ন্যায্য লাভ' : 'Zero middleman deductions or commissions'}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'এআই ক্রপ ডক্টর ও খামার খতিয়ান হিসাব' : 'AI Crop Doctor & farm revenue ledger'}</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenAuth('register', 'farmer')}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
            >
              <span>{isBn ? 'কৃষক হিসেবে শুরু করুন' : 'Register as Farmer'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>

          {/* Role 2: Wholesaler */}
          <motion.div
            variants={roleCardVariants}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-luxury bg-[#f6fbf8]/75 hover:bg-[#f6fbf8]/85 dark:bg-[#051610]/65 dark:hover:bg-[#051610]/75 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-xl bg-blue-100/90 border border-blue-300/80 text-blue-700 dark:bg-blue-500/20 dark:border-blue-400/30 dark:text-blue-300">
                  <Briefcase className="w-6 h-6" />
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100/90 text-blue-800 border border-blue-300 dark:bg-blue-500/20 dark:text-blue-200 dark:border-blue-400/30">
                  {isBn ? 'পাইকার' : 'Wholesaler'}
                </span>
              </div>
              <div className="pt-7 pb-1 flex justify-center">
                <WholesalerCharacter language={language} size="md" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-lg">
                {isBn ? 'পাইকার (Wholesaler)' : 'For Wholesalers'}
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 font-medium">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'সরাসরি কৃষকের জমি থেকে তাজা ফসল সংগ্রহ' : 'Procure bulk fresh crops at origin'}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'চাহিদা অনুযায়ী ক্রয় প্রস্তাব পোস্ট করার সুবিধা' : 'Broadcast procurement demand contracts'}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'খুচরা বিক্রেতাদের কাছে নিরাপদ চালান সরবরাহ' : 'Supply verified stock to retailers'}</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenAuth('register', 'wholesaler')}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
            >
              <span>{isBn ? 'পাইকার হিসেবে শুরু করুন' : 'Register as Wholesaler'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>

          {/* Role 3: Retailer */}
          <motion.div
            variants={roleCardVariants}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-luxury bg-[#f6fbf8]/75 hover:bg-[#f6fbf8]/85 dark:bg-[#051610]/65 dark:hover:bg-[#051610]/75 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-xl bg-amber-100/90 border border-amber-300/80 text-amber-700 dark:bg-amber-500/20 dark:border-amber-400/30 dark:text-amber-300">
                  <Store className="w-6 h-6" />
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100/90 text-amber-800 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/30">
                  {isBn ? 'খুচরা বিক্রেতা' : 'Retailer'}
                </span>
              </div>
              <div className="pt-7 pb-1 flex justify-center">
                <RetailerCharacter language={language} size="md" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-lg">
                {isBn ? 'খুচরা বিক্রেতা (Retailer)' : 'For Retailers'}
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 font-medium">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'পাইকারি মূল্যে উন্নত মানের কৃষিপণ্য সংগ্রহ' : 'Source top-grade produce at wholesale'}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'নিয়মিত নির্ভরযোগ্য চালান ও স্টক প্রাপ্তি' : 'Reliable inventory replenishment'}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'ভোক্তাদের কাছে সহজে তাজা পণ্য বিক্রয়' : 'Sell fresh goods to consumers'}</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenAuth('register', 'retailer')}
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 dark:hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
            >
              <span>{isBn ? 'খুচরা বিক্রেতা হিসেবে শুরু' : 'Register as Retailer'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>

          {/* Role 4: Consumer */}
          <motion.div
            variants={roleCardVariants}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-luxury bg-[#f6fbf8]/75 hover:bg-[#f6fbf8]/85 dark:bg-[#051610]/65 dark:hover:bg-[#051610]/75 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-xl bg-purple-100/90 border border-purple-300/80 text-purple-700 dark:bg-purple-500/20 dark:border-purple-400/30 dark:text-purple-300">
                  <ShoppingCart className="w-6 h-6" />
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100/90 text-purple-800 border border-purple-300 dark:bg-purple-500/20 dark:text-purple-200 dark:border-purple-400/30">
                  {isBn ? 'ভোক্তা' : 'Consumer'}
                </span>
              </div>
              <div className="pt-7 pb-1 flex justify-center">
                <ConsumerCharacter language={language} size="md" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-lg">
                {isBn ? 'ভোক্তা (Consumer)' : 'For Consumers'}
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 font-medium">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'রাসায়নিক ও ফরমালিনমুক্ত তাজা সবজি' : 'Fresh, chemical-free farm produce'}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'সাশ্রয়ী খুচরা মূল্যে সরাসরি ডেলিভারি' : 'Affordable direct door delivery'}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <span>{isBn ? 'স্থানীয় কৃষকদের সরাসরি সমর্থন' : 'Support local growers directly'}</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenAuth('register', 'consumer')}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 dark:hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
            >
              <span>{isBn ? 'ভোক্তা হিসেবে শুরু করুন' : 'Register as Consumer'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* ── HOW IT WORKS (সহজ ৩টি ধাপে আমার হাট) ── */}
      <motion.section
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={CARD_VIEWPORT}
        transition={HERO_SPRING}
        className="relative z-10 glass-luxury bg-[#f6fbf8]/75 dark:bg-[#051610]/65 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-6 sm:p-10 space-y-8 transition-all duration-300"
      >
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="inline-block text-xs font-bold text-amber-900 bg-amber-100/85 border border-amber-400/50 dark:text-amber-300 dark:bg-amber-950/55 dark:border-amber-400/35 px-3 py-1 rounded-full uppercase tracking-widest">
            {isBn ? 'সহজ ও নিরাপদ প্রক্রিয়া' : 'Seamless 3-Step Process'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {isBn ? 'কীভাবে কাজ করে আমার হাট?' : 'How Amar Haat Works'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {isBn ? 'কোনো জটিলতা ছাড়াই মাত্র ৩টি সহজ ধাপে কৃষিপণ্য কেনাবেচা করুন।' : 'Start buying or selling verified agricultural produce in minutes.'}
          </p>
        </div>

        {/* Animated 4-Tier Supply Chain Character Strip */}
        <div className="glass-nested rounded-2xl bg-white/55 dark:bg-emerald-950/40 border border-emerald-500/20 px-4 py-4">
          <div className="flex items-center justify-between gap-1 sm:gap-3 max-w-3xl mx-auto">
            <div className="flex flex-col items-center gap-1 shrink-0">
              <FarmerCharacter language={language} size="sm" showSpeechOnHover={false} />
              <span className="text-[10px] sm:text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                {isBn ? 'কৃষক' : 'Farmer'}
              </span>
            </div>

            <svg className="flex-1 h-4 min-w-[20px]" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
              <motion.line
                x1="2"
                y1="6"
                x2="98"
                y2="6"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
                animate={{ strokeDashoffset: [24, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
              />
            </svg>

            <div className="flex flex-col items-center gap-1 shrink-0">
              <WholesalerCharacter language={language} size="sm" showSpeechOnHover={false} />
              <span className="text-[10px] sm:text-xs font-extrabold text-blue-800 dark:text-blue-300">
                {isBn ? 'পাইকার' : 'Wholesaler'}
              </span>
            </div>

            <svg className="flex-1 h-4 min-w-[20px]" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
              <motion.line
                x1="2"
                y1="6"
                x2="98"
                y2="6"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
                animate={{ strokeDashoffset: [24, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
              />
            </svg>

            <div className="flex flex-col items-center gap-1 shrink-0">
              <RetailerCharacter language={language} size="sm" showSpeechOnHover={false} />
              <span className="text-[10px] sm:text-xs font-extrabold text-amber-800 dark:text-amber-300">
                {isBn ? 'খুচরা' : 'Retailer'}
              </span>
            </div>

            <svg className="flex-1 h-4 min-w-[20px]" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
              <motion.line
                x1="2"
                y1="6"
                x2="98"
                y2="6"
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
                animate={{ strokeDashoffset: [24, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
              />
            </svg>

            <div className="flex flex-col items-center gap-1 shrink-0">
              <ConsumerCharacter language={language} size="sm" showSpeechOnHover={false} />
              <span className="text-[10px] sm:text-xs font-extrabold text-purple-800 dark:text-purple-300">
                {isBn ? 'ভোক্তা' : 'Consumer'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Step 1 */}
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ ...HERO_SPRING, delay: 0.06 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-nested bg-white/60 hover:bg-white/75 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 border border-emerald-500/20 hover:border-emerald-500/50 dark:border-emerald-400/20 dark:hover:border-emerald-400/50 rounded-2xl p-6 space-y-3 relative backdrop-blur-md transition-all duration-300"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 font-black text-base flex items-center justify-center shadow-md">
              ১
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              {isBn ? 'বিনামূল্যে নিবন্ধন করুন' : '1. Free Registration'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {isBn
                ? 'মোবাইল নম্বর ও নিজের ভূমিকা (কৃষক বা পাইকার) নির্বাচন করে মাত্র ১ মিনিটে অ্যাকাউন্ট তৈরি করুন।'
                : 'Sign up in under 60 seconds with your mobile number and select your designated role.'}
            </p>
          </motion.div>

          {/* Step 2 */}
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ ...HERO_SPRING, delay: 0.14 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-nested bg-white/60 hover:bg-white/75 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 border border-amber-500/20 hover:border-amber-500/50 dark:border-amber-400/20 dark:hover:border-amber-400/50 rounded-2xl p-6 space-y-3 relative backdrop-blur-md transition-all duration-300"
          >
            <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 dark:bg-amber-400 dark:text-slate-950 font-black text-base flex items-center justify-center shadow-md">
              ২
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              {isBn ? 'ফসল যোগ করুন বা চাহিদা জানুন' : '2. List Crops or Demand'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {isBn
                ? 'কৃষক ফসলের বিবরণ দিয়ে তালিকাভুক্ত করবেন এবং পাইকাররা সরাসরি নিজেদের চাহিদা ও অফার জানাবেন।'
                : 'Farmers publish crop volume and expected rate; wholesalers broadcast procurement demands.'}
            </p>
          </motion.div>

          {/* Step 3 */}
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ ...HERO_SPRING, delay: 0.22 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-nested bg-white/60 hover:bg-white/75 dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 border border-teal-500/20 hover:border-teal-500/50 dark:border-teal-400/20 dark:hover:border-teal-400/50 rounded-2xl p-6 space-y-3 relative backdrop-blur-md transition-all duration-300"
          >
            <div className="w-10 h-10 rounded-full bg-teal-600 text-white dark:bg-teal-400 dark:text-slate-950 font-black text-base flex items-center justify-center shadow-md">
              ৩
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              {isBn ? 'সরাসরি কথা বলে চুক্তি সম্পন্ন' : '3. Connect & Finalize'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {isBn
                ? 'সরাসরি ফোন বা চ্যাটে কথা বলে দরদাম চূড়ান্ত করে নিরাপদে ডেলিভারি ও লেনদেন সম্পন্ন করুন।'
                : 'Connect via instant calling or chat, agree on terms, and complete verified dispatch.'}
            </p>
          </motion.div>
        </div>

        {/* Center CTA */}
        <div className="text-center pt-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            onClick={() => onOpenAuth('register')}
            className="cta-shimmer px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-black text-sm sm:text-base rounded-2xl shadow-lg transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <span>{isBn ? 'নিবন্ধন করুন / শুরু করুন' : 'Create Free Account Today'}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </motion.section>

      {/* ── BIG BOTTOM CALL TO ACTION BANNER (Luxury Glassmorphic) ── */}
      <motion.section
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={CARD_VIEWPORT}
        transition={HERO_SPRING}
        className="relative z-10 glass-luxury bg-[#f6fbf8]/75 dark:bg-[#051610]/65 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-8 sm:p-12 text-center space-y-6 overflow-hidden transition-all duration-300"
      >
        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/85 text-emerald-900 border border-emerald-400/50 dark:bg-emerald-900/55 dark:text-emerald-200 dark:border-emerald-400/35 text-xs font-bold">
            <Award className="w-4 h-4 text-amber-600 dark:text-amber-300" />
            <span>{isBn ? 'বাংলাদেশ কৃষি প্ল্যাটফর্ম' : 'Bangladesh Agri Platform'}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {isBn
              ? 'আপনার ফসলের সেরা দাম নিশ্চিত করতে আজই যুক্ত হোন'
              : 'Join Amar Haat Today and Maximize Your Agri Revenue'}
          </h2>

          <p className="text-slate-700 dark:text-slate-200 text-xs sm:text-sm leading-relaxed max-w-xl mx-auto">
            {isBn
              ? 'হাজারো কৃষক ও পাইকার ইতিমধ্যেই আমার হাটে নিয়মিত ব্যবসা করছেন। কোনো ফড়িয়া বা সিন্ডিকেটের ভয় ছাড়া আজই নিজের ফসল বিক্রি শুরু করুন।'
              : 'Growers and wholesale buyers are already connecting on Amar Haat. Register today for direct, transparent agricultural commerce.'}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 24 }}
              onClick={() => onOpenAuth('register')}
              className="cta-shimmer w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white dark:from-emerald-500 dark:to-teal-500 dark:hover:from-emerald-400 dark:hover:to-teal-400 dark:text-slate-950 font-black text-base sm:text-lg rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 border border-emerald-500/40 dark:border-emerald-300/40"
            >
              <span>{isBn ? 'নিবন্ধন করুন / শুরু করুন' : 'Get Started / Register'}</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 24 }}
              onClick={() => onOpenAuth('login')}
              className="w-full sm:w-auto px-6 py-4 bg-white/70 hover:bg-white/90 text-slate-900 border border-emerald-900/15 hover:border-emerald-500/40 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-white/25 dark:hover:border-emerald-300/50 backdrop-blur-md rounded-2xl font-bold text-sm sm:text-base transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>{isBn ? 'লগইন করুন (Sign In)' : 'Sign In'}</span>
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* ── GLASSMORPHIC PUBLIC FOOTER (Themed Light & Dark) ── */}
      <motion.div
        role="contentinfo"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={CARD_VIEWPORT}
        transition={HERO_SPRING}
        className="relative z-10 glass-luxury bg-[#f6fbf8]/75 dark:bg-[#051610]/65 backdrop-blur-xl backdrop-saturate-150 rounded-2xl p-6 sm:p-8 text-xs text-slate-700 dark:text-slate-200 space-y-4 transition-all duration-300"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                {isBn ? 'আমার হাট (Amar Haat)' : 'Amar Haat'}
              </span>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                {isBn ? 'বাংলাদেশের কৃষক ও পাইকারদের ডিজিটাল প্ল্যাটফর্ম' : 'Digital Agricultural Trading Network of Bangladesh'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-slate-700 dark:text-slate-200 font-semibold">
            <button onClick={() => onOpenAuth('register')} className="hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer">
              {isBn ? 'নিবন্ধন করুন' : 'Register'}
            </button>
            <button onClick={() => onOpenAuth('login')} className="hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer">
              {isBn ? 'লগইন করুন' : 'Sign In'}
            </button>
            <span className="text-slate-400 dark:text-white/30">•</span>
            <span className="text-slate-700 dark:text-slate-200">
              {isBn ? 'কৃষি হেল্পলাইন: ১৬১২৩' : 'Agri Helpline: 16123'}
            </span>
          </div>
        </div>

        <div className="text-center text-[11px] text-slate-600 dark:text-slate-300 border-t border-emerald-900/10 dark:border-white/10 pt-4">
          © {new Date().getFullYear()} {isBn ? 'আমার হাট • সর্বস্বত্ব সংরক্ষিত।' : 'Amar Haat • All rights reserved.'}
        </div>
      </motion.div>
    </div>
  );
};
