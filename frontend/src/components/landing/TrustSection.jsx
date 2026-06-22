import { motion } from 'framer-motion';

const TrustSection = () => {
  const partners = ['Bangalore University', 'Visvesvaraya Technological University Belagavi', 'University of Mysore', 'Karnatak University', 'Mangalore University', 'Gulbarga University', 'Rani Channamma University Belagavi'];

  return (
    <section className="py-12 border-y border-gray-100 dark:border-dark-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-8">Trusted by leading institutions</p>
        <div className="relative">
          <motion.div
            animate={{ x: [0, -1200] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            className="flex gap-16 items-center whitespace-nowrap"
          >
            {[...partners, ...partners, ...partners].map((name, i) => (
              <span key={i} className="text-lg font-semibold text-gray-400 dark:text-gray-600">{name}</span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
