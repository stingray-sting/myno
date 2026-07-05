# MYNO — My Notes Organizer

A premium, library-themed frontend for organizing study material subject-wise:
Lecture Notes, Short Notes, Previous Year Papers, and unlimited custom sections —
each rendered as a book on a shelf.

This is the **frontend only**, built to be backend-ready. All data currently
persists in the browser (localStorage for subjects/sections/settings,
IndexedDB for the PDF files themselves), so everything survives a refresh.

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build to dist/
npm run preview   # preview the production build
```

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion (page/vault/book animations)
- React Router (HashRouter, so the build works from any static host)
- react-pdf / pdf.js (in-app PDF viewer)
- lucide-react (icons)
- idb-keyval (IndexedDB wrapper for PDF blobs)

## First run

There's no seeded account. The first time you open the vault-style login
screen, whatever username/password you type becomes your credentials
(stored as a SHA-256 hash in localStorage — fine for a local demo, **not**
a substitute for real server-side auth once a backend is added).

## Folder structure

```
src/
  components/
    layout/     Sidebar, TopBar, AppLayout
    ui/         Button, Input, Modal, ConfirmDialog, SearchBar, EmptyState
    books/      BookSpine, Bookshelf, AddBookSlot
    files/      PdfCard, UploadDropzone
    vault/      VaultLock (the mechanical safe login)
  pages/        One file per route (Landing, Login, Dashboard, SubjectPage,
                SectionPage, PdfViewerPage, Recent, Favorites, RecycleBin,
                Settings, SearchResults)
  context/      ThemeContext, AuthContext, DataContext (React state + persistence)
  services/     storage.ts — the ONLY module that touches localStorage/IndexedDB
  hooks/        (reserved for future custom hooks)
  utils/        format.ts, id.ts
  animations/   shared Framer Motion variants
  types/        shared TypeScript types + constants
```

## Swapping in a real backend later

Everything the UI needs goes through `src/services/storage.ts` and the three
contexts in `src/context/`. To connect PostgreSQL, Firebase, Supabase, or
MongoDB:

1. Re-implement the functions in `storage.ts` to call your API instead of
   localStorage/IndexedDB (keep the same function signatures).
2. Contexts (`DataContext`, `AuthContext`) already await these calls, so
   swapping sync localStorage calls for async network calls is a small,
   contained change.
3. No component outside `context/` and `services/` needs to change.

## Known scope notes

- Auth is a local, client-only mock (see "First run" above) since there's no
  backend yet — it exists so the vault-lock interaction has something real
  to check against.
- In-PDF search scans each page's text layer client-side and jumps to the
  first matching page; it doesn't highlight in-page matches.
- Large PDF collections are limited by the browser's IndexedDB quota.
