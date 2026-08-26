'use client';

import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function WhatsAppChat() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="bg-white text-stone-800 text-sm font-medium py-2 px-4 rounded-full shadow-lg border border-stone-200"
          >
            Chat with a Stylist
          </motion.div>
        )}
      </AnimatePresence>
      <a
        href="https://wa.me/919917455777?text=Hello%20SAGAR777!%20I%20am%20looking%20for%20some%20styling%20assistance."
        target="_blank"
        rel="noopener noreferrer"
        className="bg-[#25D366] text-white p-4 rounded-full shadow-xl hover:scale-110 transition-transform duration-300 flex items-center justify-center animate-bounce-subtle"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Chat with a Stylist on WhatsApp"
      >
        <MessageCircle size={28} />
      </a>
    </div>
  );
}
