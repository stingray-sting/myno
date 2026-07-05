import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { VaultLock } from '../components/vault/VaultLock';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { login, register, hasAccount } = useAuth();
  const navigate = useNavigate();
  const [registered, setRegistered] = useState(false);

  const handleSubmit = async (username: string, password: string) => {
    if (!hasAccount && !registered) {
      // First run: create the vault combination the user just entered.
      await register(username, password, username);
      setRegistered(true);
      return login(username, password);
    }
    return login(username, password);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-6 py-16">
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-ember/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 mb-8 text-center"
      >
        <p className="font-display text-2xl tracking-widest text-parchment">MYNO</p>
        <p className="mt-1 text-xs uppercase tracking-[0.25em] text-beige/40">
          {hasAccount ? 'Welcome back' : 'Set up your vault'}
        </p>
      </motion.div>

      <div className="relative z-10 w-full">
        <VaultLock
          onSubmit={handleSubmit}
          onUnlocked={() => navigate('/dashboard')}
          subtitle={hasAccount ? 'Enter your credentials to unlock' : 'Choose a username & password to create your vault'}
        />
      </div>
    </div>
  );
}
