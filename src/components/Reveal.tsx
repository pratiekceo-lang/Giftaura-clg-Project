import React, { useEffect, useRef, useState } from 'react';

export type RevealVariant =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'scale'
  | 'fade'
  | 'blur';

interface RevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}

type ObserverCallback = (entry: IntersectionObserverEntry) => void;

let sharedObserver: IntersectionObserver | null = null;
const callbackMap = new WeakMap<Element, ObserverCallback>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const cb = callbackMap.get(entry.target);
          if (cb) cb(entry);
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px',
      }
    );
  }
  return sharedObserver;
}

const VARIANT_CLASS_MAP: Record<RevealVariant, string> = {
  up: 'reveal-up',
  down: 'reveal-down',
  left: 'reveal-left',
  right: 'reveal-right',
  scale: 'reveal-scale',
  fade: 'reveal-fade',
  blur: 'reveal-blur',
};

export const Reveal: React.FC<RevealProps> = ({
  children,
  variant = 'up',
  delay = 0,
  duration = 680,
  className = '',
  once = true,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    // Reveal immediately if already inside or above the initial viewport
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      setVisible(true);
      if (once) return;
    } else if (rect.bottom <= 0) {
      setVisible(true);
      if (once) return;
    }

    const observer = getSharedObserver();
    if (!observer) {
      setVisible(true);
      return;
    }

    const revealIfInView = () => {
      const r = node.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (r.top < window.innerHeight * 0.98) {
        setVisible(true);
        if (once) {
          observer.unobserve(node);
          callbackMap.delete(node);
          window.removeEventListener('resize', revealIfInView);
        }
      }
    };

    callbackMap.set(node, (entry) => {
      if (entry.isIntersecting) {
        setVisible(true);
        if (once) {
          observer.unobserve(node);
          callbackMap.delete(node);
          window.removeEventListener('resize', revealIfInView);
        }
      } else if (!once) {
        setVisible(false);
      }
    });

    observer.observe(node);
    window.addEventListener('resize', revealIfInView, { passive: true });

    return () => {
      observer.unobserve(node);
      callbackMap.delete(node);
      window.removeEventListener('resize', revealIfInView);
    };
  }, [once]);

  const inlineStyle =
    delay > 0 || duration !== 680
      ? ({
          transitionDelay: `${delay}ms`,
          transitionDuration: `${duration}ms`,
        } as React.CSSProperties)
      : undefined;

  return (
    <div
      ref={ref}
      className={`reveal-base ${VARIANT_CLASS_MAP[variant]} ${
        visible ? 'reveal-visible' : ''
      } ${className}`}
      style={inlineStyle}
    >
      {children}
    </div>
  );
};
