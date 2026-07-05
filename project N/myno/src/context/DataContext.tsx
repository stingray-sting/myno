import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { FileItem, Section, SectionKind, Subject } from '../types';
import { BOOK_COLORS } from '../types';
import { loadSubjects, saveSubjects, savePdfBlob, getPdfBlob, deletePdfBlob } from '../services/storage';
import { makeId } from '../utils/id';

interface DataContextValue {
  subjects: Subject[];
  addSubjects: (names: string[]) => void;
  renameSubject: (subjectId: string, name: string) => void;
  deleteSubject: (subjectId: string) => void;
  addSection: (subjectId: string, name: string, kind: SectionKind) => void;
  renameSection: (subjectId: string, sectionId: string, name: string) => void;
  deleteSection: (subjectId: string, sectionId: string) => void;
  addFiles: (subjectId: string, sectionId: string, files: File[]) => Promise<void>;
  renameFile: (fileId: string, name: string) => void;
  softDeleteFile: (fileId: string) => void;
  restoreFile: (fileId: string) => void;
  permanentlyDeleteFile: (fileId: string) => Promise<void>;
  toggleFavorite: (fileId: string) => void;
  markOpened: (fileId: string, progress?: number) => void;
  getSubject: (subjectId: string) => Subject | undefined;
  getSection: (subjectId: string, sectionId: string) => Section | undefined;
  getFileBlob: (fileId: string) => Promise<Blob | undefined>;
  allFiles: () => FileItem[];
  filesForSection: (sectionId: string) => FileItem[];
}

const DataContext = createContext<DataContextValue | null>(null);

// Files live outside the Subject tree in their own flat map for O(1) lookups
// and easy "recent / favorites / recycle bin" cross-cutting views, while still
// being referenced by sectionId.
interface FilesState {
  [fileId: string]: FileItem;
}

const FILES_KEY = 'myno:files';

function loadFiles(): FilesState {
  try {
    const raw = localStorage.getItem(FILES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function persistFiles(files: FilesState) {
  localStorage.setItem(FILES_KEY, JSON.stringify(files));
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>(() => loadSubjects());
  const [files, setFiles] = useState<FilesState>(() => loadFiles());

  useEffect(() => saveSubjects(subjects), [subjects]);
  useEffect(() => persistFiles(files), [files]);

  const colorFor = (index: number) => BOOK_COLORS[index % BOOK_COLORS.length];

  const addSubjects = (names: string[]) => {
    const newSubjects: Subject[] = names
      .filter((n) => n.trim().length > 0)
      .map((name, i) => ({
        id: makeId('subj'),
        name: name.trim(),
        color: colorFor(subjects.length + i),
        createdAt: new Date().toISOString(),
        sections: [],
      }));
    setSubjects((prev) => [...prev, ...newSubjects]);
  };

  const renameSubject = (subjectId: string, name: string) => {
    setSubjects((prev) => prev.map((s) => (s.id === subjectId ? { ...s, name } : s)));
  };

  const deleteSubject = (subjectId: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
  };

  const addSection = (subjectId: string, name: string, kind: SectionKind) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subjectId) return s;
        const section: Section = {
          id: makeId('sec'),
          subjectId,
          name,
          kind,
          color: colorFor(s.sections.length),
          createdAt: new Date().toISOString(),
        };
        return { ...s, sections: [...s.sections, section] };
      })
    );
  };

  const renameSection = (subjectId: string, sectionId: string, name: string) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id !== subjectId
          ? s
          : { ...s, sections: s.sections.map((sec) => (sec.id === sectionId ? { ...sec, name } : sec)) }
      )
    );
  };

  const deleteSection = (subjectId: string, sectionId: string) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id !== subjectId ? s : { ...s, sections: s.sections.filter((sec) => sec.id !== sectionId) }
      )
    );
    setFiles((prev) => {
      const next = { ...prev };
      Object.values(next)
        .filter((f) => f.sectionId === sectionId)
        .forEach((f) => delete next[f.id]);
      return next;
    });
  };

  const addFiles = async (_subjectId: string, sectionId: string, incoming: File[]) => {
    const newEntries: FileItem[] = [];
    for (const file of incoming) {
      const id = makeId('file');
      await savePdfBlob(id, file);
      newEntries.push({
        id,
        sectionId,
        name: file.name.replace(/\.pdf$/i, ''),
        sizeBytes: file.size,
        uploadedAt: new Date().toISOString(),
        favorite: false,
        deletedAt: null,
        coverColor: BOOK_COLORS[Math.floor(Math.random() * BOOK_COLORS.length)],
      });
    }
    setFiles((prev) => {
      const next = { ...prev };
      newEntries.forEach((f) => (next[f.id] = f));
      return next;
    });
  };

  const renameFile = (fileId: string, name: string) => {
    setFiles((prev) => (prev[fileId] ? { ...prev, [fileId]: { ...prev[fileId], name } } : prev));
  };

  const softDeleteFile = (fileId: string) => {
    setFiles((prev) => (prev[fileId] ? { ...prev, [fileId]: { ...prev[fileId], deletedAt: new Date().toISOString() } } : prev));
  };

  const restoreFile = (fileId: string) => {
    setFiles((prev) => (prev[fileId] ? { ...prev, [fileId]: { ...prev[fileId], deletedAt: null } } : prev));
  };

  const permanentlyDeleteFile = async (fileId: string) => {
    await deletePdfBlob(fileId);
    setFiles((prev) => {
      const next = { ...prev };
      delete next[fileId];
      return next;
    });
  };

  const toggleFavorite = (fileId: string) => {
    setFiles((prev) => (prev[fileId] ? { ...prev, [fileId]: { ...prev[fileId], favorite: !prev[fileId].favorite } } : prev));
  };

  const markOpened = (fileId: string, progress?: number) => {
    setFiles((prev) =>
      prev[fileId]
        ? {
            ...prev,
            [fileId]: {
              ...prev[fileId],
              lastOpenedAt: new Date().toISOString(),
              readingProgress: progress ?? prev[fileId].readingProgress,
            },
          }
        : prev
    );
  };

  const getSubject = (subjectId: string) => subjects.find((s) => s.id === subjectId);
  const getSection = (subjectId: string, sectionId: string) =>
    getSubject(subjectId)?.sections.find((sec) => sec.id === sectionId);

  const getFileBlob = (fileId: string) => getPdfBlob(fileId);

  const allFiles = () => Object.values(files);
  const filesForSection = (sectionId: string) =>
    Object.values(files).filter((f) => f.sectionId === sectionId && !f.deletedAt);

  return (
    <DataContext.Provider
      value={{
        subjects,
        addSubjects,
        renameSubject,
        deleteSubject,
        addSection,
        renameSection,
        deleteSection,
        addFiles,
        renameFile,
        softDeleteFile,
        restoreFile,
        permanentlyDeleteFile,
        toggleFavorite,
        markOpened,
        getSubject,
        getSection,
        getFileBlob,
        allFiles,
        filesForSection,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
