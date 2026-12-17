import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE } from '@/config/motion';
import { IN_VIEW } from './inView';

export function Rise({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={{ duration: 0.9, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
