import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud } from 'lucide-react';

interface UploadDropzoneProps {
  onFiles: (files: File[]) => void;
}

export function UploadDropzone({ onFiles }: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filterPdfs = (list: FileList | null): File[] =>
    list ? Array.from(list).filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) : [];

  return (
    <motion.div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const files = filterPdfs(e.dataTransfer.files);
        if (files.length) onFiles(files);
      }}
      animate={{
        borderColor: dragging ? 'var(--color-gold)' : 'rgba(221,201,163,0.25)',
        backgroundColor: dragging ? 'rgba(201,162,75,0.08)' : 'rgba(0,0,0,0.1)',
      }}
      className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors"
    >
      <UploadCloud size={28} className="mb-3 text-gold/70" />
      <p className="text-sm font-medium text-parchment">Drag & drop PDFs here</p>
      <p className="mt-1 text-xs text-parchment/40">or</p>
      <button
        onClick={() => inputRef.current?.click()}
        className="gold-ring mt-3 rounded-md border border-gold/40 px-4 py-2 text-xs font-semibold text-gold transition-colors hover:bg-gold/10"
      >
        Browse Files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        multiple
        hidden
        onChange={(e) => {
          const files = filterPdfs(e.target.files);
          if (files.length) onFiles(files);
          e.target.value = '';
        }}
      />
    </motion.div>
  );
}
