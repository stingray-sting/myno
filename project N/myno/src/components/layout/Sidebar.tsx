import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Clock, Star, Trash2, Settings, LogOut, Library } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/recent', label: 'Recent Files', icon: Clock },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/recycle-bin', label: 'Recycle Bin', icon: Trash2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ mobileOpen, onNavigate }: { mobileOpen: boolean; onNavigate?: () => void }) {
  const { logout, user } = useAuth();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gold/10 bg-ink/95 backdrop-blur-md transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center gap-2.5 px-6 py-6">
        <Library size={22} className="text-gold" />
        <span className="font-display text-xl tracking-widest text-parchment">MYNO</span>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `gold-ring flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm transition-colors ${
                isActive ? 'bg-gold/15 text-gold' : 'text-parchment/65 hover:bg-white/5 hover:text-parchment'
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/5 px-3 py-4">
        <div className="mb-2 flex items-center gap-2.5 rounded-md px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/20 text-xs font-semibold text-gold">
            {(user?.displayName || 'S')[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-parchment">{user?.displayName ?? 'Student'}</p>
            <p className="truncate text-[11px] text-parchment/40">@{user?.username ?? 'guest'}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="gold-ring flex w-full items-center gap-3 rounded-md px-3.5 py-2.5 text-sm text-parchment/60 transition-colors hover:bg-ember/10 hover:text-ember"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  );
}
