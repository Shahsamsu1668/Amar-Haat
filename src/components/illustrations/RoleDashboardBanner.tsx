import React from 'react';
import { motion } from 'framer-motion';
import { Language } from '../../types';
import {
  FarmerCharacter,
  WholesalerCharacter,
  RetailerCharacter,
  ConsumerCharacter,
} from './RoleCharacters';
import { PublicAuthRole } from './LiquidAuthWavePanel';

interface RoleDashboardBannerProps {
  role: PublicAuthRole;
  language: Language;
  badgeIcon: React.ReactNode;
  badgeText: string;
  title: React.ReactNode;
  subtitle: React.ReactNode;
  actions?: React.ReactNode;
  extraContent?: React.ReactNode;
  gradientClass?: string;
}

const DEFAULT_GRADIENTS: Record<PublicAuthRole, string> = {
  farmer: 'from-emerald-950/90 via-emerald-900/85 to-[#064e3b]/90',
  wholesaler: 'from-teal-950/90 via-emerald-950/85 to-[#0f766e]/90',
  retailer: 'from-[#064e3b]/90 via-emerald-900/85 to-amber-950/85',
  consumer: 'from-emerald-950/90 via-teal-900/85 to-[#047857]/90',
};

function renderRoleCharacter(role: PublicAuthRole, language: Language, size: 'sm' | 'md') {
  if (role === 'farmer') return <FarmerCharacter language={language} size={size} />;
  if (role === 'wholesaler') return <WholesalerCharacter language={language} size={size} />;
  if (role === 'retailer') return <RetailerCharacter language={language} size={size} />;
  return <ConsumerCharacter language={language} size={size} />;
}

/**
 * Sleek Role-Adaptive Dashboard Hero Banner (.glass-luxury)
 * Features an organic curved SVG liquid wave edge, floating 3D glass orbs,
 * and the matching interactive cartoon character inside a soft glowing halo.
 */
export const RoleDashboardBanner: React.FC<RoleDashboardBannerProps> = ({
  role,
  language,
  badgeIcon,
  badgeText,
  title,
  subtitle,
  actions,
  extraContent,
  gradientClass,
}) => {
  const bgGradient = gradientClass || DEFAULT_GRADIENTS[role];

  return (
    <div
      className={`glass-luxury bg-gradient-to-r ${bgGradient} backdrop-blur-2xl backdrop-saturate-150 rounded-3xl p-5 sm:p-7 text-white shadow-xl relative`}
    >
      {/* Organic Curved Liquid Wave Accent on Right Edge */}
      <svg
        viewBox="0 0 400 200"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-full w-2/3 sm:w-1/2 opacity-45"
      >
        <path
          d="M 140 0 C 80 65, 190 135, 110 200 L 400 200 L 400 0 Z"
          style={{ fill: 'var(--role-aurora-1)' }}
        />
        <path
          d="M 140 0 C 80 65, 190 135, 110 200"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="2"
        />
      </svg>

      {/* Subtle Floating 3D Glass Orbs */}
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, -8, 0], x: [0, 4, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-5 right-14 w-20 h-20 rounded-full"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.36), rgba(255,255,255,0.06) 52%, rgba(0,0,0,0.18) 100%)',
        }}
      />
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, 7, 0], x: [0, -5, 0] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        className="pointer-events-none absolute -bottom-6 left-1/3 w-16 h-16 rounded-full"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, var(--role-aurora-2), rgba(255,255,255,0.05) 55%, rgba(0,0,0,0.15) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl flex-1">
          <div className="inline-flex items-center gap-2 bg-white/12 backdrop-blur-md border border-white/25 px-3 py-1 rounded-full text-xs font-semibold text-emerald-100">
            {badgeIcon}
            <span>{badgeText}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {title}
          </h1>
          <p className="text-emerald-100/90 text-xs sm:text-sm leading-relaxed">
            {subtitle}
          </p>
          {extraContent}
        </div>

        {/* Right Side: Interactive Role Character + Action Buttons */}
        <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center gap-4 shrink-0 w-full md:w-auto justify-between md:justify-end">
          <div className="relative pt-4 sm:pt-2 flex items-center justify-center self-center sm:self-auto">
            <span
              aria-hidden="true"
              className="absolute inset-1 rounded-full blur-xl opacity-75 pointer-events-none"
              style={{ background: 'var(--role-aurora-2)' }}
            />
            <div className="relative z-10 p-1.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg">
              {renderRoleCharacter(role, language, 'sm')}
            </div>
          </div>

          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
      </div>
    </div>
  );
};

interface RoleEmptyStateProps {
  role: PublicAuthRole;
  language: Language;
  title: string;
  description: string;
  action?: React.ReactNode;
}

/**
 * Welcoming Empty State card with compact animated role character (zero fake/demo data).
 */
export const RoleEmptyState: React.FC<RoleEmptyStateProps> = ({
  role,
  language,
  title,
  description,
  action,
}) => (
  <div className="glass-nested bg-white/80 dark:bg-[#051610]/65 backdrop-blur-xl rounded-3xl border border-stone-200/80 dark:border-emerald-500/20 p-8 sm:p-10 text-center space-y-3">
    <div className="flex justify-center pt-4">
      {renderRoleCharacter(role, language, 'sm')}
    </div>
    <h4 className="font-extrabold text-stone-900 dark:text-white text-sm sm:text-base">{title}</h4>
    <p className="text-xs text-stone-500 dark:text-stone-300 max-w-md mx-auto leading-relaxed">
      {description}
    </p>
    {action && <div className="pt-2">{action}</div>}
  </div>
);
