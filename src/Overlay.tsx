import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useMemo } from 'react';
import { fetchResumeData, subscribeToResumeData } from './api';
import { defaultData, type ResumeData } from './data';
import { ProjectPrint } from './ProjectPrint';
import { storyLength, interval } from './story';
import { Link } from 'react-router-dom';

export type PortfolioPage = 'home' | 'profile' | 'work' | 'contact';

function normalizeUrl(raw?: string) {
  const trimmed = raw?.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function Overlay({ page = 'home' }: { page?: PortfolioPage }) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [expandedEduIndex, setExpandedEduIndex] = useState<number | null>(null);
  const [activeTag, setActiveTag] = useState<string>('All');
  const [data, setData] = useState<ResumeData>(defaultData);

  useEffect(() => {
    fetchResumeData().then(setData);
    const unsub = subscribeToResumeData(setData);
    return () => unsub();
  }, []);

  const { hero, contact, education, experiences, skillCategories, featuredProjects } = data;

  const linkedinHref = normalizeUrl(contact.linkedinUrl);
  const githubHref = normalizeUrl(contact.githubUrl);

  const bio = hero.description.replace(
    /\s*LinkedIn\s*-\s*(https?:\/\/\S+)\s*$/i,
    (line, url) => (url.replace(/\/$/, '') === linkedinHref.replace(/\/$/, '') ? '' : line)
  );

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    featuredProjects.forEach((p) => {
      (p.tags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    const priority = ['Local LLM', 'OSINT', 'RAG', 'Computer Vision', 'AI Agents', 'Python', 'Web App'];
    const sorted = Array.from(counts.keys()).sort((a, b) => {
      const pa = priority.indexOf(a);
      const pb = priority.indexOf(b);
      if (pa !== -1 || pb !== -1) return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
      return (counts.get(b) || 0) - (counts.get(a) || 0);
    });
    return ['All', ...sorted.slice(0, 10)];
  }, [featuredProjects]);

  const filteredProjects = useMemo(() => {
    if (activeTag === 'All') return featuredProjects;
    return featuredProjects.filter((p) => p.tags?.includes(activeTag));
  }, [featuredProjects, activeTag]);

  const showProfile = page === 'home' || page === 'profile';
  const showWork = page === 'home' || page === 'work';
  const showContact = page === 'home' || page === 'contact';

  return (
    <div className="w-full">
      {showProfile && (
        <>
          <section id="start" className="profile-lead">
            <header>
              <h1>
                {hero.name}
                <br />
                {hero.surname}
              </h1>
              <div className="profile-actions">
                <a href={contact.resumeUrl} download>
                  Download résumé ↓
                </a>
                {linkedinHref && (
                  <a href={linkedinHref} target="_blank" rel="noopener noreferrer">
                    LinkedIn ↗
                  </a>
                )}
                {githubHref && (
                  <a href={githubHref} target="_blank" rel="noopener noreferrer">
                    GitHub ↗
                  </a>
                )}
                {page === 'home' && <Link to="/work">Explore {featuredProjects.length} Projects →</Link>}
              </div>
            </header>
            <div id="profile">
              <h2>{hero.subtitle}</h2>
              <p>{bio}</p>
            </div>
          </section>

          {/* Experience */}
          <section id="experience" className="experience-section px-8 md:px-24 py-14 relative">
            <div className="max-w-4xl z-10">
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-6xl font-light tracking-tight mb-14"
              >
                Professional <span className="font-semibold text-purple-400">Experience</span>
              </motion.h2>

              <div className="space-y-10">
                {experiences.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false }}
                    transition={{ duration: 0.5, delay: i * 0.06 }}
                    className="group cursor-pointer"
                    onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                  >
                    <div className="flex flex-col md:flex-row md:items-baseline justify-between mb-2">
                      <h3 className="text-2xl md:text-3xl font-medium group-hover:text-purple-300 transition-colors duration-300">
                        {item.role}
                      </h3>
                      <span className="text-sm text-gray-500 font-mono tracking-widest mt-2 md:mt-0">{item.year}</span>
                    </div>
                    <div className="text-xl text-gray-400 font-light mb-3">{item.company}</div>

                    <AnimatePresence>
                      {expandedIndex === i && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                          animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="text-gray-300 leading-relaxed text-left max-w-2xl ml-auto border-l-2 border-purple-400/30 pl-4">
                            <p className="mb-4 text-gray-200">{item.description}</p>
                            <ul className="space-y-3">
                              {item.details?.map((detail, idx) => (
                                <li key={idx}>
                                  <span className="font-semibold text-purple-300">{detail.title}: </span>
                                  <span className="text-gray-400">{detail.desc}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Education */}
          <section className="w-full px-8 md:px-24 py-14">
            <div className="max-w-2xl">
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-6xl font-light tracking-tight mb-12"
              >
                Education
              </motion.h2>

              <div className="space-y-8">
                {education.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="group cursor-pointer border-l-2 border-gray-800 pl-6"
                    onClick={() => setExpandedEduIndex(expandedEduIndex === i ? null : i)}
                  >
                    {item.year && <div className="text-sm text-gray-500 mb-1 font-mono tracking-widest">{item.year}</div>}
                    <h3 className="text-2xl md:text-3xl font-medium group-hover:text-green-300 transition-colors duration-300">
                      {item.role}
                    </h3>
                    <div className="text-lg text-gray-400 mt-1">{item.company}</div>
                    <AnimatePresence>
                      {expandedEduIndex === i && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                          animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <p className="text-gray-300 leading-relaxed max-w-xl">{item.details}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Core Skills */}
          <section id="skills" className="flex flex-col py-14 relative px-6 md:px-24">
            <div className="w-full max-w-6xl mx-auto z-10">
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false }}
                className="text-4xl md:text-6xl font-light mb-14 tracking-tight"
              >
                Core <span className="font-semibold text-blue-400">Skills</span>
              </motion.h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {skillCategories.map((category, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <h3 className="text-2xl text-blue-300 mb-6 font-medium">{category.title}</h3>
                    <div className="flex flex-wrap gap-3">
                      {category.skills.map((skill, j) => (
                        <div
                          key={j}
                          className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:border-blue-400/50 hover:bg-blue-400/10 hover:text-blue-300 transition-all duration-300 text-sm"
                        >
                          {skill}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {showWork && (
        <>
          {page === 'work' && (
            <section className="page-banner">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-blue-400">
                Portfolio / {featuredProjects.length} Projects
              </span>
              <h1 className="text-5xl md:text-7xl font-light tracking-tight mt-3">
                Selected <span className="font-semibold text-blue-400">Work</span>
              </h1>
              <p className="text-gray-400 max-w-2xl mt-4 text-lg">
                Local LLM inference on SSD, OSINT crowd-safety monitoring, RAG pipelines, computer vision, AI agents, and full-stack web apps.
              </p>
            </section>
          )}

          <section id="work" style={{ height: storyLength(featuredProjects.length) * 100 + 'vh' }}>
            <div className="movie" data-count={featuredProjects.length}>
              <div className="track" aria-hidden="true">
                <i />
              </div>
              <div className="deck">
                {featuredProjects.map((project, i) => (
                  <a
                    className="project-glass"
                    key={i}
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ '--hue': [265, 165, 23, 323, 210][i % 5] + 'deg' } as React.CSSProperties}
                  >
                    <ProjectPrint index={i} />
                    <span>{project.tags?.[0] || 'Project'}</span>
                    <h3>{project.title}</h3>
                    <span className="open-project">Open project ↗</span>
                  </a>
                ))}
              </div>
              <div className="work-index">
                <h2>Selected work</h2>
                {featuredProjects.map((project, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={(event) => {
                      const section = event.currentTarget.closest('section')!;
                      const scroller = section.parentElement!.parentElement!;
                      scroller.scrollTo({ top: section.offsetTop + interval * i * scroller.clientHeight, behavior: 'smooth' });
                    }}
                  >
                    {String(i + 1).padStart(2, '0')}　{project.title}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section id="projects" className="mx-auto max-w-6xl px-8 py-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="text-4xl md:text-5xl font-light">Project details</h2>
                <p className="text-gray-400 mt-2 text-sm font-mono uppercase tracking-widest">
                  Showing {filteredProjects.length} of {featuredProjects.length} projects
                </p>
              </div>
              {page === 'home' && (
                <Link
                  to="/work"
                  className="text-xs font-mono uppercase tracking-widest text-blue-400 hover:underline"
                >
                  Open dedicated Work page →
                </Link>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-10">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                    activeTag === tag
                      ? 'border-blue-400 bg-blue-400/20 text-blue-300'
                      : 'border-white/15 bg-white/5 text-gray-400 hover:border-white/35 hover:text-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {filteredProjects.map((project, i) => (
              <a
                key={`${project.title}-${i}`}
                className="block py-8 border-t border-white/20 hover:text-cyan-300 transition-colors"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-2xl md:text-3xl">{project.title} ↗</h3>
                  <span className="font-mono text-xs text-gray-500 shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <p className="max-w-3xl text-gray-300 my-4 leading-relaxed">{project.description}</p>
                {project.tags && project.tags.length > 0 && (
                  <small className="font-mono text-blue-300">{project.tags.join(' / ')}</small>
                )}
              </a>
            ))}
          </section>
        </>
      )}

      {showContact && (
        <section
          id="contact"
          className="min-h-[85vh] w-full flex flex-col justify-center px-8 md:px-24 items-center text-center pt-24 pb-20"
        >
          <div className="max-w-3xl flex flex-col items-center">
            <motion.h2
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 0.8 }}
              className="text-5xl md:text-7xl font-thin tracking-tight mb-8"
            >
              Get in <span className="font-semibold text-blue-400">Touch</span>
            </motion.h2>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="flex flex-col items-center gap-3 text-xl text-gray-400 font-light mb-12 max-w-xl"
            >
              <p>
                {contact.location}
                <br />
                {contact.phone}
                <br />
                <span className="text-base font-mono text-gray-300">{contact.email}</span>
              </p>
            </motion.div>

            <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-5 mt-4">
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.7, delay: 0.25 }}
                href={`mailto:${contact.email}`}
                className="inline-block px-10 py-4 border border-gray-600 hover:border-white hover:bg-white hover:text-black transition-all duration-300 tracking-widest text-sm uppercase"
              >
                Send Email
              </motion.a>
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.7, delay: 0.35 }}
                href={contact.resumeUrl}
                download
                className="inline-flex items-center justify-center gap-3 px-10 py-4 border border-blue-400/50 bg-blue-400/10 text-blue-300 hover:bg-blue-400 hover:text-black transition-all duration-300 tracking-widest text-sm uppercase"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Resume
              </motion.a>
              {linkedinHref && (
                <motion.a
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false }}
                  transition={{ duration: 0.7, delay: 0.45 }}
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 px-10 py-4 border border-gray-600 hover:border-white hover:bg-white hover:text-black transition-all duration-300 tracking-widest text-sm uppercase"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
                  </svg>
                  LinkedIn
                </motion.a>
              )}
              {githubHref && (
                <motion.a
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false }}
                  transition={{ duration: 0.7, delay: 0.55 }}
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 px-10 py-4 border border-gray-600 hover:border-white hover:bg-white hover:text-black transition-all duration-300 tracking-widest text-sm uppercase"
                >
                  GitHub ↗
                </motion.a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Cross-page navigation strip on dedicated pages */}
      {page !== 'home' && (
        <section className="mx-auto max-w-6xl px-8 pb-12 pt-4">
          <div className="border-t border-white/15 pt-8 flex flex-wrap items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest">
            <Link to="/" className="text-gray-400 hover:text-blue-400 transition-colors">
              ← Full Overview
            </Link>
            <div className="flex flex-wrap gap-6">
              {page !== 'profile' && (
                <Link to="/profile" className="text-gray-300 hover:text-blue-400 transition-colors">
                  Profile →
                </Link>
              )}
              {page !== 'work' && (
                <Link to="/work" className="text-gray-300 hover:text-blue-400 transition-colors">
                  Work ({featuredProjects.length}) →
                </Link>
              )}
              {page !== 'contact' && (
                <Link to="/contact" className="text-gray-300 hover:text-blue-400 transition-colors">
                  Contact →
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="text-center pb-8">
        <Link to="/admin" className="text-gray-500 hover:text-blue-400 text-xs tracking-widest uppercase transition-colors">
          Admin Login
        </Link>
      </div>
    </div>
  );
}
