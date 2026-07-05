import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import {
  ArrowLeft, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download,
  Maximize, Minimize, Bookmark, BookmarkCheck, Search, PanelLeft, Loader2,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { SearchBar } from '../components/ui/SearchBar';

// Vite-friendly worker setup for pdf.js
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export function PdfViewerPage() {
  const { fileId } = useParams();
  const navigate = useNavigate();
  const { allFiles, getFileBlob, markOpened, toggleFavorite } = useData();

  const file = useMemo(() => allFiles().find((f) => f.id === fileId), [allFiles, fileId]);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [scale, setScale] = useState(1.1);
  const [showThumbs, setShowThumbs] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<number[]>([]);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    let url: string | null = null;
    (async () => {
      if (!fileId) return;
      const blob = await getFileBlob(fileId);
      if (blob && active) {
        url = URL.createObjectURL(blob);
        setBlobUrl(url);
      }
    })();
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [fileId, getFileBlob]);

  useEffect(() => {
    if (file?.bookmarks) setBookmarks(file.bookmarks);
    if (file?.readingProgress && numPages) {
      setPageNum(Math.max(1, Math.round(file.readingProgress * numPages)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file?.id, numPages]);

  useEffect(() => {
    if (fileId && numPages) {
      markOpened(fileId, pageNum / numPages);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNum, numPages, fileId]);

  const goTo = (n: number) => setPageNum(Math.min(Math.max(1, n), numPages || 1));

  const toggleBookmark = () => {
    setBookmarks((prev) => (prev.includes(pageNum) ? prev.filter((p) => p !== pageNum) : [...prev, pageNum]));
  };

  const handleDownload = async () => {
    if (!fileId || !file) return;
    const blob = await getFileBlob(fileId);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file.name}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const runSearch = async () => {
    if (!blobUrl || !searchQuery.trim() || !numPages) return;
    const loadingTask = pdfjs.getDocument(blobUrl);
    const pdf = await loadingTask.promise;
    const matches: number[] = [];
    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((it: any) => ('str' in it ? it.str : '')).join(' ').toLowerCase();
      if (text.includes(searchQuery.toLowerCase())) matches.push(i);
    }
    setSearchResults(matches);
    if (matches.length) goTo(matches[0]);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  if (!file) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink text-parchment/60">
        File not found.
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex h-screen flex-col bg-ink text-parchment">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-walnut/90 px-3 py-2.5 backdrop-blur">
        <button onClick={() => navigate(-1)} className="gold-ring rounded-md p-2 text-parchment/70 hover:text-gold" aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <p className="mr-2 max-w-[200px] truncate font-display text-sm text-parchment sm:max-w-xs">{file.name}</p>

        <div className="flex items-center gap-1 rounded-md bg-black/20 px-1">
          <button onClick={() => goTo(pageNum - 1)} className="gold-ring rounded p-1.5 hover:text-gold" aria-label="Previous page">
            <ChevronLeft size={16} />
          </button>
          <span className="min-w-[64px] text-center font-mono text-xs">
            {pageNum} / {numPages || '–'}
          </span>
          <button onClick={() => goTo(pageNum + 1)} className="gold-ring rounded p-1.5 hover:text-gold" aria-label="Next page">
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-md bg-black/20 px-1">
          <button onClick={() => setScale((s) => Math.max(0.5, s - 0.15))} className="gold-ring rounded p-1.5 hover:text-gold" aria-label="Zoom out">
            <ZoomOut size={16} />
          </button>
          <span className="w-12 text-center font-mono text-xs">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale((s) => Math.min(2.5, s + 0.15))} className="gold-ring rounded p-1.5 hover:text-gold" aria-label="Zoom in">
            <ZoomIn size={16} />
          </button>
        </div>

        <button onClick={() => setSearchOpen((v) => !v)} className={`gold-ring rounded-md p-2 hover:text-gold ${searchOpen ? 'text-gold' : 'text-parchment/70'}`} aria-label="Search in PDF">
          <Search size={16} />
        </button>
        <button onClick={toggleBookmark} className="gold-ring rounded-md p-2 text-parchment/70 hover:text-gold" aria-label="Bookmark page">
          {bookmarks.includes(pageNum) ? <BookmarkCheck size={16} className="text-gold" /> : <Bookmark size={16} />}
        </button>
        <button onClick={() => setShowThumbs((v) => !v)} className={`gold-ring rounded-md p-2 hover:text-gold ${showThumbs ? 'text-gold' : 'text-parchment/70'}`} aria-label="Toggle thumbnails">
          <PanelLeft size={16} />
        </button>
        <button onClick={() => fileId && toggleFavorite(fileId)} className="gold-ring rounded-md p-2 text-parchment/70 hover:text-gold" aria-label="Favorite">
          ★
        </button>
        <button onClick={handleDownload} className="gold-ring rounded-md p-2 text-parchment/70 hover:text-gold" aria-label="Download">
          <Download size={16} />
        </button>
        <button onClick={toggleFullscreen} className="gold-ring ml-auto rounded-md p-2 text-parchment/70 hover:text-gold" aria-label="Fullscreen">
          {fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
        </button>
      </div>

      {searchOpen && (
        <div className="flex items-center gap-3 border-b border-white/10 bg-walnut/70 px-3 py-2">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search inside this PDF…" className="max-w-xs" autoFocus />
          <button onClick={runSearch} className="gold-ring rounded-md border border-gold/40 px-3 py-1.5 text-xs text-gold hover:bg-gold/10">
            Search
          </button>
          {searchResults.length > 0 && (
            <span className="text-xs text-parchment/50">{searchResults.length} page(s) matched</span>
          )}
        </div>
      )}

      {/* Reading progress bar */}
      <div className="h-1 w-full bg-black/30">
        <div className="h-full bg-gold transition-all" style={{ width: numPages ? `${(pageNum / numPages) * 100}%` : '0%' }} />
      </div>

      <div className="flex flex-1 overflow-hidden">
        {showThumbs && blobUrl && (
          <div className="hidden w-36 flex-shrink-0 overflow-y-auto border-r border-white/10 bg-black/20 p-2 sm:block">
            <Document file={blobUrl} loading={null}>
              {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => goTo(p)}
                  className={`gold-ring mb-2 block w-full overflow-hidden rounded border ${
                    p === pageNum ? 'border-gold' : 'border-white/10'
                  }`}
                >
                  <Page pageNumber={p} width={120} renderTextLayer={false} renderAnnotationLayer={false} loading={null} />
                  <span className="block bg-black/40 py-0.5 text-center text-[10px]">
                    {p} {bookmarks.includes(p) && '★'}
                  </span>
                </button>
              ))}
            </Document>
          </div>
        )}

        <div className="flex flex-1 items-start justify-center overflow-auto p-6">
          {blobUrl ? (
            <Document
              file={blobUrl}
              onLoadSuccess={({ numPages: n }) => setNumPages(n)}
              loading={<Loader2 className="animate-spin text-gold" />}
            >
              <Page pageNumber={pageNum} scale={scale} className="shadow-2xl" />
            </Document>
          ) : (
            <Loader2 className="animate-spin text-gold" />
          )}
        </div>
      </div>
    </div>
  );
}
