import React, { useState } from 'react';
import { useTheme } from '../ThemeContext';

// Logos load from the Simple Icons CDN (https://cdn.simpleicons.org/<slug>/<hex>).
// `fallback` is tried if that fails, then a plain text placeholder.
// `dark` overrides the colour in dark mode for logos that are black by default.
const rows = [
  [
    { name: 'TypeScript', slug: 'typescript', color: '3178C6' },
    { name: 'JavaScript', slug: 'javascript', color: 'F7DF1E' },
    { name: 'React', slug: 'react', color: '61DAFB' },
    { name: 'Tailwind CSS', slug: 'tailwindcss', color: '06B6D4' },
  ],
  [
    { name: 'Express.js', slug: 'express', color: '000000', dark: 'FFFFFF' },
    { name: 'Go', slug: 'go', color: '00ADD8' },
    { name: 'PostgreSQL', slug: 'postgresql', color: '4169E1' },
    { name: 'MongoDB', slug: 'mongodb', color: '47A248' },
    { name: 'Redis', slug: 'redis', color: 'DC382D' },
  ],
  [
    { name: 'Docker', slug: 'docker', color: '2496ED' },
    {
      name: 'AWS',
      slug: 'amazonwebservices',
      color: 'FF9900',
      fallback:
        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original.svg',
    },
    { name: 'GitHub Actions', slug: 'githubactions', color: '2088FF' },
  ],
];

function TechItem({ tech, isDark }) {
  const color = isDark && tech.dark ? tech.dark : tech.color;
  const sources = [`https://cdn.simpleicons.org/${tech.slug}/${color}`];
  if (tech.fallback) sources.push(tech.fallback);

  const [srcIdx, setSrcIdx] = useState(0);
  const failed = srcIdx >= sources.length;

  return (
    <div className="flex items-center gap-2 sm:gap-2.5 select-none min-w-0">
      {failed ? (
        <span
          className={`w-6 h-6 sm:w-7 sm:h-7 flex-shrink-0 flex items-center justify-center rounded text-[10px] font-bold ${
            isDark ? 'bg-zinc-900 text-zinc-300' : 'bg-zinc-100 text-zinc-700'
          }`}
        >
          {tech.name.slice(0, 2)}
        </span>
      ) : (
        <img
          src={sources[srcIdx]}
          alt={`${tech.name} logo`}
          width={28}
          height={28}
          loading="lazy"
          draggable={false}
          onError={() => setSrcIdx((i) => i + 1)}
          className="w-6 h-6 sm:w-7 sm:h-7 flex-shrink-0 object-contain pointer-events-none"
        />
      )}
      <span
        className={`text-xs sm:text-sm font-medium truncate ${
          isDark ? 'text-zinc-200' : 'text-zinc-800'
        }`}
      >
        {tech.name}
      </span>
    </div>
  );
}

export default function TechStackPage() {
  const { isDark } = useTheme();
  const line = isDark ? 'border-zinc-800' : 'border-zinc-200';

  return (
    <section
      className={`pt-8 pb-10 border-t transition-colors duration-300 ${line}`}
    >
      <h2
        className={`mb-4 text-xl font-bold tracking-tight transition-colors duration-300 ${
          isDark ? 'text-white' : 'text-black'
        }`}
      >
        Tech Stack
      </h2>

      <div>
        {rows.map((row, i) => (
          <div key={i} className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-8 py-4 sm:py-5">
            {row.map((tech) => (
              <TechItem key={tech.name} tech={tech} isDark={isDark} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}