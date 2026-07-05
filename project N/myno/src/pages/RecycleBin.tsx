import { useMemo } from 'react';
import { Trash2, RotateCcw, XCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import { EmptyState } from '../components/ui/EmptyState';
import { formatBytes, formatRelative } from '../utils/format';
import { FileText } from 'lucide-react';

export function RecycleBin() {
  const { allFiles, restoreFile, permanentlyDeleteFile } = useData();
  const deleted = useMemo(() => allFiles().filter((f) => f.deletedAt), [allFiles]);

  return (
    <div>
      <p className="font-display text-3xl text-parchment">Recycle Bin</p>
      <p className="mt-1 text-sm text-parchment/45">Deleted files stay here until you remove them permanently.</p>

      <div className="mt-8">
        {deleted.length === 0 ? (
          <EmptyState icon={<Trash2 size={32} />} title="Recycle bin is empty" description="Deleted PDFs will appear here before they're gone for good." />
        ) : (
          <div className="space-y-2">
            {deleted.map((f) => (
              <div
                key={f.id}
                className="flex items-center gap-4 rounded-lg border border-beige/10 bg-black/10 px-4 py-3"
              >
                <div className="flex h-10 w-8 flex-shrink-0 items-center justify-center rounded-sm" style={{ background: f.coverColor }}>
                  <FileText size={14} className="text-parchment/90" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-parchment">{f.name}</p>
                  <p className="text-xs text-parchment/40">
                    {formatBytes(f.sizeBytes)} · deleted {f.deletedAt ? formatRelative(f.deletedAt) : ''}
                  </p>
                </div>
                <button
                  onClick={() => restoreFile(f.id)}
                  className="gold-ring flex items-center gap-1.5 rounded-md border border-beige/20 px-3 py-1.5 text-xs text-parchment/70 hover:border-gold hover:text-gold"
                >
                  <RotateCcw size={13} /> Restore
                </button>
                <button
                  onClick={() => permanentlyDeleteFile(f.id)}
                  className="gold-ring flex items-center gap-1.5 rounded-md border border-ember/30 px-3 py-1.5 text-xs text-ember/80 hover:bg-ember/10 hover:text-ember"
                >
                  <XCircle size={13} /> Delete forever
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
