import { Menu, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { SearchBar } from '../ui/SearchBar';
import { useTheme } from '../../context/ThemeContext';

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { settings, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (v: string) => {
    setQuery(v);
    if (v.trim()) navigate(`/search?q=${encodeURIComponent(v.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/5 bg-walnut/80 px-4 py-3 backdrop-blur-md sm:px-6">
      <button onClick={onMenuClick} className="gold-ring rounded-md p-2 text-parchment/70 hover:text-gold lg:hidden">
        <Menu size={20} />
      </button>
      <SearchBar
        value={query}
        onChange={handleSearch}
        placeholder="Search subjects, sections, PDFs, keywords…"
        className="max-w-md flex-1"
      />
      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="gold-ring ml-auto flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-beige/20 text-parchment/70 transition-colors hover:border-gold hover:text-gold"
      >
        {settings.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </header>
  );
}
