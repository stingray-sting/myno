import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-beige/20 py-16 text-center"
    >
      <div className="mb-4 text-gold/70">{icon}</div>
      <h3 className="font-display text-lg text-parchment">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-parchment/50">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}
