import React from 'react';
import { useTheme } from '../ThemeContext';

export default function Navbar({ setActiveTab }) {
  const { toggleTheme, isDark } = useTheme();

  return (
    <header
      className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${
        isDark ? 'bg-black/90 border-zinc-900' : 'bg-white/90 border-zinc-100'
      }`}
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('home')}
            className={`font-mono text-lg sm:text-xl font-medium tracking-tight transition-opacity cursor-pointer hover:opacity-75 ${
              isDark ? 'text-white' : 'text-black'
            }`}
          >
            soumya
          </button>
        </div>

        {/* Right side: CV + Classic Pill Theme Toggle (both Mobile & Desktop) */}
        <div className="flex items-center space-x-5 sm:space-x-8">
          <nav
            className={`flex items-center font-mono text-sm ${
              isDark ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            <a
              href="/Soumya_Ranjan_Sahoo_Resume.pdf"
              download="Soumya_Ranjan_Sahoo_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={`transition-colors py-1 cursor-pointer flex items-center gap-1 ${
                isDark ? 'hover:text-white' : 'hover:text-black'
              }`}
            >
              <span>cv</span>
            </a>
          </nav>

          {/* Classic Pill Theme Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className={`inline-flex items-center relative w-10 h-5 rounded-full border transition-colors duration-200 cursor-pointer flex-shrink-0 ${
              isDark
                ? 'bg-zinc-900 border-zinc-700 hover:border-zinc-500'
                : 'bg-zinc-200 border-zinc-300 hover:border-zinc-400'
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded-full shadow-xs transition-transform duration-200 ease-out ${
                isDark
                  ? 'translate-x-[21px] bg-white'
                  : 'translate-x-[3px] bg-zinc-900'
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
