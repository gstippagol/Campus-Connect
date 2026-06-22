import { motion } from 'framer-motion';

const Comparison = () => (
  <section className="section-padding bg-gray-50/50 dark:bg-dark-card/30">
    <div className="max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold">Why <span className="gradient-text">Campus Connect</span>?</h2>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6 border-red-200 dark:border-red-900/30">
          <h3 className="font-bold text-lg mb-4 text-red-600">Traditional System ❌</h3>
          <ul className="space-y-3">
            {['Manual verification process', 'Slow response times', 'Unsafe public exposure', 'No ownership verification'].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="text-red-500">✗</span> {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6 border-green-200 dark:border-green-900/30 ring-2 ring-primary-500/20">
          <h3 className="font-bold text-lg mb-4 text-green-600">Campus Connect ✅</h3>
          <ul className="space-y-3">
            {['AI-powered verification', 'Instant notifications', 'Encrypted privacy protection', 'Automated ownership matching'].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm">
                <span className="text-green-500">✓</span> {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </section>
);

export default Comparison;
