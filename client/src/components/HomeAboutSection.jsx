import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../ThemeContext';

const PILLS = [
  { label: 'Web Development'},
  { label: 'DevOps'},
  { label: 'CI/CD Actions'},
];

export default function HomeAboutSection() {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  // Plays the entrance animation ONCE, the first time the section comes into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // never reset, so it can't replay
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Staggered fade-up helper
  const reveal = (i) => ({
    className: `transition-all duration-700 ease-out motion-reduce:transition-none ${
      visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`,
    style: { transitionDelay: visible ? `${i * 110}ms` : '0ms' },
  });

  return (
    <section
      ref={sectionRef}
      className={`relative z-10 mt-6 pt-8 pb-8 border-t transition-colors duration-300 ${
        isDark ? 'bg-black border-zinc-800' : 'bg-white border-zinc-200'
      }`}
    >
      <h1
        style={reveal(0).style}
        className={`${reveal(0).className} mb-4 text-xl font-bold tracking-tight ${
          isDark ? 'text-white' : 'text-black'
        }`}
      >
        Backend Developer
      </h1>

      <div className="space-y-4 font-sans">
        {/* Lead */}
        <p
          style={reveal(1).style}
          className={`${reveal(1).className} text-base sm:text-lg leading-7 font-medium ${
            isDark ? 'text-zinc-100' : 'text-zinc-900'
          }`}
        >
          I build full-stack apps with TypeScript, React and Express, backed by Node.js & Go services,
          PostgreSQL, MongoDB and Redis, and I ship them with Docker, AWS and GitHub Actions.
        </p>

        {/* Supporting detail */}
        <p
          style={reveal(2).style}
          className={`${reveal(2).className} text-sm sm:text-base leading-7 ${
            isDark ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          I am a second year MCA student and developer focused on building modern web
          applications, cloud infrastructure, and interactive 3D graphics.
        </p>

        {/* Highlight Pills */}
        {/* <div className="flex flex-wrap gap-2.5 pt-1">
          {PILLS.map((pill, i) => (
            <span
              key={pill.label}
              style={reveal(3 + i).style}
              className={`${reveal(3 + i).className} inline-flex items-center gap-2 px-3.5 py-1.5 rounded border text-xs sm:text-sm font-medium cursor-default hover:-translate-y-0.5 ${
                isDark
                  ? 'bg-zinc-900/60 border-zinc-800 text-zinc-200 hover:border-zinc-600'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-800 hover:border-zinc-400'
              }`}
            >
              {pill.label}
            </span>
          ))}
        </div> */}
      </div>
    </section>
  );
}