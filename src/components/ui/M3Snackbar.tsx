import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface M3SnackbarProps {
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  onClose: () => void;
  durationMs?: number;
}

export const M3Snackbar: React.FC<M3SnackbarProps> = ({
  message,
  actionLabel,
  onAction,
  onClose,
  durationMs = 4000,
}) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs, onClose]);

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          style={{
            backgroundColor: 'var(--md-sys-color-inverse-surface)',
            color: 'var(--md-sys-color-inverse-on-surface)',
            boxShadow: 'var(--md-sys-elevation-3)',
          }}
          className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:min-w-[344px] md:max-w-md z-50 rounded-lg px-4 py-3 flex items-center justify-between gap-3"
        >
          <span className="text-sm font-normal leading-snug">{message}</span>
          <div className="flex items-center gap-1 shrink-0">
            {actionLabel && onAction && (
              <button
                type="button"
                onClick={onAction}
                style={{ color: 'var(--md-sys-color-inverse-primary)' }}
                className="px-2.5 py-1 rounded text-xs font-medium uppercase tracking-wider hover:opacity-85 cursor-pointer"
              >
                {actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar notificação"
              className="p-1 rounded-full opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

