import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const feedItems = [
  { type: 'found', emoji: '🎧', title: 'Found AirPods', location: 'Library Block', time: 'Today', action: 'View Details' },
  { type: 'lost', emoji: '🎒', title: 'Lost Backpack', location: 'Canteen', time: 'Yesterday', action: 'Claim Item' },
  { type: 'found', emoji: '🔑', title: 'Found Keys', location: 'Parking Lot', time: '2 days ago', action: 'View Details' },
];

const FeedPreview = () => (
  <section id="feed-preview" className="section-padding bg-gray-50/50 dark:bg-dark-card/30">
    <div className="max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold mb-4">Community <span className="gradient-text">Feed</span></h2>
        <p className="text-gray-600 dark:text-gray-400">Threads-style cards for campus lost & found</p>
      </motion.div>

      <div className="space-y-4">
        {feedItems.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="card p-5 hover:shadow-xl"
          >
            <div className="flex items-start gap-4">
              <div className="text-3xl">{item.emoji}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${item.type === 'found' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {item.type === 'found' ? 'Found' : 'Lost'}
                  </span>
                  <h3 className="font-semibold">{item.title}</h3>
                </div>
                <p className="text-sm text-gray-500">📍 {item.location} · {item.time}</p>
                <Link to="/register" className="inline-block mt-3 text-sm text-primary-600 font-medium hover:underline">
                  {item.action} →
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default FeedPreview;
