import { motion } from 'framer-motion';

const AnimatedBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-blue-500/10"
          initial={{
            x: Math.random() * 100,
            y: Math.random() * 100,
            width: Math.random() * 300 + 100,
            height: Math.random() * 300 + 100,
          }}
          animate={{
            x: [null, Math.random() * 100],
            y: [null, Math.random() * 100],
            transition: {
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: 'reverse',
            },
          }}
        />
      ))}
    </div>
  );
};

export default AnimatedBackground;