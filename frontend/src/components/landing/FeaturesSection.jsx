import { motion } from 'framer-motion';

const features = [
  { icon: '🔍', title: 'Smart Search', desc: 'Find items quickly using advanced filters and semantic search.' },
  { icon: '🤖', title: 'AI Verification', desc: 'Ownership verification powered by intelligent AI matching.' },
  { icon: '🔒', title: 'Privacy Protection', desc: 'Hidden item details stay encrypted and never exposed publicly.' },
  { icon: '⚡', title: 'Real-Time Notifications', desc: 'Instant updates and alerts for matches and claims.' },
  { icon: '💬', title: 'Private Messaging', desc: 'Secure chat unlocked only after successful verification.' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Track reports, recoveries, and campus trends.' },
];

const FeaturesSection = () => (
  <section id="features" className="section-padding bg-gray-50/50 dark:bg-dark-card/30">
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
        <h2 className="text-3xl sm:text-4xl font-bold mb-4">Powerful <span className="gradient-text">Features</span></h2>
        <p className="text-gray-600 dark:text-gray-400">Everything you need to manage lost & found on campus.</p>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="card p-6 hover:border-primary-200 dark:hover:border-primary-800 group"
          >
            <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">{f.icon}</div>
            <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
