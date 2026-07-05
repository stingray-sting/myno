// Core domain types for MYNO. Kept storage-agnostic so a future backend
// (PostgreSQL / Firebase / Supabase / MongoDB) can be swapped in behind
// the `services/` layer without the UI or these shapes changing.

export type SectionKind = 'notes' | 'short-notes' | 'pyq' | 'custom';

export interface FileItem {
  id: string;
  sectionId: string;
  name: string;
  sizeBytes: number;
  uploadedAt: string; // ISO date
  favorite: boolean;
  deletedAt: string | null; // recycle bin marker
  lastOpenedAt?: string;
  readingProgress?: number; // 0-1, last page ratio
  bookmarks?: number[]; // bookmarked page numbers
  coverColor: string; // accent used for the miniature book cover
}

export interface Section {
  id: string;
  subjectId: string;
  name: string;
  kind: SectionKind;
  color: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  sections: Section[];
}

export interface UserProfile {
  username: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
}

export type ThemeMode = 'dark' | 'light';

export interface AppSettings {
  theme: ThemeMode;
  accentColor: string;
  bookshelfStyle: 'walnut' | 'mahogany' | 'ebony' | 'oak';
  animationsEnabled: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  accentColor: '#c9a24b',
  bookshelfStyle: 'walnut',
  animationsEnabled: true,
};

export const BOOK_COLORS = [
  '#6b4a30', '#b5482f', '#3f5b45', '#5c3a4e',
  '#3a4d5c', '#a9812f', '#7a3b3b', '#2f4a5a',
  '#4a5c2f', '#5c2f4f', '#8a6440', '#2f5c56',
];

export const SECTION_PRESETS: { name: string; kind: SectionKind; icon: string; color: string }[] = [
  { name: 'Notes', kind: 'notes', icon: '📕', color: '#b5482f' },
  { name: 'Short Notes', kind: 'short-notes', icon: '📘', color: '#3a4d5c' },
  { name: 'Previous Year Papers', kind: 'pyq', icon: '📙', color: '#a9812f' },
];
