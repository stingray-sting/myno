import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, BookOpen, Layers, FileText } from 'lucide-react';
import { useData } from '../context/DataContext';
import { EmptyState } from '../components/ui/EmptyState';
import { formatBytes } from '../utils/format';

export function SearchResults() {
  const [params] = useSearchParams();
  const q = (params.get('q') ?? '').toLowerCase().trim();
  const { subjects, allFiles } = useData();
  const navigate = useNavigate();

  const results = useMemo(() => {
    if (!q) return { subjects: [], sections: [], files: [] };

    const matchedSubjects = subjects.filter((s) => s.name.toLowerCase().includes(q));

    const matchedSections = subjects.flatMap((s) =>
      s.sections.filter((sec) => sec.name.toLowerCase().includes(q)).map((sec) => ({ subject: s, section: sec }))
    );

    const matchedFiles = allFiles()
      .filter((f) => !f.deletedAt && f.name.toLowerCase().includes(q))
      .map((f) => {
        let subject, section;
        for (const s of subjects) {
          const sec = s.sections.find((sec) => sec.id === f.sectionId);
          if (sec) {
            subject = s;
            section = sec;
            break;
          }
        }
        return { file: f, subject, section };
      });

    return { subjects: matchedSubjects, sections: matchedSections, files: matchedFiles };
  }, [q, subjects, allFiles]);

  const totalResults = results.subjects.length + results.sections.length + results.files.length;

  return (
    <div>
      <p className="font-display text-3xl text-parchment">Search Results</p>
      <p className="mt-1 text-sm text-parchment/45">
        {q ? `${totalResults} result${totalResults !== 1 ? 's' : ''} for "${q}"` : 'Type in the search bar above to begin.'}
      </p>

      {q && totalResults === 0 && (
        <div className="mt-8">
          <EmptyState icon={<SearchIcon size={32} />} title="No results" description="Try a different subject, section, or file name." />
        </div>
      )}

      {results.subjects.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg text-parchment"><BookOpen size={16} className="text-gold" /> Subjects</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {results.subjects.map((s) => (
              <button
                key={s.id}
                onClick={() => navigate(`/subjects/${s.id}`)}
                className="gold-ring flex items-center gap-3 rounded-lg border border-beige/10 bg-black/10 px-4 py-3 text-left hover:border-gold/40"
              >
                <span className="h-8 w-6 rounded-sm" style={{ background: s.color }} />
                <span className="text-sm text-parchment">{s.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {results.sections.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg text-parchment"><Layers size={16} className="text-gold" /> Sections</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {results.sections.map(({ subject, section }) => (
              <button
                key={section.id}
                onClick={() => navigate(`/subjects/${subject.id}/sections/${section.id}`)}
                className="gold-ring flex items-center gap-3 rounded-lg border border-beige/10 bg-black/10 px-4 py-3 text-left hover:border-gold/40"
              >
                <span className="h-8 w-6 rounded-sm" style={{ background: section.color }} />
                <div>
                  <p className="text-sm text-parchment">{section.name}</p>
                  <p className="text-xs text-parchment/40">in {subject.name}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {results.files.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg text-parchment"><FileText size={16} className="text-gold" /> Files</h2>
          <div className="space-y-2">
            {results.files.map(({ file, subject, section }) => (
              <button
                key={file.id}
                onClick={() => navigate(`/viewer/${file.id}`)}
                className="gold-ring flex w-full items-center gap-3 rounded-lg border border-beige/10 bg-black/10 px-4 py-3 text-left hover:border-gold/40"
              >
                <span className="flex h-10 w-8 items-center justify-center rounded-sm" style={{ background: file.coverColor }}>
                  <FileText size={14} className="text-parchment/90" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-parchment">{file.name}</p>
                  <p className="text-xs text-parchment/40">
                    {subject?.name} {section && `· ${section.name}`} · {formatBytes(file.sizeBytes)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
