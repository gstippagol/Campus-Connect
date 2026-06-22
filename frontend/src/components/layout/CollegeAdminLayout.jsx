import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import {
  HiHome, HiUsers, HiCollection, HiLogout, HiOfficeBuilding, HiDocumentSearch,
  HiClipboardList, HiChartBar, HiBell, HiDocumentText
} from 'react-icons/hi';

const CollegeAdminLayout = () => {
  const navigate = useNavigate();
  const college = JSON.parse(localStorage.getItem('collegeData') || '{}');
  const token = localStorage.getItem('collegeAdminToken');
  const isImpersonating = token ? (() => { try { return JSON.parse(atob(token.split('.')[1]))?.isImpersonating; } catch(e) { return false; } })() : false;

  const handleLogout = () => {
    localStorage.removeItem('collegeAdminToken');
    localStorage.removeItem('collegeData');
    if (isImpersonating) {
      navigate('/admin/colleges');
    } else {
      navigate('/college-admin/login');
    }
  };

  const navItems = [
    { to: '/college-admin', icon: HiHome, label: 'Dashboard', end: true },
    { to: '/college-admin/students', icon: HiUsers, label: 'Students' },
    { to: '/college-admin/items', icon: HiDocumentSearch, label: 'Lost & Found' },
    { to: '/college-admin/claims', icon: HiClipboardList, label: 'Claims' },
    { to: '/college-admin/analytics', icon: HiChartBar, label: 'Analytics' },
    { to: '/college-admin/notifications', icon: HiBell, label: 'Notifications' },
    { to: '/college-admin/audit-logs', icon: HiDocumentText, label: 'Audit Logs' },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-indigo-950 to-purple-950 text-white fixed h-full z-40 flex flex-col">
        {/* Brand */}
        <div className="p-6 border-b border-white/10">
          <Link to="/college-admin" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
              <HiOfficeBuilding className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <span className="font-bold block text-white text-sm leading-tight truncate">
                {college.name || 'College Portal'}
              </span>
              <span className="text-xs text-purple-300/60">College Admin</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-white/15 text-white font-medium shadow-sm'
                    : 'text-purple-200/60 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-4 py-2">
            <p className="text-xs text-purple-300/50">Logged in as</p>
            <p className="text-sm text-white font-medium truncate">{college.adminName || 'Admin'}</p>
            <p className="text-xs text-purple-300/50 truncate">{college.adminEmail || ''}</p>
          </div>
          <button
            onClick={handleLogout}
            id="college-admin-logout-btn"
            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-purple-200/60 hover:text-white hover:bg-white/10 rounded-xl transition-all"
          >
            <HiLogout className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen flex flex-col">
        {isImpersonating && (
          <div className="bg-amber-500 text-amber-950 px-6 py-2.5 flex items-center justify-between shadow-sm sticky top-0 z-30">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="font-semibold text-sm">You are impersonating {college.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs px-3 py-1.5 bg-amber-900/10 hover:bg-amber-900/20 rounded-lg font-bold transition-colors"
            >
              Return to Super Admin
            </button>
          </div>
        )}
        <div className="p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default CollegeAdminLayout;
