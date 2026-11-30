import { GithubContributions } from '@/components/GithubContributions';
import { GridBackground } from '@/components/GridBackground';
import { ProjectList, ProjectRow } from '@/components/ProjectRow';
import { SiteHeader } from '@/components/SiteHeader';
import {
  Magnetic,
  Reveal,
  ScrollLine,
  ScrollProgress,
  ScrollWords,
  SplitText,
  Stagger,
  StaggerItem,
} from '@/components/motion';
import { portfolio } from '@/lib/portfolio';

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="eyebrow">
      <span className="eyebrow-slash" aria-hidden="true">//</span> {children}
    </p>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollProgress />
      <SiteHeader name={portfolio.name} />

      <main id="main">
        <section className="hero page-gutter" id="top" aria-labelledby="hero-title">
          <GridBackground />
          <Reveal className="hero-topline" delay={0.2} y={12}>
            <span className="status-dot" aria-hidden="true" />
            <span>{portfolio.role}</span>
            <span className="hero-topline-sep" aria-hidden="true">/</span>
            <span>{portfolio.location}</span>
          </Reveal>

          <h1 id="hero-title">
            <SplitText text={portfolio.name} onMount delay={0.35} />
          </h1>

          <Reveal className="hero-bottom" delay={1.0} y={16}>
            <p className="hero-statement">
              <span className="prompt" aria-hidden="true">$</span> {portfolio.heroStatement}
              <span className="caret" aria-hidden="true" />
            </p>
          </Reveal>

          <Reveal className="hero-cta" delay={1.2} y={12}>
            <Magnetic>
              <a className="button" href="#work">
                Explore selected work <span className="button-arrow" aria-hidden="true">↓</span>
              </a>
            </Magnetic>
          </Reveal>

          <Reveal className="scroll-cue" delay={1.6} y={0}>
            <span aria-hidden="true" className="scroll-cue-line" />
            <span>scroll</span>
          </Reveal>
        </section>

        <section className="work section-gutter" id="work" aria-labelledby="work-title">
          <Reveal className="section-heading">
            <Eyebrow>01 / Selected work</Eyebrow>
            <h2 id="work-title">Things in motion.</h2>
          </Reveal>

          <ProjectList>
            {portfolio.projects.map((project) => (
              <ProjectRow project={project} key={project.number} />
            ))}
          </ProjectList>

          <div className="activity">
            <Reveal>
              <Eyebrow>Commit history</Eyebrow>
            </Reveal>
            <Reveal delay={0.1}>
              <GithubContributions username={portfolio.github} />
            </Reveal>
          </div>
        </section>

        <section className="about section-gutter" id="about" aria-labelledby="about-title">
          <Reveal className="section-heading">
            <Eyebrow>02 / A little context</Eyebrow>
            <h2 id="about-title">A little about you.</h2>
          </Reveal>

          <ScrollWords className="about-lead" text={portfolio.introduction} />

          <Stagger className="about-copy">
            {portfolio.about.map((paragraph) => (
              <StaggerItem key={paragraph}>
                <p>{paragraph}</p>
              </StaggerItem>
            ))}
            <StaggerItem>
              <p className="now-line">
                <span className="status-dot" aria-hidden="true" />
                <span className="now-label">currently</span> {portfolio.current}
              </p>
            </StaggerItem>
          </Stagger>

          <div className="milestones" aria-label="Selected milestones">
            <Reveal>
              <Eyebrow>A few markers along the way</Eyebrow>
            </Reveal>
            <div className="milestone-track">
              <ScrollLine className="milestone-line" />
              <Stagger>
                {portfolio.milestones.map((milestone) => (
                  <StaggerItem className="milestone" key={milestone.title}>
                    <span className="milestone-node" aria-hidden="true" />
                    <span className="milestone-year">{milestone.year}</span>
                    <div>
                      <h3>{milestone.title}</h3>
                      <p>{milestone.detail}</p>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </div>
        </section>

        <section className="contact section-gutter" id="contact" aria-labelledby="contact-title">
          <div className="contact-inner">
            <Reveal>
              <Eyebrow>03 / Get in touch</Eyebrow>
            </Reveal>
            <h2 id="contact-title">
              <SplitText text="Let’s start a" stagger={0.025} />
              <br />
              <em><SplitText text="conversation." delay={0.3} stagger={0.03} /></em>
            </h2>
            <Reveal delay={0.4}>
              <p className="contact-copy">Replace this line with a short invitation to get in touch.</p>
            </Reveal>
            <Reveal delay={0.55}>
              <Magnetic strength={0.2}>
                <a className="contact-email" href={`mailto:${portfolio.email}`}>
                  {portfolio.emailDisplay}
                </a>
              </Magnetic>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer page-gutter">
        <Reveal className="footer-top">
          <div className="footer-social">
            <Eyebrow>Elsewhere</Eyebrow>
            <ul className="social-list">
              {portfolio.socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noreferrer">
                    <span>{social.label}</span>
                    <span>{social.value}</span>
                    <span className="social-arrow" aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={`tel:${portfolio.phone}`}>
                  <span>Phone</span>
                  <span>{portfolio.phoneDisplay}</span>
                  <span className="social-arrow" aria-hidden="true">→</span>
                </a>
              </li>
            </ul>
          </div>
          <a className="back-to-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </Reveal>
        <div className="footer-bottom">
          <span>{portfolio.name}</span>
          <span>{portfolio.location}</span>
          <span>{portfolio.copyright}</span>
        </div>
      </footer>
    </>
  );
}
