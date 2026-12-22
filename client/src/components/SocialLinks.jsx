import React from 'react';
import { YoutubeIcon, LinkedinIcon, InstagramIcon, XIcon } from './SocialIcons';
import { useTheme } from '../ThemeContext';

export default function SocialLinks() {
  const { isDark } = useTheme();

  const links = [
    { name: 'X (Twitter)', url: 'https://x.com/S0umya1974', icon: XIcon, iconSize: 'w-3 h-3 sm:w-3.5 sm:h-3.5' },
    { name: 'YouTube', url: 'https://youtube.com/@badlandshd?si=7vonLgaAkCu3IhrL', icon: YoutubeIcon, iconSize: 'w-3.5 h-3.5 sm:w-4 sm:h-4' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/soumya1974', icon: LinkedinIcon, iconSize: 'w-3.5 h-3.5 sm:w-4 sm:h-4' },
    { name: 'Instagram', url: 'https://www.instagram.com/1974.soumya?stkn=MXU4b3RodGE2d3dpaw==', icon: InstagramIcon, iconSize: 'w-3.5 h-3.5 sm:w-4 sm:h-4' },
  ];

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className="relative z-30 flex items-center space-x-1 sm:space-x-1.5 bg-black/25 backdrop-blur-md px-2 py-1 rounded-lg text-white/85 transition-colors duration-300"
    >
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 rounded transition-all duration-200 transform hover:scale-125 active:scale-95 hover:text-white hover:bg-white/15"
            title={link.name}
          >
            <Icon className={link.iconSize} />
          </a>
        );
      })}
    </div>
  );
}
