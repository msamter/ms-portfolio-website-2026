import React, { useEffect, useLayoutEffect, useState } from 'react';
import { m, useScroll, useSpring } from 'motion/react';
import { useAccessibilitySettings } from '../context/AccessibilityContext';

interface ReadingProgressBarProps {
  targetRef: React.RefObject<HTMLElement | null>;
}

const SPRING_CONFIG = {
  stiffness: 400,
  damping: 40,
  restDelta: 0.002,
} as const;

export const ReadingProgressBar: React.FC<ReadingProgressBarProps> = ({
  targetRef,
}) => {
  const { settings, systemReducedMotion } = useAccessibilitySettings();
  const prefersReducedMotion = systemReducedMotion || settings.reduceMotion;
  const [headerHeight, setHeaderHeight] = useState(64);

  useLayoutEffect(() => {
    const measureHeader = () => {
      const header = document.querySelector('header');
      if (!header) return;
      const next = Math.round(header.getBoundingClientRect().height) || 64;
      setHeaderHeight((prev) => (prev === next ? prev : next));
    };
    measureHeader();
  }, [settings.textScale]);

  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    let rafId: number | null = null;
    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const next = Math.round(header.getBoundingClientRect().height) || 64;
        setHeaderHeight((prev) => (prev === next ? prev : next));
      });
    };

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(schedule);
      observer.observe(header);
      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    }

    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: [`start ${headerHeight}px`, 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, SPRING_CONFIG);
  const scaleX = prefersReducedMotion ? scrollYProgress : smoothProgress;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-hairline/45"
    >
      <m.div
        className="h-full w-full origin-left bg-ink will-change-transform"
        style={{ scaleX }}
      />
    </div>
  );
};
