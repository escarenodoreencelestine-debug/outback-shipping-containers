import React, { useState, useEffect } from 'react';
import { List } from 'lucide-react';

export default function BlogTOC({ sections = [] }) {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-15% 0px -75% 0px', threshold: 0 }
    );

    sections.forEach(s => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  if (sections.length === 0) return null;

  const handleClick = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const offset = 120;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <div className="sticky top-28 hidden lg:block">
      <div className="bg-white border-2 border-outback-charcoal/10 p-5">
        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-outback-charcoal/10">
          <List className="w-4 h-4 text-outback-red" />
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal">Table of Contents</h3>
        </div>
        <nav className="space-y-0.5 max-h-[400px] overflow-y-auto pr-1">
          {sections.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={(e) => handleClick(e, s.id)}
              className={`block text-xs py-2 px-3 border-l-2 transition-all leading-snug ${
                activeId === s.id
                  ? 'border-outback-red text-outback-red font-semibold bg-outback-red/5'
                  : 'border-transparent text-muted-foreground hover:text-outback-charcoal hover:border-outback-charcoal/20 hover:bg-outback-concrete'
              }`}
            >
              <span className="font-mono text-[10px] text-muted-foreground/50 mr-1.5">{String(i + 1).padStart(2, '0')}</span>
              {s.text}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}