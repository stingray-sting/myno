import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useData } from '../context/DataContext';
import { PdfCard } from '../components/files/PdfCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useState } from 'react';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function Recent() {
  const { allFiles, toggleFavorite, getFileBlob, renameFile, softDeleteFile } = useData();
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const navigate = useNavigate();

  const recent = useMemo(() => {
    return allFiles()
      .filter((f) => !f.deletedAt)
      .sort((a, b) => {
        const at = a.lastOpenedAt ?? a.uploadedAt;
        const bt = b.lastOpenedAt ?? b.uploadedAt;
        return +new Date(bt) - +new Date(at);
      })
      .slice(0, 40);
  }, [allFiles]);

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
      <p className="font-display text-3xl text-parchment">Recent Files</p>
      <p className="mt-1 text-sm text-parchment/45">Your most recently opened and uploaded material.</p>

      <div className="mt-8">
        {recent.length === 0 ? (
          <EmptyState icon={<Clock size={32} />} title="Nothing recent yet" description="Files you upload or open will show up here." />
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {recent.map((f, i) => (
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
