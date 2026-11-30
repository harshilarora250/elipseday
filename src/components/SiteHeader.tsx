'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ease, useScrolled } from './motion';

const leftNavigation = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'About', href: '#about', id: 'about' },
];

const sections = ['top', 'work', 'about', 'contact'];

export function SiteHeader({ name }: { name: string }) {
  const scrolled = useScrolled();
  const [active, setActive] = useState('top');
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const highlighted = hovered ?? active;

  return (
    <motion.header
      className="site-header"
      data-scrolled={scrolled}
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease, delay: 0.1 }}
    >
      <nav className="header-links header-links-left" aria-label="Main navigation" onPointerLeave={() => setHovered(null)}>
        {leftNavigation.map((item) => (
          <a
            className="nav-pill"
            href={item.href}
            key={item.href}
            data-active={active === item.id}
            aria-current={active === item.id ? 'true' : undefined}
            onPointerEnter={() => setHovered(item.id)}
          >
            {highlighted === item.id && (
              <motion.span
                className="nav-pill-bg"
                layoutId="nav-highlight"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span className="nav-pill-label">{item.label}</span>
          </a>
        ))}
      </nav>

      <a className="wordmark" href="#top" aria-label={`${name}, home`}>
        <span className="wordmark-bracket" aria-hidden="true">&lt;</span>
        {name}
        <span className="wordmark-bracket" aria-hidden="true">/&gt;</span>
      </a>

      <nav className="header-links header-links-right" aria-label="Contact navigation">
        <a className="nav-pill nav-pill-primary" href="#contact" data-active={active === 'contact'}>
          <span className="nav-pill-label">Contact</span>
        </a>
      </nav>
    </motion.header>
  );
}
