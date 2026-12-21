'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [sparklePositions, setSparklePositions] = useState<Array<{top: number, left: number}>>([]);

  useEffect(() => {
    setMounted(true);
    // Generate random sparkle positions only on client
    const positions = Array.from({ length: 12 }, () => ({
      top: Math.random() * 100,
      left: Math.random() * 100,
    }));
    setSparklePositions(positions);

    // Hide loading screen after animation completes (3 seconds)
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {mounted && isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-[9999] bg-apex-navy flex items-center justify-center"
        >
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            {/* Logo centered */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="relative z-10 text-center"
            >
              <div className="w-20 h-20 rounded-2xl bg-white p-2 mx-auto mb-4 shadow-2xl">
                <img
                  src="/logo.jpg"
                  alt="Apex Agencies Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="text-white"
              >
                <h1 className="text-2xl font-bold tracking-wider">APEX AGENCIES</h1>
                <p className="text-sm text-apex-blue mt-1">Loading your journey...</p>
              </motion.div>
            </motion.div>

            {/* Large plane flying from right to left with trail */}
            <motion.div
              initial={{ x: '100vw', y: 0, rotate: -15 }}
              animate={{
                x: '-100vw',
                y: [0, -80, 0, 80, 0],
                rotate: [-15, -8, -15, -8, -15],
              }}
              transition={{
                duration: 2.5,
                ease: 'easeInOut',
                times: [0, 0.25, 0.5, 0.75, 1],
              }}
              className="absolute z-20"
            >
              <div className="relative">
                {/* Plane trail/glow effect */}
                <motion.div
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.6, 0.3, 0.6],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute -right-8 top-1/2 -translate-y-1/2 w-40 h-40 bg-gradient-to-r from-white/30 to-transparent rounded-full blur-2xl"
                />
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.4, 0.2, 0.4],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute -right-4 top-1/2 -translate-y-1/2 w-28 h-28 bg-white/20 rounded-full blur-xl"
                />
                <img
                  src="/plane-loading.png"
                  alt="Airplane"
                  className="w-48 h-auto drop-shadow-2xl"
                />
              </div>
            </motion.div>

            {/* Animated cloud particles */}
            {[15, 27, 39, 51, 63, 75, 87, 99].map((top, i) => (
              <motion.div
                key={`cloud-${i}`}
                initial={{ x: '100vw', opacity: 0 }}
                animate={{
                  x: '-100vw',
                  opacity: [0, 0.3, 0],
                }}
                transition={{
                  duration: 3 + i * 0.4,
                  ease: 'linear',
                  delay: i * 0.3,
                }}
                className="absolute z-0"
                style={{ top: `${top}%` }}
              >
                <div className="w-32 h-12 bg-white/10 rounded-full blur-md" />
              </motion.div>
            ))}

            {/* Sparkle/Star particles */}
            {sparklePositions.map((pos, i) => (
              <motion.div
                key={`sparkle-${i}`}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: 'easeInOut',
                }}
                className="absolute z-5"
                style={{
                  top: `${pos.top}%`,
                  left: `${pos.left}%`,
                }}
              >
                <div className="w-2 h-2 bg-white rounded-full blur-sm" />
              </motion.div>
            ))}

            {/* Cloud/particle effects */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={`cloud-${i}`}
                initial={{ x: '100vw', opacity: 0 }}
                animate={{
                  x: '-100vw',
                  opacity: [0, 0.4, 0],
                }}
                transition={{
                  duration: 3 + i * 0.5,
                  ease: 'linear',
                  delay: i * 0.4,
                }}
                className="absolute top-1/4 z-0"
                style={{ top: `${20 + i * 15}%` }}
              >
                <div className="w-24 h-8 bg-white/10 rounded-full blur-md" />
              </motion.div>
            ))}

            {/* Loading progress bar */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 2.5, ease: 'easeInOut' }}
              className="absolute bottom-20 left-0 right-0 h-1 bg-white/20"
            >
              <motion.div
                className="h-full bg-gradient-to-r from-apex-blue via-white to-apex-blue"
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                style={{ backgroundSize: '200% 100%' }}
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
