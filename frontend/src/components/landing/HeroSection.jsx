import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiStar } from 'react-icons/hi';

const HeroSection = () => {
  const stats = [
    { value: '10,000+', label: 'Users' },
    { value: '5,000+', label: 'Recovered Items' },
    { value: '95%', label: 'Success Rate' },
  ];

  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-dark-bg dark:via-dark-bg dark:to-primary-950/20 animate-gradient bg-300%" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary-400/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium text-primary-700 dark:text-primary-300 mb-6">
              <HiStar className="w-4 h-4 text-yellow-500" />
              AI Powered Lost & Found Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Find Lost Items <span className="gradient-text">Faster.</span>
              <br />
              Recover Belongings <span className="gradient-text">Smarter.</span>
            </h1>

            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-lg">
              A modern AI-powered campus platform that helps students report lost items, verify ownership securely, and reconnect with their belongings.
            </p>

            <div className="flex flex-wrap gap-4 mb-12">
              <Link to="/register" className="btn-primary">Report Lost Item</Link>
              <Link to="/register" className="btn-secondary">Report Found Item</Link>
            </div>

            <div className="flex flex-wrap gap-8">
              {stats.map((stat, i) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }}>
                  <div className="text-2xl sm:text-3xl font-bold gradient-text">{stat.value}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative hidden lg:block">
            <div className="relative w-full h-[500px]">
              <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 6, repeat: Infinity }} className="absolute top-10 right-10 w-64 card p-4 z-20">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-lg">✅</div>
                  <div>
                    <p className="font-semibold text-sm">Ownership Verified</p>
                    <p className="text-xs text-gray-500">92% Match Score</p>
                  </div>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full w-[92%] bg-gradient-to-r from-green-400 to-green-600 rounded-full" />
                </div>
              </motion.div>

              <motion.div animate={{ y: [0, 15, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute top-32 left-0 w-56 card p-4 z-10">
                <p className="text-xs text-gray-500 mb-1">AI Verification</p>
                <p className="text-sm font-medium mb-2">Describe your item...</p>
                <div className="bg-primary-50 dark:bg-primary-900/30 rounded-lg p-2 text-xs">Black wallet with college ID</div>
              </motion.div>

              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 7, repeat: Infinity }} className="absolute bottom-20 right-0 w-60 card p-4 z-30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">📱</span>
                  <div>
                    <p className="font-semibold text-sm">New Notification</p>
                    <p className="text-xs text-gray-500">Item match found!</p>
                  </div>
                </div>
              </motion.div>

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-80 h-80 bg-gradient-to-br from-primary-500/20 to-purple-500/20 rounded-full flex items-center justify-center">
                  <div className="text-8xl animate-float">🎓</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
