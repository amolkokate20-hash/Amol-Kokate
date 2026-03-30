import React from 'react';
import { motion } from 'motion/react';

export default function LoadingOverlay({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-[300] bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center p-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 border-4 border-white border-t-transparent rounded-full mb-4"
      />
      <p className="text-white font-bold">{message}</p>
    </div>
  );
}
