import { get, set, del, keys } from 'idb-keyval';
import type { Subject, UserProfile, AppSettings } from '../types';

// ---------------------------------------------------------------------------
// This module is the ONLY place that talks to the browser's persistence
// layer. Every other part of the app calls these functions. Swapping in a
// real backend (PostgreSQL / Firebase / Supabase / MongoDB) later means
// re-implementing this one file - the rest of the frontend won't change.
// ---------------------------------------------------------------------------

const LS_KEYS = {
  subjects: 'myno:subjects',
  user: 'myno:user',
  settings: 'myno:settings',
  session: 'myno:session',
};

const blobKey = (fileId: string) => `myno:blob:${fileId}`;

// ----- Metadata (subjects/sections/files) -----------------------------------

export function loadSubjects(): Subject[] {
  try {
    const raw = localStorage.getItem(LS_KEYS.subjects);
    return raw ? (JSON.parse(raw) as Subject[]) : [];
  } catch {
    return [];
  }
}

export function saveSubjects(subjects: Subject[]): void {
  localStorage.setItem(LS_KEYS.subjects, JSON.stringify(subjects));
}

// ----- PDF binary storage (IndexedDB) ---------------------------------------

export async function savePdfBlob(fileId: string, blob: Blob): Promise<void> {
  await set(blobKey(fileId), blob);
}

export async function getPdfBlob(fileId: string): Promise<Blob | undefined> {
  return get(blobKey(fileId));
}

export async function deletePdfBlob(fileId: string): Promise<void> {
  await del(blobKey(fileId));
}

export async function estimateStorageUsage(): Promise<{ usage: number; quota: number } | null> {
  if (navigator.storage && navigator.storage.estimate) {
    const est = await navigator.storage.estimate();
    return { usage: est.usage ?? 0, quota: est.quota ?? 0 };
  }
  return null;
}

export async function allBlobKeys(): Promise<IDBValidKey[]> {
  return keys();
}

// ----- User / auth -----------------------------------------------------------

export function loadUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(LS_KEYS.user);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveUser(user: UserProfile): void {
  localStorage.setItem(LS_KEYS.user, JSON.stringify(user));
}

export function setSession(active: boolean): void {
  if (active) sessionStorage.setItem(LS_KEYS.session, '1');
  else sessionStorage.removeItem(LS_KEYS.session);
}

export function hasSession(): boolean {
  return sessionStorage.getItem(LS_KEYS.session) === '1';
}

// ----- Settings ---------------------------------------------------------------

export function loadSettings(): AppSettings | null {
  try {
    const raw = localStorage.getItem(LS_KEYS.settings);
    return raw ? (JSON.parse(raw) as AppSettings) : null;
  } catch {
    return null;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(LS_KEYS.settings, JSON.stringify(settings));
}

// ----- Simple, client-side-only password hashing -----------------------------
// NOTE: this is NOT cryptographically secure. It exists only so the demo
// vault-lock login has something to compare against without a real backend.
// A production build must replace this with server-side auth.

export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ----- Backup / restore --------------------------------------------------------

export async function exportBackup(): Promise<string> {
  const subjects = loadSubjects();
  const user = loadUser();
  const settings = loadSettings();
  return JSON.stringify({ subjects, user, settings, exportedAt: new Date().toISOString() }, null, 2);
}

export function importBackup(json: string): void {
  const data = JSON.parse(json);
  if (data.subjects) saveSubjects(data.subjects);
  if (data.settings) saveSettings(data.settings);
}
