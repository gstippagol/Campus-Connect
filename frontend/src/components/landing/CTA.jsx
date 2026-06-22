import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const CTA = () => (
  <section className="section-padding">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="max-w-4xl mx-auto text-center card p-12 bg-gradient-to-br from-primary-600 to-purple-700 border-0 text-white"
    >
      <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Recover What Matters?</h2>
      <p className="text-white/80 mb-8 max-w-lg mx-auto">Join thousands of students who trust Campus Connect to recover their lost belongings.</p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link to="/register" className="px-8 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors">Get Started</Link>
        <Link to="/register" className="px-8 py-3 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">Report Lost Item</Link>
      </div>
    </motion.div>
  </section>
);

export default CTA;
