import { motion } from 'framer-motion';

const AIVerification = () => (
  <section className="section-padding">
    <div className="max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            AI-Powered <span className="gradient-text">Verification</span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Our intelligent AI compares your answers against encrypted hidden details to verify ownership with high confidence — keeping sensitive information secure.
          </p>
          <ul className="space-y-3">
            {['Encrypted hidden attributes', 'Semantic similarity matching', 'Confidence score scoring', 'Admin override capability'].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm">
                <span className="w-5 h-5 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center text-xs">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="card p-6">
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-sm">🤖</div>
              <div className="bg-gray-100 dark:bg-dark-bg rounded-2xl rounded-tl-none p-3 text-sm max-w-[80%]">Describe your item.</div>
            </div>
            <div className="flex gap-3 justify-end">
              <div className="bg-primary-600 text-white rounded-2xl rounded-tr-none p-3 text-sm max-w-[80%]">Black wallet with college ID.</div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-sm">🤖</div>
              <div className="bg-gray-100 dark:bg-dark-bg rounded-2xl rounded-tl-none p-3 text-sm max-w-[80%]">Any unique mark?</div>
            </div>
            <div className="flex gap-3 justify-end">
              <div className="bg-primary-600 text-white rounded-2xl rounded-tr-none p-3 text-sm max-w-[80%]">Small red sticker inside.</div>
            </div>
            <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 text-center">
              <div className="text-2xl mb-1">✅</div>
              <p className="font-semibold text-green-700 dark:text-green-400">Ownership Verified</p>
              <p className="text-sm text-green-600 dark:text-green-500">92% Match Score</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default AIVerification;
