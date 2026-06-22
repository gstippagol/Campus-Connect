import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const previews = [
  { title: 'Community Feed', desc: 'Threads-style social feed for lost & found posts', color: 'from-blue-500 to-cyan-500' },
  { title: 'Dashboard', desc: 'Personalized analytics and recovery tracking', color: 'from-purple-500 to-pink-500' },
  { title: 'AI Verification', desc: 'Intelligent ownership validation chat', color: 'from-green-500 to-emerald-500' },
  { title: 'Lost Item Report', desc: 'Quick and easy item reporting', color: 'from-orange-500 to-red-500' },
];

const PlatformPreview = () => {
  const [active, setActive] = useState(0);

  return (
    <section className="section-padding">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Live Platform <span className="gradient-text">Preview</span></h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-3">
            {previews.map((p, i) => (
              <button
                key={p.title}
                onClick={() => setActive(i)}
                className={`w-full text-left p-4 rounded-xl transition-all ${active === i ? 'card border-primary-500 shadow-lg' : 'hover:bg-gray-50 dark:hover:bg-dark-card'}`}
              >
                <h3 className="font-semibold">{p.title}</h3>
                <p className="text-sm text-gray-500">{p.desc}</p>
              </button>
            ))}
          </div>

          <div className="relative">
            <div className="bg-gray-900 rounded-2xl p-2 shadow-2xl">
              <div className="flex gap-1.5 mb-2 px-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`h-80 rounded-xl bg-gradient-to-br ${previews[active].color} p-6 flex items-center justify-center`}
                >
                  <div className="text-center text-white">
                    <div className="text-5xl mb-4">{['📱', '📊', '🤖', '📝'][active]}</div>
                    <h3 className="text-2xl font-bold">{previews[active].title}</h3>
                    <p className="text-white/80 mt-2">{previews[active].desc}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlatformPreview;
