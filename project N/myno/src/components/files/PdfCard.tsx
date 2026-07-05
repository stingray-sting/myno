import { motion } from 'framer-motion';
import { FileText, Star, Download, Trash2, Pencil, Eye } from 'lucide-react';
import type { FileItem } from '../../types';
import { formatBytes, formatRelative } from '../../utils/format';

interface PdfCardProps {
  file: FileItem;
  view: 'grid' | 'list';
  onOpen: () => void;
  onRename: () => void;
  onDelete: () => void;
  onFavorite: () => void;
  onDownload: () => void;
  index?: number;
}

export function PdfCard({ file, view, onOpen, onRename, onDelete, onFavorite, onDownload, index = 0 }: PdfCardProps) {
  if (view === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.02 }}
        className="group flex items-center gap-4 rounded-lg border border-beige/10 bg-black/10 px-4 py-3 transition-colors hover:border-gold/40 hover:bg-black/20"
      >
        <div
          className="flex h-10 w-8 flex-shrink-0 items-center justify-center rounded-sm shadow"
          style={{ background: file.coverColor }}
        >
          <FileText size={14} className="text-parchment/90" />
        </div>
        <button onClick={onOpen} className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-medium text-parchment">{file.name}</p>
          <p className="text-xs text-parchment/40">
            {formatBytes(file.sizeBytes)} · uploaded {formatRelative(file.uploadedAt)}
          </p>
        </button>
        <div className="flex flex-shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <IconAction onClick={onFavorite} active={file.favorite} icon={<Star size={14} />} label="Favorite" />
          <IconAction onClick={onOpen} icon={<Eye size={14} />} label="Open" />
          <IconAction onClick={onRename} icon={<Pencil size={14} />} label="Rename" />
          <IconAction onClick={onDownload} icon={<Download size={14} />} label="Download" />
          <IconAction onClick={onDelete} icon={<Trash2 size={14} />} label="Delete" danger />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col"
    >
      <button
        onClick={onOpen}
        onDoubleClick={onOpen}
        className="gold-ring relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-md border border-black/30 p-3 text-left shadow-[var(--shadow-book)] transition-shadow"
        style={{ background: `linear-gradient(160deg, ${file.coverColor}, rgba(0,0,0,0.35))` }}
      >
        <div className="absolute inset-y-0 left-0 w-1.5 bg-black/25" />
        <FileText size={20} className="text-parchment/85" />
        <p className="line-clamp-3 text-xs font-medium leading-snug text-parchment/95">{file.name}</p>
        {file.favorite && (
          <Star size={13} className="absolute right-2 top-2 fill-gold text-gold drop-shadow" />
        )}
        {typeof file.readingProgress === 'number' && file.readingProgress > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-black/30">
            <div className="h-full bg-gold" style={{ width: `${Math.round(file.readingProgress * 100)}%` }} />
          </div>
        )}
      </button>
      <p className="mt-2 truncate text-xs font-medium text-parchment/85">{file.name}</p>
      <p className="text-[11px] text-parchment/40">{formatBytes(file.sizeBytes)}</p>
      <div className="mt-1.5 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <IconAction onClick={onFavorite} active={file.favorite} icon={<Star size={13} />} label="Favorite" />
        <IconAction onClick={onRename} icon={<Pencil size={13} />} label="Rename" />
        <IconAction onClick={onDownload} icon={<Download size={13} />} label="Download" />
        <IconAction onClick={onDelete} icon={<Trash2 size={13} />} label="Delete" danger />
      </div>
    </motion.div>
  );
}

function IconAction({
  onClick,
  icon,
  label,
  active,
  danger,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={label}
      title={label}
      className={`gold-ring rounded p-1.5 transition-colors ${
        active ? 'text-gold' : danger ? 'text-parchment/50 hover:text-ember' : 'text-parchment/50 hover:text-gold'
      }`}
    >
      {icon}
    </button>
  );
}
