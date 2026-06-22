import { useState } from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { HiHome, HiSearch, HiBell, HiChat, HiMenu, HiX } from 'react-icons/hi';
import { FaPlus } from 'react-icons/fa';
import Navbar from './Navbar';

const navItems = [
  { to: '/dashboard', icon: HiHome, label: 'Dashboard' },
  { to: '/feed', icon: HiSearch, label: 'Feed' },
  { to: '/chat', icon: HiChat, label: 'Messages' },
  { to: '/notifications', icon: HiBell, label: 'Notifications' },
];

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="app" />

      <div className="flex flex-1 pt-[72px]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 glass border-r border-gray-200 dark:border-dark-border fixed top-[72px] left-0 h-[calc(100vh-72px)] z-40">
          <nav className="flex-1 px-4 py-6 space-y-1">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    isActive ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-card'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {label}
                {label === 'Notifications' && unreadCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{unreadCount}</span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-dark-border space-y-2">
            <Link to="/report-lost" className="btn-primary w-full text-sm flex items-center justify-center gap-2 py-2.5">
              <FaPlus className="w-3 h-3" /> Report Lost
            </Link>
            <Link to="/report-found" className="btn-secondary w-full text-sm flex items-center justify-center gap-2 py-2.5">
              Report Found
            </Link>
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-dark-border">
            <Link to="/profile" className="flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-dark-card rounded-xl p-2 transition-colors">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center font-semibold text-primary-600 overflow-hidden">
                {user?.avatar ? (
                  <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  user?.name?.charAt(0) || 'U'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
            </Link>
          </div>
        </aside>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/50 top-[72px]" onClick={() => setSidebarOpen(false)}>
            <aside className="w-64 h-full glass" onClick={(e) => e.stopPropagation()}>
              <div className="p-4 flex justify-between items-center">
                <span className="font-bold gradient-text">Menu</span>
                <button onClick={() => setSidebarOpen(false)}><HiX className="w-6 h-6" /></button>
              </div>
              <nav className="px-4 space-y-1">
                {navItems.map(({ to, icon: Icon, label }) => (
                  <NavLink key={to} to={to} onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm">
                    <Icon className="w-5 h-5" /> {label}
                  </NavLink>
                ))}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 pb-20 lg:pb-0 min-h-[calc(100vh-72px)]">
          <div className="lg:hidden px-4 py-2 flex justify-end">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg glass">
              <HiMenu className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 glass border-t border-gray-200 dark:border-dark-border z-30">
          <div className="flex justify-around py-2">
            {navItems.map(({ to, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `p-3 rounded-xl ${isActive ? 'text-primary-600' : 'text-gray-500'}`}>
                <Icon className="w-6 h-6" />
              </NavLink>
            ))}
            <Link to="/report-lost" className="p-3 text-primary-600"><FaPlus className="w-6 h-6" /></Link>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default AppLayout;
