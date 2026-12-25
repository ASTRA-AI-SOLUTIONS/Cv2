/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Canvas } from '@react-three/fiber';
import { Preload } from '@react-three/drei';
import { Suspense, useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Sculpture } from './Sculpture';
import { Comet } from './Comet';
import { Overlay, type PortfolioPage } from './Overlay';

export default function App({ page = 'home' }: { page?: PortfolioPage }) {
  const root = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Light is the default look; a visitor's choice is remembered on their device.
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const light = theme === 'light';
  const sceneBg = light ? '#f3f5f9' : '#090d13';

  useEffect(() => {
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // storage unavailable (private mode): the toggle still works for this visit
    }
  }, [theme]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [page]);

  return (
    <div ref={root} data-theme={theme} className="w-full h-screen bg-[var(--page-bg)] text-gray-100 overflow-hidden relative">
      <div className="absolute inset-0 z-0">
        <Canvas
          eventSource={root}
          eventPrefix="client"
          camera={{ position: [0, 0, 60], fov: 45 }}
          dpr={[1, 2]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[sceneBg]} />
          <fog attach="fog" args={[sceneBg, 40, 100]} />
          <Comet light={light} />
          <Suspense fallback={null}>
            <Sculpture container={scrollRef} light={light} />
            <Preload all />
          </Suspense>
        </Canvas>
      </div>

      <div
        ref={scrollRef}
        className="absolute inset-0 z-10 overflow-y-auto overflow-x-hidden scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <Overlay page={page} />
      </div>

      <nav className="portfolio-nav" aria-label="Primary">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
          Home
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>
          Profile
        </NavLink>
        <NavLink to="/work" className={({ isActive }) => (isActive ? 'active' : '')}>
          Work
        </NavLink>
        <NavLink to="/contact" className={({ isActive }) => (isActive ? 'active' : '')}>
          Contact
        </NavLink>
      </nav>

      <button
        type="button"
        onClick={() => setTheme(light ? 'dark' : 'light')}
        aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
        title={light ? 'Switch to dark mode' : 'Switch to light mode'}
        className="absolute top-5 right-5 z-20 w-9 h-9 flex items-center justify-center rounded-full border border-white/15 bg-white/5 backdrop-blur text-gray-300 hover:text-white hover:border-white/40 transition-colors duration-300 cursor-pointer"
      >
        {light ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4" strokeWidth="2" />
            <path strokeLinecap="round" strokeWidth="2" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
          </svg>
        )}
      </button>
    </div>
  );
}
