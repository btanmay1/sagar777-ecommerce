'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ICON_SIZE } from '@/lib/design-tokens';

const DISMISS_KEY = 'sagar777_newsletter_dismissed';
const DISMISS_DAYS = 7;

export function NewsletterPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(DISMISS_KEY);
    if (dismissed) {
      const dismissedAt = parseInt(dismissed, 10);
      if (Date.now() - dismissedAt < DISMISS_DAYS * 24 * 60 * 60 * 1000) return;
    }
    const timer = setTimeout(() => setOpen(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setOpen(false);
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
    setTimeout(() => setOpen(false), 2500);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={dismiss} />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-shell border border-gold-100/40 shadow-[var(--shadow-wine-lift)] max-w-md w-full p-10 md:p-12 text-center"
          >
            <button
              type="button"
              onClick={dismiss}
              className="absolute top-4 right-4 p-1.5 text-ink-soft hover:text-wine-600 transition-colors"
              aria-label="Close"
            >
              <X size={ICON_SIZE.md} />
            </button>

            {submitted ? (
              <div className="py-6">
                <p className="sagar-eyebrow text-wine-800 mb-3">Welcome</p>
                <h3 className="font-[family-name:var(--font-display)] text-display-md text-ink mb-4">
                  You&apos;re In
                </h3>
                <p className="text-sm text-ink-soft">
                  We&apos;ll send you early access to new drops and exclusive offers.
                </p>
              </div>
            ) : (
              <>
                <p className="sagar-eyebrow text-wine-800 mb-3">Exclusive Access</p>
                <h3 className="font-[family-name:var(--font-display)] text-display-md md:text-display-lg text-ink mb-4">
                  Join the Inner Circle
                </h3>
                <p className="text-sm text-ink-soft leading-relaxed mb-8 max-w-xs mx-auto">
                  Be the first to shop new collections, get early access to sales, and receive styling tips from our team.
                </p>
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    className="flex-1 px-4 py-3 text-sm border border-ink/15 bg-white text-ink placeholder:text-ink-soft/50 focus:outline-none focus:border-wine-600 transition-colors"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 text-xs font-medium tracking-[0.15em] uppercase text-white bg-wine-600 hover:bg-wine-800 transition-colors shrink-0"
                  >
                    Join
                  </button>
                </form>
                <p className="text-[11px] text-ink-soft/60 mt-4">
                  No spam, ever. Unsubscribe anytime.
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
