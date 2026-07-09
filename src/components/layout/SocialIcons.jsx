import React, { useId } from 'react';

const SOCIAL_LINKS = [
  { key: 'instagram', href: '#', label: 'Instagram' },
  { key: 'facebook', href: '#', label: 'Facebook' },
  { key: 'youtube', href: '#', label: 'YouTube' },
  { key: 'x', href: '#', label: 'X (Twitter)' },
];

function InstagramIcon() {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#feda75" />
          <stop offset="25%" stopColor="#fa7e1e" />
          <stop offset="50%" stopColor="#d62976" />
          <stop offset="75%" stopColor="#962fbf" />
          <stop offset="100%" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill={`url(#${id})`} />
      <rect x="5.5" y="5.5" width="13" height="13" rx="3.5" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="16.2" cy="7.8" r="0.9" fill="#fff" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-full h-full">
      <rect width="24" height="24" rx="6" fill="#1877F2" />
      <path fill="#fff" d="M13.5 21v-7.5h2.5l.5-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.8-.1-1.6-.2-2.4-.2-2.4 0-4 1.5-4 4.1v2.2H8v3h2.2V21h3.3z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-full h-full">
      <rect width="24" height="24" rx="6" fill="#FF0000" />
      <path fill="#fff" d="M10 15.5v-7l6 3.5-6 3.5z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-full h-full">
      <rect width="24" height="24" rx="6" fill="#000" />
      <svg x="4.5" y="4.5" width="15" height="15" viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet">
        <path fill="#fff" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    </svg>
  );
}

const ICONS = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YoutubeIcon,
  x: XIcon,
};

export default function SocialIcons({ size = 'md', className = '' }) {
  const sizeClass = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {SOCIAL_LINKS.map(s => {
        const Icon = ICONS[s.key];
        return (
          <a
            key={s.key}
            href={s.href}
            aria-label={s.label}
            className={`${sizeClass} press transition-transform duration-200 hover:scale-110 hover:-translate-y-0.5`}
          >
            <Icon />
          </a>
        );
      })}
    </div>
  );
}