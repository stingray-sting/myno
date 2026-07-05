import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

interface AddBookSlotProps {
  onClick: () => void;
  label?: string;
  height?: number;
}

export function AddBookSlot({ onClick, label = 'Add', height = 220 }: AddBookSlotProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.96 }}
      style={{ height }}
      className="gold-ring flex w-14 flex-shrink-0 flex-col items-center justify-center gap-2 rounded-[3px] border-2 border-dashed border-beige/25 text-beige/40 transition-colors hover:border-gold hover:text-gold sm:w-16"
      aria-label={label}
    >
      <Plus size={18} />
      <span className="text-[10px] [writing-mode:vertical-rl]">{label}</span>
    </motion.button>
  );
}
