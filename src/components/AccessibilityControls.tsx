import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';

const loadAccessibilityDialog = () =>
  import('./AccessibilityDialog').then((mod) => ({ default: mod.AccessibilityDialog }));

const AccessibilityDialog = lazy(loadAccessibilityDialog);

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
  const { activeCount, isOpen, announcement, togglePanel } = useAccessibility();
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
        <Suspense fallback={null}>
          <AccessibilityDialog />
        </Suspense>
      )}
    </>
  );
};
