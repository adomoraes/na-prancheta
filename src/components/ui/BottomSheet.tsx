import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{ backgroundColor: 'color-mix(in srgb, var(--md-sys-color-scrim) 48%, transparent)' }}
            className="fixed inset-0 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              color: 'var(--md-sys-color-on-surface)',
              boxShadow: 'var(--md-sys-elevation-3)',
            }}
            className="relative w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] overflow-hidden flex flex-col max-h-[85vh] z-10 pb-safe"
          >
            {/* M3 Drag Handle (32x4dp) */}
            <div className="flex justify-center pt-4 pb-2 sm:hidden" onClick={onClose}>
              <div
                className="w-8 h-1 rounded-full opacity-40"
                style={{ backgroundColor: 'var(--md-sys-color-on-surface-variant)' }}
              />
            </div>

            {(title || subtitle) && (
              <div
                className="flex items-start justify-between px-6 py-4 border-b"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                <div>
                  {title && (
                    <h3 className="text-lg font-semibold font-m3-display tracking-tight">
                      {title}
                    </h3>
                  )}
                  {subtitle && (
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                    >
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  onClick={onClose}
                  aria-label="Fechar"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                  className="m3-state-layer p-2 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="p-6 overflow-y-auto overscroll-contain flex-1">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BottomSheet;
