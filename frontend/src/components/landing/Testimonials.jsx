import { motion } from 'framer-motion';

const testimonials = [
  { name: 'Gayatri M.', role: 'Computer Science Student', text: 'I found my lost wallet within hours. The AI verification made it so easy and secure!', rating: 5 },
  { name: 'Gowthami.', role: 'Engineering Student', text: 'The AI verification feature is amazing. No more awkward WhatsApp group searches.', rating: 5 },
  { name: 'Harini.', role: 'Business Student', text: 'Much better than WhatsApp groups. Professional, fast, and actually works!', rating: 5 },
];

const Testimonials = () => (
  <section className="section-padding bg-gray-50/50 dark:bg-dark-card/30">
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold">Student <span className="gradient-text">Reviews</span></h2>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="card p-6"
          >
            <div className="flex gap-1 mb-4">
              {Array(t.rating).fill('★').map((s, j) => (
                <span key={j} className="text-yellow-400">{s}</span>
              ))}
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4 italic">"{t.text}"</p>
            <div>
              <p className="font-semibold text-sm">{t.name}</p>
              <p className="text-xs text-gray-500">{t.role}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default Testimonials;
