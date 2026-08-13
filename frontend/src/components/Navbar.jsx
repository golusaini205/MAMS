import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onMenuToggle }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-olive-200/80 bg-white/70 px-4 py-3 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-md border border-steel-200 p-2 text-steel-700 lg:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-wide text-olive-900">
            Military Asset Management
          </h1>
          <p className="text-xs text-steel-500">
            Real-time balances · Cross-base transfers · Full auditability
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-steel-800">{user?.username}</p>
          <p className="text-xs text-steel-500">{user?.role?.replace(/_/g, ' ')}</p>
        </div>
        <button type="button" onClick={logout} className="btn-secondary">
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
