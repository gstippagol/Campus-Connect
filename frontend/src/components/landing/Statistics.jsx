import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const Counter = ({ end, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    const num = parseInt(end.replace(/[^0-9]/g, ''));
    const duration = 2000;
    const steps = 60;
    const increment = num / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        setCount(num);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isInView, end]);

  const display = end.includes('%') ? `${count}%` : end.includes('/') ? end : `${count.toLocaleString()}${suffix}`;
  return <span ref={ref}>{display}</span>;
};

const stats = [
  { value: '5000+', label: 'Recovered Items' },
  { value: '10000+', label: 'Students' },
  { value: '95%', label: 'Success Rate' },
  { value: '24/7', label: 'Availability' },
];

const Statistics = () => (
  <section className="section-padding">
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.5 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <div className="text-3xl sm:text-4xl font-bold gradient-text mb-2">
              <Counter end={stat.value} suffix="+" />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default Statistics;
