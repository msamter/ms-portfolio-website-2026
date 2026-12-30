import React, { Component, type ReactNode, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';

const loadAccessibilityDialog = () =>
  import('./AccessibilityDialog').then((mod) => ({ default: mod.AccessibilityDialog }));

const AccessibilityDialog = lazy(loadAccessibilityDialog);

interface DialogErrorBoundaryProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

interface DialogErrorBoundaryState {
  hasError: boolean;
}

const DialogErrorFallback: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const raf = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled):not([tabindex="-1"]), [href]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end p-3 sm:items-center sm:justify-end sm:p-5">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/35"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-error-title"
        aria-describedby="a11y-error-desc"
        className="relative z-10 w-full max-w-[360px] rounded-[10px] border border-hairline bg-surface p-5 text-ink shadow-lg"
      >
        <h2 id="a11y-error-title" className="text-[1rem] font-semibold text-ink">
          Could not load settings
        </h2>
        <p id="a11y-error-desc" className="mt-2 text-[0.875rem] leading-[1.5] text-ink-body">
          The settings panel failed to load. Reload the page to fetch the latest version.
        </p>
        <div className="mt-4 flex items-center justify-end gap-3">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-hairline bg-surface px-3.5 text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-ink hover:bg-stage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-accent-bg px-3.5 text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-accent-fg hover:bg-accent-bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Reload
          </button>
        </div>
      </div>
    </div>
  );
};

class DialogErrorBoundary extends Component<DialogErrorBoundaryProps, DialogErrorBoundaryState> {
  state: DialogErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): DialogErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: DialogErrorBoundaryProps): void {
    if (!prevProps.isOpen && this.props.isOpen && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError && this.props.isOpen) {
      return <DialogErrorFallback onClose={this.props.onClose} />;
    }
    return this.props.children;
  }
}

/** Clean universal accessibility mark drawn on a 24x24 grid */
export const AccessibilityMark: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className = '',
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <circle cx="12" cy="4.5" r="1.75" />
    <path d="M5 8.5h14" />
    <path d="M12 8.5v5.25" />
    <path d="M8.75 20.5 12 13.75l3.25 6.75" />
  </svg>
);

export const AccessibilityControls: React.FC = () => {
  const { activeCount, isOpen, announcement, togglePanel, closePanel } = useAccessibility();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [shouldMountDialog, setShouldMountDialog] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setShouldMountDialog(true);
    }
  }, [isOpen]);

  const warmDialog = useCallback(() => {
    loadAccessibilityDialog().catch(() => {});
  }, []);

  const hasCustomizations = activeCount > 0;

  return (
    <>
      {/* Live region for assistive tech status confirmations */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Quiet Editorial Corner Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onPointerEnter={warmDialog}
        onFocus={warmDialog}
        onClick={() => togglePanel(triggerRef.current)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls="a11y-settings-dialog"
        aria-label={
          hasCustomizations
            ? `Accessibility settings (${activeCount} active)`
            : 'Accessibility settings'
        }
        title="Accessibility settings (Alt+A)"
        className={`fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] z-40 inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[8px] border px-3 py-2 shadow-[0_8px_24px_-12px_rgba(14,14,14,0.22)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:right-[calc(1.25rem+env(safe-area-inset-right))] ${
          hasCustomizations
            ? 'border-accent-bg bg-accent-bg text-accent-fg hover:bg-accent-bg-hover'
            : 'border-hairline bg-surface text-ink hover:bg-stage'
        }`}
      >
        <AccessibilityMark size={18} className="shrink-0" />
        <span className="hidden sm:inline text-[0.6875rem] font-semibold uppercase tracking-[0.08em] whitespace-nowrap">
          Accessibility
        </span>
        {hasCustomizations && (
          <span className="text-[0.6875rem] font-semibold tabular-nums whitespace-nowrap">
            ({activeCount})
          </span>
        )}
      </button>

      {/* Lazy-loaded Accessible Settings Dialog */}
      {shouldMountDialog && (
        <DialogErrorBoundary isOpen={isOpen} onClose={closePanel}>
          <Suspense fallback={null}>
            <AccessibilityDialog />
          </Suspense>
        </DialogErrorBoundary>
      )}
    </>
  );
};
