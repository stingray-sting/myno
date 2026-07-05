import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';

export function Landing() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-6">
      {/* Ambient shelf silhouette in the background */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]">
        <div className="grid h-full grid-cols-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="border-r border-gold" />
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-1/4 h-72 w-72 rounded-full bg-ember/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.6 }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10"
        >
          <BookOpen size={28} className="text-gold" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7 }}
          className="font-display text-6xl font-medium tracking-tight text-parchment sm:text-7xl"
        >
          MYNO
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="mt-4 text-lg italic text-beige/70"
        >
          Organize Your Knowledge.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.7 }}
          className="mt-2 max-w-md text-sm text-parchment/40"
        >
          A digital library for your lecture notes, short notes, question papers,
          and every study material — shelved by subject, opened like a book.
        </motion.p>

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.6 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/login')}
          className="gold-ring mt-10 inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-semibold text-ink shadow-[0_10px_30px_-8px_rgba(201,162,75,0.6)] transition-colors hover:bg-gold-bright"
        >
          Get Started <ArrowRight size={16} />
        </motion.button>
      </motion.div>
    </div>
  );
}
