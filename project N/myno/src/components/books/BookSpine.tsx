import { motion } from 'framer-motion';
import { MoreVertical } from 'lucide-react';
import { useState, type ReactNode } from 'react';

interface BookSpineProps {
  label: string;
  color: string;
  icon?: ReactNode;
  subtitle?: string;
  onClick: () => void;
  onMenu?: () => void;
  height?: number;
  index?: number;
}

// A book rendered as a vertical spine that sits on a shelf. Hovering makes
// it slide slightly forward and tilt, like pulling it toward you.
export function BookSpine({ label, color, icon, subtitle, onClick, onMenu, height = 220, index = 0 }: BookSpineProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex-shrink-0 [perspective:800px]"
      style={{ height }}
    >
      <motion.button
        onClick={onClick}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        animate={{
          y: hovered ? -14 : 0,
          rotateZ: hovered ? -2 : 0,
          boxShadow: hovered
            ? '0 22px 30px -10px rgba(0,0,0,0.55)'
            : '0 8px 14px -6px rgba(0,0,0,0.4)',
        }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="gold-ring relative flex h-full w-14 flex-col items-center justify-between rounded-[3px] border-l border-black/20 px-1.5 py-4 text-left sm:w-16"
        style={{
          background: `linear-gradient(90deg, rgba(0,0,0,0.25), transparent 12%, transparent 88%, rgba(0,0,0,0.3)), ${color}`,
        }}
        aria-label={`Open ${label}`}
      >
        <span className="h-1 w-8 rounded-full bg-gold/50" />
        <span
          className="flex-1 whitespace-nowrap font-display text-[13px] font-medium tracking-wide text-parchment/95 [writing-mode:vertical-rl]"
          style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
        >
          {icon} {label}
        </span>
        <span className="h-1 w-8 rounded-full bg-gold/50" />
      </motion.button>
      {subtitle && (
        <p className="mt-2 w-14 text-center text-[10px] text-parchment/40 sm:w-16">{subtitle}</p>
      )}
      {onMenu && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onMenu();
          }}
          className="absolute -right-1.5 -top-1.5 z-10 rounded-full bg-ink/80 p-1 text-parchment/70 opacity-0 shadow transition-opacity group-hover:opacity-100 hover:text-gold"
          aria-label="Options"
        >
          <MoreVertical size={12} />
        </button>
      )}
    </motion.div>
  );
}
