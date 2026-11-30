'use client';

import { motion } from 'framer-motion';
import type { PointerEvent, ReactNode } from 'react';
import { ease } from './motion';

type Project = {
  number: string;
  name: string;
  type: string;
  year: string;
  description: string;
  tags: string[];
  href?: string;
  linkLabel?: string;
};

const rowVariants = {
  hidden: { opacity: 0, y: 32, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease } },
};

function trackSpotlight(event: PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

export function ProjectRow({ project }: { project: Project }) {
  const content: ReactNode = (
    <>
      <span className="project-spotlight" aria-hidden="true" />
      <span className="project-number">{project.number}</span>
      <div className="project-main">
        <div className="project-title-row">
          <h3>{project.name}</h3>
          {project.href && <span className="project-arrow" aria-hidden="true">→</span>}
        </div>
        <p className="project-description">{project.description}</p>
        <ul className="tag-list" aria-label="Project topics">
          {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
      </div>
      <div className="project-meta">
        <span>{project.type}</span>
        <span>{project.year}</span>
      </div>
    </>
  );

  if (project.href) {
    return (
      <motion.a
        className="project-row project-row-link"
        href={project.href}
        target="_blank"
        rel="noreferrer"
        aria-label={`${project.name}: ${project.linkLabel ?? 'Open project'}`}
        variants={rowVariants}
        onPointerMove={trackSpotlight}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.article className="project-row" variants={rowVariants} onPointerMove={trackSpotlight}>
      {content}
    </motion.article>
  );
}

export function ProjectList({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="project-list"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
    >
      {children}
    </motion.div>
  );
}
