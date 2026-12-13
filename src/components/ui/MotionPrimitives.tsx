import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export const DASHBOARD_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 26,
};

export const MODAL_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 28,
};

export const DASHBOARD_VIEWPORT = {
  once: true,
  amount: 0.1 as const,
};

export const staggerGridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: DASHBOARD_SPRING,
  },
};

export const MotionPage: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  className = '',
  ...props
}) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={DASHBOARD_SPRING}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export const MotionCard: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  className = '',
  ...props
}) => (
  <motion.div
    whileHover={{ y: -4 }}
    whileTap={{ scale: 0.985 }}
    transition={DASHBOARD_SPRING}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export const MotionModal: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  className = '',
  ...props
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95, y: 10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.96, y: 8 }}
    transition={MODAL_SPRING}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export const MotionButton: React.FC<HTMLMotionProps<'button'>> = ({
  children,
  className = '',
  ...props
}) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.97 }}
    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
    className={className}
    {...props}
  >
    {children}
  </motion.button>
);

export const RoleTabPill: React.FC<{ layoutId: string }> = ({ layoutId }) => (
  <motion.span
    layoutId={layoutId}
    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
    className="role-pill-active absolute inset-0 rounded-xl z-0"
  />
);

export const MotionTabPanel: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  className = '',
  ...props
}) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.22, ease: 'easeOut' }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);
