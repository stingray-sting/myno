import type { ReactNode } from 'react';

interface BookshelfProps {
  children: ReactNode;
  rowLabel?: string;
}

// Renders a row of books standing on a wooden shelf plank, with a subtle
// under-shadow so the books look like they're actually resting on it.
export function Bookshelf({ children, rowLabel }: BookshelfProps) {
  return (
    <div className="mb-10">
      {rowLabel && (
        <p className="mb-3 font-display text-sm uppercase tracking-[0.2em] text-beige/50">{rowLabel}</p>
      )}
      <div className="relative rounded-lg border border-black/30 bg-walnut-light/40 p-6 pb-0">
        <div className="flex flex-wrap items-end gap-3 pb-6 sm:gap-4">{children}</div>
        <div className="wood-grain h-5 rounded-b-lg shadow-[var(--shadow-shelf)]" />
        <div className="h-2 rounded-b-lg bg-black/30" />
      </div>
    </div>
  );
}
