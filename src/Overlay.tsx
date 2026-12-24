import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { fetchResumeData } from './api';
import { defaultData } from './data';
import { ProjectPrint } from './ProjectPrint';
import { storyLength, workStart, interval } from './story';
import { Link } from 'react-router-dom';

export function Overlay() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [expandedEduIndex, setExpandedEduIndex] = useState<number | null>(null);
  
  const [data, setData] = useState<typeof defaultData>(defaultData);

  useEffect(() => {
    fetchResumeData().then(setData);
  }, []);


  const { hero, contact, education, experiences, skillCategories, featuredProjects } = data;

  // Accepts "linkedin.com/in/..." as well as a full link; empty hides the button.
  const linkedin = contact.linkedinUrl?.trim();
  const linkedinHref = linkedin && (/^https?:\/\//i.test(linkedin) ? linkedin : `https://${linkedin}`);

  return (
    <div className="w-full">
      <section id="start" style={{height:storyLength(featuredProjects.length)*100+'vh'}}>
        <div id="canopy" style={{position:"absolute",top:"190vh"}}/>
        <div id="work" style={{top:workStart*100+'vh'}} />
        <div className="movie" data-count={featuredProjects.length}>
          <a href="#canopy" className="scroll-cue">Scroll ↓</a>
          <div className="title-shot">
            <h2>{hero.name}<br/>{hero.surname}</h2>
            <div><strong>{hero.subtitle.split(' with expertise')[0]}</strong>
              <p>{hero.description.split('. ')[0]}.</p></div>
          </div>
          <div className="track" aria-hidden="true"><i/></div>
          <div className="deck">
            {featuredProjects.map((project,i)=>(
              <a className="project-glass" key={i} href={project.url} target="_blank" rel="noopener noreferrer"
                style={{'--hue':[265,165,23,323,210][i%5]+'deg'} as React.CSSProperties}>
                <ProjectPrint index={i}/>
                <span>{project.tags?.[0]}</span>
                <h3>{project.title}</h3>
                <span className="open-project">Open project ↗</span>
              </a>
            ))}
          </div>
          <div className="work-index">
            <h2>Selected work</h2>
            {featuredProjects.map((project,i)=><button key={i} onClick={event=>{
              const scroller=event.currentTarget.closest('#start')!.parentElement!.parentElement!;
              scroller.scrollTo({top:(workStart+interval*i)*scroller.clientHeight,behavior:'smooth'});
            }}>0{i+1}　{project.title}</button>)}
          </div>
          <a className="lab-title" href="#projects">Project lab ↗</a>
          <a className="end-link" href="#profile">View profile ↓</a>
        </div>
      </section>
      {/* Page 1: Hero */}
      <section id="profile" className="min-h-[100vh] w-full flex flex-col justify-center px-8 md:px-24 pt-20 pb-20">
        <div className="max-w-4xl md:w-[58%]">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-6xl md:text-8xl font-thin tracking-tight mb-6"
          >
            {hero.name} <br/><span className="font-semibold text-blue-400">{hero.surname}</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-xl md:text-2xl text-gray-400 font-light max-w-2xl leading-relaxed mb-6"
          >
            {hero.subtitle} 
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.7 }}
            className="text-lg text-gray-400 font-light max-w-2xl leading-relaxed"
          >
            {hero.description}
          </motion.p>
        </div>
      </section>

      {/* Page 2: Experience */}
      <section className="min-h-[100vh] w-full flex flex-col justify-center px-8 md:px-24 py-20 relative">
        <div className="max-w-4xl z-10">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false }}
            transition={{ duration: 1 }}
            className="text-4xl md:text-6xl font-light tracking-tight mb-16"
          >
            Professional <span className="font-semibold text-purple-400">Experience</span>
          </motion.h2>
          
          <div className="space-y-12">
            {experiences.map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="group cursor-pointer"
                onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
              >
                <div className="flex flex-col md:flex-row md:items-baseline justify-between mb-2">
                  <h3 className="text-2xl md:text-3xl font-medium group-hover:text-purple-300 transition-colors duration-300">
                    {item.role}
                  </h3>
                  <span className="text-sm text-gray-500 font-mono tracking-widest mt-2 md:mt-0">{item.year}</span>
                </div>
                <div className="text-xl text-gray-400 font-light mb-4">{item.company}</div>
                
                <AnimatePresence>
                  {expandedIndex === i && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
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

      {/* Page 3: Education */}
      <section className="min-h-[80vh] w-full flex flex-col justify-center px-8 md:px-24 pt-20 pb-20">
        <div className="max-w-2xl">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false }}
            transition={{ duration: 1 }}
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
                <div className="text-sm text-gray-500 mb-1 font-mono tracking-widest">{item.year}</div>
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
                      <p className="text-gray-300 leading-relaxed max-w-xl">
                        {item.details}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Page 4: Core Skills */}
      <section className="min-h-[70vh] flex flex-col justify-center py-20 relative px-6 md:px-24">
        <div className="w-full max-w-6xl mx-auto z-10">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false }}
            className="text-4xl md:text-6xl font-light mb-16 tracking-tight"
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
                transition={{ delay: i * 0.1 }}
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

      <section id="projects" className="mx-auto max-w-6xl px-8 py-28">
        <h2 className="text-5xl font-light mb-12">Project lab</h2>
        {featuredProjects.map((project,i)=><a key={i} className="block py-8 border-t border-white/20 hover:text-cyan-300" href={project.url} target="_blank" rel="noopener noreferrer">
          <h3 className="text-3xl">{project.title} ↗</h3>
          <p className="max-w-2xl text-gray-300 my-5">{project.description}</p>
          <small className="font-mono text-blue-300">{project.tags?.join(' / ')}</small>
        </a>)}
      </section>
      {/* Page 6: Contact */}
      <section id="contact" className="min-h-[100vh] w-full flex flex-col justify-center px-8 md:px-24 items-center text-center pt-20 pb-20">
        <div className="max-w-3xl flex flex-col items-center">
          <motion.h2 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false }}
            transition={{ duration: 1 }}
            className="text-5xl md:text-7xl font-thin tracking-tight mb-8"
          >
            Get in <span className="font-semibold text-blue-400">Touch</span>
          </motion.h2>
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: false }}
            transition={{ duration: 1, delay: 0.2 }}
            className="flex flex-col items-center gap-4 text-xl text-gray-400 font-light mb-12 max-w-xl"
          >
            <p>
              {contact.location}<br />
              {contact.phone}
            </p>
          </motion.div>
          
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-6 mt-6">
            <motion.a 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false }}
              transition={{ duration: 1, delay: 0.4 }}
              href={`mailto:${contact.email}`}
              className="inline-block px-12 py-4 border border-gray-600 hover:border-white hover:bg-white hover:text-black transition-all duration-500 tracking-widest text-sm uppercase"
            >
              Send Email
            </motion.a>
            <motion.a 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false }}
              transition={{ duration: 1, delay: 0.5 }}
              href={contact.resumeUrl}
              download
              className="inline-flex items-center justify-center gap-3 px-12 py-4 border border-blue-400/50 bg-blue-400/10 text-blue-300 hover:bg-blue-400 hover:text-black transition-all duration-500 tracking-widest text-sm uppercase"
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
                transition={{ duration: 1, delay: 0.6 }}
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-12 py-4 border border-gray-600 hover:border-white hover:bg-white hover:text-black transition-all duration-500 tracking-widest text-sm uppercase"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
                </svg>
                LinkedIn
              </motion.a>
            )}
          </div>
        </div>
      </section>

      <div className="text-center pb-8"><Link to="/admin" className="text-gray-700 hover:text-gray-400 text-xs tracking-widest uppercase">Admin Login</Link></div>
    </div>
  );
}
