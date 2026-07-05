import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, Grid3x3, List, SlidersHorizontal } from 'lucide-react';
import { useData } from '../context/DataContext';
import { UploadDropzone } from '../components/files/UploadDropzone';
import { PdfCard } from '../components/files/PdfCard';
import { SearchBar } from '../components/ui/SearchBar';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { FileText } from 'lucide-react';

type SortKey = 'newest' | 'oldest' | 'name' | 'size';

export function SectionPage() {
  const { subjectId, sectionId } = useParams();
  const { getSubject, getSection, filesForSection, addFiles, renameFile, softDeleteFile, toggleFavorite, getFileBlob } = useData();
  const navigate = useNavigate();

  const subject = subjectId ? getSubject(subjectId) : undefined;
  const section = subjectId && sectionId ? getSection(subjectId, sectionId) : undefined;

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const files = section ? filesForSection(section.id) : [];

  const filtered = useMemo(() => {
    let list = files;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((f) => f.name.toLowerCase().includes(q));
    }
    const sorted = [...list];
    switch (sort) {
      case 'newest':
        sorted.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
        break;
      case 'oldest':
        sorted.sort((a, b) => +new Date(a.uploadedAt) - +new Date(b.uploadedAt));
        break;
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'size':
        sorted.sort((a, b) => b.sizeBytes - a.sizeBytes);
        break;
    }
    return sorted;
  }, [files, query, sort]);

  if (!subject || !section) {
    return (
      <div className="text-center text-parchment/50">
        Section not found. <Link to="/dashboard" className="text-gold underline">Go back</Link>
      </div>
    );
  }

  const handleFiles = async (incoming: File[]) => {
    setUploading(true);
    try {
      await addFiles(subject.id, section.id, incoming);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (fileId: string, name: string) => {
    const blob = await getFileBlob(fileId);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-parchment/40">
        <Link to="/dashboard" className="hover:text-gold">Subjects</Link>
        <ChevronRight size={12} />
        <Link to={`/subjects/${subject.id}`} className="hover:text-gold">{subject.name}</Link>
        <ChevronRight size={12} />
        <span className="text-parchment/70">{section.name}</span>
      </nav>

      <p className="font-display text-3xl text-parchment">{section.name}</p>
      <p className="mt-1 text-sm text-parchment/45">
        {files.length} file{files.length !== 1 ? 's' : ''} stored
      </p>

      <div className="mt-6">
        <UploadDropzone onFiles={handleFiles} />
        {uploading && <p className="mt-2 text-center text-xs text-gold">Uploading…</p>}
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar value={query} onChange={setQuery} placeholder="Search files in this section…" className="sm:max-w-xs" />
        <div className="flex items-center gap-2">
          <div className="relative">
            <SlidersHorizontal size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-beige/40" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="gold-ring appearance-none rounded-md border border-beige/20 bg-black/20 py-2 pl-8 pr-3 text-xs text-parchment focus:border-gold"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name (A–Z)</option>
              <option value="size">Largest first</option>
            </select>
          </div>
          <div className="flex overflow-hidden rounded-md border border-beige/20">
            <button
              onClick={() => setView('grid')}
              className={`gold-ring p-2 ${view === 'grid' ? 'bg-gold/20 text-gold' : 'text-parchment/50 hover:text-parchment'}`}
              aria-label="Grid view"
            >
              <Grid3x3 size={15} />
            </button>
            <button
              onClick={() => setView('list')}
              className={`gold-ring p-2 ${view === 'list' ? 'bg-gold/20 text-gold' : 'text-parchment/50 hover:text-parchment'}`}
              aria-label="List view"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText size={32} />}
            title={files.length === 0 ? 'No files yet' : 'No matches'}
            description={
              files.length === 0
                ? 'Upload your first PDF above to start filling this shelf.'
                : 'Try a different search term.'
            }
          />
        ) : view === 'grid' ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filtered.map((f, i) => (
              <PdfCard
                key={f.id}
                file={f}
                view="grid"
                index={i}
                onOpen={() => navigate(`/viewer/${f.id}`)}
                onRename={() => setRenameTarget({ id: f.id, name: f.name })}
                onDelete={() => setDeleteTarget(f.id)}
                onFavorite={() => toggleFavorite(f.id)}
                onDownload={() => handleDownload(f.id, f.name)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((f, i) => (
              <PdfCard
                key={f.id}
                file={f}
                view="list"
                index={i}
                onOpen={() => navigate(`/viewer/${f.id}`)}
                onRename={() => setRenameTarget({ id: f.id, name: f.name })}
                onDelete={() => setDeleteTarget(f.id)}
                onFavorite={() => toggleFavorite(f.id)}
                onDownload={() => handleDownload(f.id, f.name)}
              />
            ))}
          </div>
        )}
      </div>

      <Modal open={!!renameTarget} onClose={() => setRenameTarget(null)} title="Rename file">
        {renameTarget && (
          <div className="space-y-4">
            <Input value={renameTarget.name} onChange={(e) => setRenameTarget({ ...renameTarget, name: e.target.value })} />
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  renameFile(renameTarget.id, renameTarget.name);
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
        title="Move to Recycle Bin?"
        message="The file will be moved to the Recycle Bin. You can restore it later or delete it permanently from there."
        confirmLabel="Move"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) softDeleteFile(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
