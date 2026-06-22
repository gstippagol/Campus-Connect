import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiMenu, HiX, HiMoon, HiSun, HiLogout } from 'react-icons/hi';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../../store/slices/themeSlice';
import { logout } from '../../store/slices/authSlice';

const landingLinks = [
  { name: 'Home', href: '#home' },
  { name: 'Features', href: '#features' },
  { name: 'How It Works', href: '#how-it-works' },
  { name: 'FAQ', href: '#faq' },
  { name: 'About Us', href: '#contact' },
  { name: 'Contact', href: '#contact' },
];

const appLinks = [
  { name: 'Home', to: '/' },
  { name: 'Dashboard', to: '/dashboard' },
  { name: 'About Us', to: '/#contact' },
  { name: 'Contact', to: '/#contact' },
];

const Navbar = ({ variant = 'landing' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dispatch = useDispatch();
  const location = useLocation();
  const darkMode = useSelector((state) => state.theme.darkMode);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);

  const isApp = variant === 'app';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    window.location.href = '/';
  };

  const navClass = `fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
    isApp || scrolled ? 'glass shadow-lg py-3' : 'bg-transparent py-5'
  }`;

  const AuthButtons = ({ mobile = false }) => {
    if (isAuthenticated && user) {
      return (
        <div className={`flex ${mobile ? 'flex-col' : 'items-center'} gap-3`}>
          {/* Account Name Button */}
          <Link
            to="/dashboard"
            className={`flex items-center gap-2 ${
              mobile
                ? 'justify-center p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20'
                : 'px-3 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-card'
            }`}
          >
            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center font-semibold text-primary-600 text-sm overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                user.name?.charAt(0)?.toUpperCase() || 'U'
              )}
            </div>
            <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">{user.name}</span>
          </Link>
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={`flex items-center gap-2 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 px-4 py-2 rounded-xl transition-colors shadow-sm ${
              mobile ? 'justify-center w-full' : ''
            }`}
          >
            <HiLogout className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      );
    }

    return (
      <div className={`flex ${mobile ? 'flex-col' : 'items-center'} gap-3`}>
        <Link to="/login" className={`btn-secondary text-sm py-2.5 px-5 ${mobile ? 'text-center' : ''}`}>Login</Link>
        <Link to="/register" className={`btn-primary text-sm py-2.5 px-5 ${mobile ? 'text-center' : ''}`}>Get Started</Link>
      </div>
    );
  };

  return (
    <motion.nav initial={{ y: -100 }} animate={{ y: 0 }} className={navClass}>
      {isApp ? (
        /* ── App mode: full-width split layout aligned with sidebar ── */
        <div className="flex items-center w-full h-full">
          {/* Logo section — exactly same width as sidebar (w-64) */}
          <div className="hidden lg:flex items-center w-64 flex-shrink-0 px-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">CC</span>
              </div>
              <span className="text-xl font-bold gradient-text">Campus Connect</span>
            </Link>
          </div>

          {/* Nav links + actions — fills the rest */}
          <div className="flex flex-1 items-center px-6 relative">
            {/* Centered nav links */}
            <div className="hidden lg:flex items-center gap-6 absolute left-1/2 -translate-x-1/2">
              {appLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors relative ${
                      isActive ? 'text-primary-600' : 'text-gray-600 dark:text-gray-300 hover:text-primary-600'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-3 ml-auto">
              <button onClick={() => dispatch(toggleTheme())} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-card transition-colors">
                {darkMode ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
              </button>
              <AuthButtons />
            </div>

            {/* Mobile logo + toggle */}
            <div className="lg:hidden flex items-center justify-between w-full px-2">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">CC</span>
                </div>
                <span className="text-lg font-bold gradient-text">Campus Connect</span>
              </Link>
              <div className="flex items-center gap-2">
                {isAuthenticated && user && (
                  <Link to="/dashboard" className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                    <div className="w-7 h-7 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-xs font-semibold text-primary-600">
                      {user.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium max-w-[80px] truncate">{user.name?.split(' ')[0]}</span>
                  </Link>
                )}
                <button onClick={() => dispatch(toggleTheme())} className="p-2">
                  {darkMode ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
                </button>
                <button onClick={() => setIsOpen(!isOpen)} className="p-2">
                  {isOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ── Landing mode: centered max-width layout ── */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">CC</span>
              </div>
              <span className="text-xl font-bold gradient-text">Campus Connect</span>
            </Link>

            <div className="hidden lg:flex items-center gap-6">
              {landingLinks.map((link) => (
                <a key={link.name} href={link.href} className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors">
                  {link.name}
                </a>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-3">
              <button onClick={() => dispatch(toggleTheme())} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-card transition-colors">
                {darkMode ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
              </button>
              <AuthButtons />
            </div>

            <div className="lg:hidden flex items-center gap-2">
              {isAuthenticated && user && (
                <Link to="/dashboard" className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                  <div className="w-7 h-7 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-xs font-semibold text-primary-600">
                    {user.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium max-w-[80px] truncate">{user.name?.split(' ')[0]}</span>
                </Link>
              )}
              <button onClick={() => dispatch(toggleTheme())} className="p-2">
                {darkMode ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
              </button>
              <button onClick={() => setIsOpen(!isOpen)} className="p-2">
                {isOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden mt-4 glass rounded-2xl p-4"
              >
                {landingLinks.map((link) => (
                  <a key={link.name} href={link.href} onClick={() => setIsOpen(false)} className="block py-3 text-gray-600 dark:text-gray-300 hover:text-primary-600">
                    {link.name}
                  </a>
                ))}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-dark-border">
                  <AuthButtons mobile />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* App mode mobile dropdown */}
      {isApp && (
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden mx-4 mt-2 glass rounded-2xl p-4"
            >
              {appLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `block py-3 ${isActive ? 'text-primary-600 font-medium' : 'text-gray-600 dark:text-gray-300 hover:text-primary-600'}`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-dark-border">
                <AuthButtons mobile />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </motion.nav>
  );
};

export default Navbar;
