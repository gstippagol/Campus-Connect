import { motion } from 'framer-motion';

const steps = [
  { icon: '📱', title: 'Report Item', desc: 'Lost or found item posted instantly.' },
  { icon: '🤖', title: 'AI Verification', desc: 'AI validates ownership securely.' },
  { icon: '💬', title: 'Secure Chat', desc: 'Verified users can chat privately.' },
  { icon: '🎉', title: 'Recover Item', desc: 'Meet safely and recover belongings.' },
];

const HowItWorks = () => (
  <section id="how-it-works" className="section-padding">
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
        <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It <span className="gradient-text">Works</span></h2>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Four simple steps to recover your lost belongings safely and efficiently.</p>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((step, i) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="relative card p-6 text-center group hover:-translate-y-2"
          >
            <div className="text-4xl mb-4">{step.icon}</div>
            <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
              {i + 1}
            </div>
            <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{step.desc}</p>
            {i < steps.length - 1 && (
              <div className="hidden lg:block absolute top-1/2 -right-3 text-primary-400 text-2xl">→</div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;
