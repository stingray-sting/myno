import { useRef, useState } from 'react';
import { Download, Upload, Save, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { exportBackup, importBackup } from '../services/storage';

const BOOKSHELF_STYLES = [
  { id: 'walnut', label: 'Walnut', color: '#6b4a30' },
  { id: 'mahogany', label: 'Mahogany', color: '#7a3b3b' },
  { id: 'ebony', label: 'Ebony', color: '#2a2320' },
  { id: 'oak', label: 'Oak', color: '#a9812f' },
] as const;

const ACCENTS = ['#c9a24b', '#b5482f', '#3f5b45', '#5c3a4e', '#3a4d5c', '#a9812f'];

export function Settings() {
  const { settings, toggleTheme, updateSettings } = useTheme();
  const { user, updateProfile, changePassword } = useAuth();

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    const json = await exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myno-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      importBackup(String(reader.result));
      window.location.reload();
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-2xl">
      <p className="font-display text-3xl text-parchment">Settings</p>
      <p className="mt-1 text-sm text-parchment/45">Tune MYNO to how you like to study.</p>

      <SettingsSection title="Appearance">
        <div className="flex items-center justify-between rounded-lg border border-beige/10 bg-black/10 px-4 py-3">
          <div>
            <p className="text-sm text-parchment">Theme</p>
            <p className="text-xs text-parchment/40">Switch between dark and light library.</p>
          </div>
          <button
            onClick={toggleTheme}
            className="gold-ring flex items-center gap-2 rounded-md border border-beige/20 px-3 py-2 text-xs text-parchment hover:border-gold"
          >
            {settings.theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
            {settings.theme === 'dark' ? 'Dark' : 'Light'}
          </button>
        </div>

        <div className="mt-3 rounded-lg border border-beige/10 bg-black/10 px-4 py-3">
          <p className="mb-2 text-sm text-parchment">Bookshelf style</p>
          <div className="flex flex-wrap gap-2">
            {BOOKSHELF_STYLES.map((b) => (
              <button
                key={b.id}
                onClick={() => updateSettings({ bookshelfStyle: b.id })}
                className={`gold-ring flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs transition-colors ${
                  settings.bookshelfStyle === b.id ? 'border-gold text-gold' : 'border-beige/20 text-parchment/70'
                }`}
              >
                <span className="h-3 w-3 rounded-full" style={{ background: b.color }} />
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-beige/10 bg-black/10 px-4 py-3">
          <p className="mb-2 text-sm text-parchment">Accent color</p>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((c) => (
              <button
                key={c}
                onClick={() => updateSettings({ accentColor: c })}
                className={`h-7 w-7 rounded-full border-2 ${settings.accentColor === c ? 'border-parchment' : 'border-transparent'}`}
                style={{ background: c }}
                aria-label={`Use accent ${c}`}
              />
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-lg border border-beige/10 bg-black/10 px-4 py-3">
          <div>
            <p className="text-sm text-parchment">Animations</p>
            <p className="text-xs text-parchment/40">Book-opening, page flips, and hover motion.</p>
          </div>
          <button
            onClick={() => updateSettings({ animationsEnabled: !settings.animationsEnabled })}
            className={`gold-ring relative h-6 w-11 rounded-full transition-colors ${settings.animationsEnabled ? 'bg-gold' : 'bg-white/15'}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-ink transition-transform ${settings.animationsEnabled ? 'translate-x-5' : 'translate-x-0.5'}`}
            />
          </button>
        </div>
      </SettingsSection>

      <SettingsSection title="Account">
        <div className="space-y-3">
          <Input label="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <Input label="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
          <Button
            size="sm"
            onClick={() => {
              updateProfile({ displayName, username });
              setSavedMsg('Profile updated.');
              setTimeout(() => setSavedMsg(''), 2000);
            }}
          >
            <Save size={14} /> Save profile
          </Button>

          <div className="pt-3">
            <Input label="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
            <Button
              size="sm"
              variant="secondary"
              className="mt-3"
              disabled={!newPassword}
              onClick={async () => {
                await changePassword(newPassword);
                setNewPassword('');
                setSavedMsg('Password changed.');
                setTimeout(() => setSavedMsg(''), 2000);
              }}
            >
              Update password
            </Button>
          </div>
          {savedMsg && <p className="text-xs text-gold">{savedMsg}</p>}
        </div>
      </SettingsSection>

      <SettingsSection title="Backup & Restore">
        <div className="flex flex-wrap gap-3">
          <Button size="sm" variant="secondary" onClick={handleExport}>
            <Download size={14} /> Export backup
          </Button>
          <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={14} /> Restore from file
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImport(f);
            }}
          />
        </div>
        <p className="mt-2 text-xs text-parchment/35">
          Backups include your subjects, sections, and settings. PDF files themselves stay in this browser's storage.
        </p>
      </SettingsSection>
    </div>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-8">
      <h2 className="mb-3 font-display text-lg text-parchment">{title}</h2>
      {children}
    </div>
  );
}
