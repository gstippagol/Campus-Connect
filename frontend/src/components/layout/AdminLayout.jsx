import { Outlet, NavLink, Link } from 'react-router-dom';
import { HiHome, HiUsers, HiClipboardList, HiCollection, HiChartBar, HiShieldCheck, HiCog, HiBell, HiDocumentText, HiOfficeBuilding } from 'react-icons/hi';

const adminNav = [
  { to: '/admin', icon: HiHome, label: 'Dashboard', end: true },
  { to: '/admin/colleges', icon: HiOfficeBuilding, label: 'Colleges' },
  { to: '/admin/users', icon: HiUsers, label: 'Users' },
  { to: '/admin/claims', icon: HiClipboardList, label: 'Claims' },
  { to: '/admin/items', icon: HiCollection, label: 'Items' },
  { to: '/admin/analytics', icon: HiChartBar, label: 'Analytics' },
  { to: '/admin/ai-settings', icon: HiShieldCheck, label: 'AI Control' },
  { to: '/admin/notifications', icon: HiBell, label: 'Notifications' },
  { to: '/admin/audit-logs', icon: HiDocumentText, label: 'Audit Logs' },
];

const AdminLayout = () => (
  <div className="min-h-screen flex bg-gray-50 dark:bg-dark-bg">
    <aside className="w-64 bg-gray-900 text-white fixed h-full z-40">
      <div className="p-6 border-b border-gray-800">
        <Link to="/admin" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <HiCog className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold block">Admin Portal</span>
            <span className="text-xs text-gray-400">Campus Connect</span>
          </div>
        </Link>
      </div>
      <nav className="p-4 space-y-1">
        {adminNav.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <Icon className="w-5 h-5" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="absolute bottom-4 left-4 right-4">
        <Link to="/" className="block text-center text-sm text-gray-400 hover:text-white py-2">← Back to Site</Link>
      </div>
    </aside>
    <main className="flex-1 ml-64 p-8">
      <Outlet />
    </main>
  </div>
);

export default AdminLayout;
