'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane } from 'lucide-react';

export default function LoadingScreenSimple() {
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Hide loading screen after animation completes (2.5 seconds)
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {mounted && isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="fixed inset-0 z-[9999] bg-apex-navy flex items-center justify-center"
        >
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            {/* Simple centered plane animation */}
            <motion.div
              initial={{ x: '120vw', y: 0 }}
              animate={{
                x: '-120vw',
                y: [0, -30, 0, 30, 0],
              }}
              transition={{
                duration: 2,
                ease: 'easeInOut',
                times: [0, 0.25, 0.5, 0.75, 1],
              }}
              className="absolute"
            >
              <Plane className="w-16 h-16 text-white" />
            </motion.div>

            {/* Centered logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="relative z-10"
            >
              <div className="w-24 h-24 rounded-2xl bg-white p-3 mx-auto shadow-2xl">
                <img
                  src="/logo.jpg"
                  alt="Apex Agencies Logo"
                  className="w-full h-full object-contain"
                />
              </div>
            </motion.div>

            {/* Loading text */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="absolute bottom-32 text-white text-center"
            >
              <p className="text-sm font-semibold tracking-wider">APEX AGENCIES</p>
              <p className="text-xs text-apex-blue mt-1">Loading...</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
