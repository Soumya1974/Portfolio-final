import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useTheme } from '../ThemeContext';

export default function Navbar({ activeTab, setActiveTab }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toggleTheme, isDark } = useTheme();

  const navItems = [
    { id: 'home', label: 'home' },
    { id: 'about', label: 'about' },
    { id: 'contact', label: 'contact' },
    { id: 'hobbies', label: 'hobbies' },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${
      isDark ? 'bg-black/90 border-zinc-900' : 'bg-white/90 border-zinc-100'
    }`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleNavClick('home')}
            className={`font-mono text-lg sm:text-xl font-medium tracking-tight transition-opacity cursor-pointer hover:opacity-75 ${
              isDark ? 'text-white' : 'text-black'
            }`}
          >
            soumya
          </button>
        </div>

        {/* Right side: Desktop Nav + Theme Toggle */}
        <div className="flex items-center space-x-5 sm:space-x-8">
          {/* Desktop Navigation Links (unchanged) */}
          <nav className={`hidden sm:flex items-center space-x-6 sm:space-x-8 font-mono text-sm ${
            isDark ? 'text-zinc-400' : 'text-zinc-500'
          }`}>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`transition-colors py-1 cursor-pointer ${
                  isDark ? 'hover:text-white' : 'hover:text-black'
                } ${
                  activeTab === item.id
                    ? (isDark ? 'text-white font-semibold underline underline-offset-4' : 'text-black font-semibold underline underline-offset-4')
                    : ''
                }`}
              >
                {item.label}
              </button>
            ))}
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

          {/* Desktop theme toggle (unchanged) */}
          <button
            onClick={toggleTheme}
            className={`hidden sm:inline-block font-mono text-xs px-2.5 py-1 transition-all cursor-pointer font-medium ${
              isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-black'
            }`}
            aria-label="Toggle visual theme"
          >
            {isDark ? 'light' : 'dark'}
          </button>

          {/* Mobile Animated 3-Bar Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`sm:hidden p-2 rounded-lg transition-colors cursor-pointer ${
              isDark
                ? 'text-zinc-300 hover:text-white hover:bg-zinc-900'
                : 'text-zinc-700 hover:text-black hover:bg-zinc-100'
            }`}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <div className="relative w-5 h-5 flex items-center justify-center">
              <span
                className={`absolute w-4.5 h-[1.75px] rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileMenuOpen ? 'translate-y-0 rotate-45' : '-translate-y-[5.5px] rotate-0'
                }`}
              />
              <span
                className={`absolute w-4.5 h-[1.75px] rounded-full bg-current transition-all duration-200 ease-out ${
                  mobileMenuOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
                }`}
              />
              <span
                className={`absolute w-4.5 h-[1.75px] rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileMenuOpen ? 'translate-y-0 -rotate-45' : 'translate-y-[5.5px] rotate-0'
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div
          className={`sm:hidden absolute top-full left-0 right-0 z-50 border-b backdrop-blur-xl px-4 pt-3 pb-4 font-mono text-sm shadow-2xl ${
            isDark ? 'border-zinc-800 bg-black/95 text-zinc-300' : 'border-zinc-200 bg-white/95 text-zinc-700'
          }`}
          style={{ animation: 'navSlideDown 0.2s ease-out forwards' }}
        >
          <style>{`
            @keyframes navSlideDown {
              from { opacity: 0; transform: translateY(-8px); }
              to   { opacity: 1; transform: translateY(0); }
            }
            @keyframes navItemIn {
              from { opacity: 0; transform: translateX(-10px); }
              to   { opacity: 1; transform: translateX(0); }
            }
          `}</style>

          {/* Links */}
          <div className="space-y-1">
            {navItems.map((item, idx) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  style={{
                    animation: 'navItemIn 0.25s ease-out forwards',
                    animationDelay: `${idx * 40}ms`,
                    opacity: 0,
                  }}
                  className={`group w-full flex items-center gap-3 text-left py-2.5 px-3.5 rounded-lg transition-colors cursor-pointer ${
                    active
                      ? (isDark ? 'bg-zinc-900 text-white font-semibold' : 'bg-zinc-100 text-black font-semibold')
                      : (isDark ? 'text-zinc-400 hover:bg-zinc-900 hover:text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-black')
                  }`}
                >
                  <span className="flex-1">{item.label}</span>
                  {active && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-white' : 'bg-black'}`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer row: CV + theme switch */}
          <div
            className={`mt-3 pt-3 border-t flex items-center justify-between gap-3 ${
              isDark ? 'border-zinc-800' : 'border-zinc-200'
            }`}
            style={{
              animation: 'navItemIn 0.25s ease-out forwards',
              animationDelay: `${navItems.length * 40}ms`,
              opacity: 0,
            }}
          >
            <a
              href="/Soumya_Ranjan_Sahoo_Resume.pdf"
              download="Soumya_Ranjan_Sahoo_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-1 py-2 px-3.5 rounded-lg text-xs font-semibold transition-colors ${
                isDark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-black'
              }`}
            >
              <span>download cv</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            {/* Segmented theme switch */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle visual theme"
              className={`relative flex items-center rounded-lg p-0.5 text-[11px] cursor-pointer ${
                isDark ? 'bg-zinc-900' : 'bg-zinc-100'
              }`}
            >
              <span
                className={`absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-md transition-transform duration-200 ${
                  isDark ? 'bg-white translate-x-full' : 'bg-black translate-x-0'
                }`}
              />
              <span className={`relative z-10 px-3 py-1.5 transition-colors ${
                isDark ? 'text-zinc-500' : 'text-white'
              }`}>
                light
              </span>
              <span className={`relative z-10 px-3 py-1.5 transition-colors ${
                isDark ? 'text-black' : 'text-zinc-500'
              }`}>
                dark
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}