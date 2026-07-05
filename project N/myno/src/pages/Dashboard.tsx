import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Bookshelf } from '../components/books/Bookshelf';
import { BookSpine } from '../components/books/BookSpine';
import { AddBookSlot } from '../components/books/AddBookSlot';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { fadeIn } from '../animations/variants';

export function Dashboard() {
  const { user } = useAuth();
  const { subjects, addSubjects, renameSubject, deleteSubject } = useData();
  const navigate = useNavigate();

  const [step, setStep] = useState<'count' | 'names'>('count');
  const [count, setCount] = useState('');
  const [names, setNames] = useState<string[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const startOnboarding = () => {
    const n = Math.max(1, Math.min(30, parseInt(count, 10) || 0));
    setNames(Array(n).fill(''));
    setStep('names');
  };

  const confirmNames = () => {
    addSubjects(names);
    setAddOpen(false);
    setStep('count');
    setCount('');
    setNames([]);
  };

  const hasSubjects = subjects.length > 0;

  return (
    <div>
      <motion.div variants={fadeIn} initial="hidden" animate="visible">
        <p className="font-display text-3xl text-parchment">
          Welcome, <span className="text-gold">{user?.displayName ?? 'Student'}</span>
        </p>
        <p className="mt-1 text-sm text-parchment/45">
          {hasSubjects
            ? `${subjects.length} subject${subjects.length > 1 ? 's' : ''} on your shelf this semester.`
            : 'Let’s set up your bookshelf for this semester.'}
        </p>
      </motion.div>

      <div className="mt-8">
        {!hasSubjects ? (
          <OnboardingCard
            step={step}
            count={count}
            setCount={setCount}
            names={names}
            setNames={setNames}
            onStartNames={startOnboarding}
            onBack={() => setStep('count')}
            onConfirm={confirmNames}
          />
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl text-parchment">My Subjects</h2>
              <Button size="sm" variant="secondary" onClick={() => setAddOpen(true)}>
                Add subjects
              </Button>
            </div>
            <Bookshelf>
              {subjects.map((s, i) => (
                <BookSpine
                  key={s.id}
                  label={s.name}
                  color={s.color}
                  subtitle={`${s.sections.length} section${s.sections.length !== 1 ? 's' : ''}`}
                  onClick={() => navigate(`/subjects/${s.id}`)}
                  onMenu={() => setRenameTarget({ id: s.id, name: s.name })}
                  index={i}
                />
              ))}
              <AddBookSlot label="New subject" onClick={() => setAddOpen(true)} />
            </Bookshelf>
          </>
        )}
      </div>

      {/* Add more subjects modal (reuses onboarding flow) */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add subjects" maxWidth="max-w-lg">
        <OnboardingCard
          step={step}
          count={count}
          setCount={setCount}
          names={names}
          setNames={setNames}
          onStartNames={startOnboarding}
          onBack={() => setStep('count')}
          onConfirm={confirmNames}
          embedded
        />
      </Modal>

      <Modal open={!!renameTarget} onClose={() => setRenameTarget(null)} title="Subject options">
        {renameTarget && (
          <div className="space-y-4">
            <Input
              label="Subject name"
              value={renameTarget.name}
              onChange={(e) => setRenameTarget({ ...renameTarget, name: e.target.value })}
            />
            <div className="flex justify-between">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setDeleteTarget(renameTarget.id);
                  setRenameTarget(null);
                }}
              >
                Delete subject
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  renameSubject(renameTarget.id, renameTarget.name);
                  setRenameTarget(null);
                }}
              >
                Save
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this subject?"
        message="This removes the subject and every section inside it. Uploaded PDFs inside those sections will also be removed. This can't be undone."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteSubject(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

interface OnboardingCardProps {
  step: 'count' | 'names';
  count: string;
  setCount: (v: string) => void;
  names: string[];
  setNames: (v: string[]) => void;
  onStartNames: () => void;
  onBack: () => void;
  onConfirm: () => void;
  embedded?: boolean;
}

function OnboardingCard({ step, count, setCount, names, setNames, onStartNames, onBack, onConfirm, embedded }: OnboardingCardProps) {
  return (
    <div className={embedded ? '' : 'rounded-xl border border-beige/10 bg-black/10 p-8'}>
      <AnimatePresence mode="wait">
        {step === 'count' ? (
          <motion.div
            key="count"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
          >
            {!embedded && (
              <div className="mb-5 flex items-center gap-2 text-gold">
                <Sparkles size={18} />
                <span className="font-display text-lg text-parchment">How many subjects do you have this semester?</span>
              </div>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                type="number"
                min={1}
                max={30}
                placeholder="e.g. 6"
                value={count}
                onChange={(e) => setCount(e.target.value)}
                className="sm:max-w-[140px]"
              />
              <Button onClick={onStartNames} disabled={!count}>
                Continue <ArrowRight size={15} />
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="names" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}>
            <div className="mb-4 flex items-center gap-2 text-gold">
              <BookOpen size={18} />
              <span className="font-display text-lg text-parchment">Name your {names.length} subjects</span>
            </div>
            <div className="grid max-h-72 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
              {names.map((n, i) => (
                <Input
                  key={i}
                  placeholder={`Subject ${i + 1}, e.g. Data Structures`}
                  value={n}
                  onChange={(e) => {
                    const next = [...names];
                    next[i] = e.target.value;
                    setNames(next);
                  }}
                />
              ))}
            </div>
            <div className="mt-5 flex justify-between">
              <Button variant="ghost" size="sm" onClick={onBack}>
                Back
              </Button>
              <Button onClick={onConfirm} disabled={names.every((n) => !n.trim())}>
                Create bookshelf <ArrowRight size={15} />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
