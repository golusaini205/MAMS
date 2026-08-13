import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  ArrowLeftRight,
  Users,
  ScrollText,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'] },
  { to: '/purchases', label: 'Purchases', icon: ShoppingCart, roles: ['ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'] },
  { to: '/transfers', label: 'Transfers', icon: ArrowLeftRight, roles: ['ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'] },
  { to: '/assignments', label: 'Assignments', icon: Users, roles: ['ADMIN', 'BASE_COMMANDER'] },
  { to: '/audit', label: 'Audit Trail', icon: ScrollText, roles: ['ADMIN'] },
];

export default function Sidebar() {
  const { user, hasRole } = useAuth();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-olive-900/20 bg-olive-950 text-olive-50">
      <div className="border-b border-olive-800 px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-olive-600">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xl font-bold tracking-wide">MAMS</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-olive-300">Asset Control</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links
          .filter((l) => hasRole(...l.roles))
          .map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-olive-700 text-white'
                    : 'text-olive-200 hover:bg-olive-900 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
      </nav>

      <div className="border-t border-olive-800 px-4 py-4 text-xs text-olive-300">
        <p className="font-mono uppercase tracking-wider">{user?.role?.replace(/_/g, ' ')}</p>
        <p className="mt-1 text-olive-100">{user?.username}</p>
        {user?.baseName && <p className="mt-1 text-olive-400">{user.baseName}</p>}
      </div>
    </aside>
  );
}
