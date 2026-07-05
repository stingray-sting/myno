import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ChevronRight, FolderPlus } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Bookshelf } from '../components/books/Bookshelf';
import { BookSpine } from '../components/books/BookSpine';
import { AddBookSlot } from '../components/books/AddBookSlot';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { SECTION_PRESETS, type SectionKind } from '../types';

const SECTION_ICONS: Record<string, string> = { notes: '📕', 'short-notes': '📘', pyq: '📙', custom: '📗' };

export function SubjectPage() {
  const { subjectId } = useParams();
  const { getSubject, addSection, renameSection, deleteSection } = useData();
  const navigate = useNavigate();
  const subject = subjectId ? getSubject(subjectId) : undefined;

  const [addOpen, setAddOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  if (!subject) {
    return (
      <div className="text-center text-parchment/50">
        Subject not found. <Link to="/dashboard" className="text-gold underline">Go back</Link>
      </div>
    );
  }

  const existingKinds = new Set(subject.sections.map((s) => s.kind));

  return (
    <div>
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-parchment/40">
        <Link to="/dashboard" className="hover:text-gold">Subjects</Link>
        <ChevronRight size={12} />
        <span className="text-parchment/70">{subject.name}</span>
      </nav>

      <p className="font-display text-3xl text-parchment">{subject.name}</p>
      <p className="mt-1 text-sm text-parchment/45">
        {subject.sections.length} section{subject.sections.length !== 1 ? 's' : ''} on this shelf
      </p>

      <div className="mt-8">
        <Bookshelf rowLabel="Sections">
          {subject.sections.map((sec, i) => (
            <BookSpine
              key={sec.id}
              label={sec.name}
              color={sec.color}
              icon={SECTION_ICONS[sec.kind]}
              onClick={() => navigate(`/subjects/${subject.id}/sections/${sec.id}`)}
              onMenu={() => setRenameTarget({ id: sec.id, name: sec.name })}
              index={i}
            />
          ))}
          <AddBookSlot label="Add section" onClick={() => setAddOpen(true)} />
        </Bookshelf>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add a section" maxWidth="max-w-lg">
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-beige/60">Quick add</p>
            <div className="flex flex-wrap gap-2">
              {SECTION_PRESETS.map((p) => (
                <button
                  key={p.kind}
                  disabled={existingKinds.has(p.kind)}
                  onClick={() => {
                    addSection(subject.id, p.name, p.kind as SectionKind);
                    setAddOpen(false);
                  }}
                  className="gold-ring flex items-center gap-2 rounded-md border border-beige/20 px-3.5 py-2 text-sm text-parchment/80 transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <span>{p.icon}</span> {p.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-beige/60">Custom section</p>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. Assignments, Lab Records, Seminar…"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
              <Button
                onClick={() => {
                  if (!customName.trim()) return;
                  addSection(subject.id, customName.trim(), 'custom');
                  setCustomName('');
                  setAddOpen(false);
                }}
              >
                <FolderPlus size={15} /> Add
              </Button>
            </div>
            <p className="mt-2 text-[11px] text-parchment/35">
              Ideas: Assignments · Lab Records · Important Questions · Mini Project · Seminar · Tutorials · Reference Books
            </p>
          </div>
        </div>
      </Modal>

      <Modal open={!!renameTarget} onClose={() => setRenameTarget(null)} title="Section options">
        {renameTarget && (
          <div className="space-y-4">
            <Input
              label="Section name"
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
                Delete section
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  renameSection(subject.id, renameTarget.id, renameTarget.name);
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
        title="Delete this section?"
        message="All PDFs uploaded to this section will be permanently removed too."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteSection(subject.id, deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
