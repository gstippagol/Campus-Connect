import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiChevronDown } from 'react-icons/hi';

const faqs = [
  { q: 'How does AI verification work?', a: 'When you claim a found item, our AI asks you questions about the item. Your answers are compared against encrypted hidden details provided by the finder. If the match score exceeds the threshold (default 80%), ownership is verified.' },
  { q: 'Can anyone access my information?', a: 'No. Hidden verification details are encrypted with AES-256-GCM and never exposed publicly. Only basic public information (description, location, date) is visible to everyone.' },
  { q: 'How do I claim an item?', a: 'Browse the community feed or found items, click "Claim Item" on a matching post, and complete the AI verification chat. Once verified, secure messaging is unlocked.' },
  { q: 'Is the platform free?', a: 'Yes! Campus Connect is free for all students with institutional email addresses. Premium features for institutions may be available in the future.' },
];

const FAQ = () => {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="section-padding">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold">Frequently Asked <span className="gradient-text">Questions</span></h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="card overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? -1 : i)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="font-medium pr-4">{faq.q}</span>
                <HiChevronDown className={`w-5 h-5 flex-shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm text-gray-600 dark:text-gray-400">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
