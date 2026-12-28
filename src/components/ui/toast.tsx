'use client';

import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ToastItem {
  id: string;
  type?: 'success' | 'warning' | 'danger' | 'error' | 'info';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

interface ToastContextType {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => string;
  removeToast: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = React.useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const duration = toast.duration ?? 4000;

      setToasts((prev) => [...prev, { ...toast, id }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    [removeToast],
  );

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const ToastContainer: React.FC<{ toasts: ToastItem[]; onRemove: (id: string) => void }> = ({
  toasts,
  onRemove,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-0 right-0 z-50 flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px] gap-2 pointer-events-none"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={() => onRemove(toast.id)} />
      ))}
    </div>
  );
};

const ToastCard: React.FC<{ toast: ToastItem; onDismiss: () => void }> = ({ toast, onDismiss }) => {
  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-success shrink-0" />,
    warning: <AlertTriangle className="h-4 w-4 text-warning shrink-0" />,
    danger: <AlertCircle className="h-4 w-4 text-danger shrink-0" />,
    error: <AlertCircle className="h-4 w-4 text-danger shrink-0" />,
    info: <Info className="h-4 w-4 text-primary shrink-0" />,
  };

  const borders = {
    success: 'border-success/30 bg-surface shadow-emerald-950/20',
    warning: 'border-warning/30 bg-surface shadow-amber-950/20',
    danger: 'border-danger/30 bg-surface shadow-rose-950/20',
    error: 'border-danger/30 bg-surface shadow-rose-950/20',
    info: 'border-primary/30 bg-surface shadow-teal-950/20',
  };

  const type = toast.type || 'info';

  return (
    <div
      className={cn(
        'pointer-events-auto relative flex w-full items-start gap-3 rounded-xl border p-4 shadow-elevated-card transition-colors duration-300 animate-in slide-in-from-bottom-5',
        borders[type],
      )}
    >
      {icons[type]}
      <div className="flex-1 space-y-1">
        <h5 className="text-xs font-semibold text-foreground tracking-tight">{toast.title}</h5>
        {toast.message && <p className="text-xs text-muted leading-relaxed">{toast.message}</p>}
        {toast.actionLabel && toast.onAction && (
          <button
            onClick={toast.onAction}
            className="mt-1 text-xs font-semibold text-primary hover:underline focus:outline-none"
          >
            {toast.actionLabel}
          </button>
        )}
      </div>
      <button
        onClick={onDismiss}
        className="rounded-md p-1 text-muted hover:text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
