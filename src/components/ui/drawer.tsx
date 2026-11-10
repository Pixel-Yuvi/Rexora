import * as React from 'react';
import { createPortal } from 'react-dom';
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
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const content = (
    <>
      {/* Subtle Backdrop on smaller screens */}
      <div
        className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm lg:hidden transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel (32% Desktop / 90vh bottom sheet on mobile) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Contextual Details Drawer'}
        className={cn(
          'fixed z-40 bg-surface border-border flex flex-col shadow-drawer-dark',
          // Desktop & Tablet: Right Slide-over with ease-drawer motion
          'hidden md:flex top-16 right-0 bottom-0 w-[440px] lg:w-[32%] lg:min-w-[440px] lg:max-w-[560px] border-l animate-drawer-in',
          // Mobile: Bottom Sheet with slideInUp motion
          'flex md:hidden bottom-0 left-0 right-0 h-[88vh] rounded-t-2xl border-t animate-sheet-in',
          className
        )}
      >
        {/* Mobile handle indicator */}
        <div className="md:hidden flex justify-center pt-3 pb-1">
          <div className="w-12 h-1.5 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            {title && <h3 className="text-base font-semibold text-foreground">{title}</h3>}
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close drawer">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {children}
        </div>

        {/* Optional Footer */}
        {footer && (
          <div className="px-6 py-4 border-t border-border bg-surface-elevated/40">
            {footer}
          </div>
        )}
      </aside>
    </>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
