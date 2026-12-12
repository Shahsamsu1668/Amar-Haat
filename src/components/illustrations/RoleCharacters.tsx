import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Language } from '../../types';

export interface CharacterProps {
  language: Language;
  size?: 'sm' | 'md' | 'lg';
  showSpeechOnHover?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-14 h-14 sm:w-16 sm:h-16',
  md: 'w-28 h-28 sm:w-32 sm:h-32',
  lg: 'w-32 h-32 sm:w-36 sm:h-36',
};

interface WrapperProps {
  speech: string;
  size: 'sm' | 'md' | 'lg';
  showSpeechOnHover: boolean;
  glowClass: string;
  className?: string;
  children: React.ReactNode;
}

const CharacterStage: React.FC<WrapperProps> = ({
  speech,
  size,
  showSpeechOnHover,
  glowClass,
  className = '',
  children,
}) => {
  const [hovered, setHovered] = useState(false);
  const [tapped, setTapped] = useState(false);
  const showBubble = showSpeechOnHover && (hovered || tapped);

  return (
    <motion.div
      className={`relative inline-flex flex-col items-center justify-center select-none cursor-pointer ${className}`}
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onTap={() => {
        if (showSpeechOnHover) setTapped((prev) => !prev);
      }}
    >
      {/* Speech Bubble */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="absolute -top-9 z-30 whitespace-nowrap rounded-full bg-white/95 dark:bg-emerald-950/95 text-slate-900 dark:text-emerald-100 border border-emerald-400/60 dark:border-emerald-400/50 px-3 py-1 text-[10px] sm:text-[11px] font-extrabold shadow-lg pointer-events-none"
          >
            {speech}
            <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-white/95 dark:bg-emerald-950/95 border-r border-b border-emerald-400/60 dark:border-emerald-400/50" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Soft Radial Spotlight Glow */}
      <span
        aria-hidden="true"
        className={`absolute inset-1 rounded-full blur-xl opacity-80 pointer-events-none ${glowClass}`}
      />

      {/* Character Bobbing Container */}
      <motion.div
        className={`relative z-10 ${SIZE_CLASSES[size]}`}
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 1. FARMER CHARACTER (কৃষক)
 * Gamcha over shoulder, waving hand, glowing smartphone & fresh crop basket
 * ────────────────────────────────────────────────────────────────────────── */
export const FarmerCharacter: React.FC<CharacterProps> = ({
  language,
  size = 'md',
  showSpeechOnHover = true,
  className = '',
}) => {
  const speech = language === 'bn' ? 'ন্যায্য দাম এবার সরাসরি!' : 'Fair prices directly!';

  return (
    <CharacterStage
      speech={speech}
      size={size}
      showSpeechOnHover={showSpeechOnHover}
      glowClass="bg-gradient-to-br from-emerald-400/40 via-amber-300/30 to-teal-400/20 dark:from-emerald-400/35 dark:via-amber-400/25 dark:to-transparent"
      className={className}
    >
      <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-md" aria-hidden="true">
        {/* Ground shadow */}
        <ellipse cx="80" cy="148" rx="46" ry="6" fill="rgba(6, 78, 59, 0.22)" />

        {/* Floating leaf accent */}
        <motion.g
          animate={{ y: [0, -5, 0], rotate: [0, 8, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '132px', originY: '36px' }}
        >
          <path d="M126 36 C132 24, 144 26, 140 38 C136 44, 128 42, 126 36 Z" fill="#34d399" />
          <path d="M127 37 L137 31" stroke="#065f46" strokeWidth="1.5" strokeLinecap="round" />
        </motion.g>

        {/* Waving Right Arm */}
        <motion.g
          animate={{ rotate: [0, 14, -5, 12, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '52px', originY: '92px' }}
        >
          <path d="M52 92 C36 82, 30 66, 36 52" stroke="#d97757" strokeWidth="11" strokeLinecap="round" fill="none" />
          <circle cx="36" cy="50" r="7" fill="#e69272" />
        </motion.g>

        {/* Body / Kurta */}
        <path d="M52 84 C52 72, 108 72, 108 84 L114 134 C114 140, 46 140, 46 134 Z" fill="#10b981" />
        <path d="M74 82 L86 82 L84 108 L76 108 Z" fill="#059669" />

        {/* Traditional Red-White Checkered Gamcha over Shoulder */}
        <path d="M54 78 C64 74, 72 86, 70 116 L54 116 C52 96, 50 86, 54 78 Z" fill="#ef4444" />
        <path d="M55 86 H69 M55 96 H69 M55 106 H69" stroke="#fef2f2" strokeWidth="2.5" />
        <path d="M60 78 V116 M66 80 V116" stroke="#fca5a5" strokeWidth="1.5" />

        {/* Head & Friendly Face */}
        <motion.g
          animate={{ rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '80px', originY: '66px' }}
        >
          {/* Neck */}
          <rect x="73" y="64" width="14" height="14" rx="5" fill="#d97757" />
          {/* Face */}
          <circle cx="80" cy="48" r="22" fill="#e69272" />
          {/* Hair */}
          <path d="M58 46 C58 28, 102 28, 102 46 C96 34, 64 34, 58 46 Z" fill="#1f2937" />
          {/* Straw/Farmer Cap Brim */}
          <path d="M56 36 C64 22, 96 22, 104 36 Z" fill="#fbbf24" />
          <path d="M52 36 Q80 42 108 36" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" fill="none" />

          {/* Eyes with subtle blink */}
          <motion.g
            animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
            transition={{ duration: 3.8, repeat: Infinity, times: [0, 0.45, 0.48, 0.52, 1] }}
            style={{ originY: '48px' }}
          >
            <circle cx="72" cy="48" r="2.6" fill="#111827" />
            <circle cx="88" cy="48" r="2.6" fill="#111827" />
          </motion.g>
          {/* Rosy cheeks */}
          <circle cx="66" cy="54" r="3" fill="#fb7185" opacity="0.45" />
          <circle cx="94" cy="54" r="3" fill="#fb7185" opacity="0.45" />
          {/* Warm smile */}
          <path d="M72 56 Q80 63 88 56" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </motion.g>

        {/* Left Arm holding Smartphone */}
        <path d="M108 88 C118 96, 122 106, 114 112" stroke="#d97757" strokeWidth="10" strokeLinecap="round" fill="none" />
        <g transform="translate(106, 86)">
          <rect x="0" y="0" width="18" height="28" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
          <motion.rect
            x="2.5"
            y="3"
            width="13"
            height="20"
            rx="2"
            fill="#34d399"
            animate={{ opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <circle cx="9" cy="13" r="3" fill="#ffffff" opacity="0.9" />
        </g>

        {/* Fresh Crop Basket */}
        <g transform="translate(46, 116)">
          <path d="M4 12 L10 30 H44 L50 12 Z" fill="#d97706" />
          <path d="M2 12 H52" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="16" cy="9" r="7" fill="#ef4444" />
          <circle cx="28" cy="7" r="8" fill="#22c55e" />
          <circle cx="39" cy="10" r="6.5" fill="#f59e0b" />
        </g>
      </svg>
    </CharacterStage>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 2. WHOLESALER CHARACTER (পাইকার)
 * Vest & collared shirt, tablet with floating order badges, produce crates
 * ────────────────────────────────────────────────────────────────────────── */
export const WholesalerCharacter: React.FC<CharacterProps> = ({
  language,
  size = 'md',
  showSpeechOnHover = true,
  className = '',
}) => {
  const speech = language === 'bn' ? 'সরাসরি মাঠ থেকে পাইকারি!' : 'Direct farm sourcing!';

  return (
    <CharacterStage
      speech={speech}
      size={size}
      showSpeechOnHover={showSpeechOnHover}
      glowClass="bg-gradient-to-br from-blue-400/40 via-emerald-300/25 to-indigo-400/20 dark:from-blue-400/35 dark:via-teal-400/20 dark:to-transparent"
      className={className}
    >
      <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-md" aria-hidden="true">
        <ellipse cx="80" cy="148" rx="48" ry="6" fill="rgba(30, 58, 138, 0.22)" />

        {/* Floating Order Notification Badge */}
        <motion.g
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect x="114" y="24" width="32" height="20" rx="8" fill="#f59e0b" />
          <text x="130" y="38" textAnchor="middle" fontSize="11" fontWeight="900" fill="#111827">
            +5t
          </text>
        </motion.g>

        {/* Body & Vest */}
        <path d="M50 84 C50 72, 110 72, 110 84 L114 136 C114 142, 46 142, 46 136 Z" fill="#e0f2fe" />
        <path d="M56 78 L74 80 L72 136 L50 136 Z" fill="#1d4ed8" />
        <path d="M104 78 L86 80 L88 136 L110 136 Z" fill="#1d4ed8" />

        {/* Head */}
        <motion.g
          animate={{ rotate: [1, -1.5, 1] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '80px', originY: '66px' }}
        >
          <rect x="73" y="64" width="14" height="14" rx="5" fill="#d97757" />
          <circle cx="80" cy="48" r="21" fill="#e69272" />
          <path d="M59 44 C60 26, 100 26, 101 44 C94 34, 66 34, 59 44 Z" fill="#0f172a" />
          <motion.g
            animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
            transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.6, 0.63, 0.67, 1] }}
            style={{ originY: '48px' }}
          >
            <circle cx="72" cy="48" r="2.5" fill="#111827" />
            <circle cx="88" cy="48" r="2.5" fill="#111827" />
          </motion.g>
          <path d="M73 56 Q80 62 87 56" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </motion.g>

        {/* Left Arm holding Tablet */}
        <path d="M108 88 C120 96, 122 108, 110 112" stroke="#d97757" strokeWidth="10" strokeLinecap="round" fill="none" />
        <g transform="translate(94, 86)">
          <rect x="0" y="0" width="28" height="22" rx="4" fill="#0f172a" stroke="#60a5fa" strokeWidth="1.5" />
          <motion.rect
            x="3"
            y="3"
            width="22"
            height="16"
            rx="2"
            fill="#38bdf8"
            animate={{ opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          />
          <path d="M7 11 L11 15 L20 7" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>

        {/* Stacked Wholesale Crates */}
        <g transform="translate(24, 106)">
          <rect x="0" y="12" width="38" height="24" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
          <line x1="4" y1="20" x2="34" y2="20" stroke="#fde68a" strokeWidth="2" />
          <line x1="4" y1="28" x2="34" y2="28" stroke="#fde68a" strokeWidth="2" />
          <circle cx="12" cy="9" r="5" fill="#10b981" />
          <circle cx="21" cy="8" r="6" fill="#fbbf24" />
          <circle cx="30" cy="9" r="5" fill="#ef4444" />
        </g>
      </svg>
    </CharacterStage>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 3. RETAILER CHARACTER (খুচরা বিক্রেতা)
 * Cheerful vendor behind striped mini produce stall with fresh veggies & phone
 * ────────────────────────────────────────────────────────────────────────── */
export const RetailerCharacter: React.FC<CharacterProps> = ({
  language,
  size = 'md',
  showSpeechOnHover = true,
  className = '',
}) => {
  const speech = language === 'bn' ? 'তাজা স্টক, সহজ অর্ডার!' : 'Fresh stock, easy orders!';

  return (
    <CharacterStage
      speech={speech}
      size={size}
      showSpeechOnHover={showSpeechOnHover}
      glowClass="bg-gradient-to-br from-amber-400/40 via-emerald-300/25 to-orange-400/20 dark:from-amber-400/35 dark:via-emerald-400/20 dark:to-transparent"
      className={className}
    >
      <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-md" aria-hidden="true">
        <ellipse cx="80" cy="148" rx="52" ry="6" fill="rgba(180, 83, 9, 0.22)" />

        {/* Mini Stall Awning */}
        <path d="M22 34 L138 34 L144 50 L16 50 Z" fill="#f59e0b" />
        <path d="M36 34 L34 50 H52 L54 34 Z M72 34 L72 50 H88 L88 34 Z M108 34 L110 50 H126 L124 34 Z" fill="#ef4444" />
        <rect x="24" y="50" width="4" height="58" fill="#78350f" />
        <rect x="132" y="50" width="4" height="58" fill="#78350f" />

        {/* Shopkeeper Body */}
        <path d="M56 84 C56 76, 104 76, 104 84 L108 112 H52 Z" fill="#0d9488" />

        {/* Head */}
        <motion.g
          animate={{ rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '80px', originY: '72px' }}
        >
          <rect x="74" y="70" width="12" height="10" rx="4" fill="#d97757" />
          <circle cx="80" cy="56" r="18" fill="#e69272" />
          <path d="M62 53 C62 37, 98 37, 98 53 C92 43, 68 43, 62 53 Z" fill="#1f2937" />
          <motion.g
            animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
            transition={{ duration: 3.5, repeat: Infinity, times: [0, 0.5, 0.53, 0.57, 1] }}
            style={{ originY: '56px' }}
          >
            <circle cx="73" cy="56" r="2.3" fill="#111827" />
            <circle cx="87" cy="56" r="2.3" fill="#111827" />
          </motion.g>
          <path d="M74 63 Q80 68 86 63" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </motion.g>

        {/* Waving Hand with Fresh Tomato */}
        <motion.g
          animate={{ rotate: [0, -10, 8, -8, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '104px', originY: '90px' }}
        >
          <path d="M104 90 L122 76" stroke="#d97757" strokeWidth="9" strokeLinecap="round" />
          <circle cx="125" cy="72" r="7" fill="#ef4444" />
          <path d="M123 65 L125 69 L128 65" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
        </motion.g>

        {/* Market Stall Counter */}
        <rect x="20" y="106" width="120" height="36" rx="6" fill="#d97706" stroke="#92400e" strokeWidth="2" />
        <rect x="28" y="114" width="104" height="20" rx="4" fill="#fef3c7" opacity="0.35" />

        {/* Fresh Produce Baskets on Counter */}
        <circle cx="48" cy="102" r="7" fill="#22c55e" />
        <circle cx="60" cy="101" r="7.5" fill="#ef4444" />
        <circle cx="74" cy="102" r="6.5" fill="#f97316" />

        {/* Glowing Phone on Counter */}
        <g transform="translate(96, 86)">
          <rect x="0" y="0" width="16" height="24" rx="3.5" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.2" />
          <motion.rect
            x="2.5"
            y="3"
            width="11"
            height="16"
            rx="1.5"
            fill="#34d399"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </g>
      </svg>
    </CharacterStage>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 4. CONSUMER CHARACTER (ভোক্তা)
 * Happy customer carrying eco-friendly veggie tote + checking verified phone
 * ────────────────────────────────────────────────────────────────────────── */
export const ConsumerCharacter: React.FC<CharacterProps> = ({
  language,
  size = 'md',
  showSpeechOnHover = true,
  className = '',
}) => {
  const speech = language === 'bn' ? 'ভেজালমুক্ত তাজা ফসল!' : 'Fresh & authentic produce!';

  return (
    <CharacterStage
      speech={speech}
      size={size}
      showSpeechOnHover={showSpeechOnHover}
      glowClass="bg-gradient-to-br from-purple-400/40 via-emerald-300/25 to-pink-400/20 dark:from-purple-400/35 dark:via-emerald-400/20 dark:to-transparent"
      className={className}
    >
      <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-md" aria-hidden="true">
        <ellipse cx="80" cy="148" rx="46" ry="6" fill="rgba(107, 33, 168, 0.2)" />

        {/* Floating Sparkle */}
        <motion.g
          animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '34px', originY: '42px' }}
        >
          <path d="M34 32 L37 39 L44 42 L37 45 L34 52 L31 45 L24 42 L31 39 Z" fill="#fbbf24" />
        </motion.g>

        {/* Body */}
        <path d="M54 84 C54 72, 106 72, 106 84 L112 136 C112 142, 48 142, 48 136 Z" fill="#9333ea" />

        {/* Head */}
        <motion.g
          animate={{ rotate: [1.5, -1.5, 1.5] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '80px', originY: '66px' }}
        >
          <rect x="74" y="64" width="12" height="14" rx="5" fill="#d97757" />
          <circle cx="80" cy="48" r="21" fill="#e69272" />
          <path d="M58 46 C58 26, 102 26, 102 46 C96 34, 64 34, 58 46 Z" fill="#1f2937" />
          <motion.g
            animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
            transition={{ duration: 3.9, repeat: Infinity, times: [0, 0.55, 0.58, 0.62, 1] }}
            style={{ originY: '48px' }}
          >
            <circle cx="72" cy="48" r="2.5" fill="#111827" />
            <circle cx="88" cy="48" r="2.5" fill="#111827" />
          </motion.g>
          <circle cx="65" cy="54" r="3" fill="#fb7185" opacity="0.45" />
          <circle cx="95" cy="54" r="3" fill="#fb7185" opacity="0.45" />
          <path d="M72 56 Q80 63 88 56" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </motion.g>

        {/* Eco Tote Bag with Fresh Veggies */}
        <g transform="translate(26, 98)">
          <path d="M10 10 C10 0, 26 0, 26 10" stroke="#92400e" strokeWidth="3" fill="none" />
          {/* Leafy Greens peeking out */}
          <circle cx="12" cy="10" r="6.5" fill="#22c55e" />
          <circle cx="22" cy="8" r="7" fill="#16a34a" />
          <circle cx="29" cy="11" r="5.5" fill="#ef4444" />
          {/* Tote Bag Body */}
          <rect x="4" y="12" width="32" height="32" rx="5" fill="#d97706" stroke="#b45309" strokeWidth="1.5" />
          <circle cx="20" cy="28" r="6" fill="#fef3c7" opacity="0.4" />
        </g>

        {/* Right Arm holding Smartphone with Green Checkmark */}
        <path d="M106 88 C118 96, 122 106, 114 112" stroke="#d97757" strokeWidth="10" strokeLinecap="round" fill="none" />
        <g transform="translate(106, 82)">
          <rect x="0" y="0" width="20" height="30" rx="4" fill="#1e293b" stroke="#c084fc" strokeWidth="1.4" />
          <motion.rect
            x="2.5"
            y="3"
            width="15"
            height="22"
            rx="2"
            fill="#10b981"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2.1, repeat: Infinity }}
          />
          <path d="M6 14 L9.5 17.5 L15 10.5" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      </svg>
    </CharacterStage>
  );
};
