'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  className,
}) => {
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const springTransition = shouldReduceMotion
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 320, damping: 30, mass: 0.9 };

  const content = (
    <AnimatePresence>
      {open && (
        <>
          {/* Subtle Backdrop on smaller screens */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
            className="fixed inset-0 z-40 bg-background/65 backdrop-blur-sm lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Desktop Slide-over (32%) */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Contextual Details Drawer'}
            initial={shouldReduceMotion ? { opacity: 1 } : { x: '100%' }}
            animate={{ x: 0, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={springTransition}
            className={cn(
              'fixed z-40 bg-surface-drawer border-border flex-col shadow-drawer-dark',
              'hidden md:flex top-16 right-0 bottom-0 w-[440px] lg:w-[32%] lg:min-w-[440px] lg:max-w-[560px] border-l',
              className,
            )}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                {title && (
                  <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground">{title}</h3>
                )}
                {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close drawer">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">{children}</div>

            {footer && (
              <div className="px-6 py-4 border-t border-border bg-surface-elevated/40">
                {footer}
              </div>
            )}
          </motion.aside>

          {/* Mobile Bottom Sheet */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Contextual Details Drawer'}
            initial={shouldReduceMotion ? { opacity: 1 } : { y: '100%' }}
            animate={{ y: 0, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
            transition={springTransition}
            className={cn(
              'fixed z-40 bg-surface-drawer border-border flex md:hidden flex-col shadow-drawer-dark',
              'bottom-0 left-0 right-0 h-[88vh] rounded-t-2xl border-t',
              className,
            )}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-12 h-1.5 rounded-full bg-border" />
            </div>

            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                {title && (
                  <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground">{title}</h3>
                )}
                {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close drawer">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">{children}</div>

            {footer && (
              <div className="px-6 py-4 border-t border-border bg-surface-elevated/40">
                {footer}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
