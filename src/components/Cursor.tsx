'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

const interactive = 'a, button, [role="button"], label, summary';

/** Gradient arrow pointer (tip = hotspot) with a soft trailing glow, for mouse/trackpad devices. */
export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const glowX = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const glowY = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!query.matches) return;

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');
    setEnabled(true);

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
    };
    const over = (event: PointerEvent) => {
      const target = event.target as Element | null;
      setHovering(Boolean(target?.closest?.(interactive)));
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => setVisible(false);

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <div className="cursor" aria-hidden="true" data-visible={visible} data-hover={hovering} data-pressed={pressed}>
      <motion.div className="cursor-glow" style={{ x: glowX, y: glowY }}>
        <span />
      </motion.div>
      <motion.div className="cursor-pointer" style={{ x, y }}>
        <svg viewBox="0 0 24 30" width="24" height="30">
          <defs>
            <linearGradient id="cursor-fill" x1="0" y1="0" x2="0.55" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.55" stopColor="#e4e4e4" />
              <stop offset="1" stopColor="#9a9a9a" />
            </linearGradient>
            <linearGradient id="cursor-sheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M2.2 1.6 L2.2 24.4 Q2.2 25.6 3.2 24.8 L8.6 19.6 L12.4 28 Q12.8 28.8 13.6 28.4 L16.4 27.2 Q17.2 26.8 16.8 26 L13.1 17.8 L20.6 17.8 Q21.8 17.8 21 16.9 L3.4 0.9 Q2.2 -0.1 2.2 1.6 Z"
            fill="url(#cursor-fill)"
            stroke="#0a0a0a"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M3.8 4.2 L3.8 15 L8 11" fill="none" stroke="url(#cursor-sheen)" strokeWidth="1" strokeLinecap="round" />
        </svg>
      </motion.div>
    </div>
  );
}
