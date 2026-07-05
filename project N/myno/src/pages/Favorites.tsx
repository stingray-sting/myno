import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useData } from '../context/DataContext';
import { PdfCard } from '../components/files/PdfCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function Favorites() {
  const { allFiles, toggleFavorite, getFileBlob, renameFile, softDeleteFile } = useData();
  const navigate = useNavigate();
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const favorites = useMemo(() => allFiles().filter((f) => f.favorite && !f.deletedAt), [allFiles]);

  const download = async (fileId: string, name: string) => {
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
      <p className="font-display text-3xl text-parchment">Favorites</p>
      <p className="mt-1 text-sm text-parchment/45">The material you've starred for quick access.</p>

      <div className="mt-8">
        {favorites.length === 0 ? (
          <EmptyState icon={<Star size={32} />} title="No favorites yet" description="Star a PDF from any section to pin it here." />
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {favorites.map((f, i) => (
              <PdfCard
                key={f.id}
                file={f}
                view="grid"
                index={i}
                onOpen={() => navigate(`/viewer/${f.id}`)}
                onRename={() => setRenameTarget({ id: f.id, name: f.name })}
                onDelete={() => setDeleteTarget(f.id)}
                onFavorite={() => toggleFavorite(f.id)}
                onDownload={() => download(f.id, f.name)}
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
