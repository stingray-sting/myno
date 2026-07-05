import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, User, KeyRound, ArrowRight } from 'lucide-react';

interface VaultLockProps {
  onSubmit: (username: string, password: string) => Promise<boolean>;
  onUnlocked: () => void;
  subtitle?: string;
}

type Stage = 'idle' | 'checking' | 'unlocking' | 'error';

export function VaultLock({ onSubmit, onUnlocked, subtitle }: VaultLockProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [dialAngle, setDialAngle] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (stage === 'checking' || stage === 'unlocking') return;
    setStage('checking');
    setDialAngle((a) => a + 340);
    const ok = await onSubmit(username, password);
    if (ok) {
      setStage('unlocking');
      setTimeout(onUnlocked, 1250);
    } else {
      setStage('error');
      setTimeout(() => setStage('idle'), 900);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-sm [perspective:1600px]">
      {/* Vault frame */}
      <motion.div
        animate={stage === 'error' ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : {}}
        transition={{ duration: 0.5 }}
        className="relative rounded-2xl border-4 border-[#8a6a3a] bg-gradient-to-b from-[#3e2a1a] to-[#241609] p-1.5 shadow-2xl"
        style={{ boxShadow: stage === 'error' ? '0 0 40px 4px rgba(181,72,47,0.45)' : '0 20px 60px -12px rgba(0,0,0,0.7)' }}
      >
        <div className="rounded-xl border border-black/40 bg-[radial-gradient(circle_at_50%_30%,#4a3320,#241609_75%)] p-8">
          {/* Vault door, hinges on the left, swings open on success */}
          <motion.div
            className="relative origin-left"
            style={{ transformStyle: 'preserve-3d' }}
            animate={stage === 'unlocking' ? { rotateY: -108, opacity: 0.15 } : { rotateY: 0, opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
          >
            {/* Riveted door face */}
            <div className="absolute -inset-3 rounded-lg border-2 border-[#75552f]/60" />
            <div className="mb-6 flex justify-center">
              <motion.div
                className="relative flex h-28 w-28 items-center justify-center rounded-full border-[6px] border-[#c9a24b] bg-gradient-to-br from-[#e2c273] via-[#a9812f] to-[#6b4a30] shadow-inner"
                animate={{ rotate: dialAngle }}
                transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
              >
                {[...Array(12)].map((_, i) => (
                  <span
                    key={i}
                    className="absolute h-3 w-[2px] bg-ink/70"
                    style={{ transform: `rotate(${i * 30}deg) translateY(-42px)` }}
                  />
                ))}
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink shadow-inner">
                  {stage === 'unlocking' ? (
                    <KeyRound size={18} className="text-gold" />
                  ) : (
                    <Lock size={18} className="text-gold" />
                  )}
                </div>
              </motion.div>
            </div>

            <h2 className="text-center font-display text-2xl tracking-wide text-parchment">The Vault</h2>
            <p className="mt-1 text-center text-xs uppercase tracking-[0.2em] text-beige/50">
              {subtitle ?? 'Enter your credentials to unlock'}
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div className="relative">
                <User size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-beige/40" />
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  required
                  className="gold-ring w-full rounded-md border border-beige/25 bg-black/30 py-2.5 pl-10 pr-3 text-sm text-parchment placeholder:text-parchment/30 focus:border-gold"
                />
              </div>
              <div className="relative">
                <KeyRound size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-beige/40" />
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  placeholder="Password"
                  required
                  className="gold-ring w-full rounded-md border border-beige/25 bg-black/30 py-2.5 pl-10 pr-3 text-sm text-parchment placeholder:text-parchment/30 focus:border-gold"
                />
              </div>

              <AnimatePresence>
                {stage === 'error' && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-center text-xs font-medium text-ember"
                  >
                    Incorrect combination. Try again.
                  </motion.p>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={stage === 'checking' || stage === 'unlocking'}
                className="gold-ring flex w-full items-center justify-center gap-2 rounded-md bg-gold py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-gold-bright disabled:opacity-60"
              >
                {stage === 'checking' && 'Turning the dial…'}
                {stage === 'unlocking' && 'Vault opening…'}
                {(stage === 'idle' || stage === 'error') && (
                  <>
                    Unlock <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
