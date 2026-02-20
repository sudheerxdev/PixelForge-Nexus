import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Home, Users, Settings, FolderKanban, Moon, Sun, LogOut } from 'lucide-react';
import { isAdmin } from '../utils/roles';
import { useAuth } from '../context/AuthContext';

const AppShell = ({ children, darkMode, onToggleTheme }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/projects', icon: FolderKanban, label: 'Projects' },
    { to: '/settings', icon: Settings, label: 'Account' }
  ];

  if (isAdmin(user)) {
    navItems.splice(2, 0, { to: '/users', icon: Users, label: 'Users' });
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface text-text">
      <div className="mx-auto grid min-h-screen max-w-[1500px] grid-cols-1 md:grid-cols-[260px_1fr]">
        <aside className="border-b border-border bg-panel/90 p-6 backdrop-blur md:border-b-0 md:border-r">
          <Link to="/dashboard" className="mb-8 block font-heading text-2xl leading-tight">
            PixelForge
            <span className="block text-sm uppercase tracking-[0.2em] text-accent">Nexus</span>
          </Link>

          <nav className="space-y-2">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    isActive ? 'bg-accent text-white' : 'text-muted hover:bg-surface hover:text-text'
                  }`
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-8 rounded-xl border border-border bg-surface p-4 text-sm">
            <p className="font-semibold">{user?.name}</p>
            <p className="text-muted">{user?.role?.replace('_', ' ')}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center justify-center gap-2 rounded-lg border border-border px-2 py-2 text-xs hover:bg-surface"
            >
              {darkMode ? <Sun size={14} /> : <Moon size={14} />}
              Theme
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 rounded-lg border border-border px-2 py-2 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </aside>

        <main className="p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
};

export default AppShell;
