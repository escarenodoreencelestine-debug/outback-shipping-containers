import React from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, AlertTriangle, Info, CheckCircle, Quote, Table as TableIcon } from 'lucide-react';

function renderTextWithLinks(text) {
  if (!text) return null;
  const parts = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const isInternal = match[2].startsWith('/');
    parts.push(
      isInternal ? (
        <Link key={key++} to={match[2]} className="text-outback-red font-semibold hover:underline underline-offset-2 transition-colors">{match[1]}</Link>
      ) : (
        <a key={key++} href={match[2]} target="_blank" rel="noopener noreferrer" className="text-outback-red font-semibold hover:underline underline-offset-2 transition-colors">{match[1]}</a>
      )
    );
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

function slugify(text) {
  return (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function CalloutIcon({ variant }) {
  if (variant === 'warning') return <AlertTriangle className="w-5 h-5 text-[#FFD500]" />;
  if (variant === 'info') return <Info className="w-5 h-5 text-blue-400" />;
  return <Lightbulb className="w-5 h-5 text-[#FFD500]" />;
}

export default function BlogContentRenderer({ blocks = [] }) {
  const headings = blocks.filter(b => b.type === 'heading' && b.level === 2).map(b => ({
    id: b.id || slugify(b.text),
    text: b.text,
  }));

  return (
    <div className="space-y-6">
      {blocks.map((block, i) => {
        const headingId = block.id || slugify(block.text);

        switch (block.type) {
          case 'heading':
            if (block.level === 2) {
              return (
                <h2 key={i} id={headingId} className="scroll-mt-28 font-heading font-black text-xl md:text-2xl uppercase text-outback-charcoal mt-10 mb-3 pb-2 border-b-2 border-outback-red/20">
                  {block.text}
                </h2>
              );
            }
            if (block.level === 4) {
              return (
                <h4 key={i} className="font-heading font-bold text-sm md:text-base text-outback-charcoal mt-4 mb-1.5 uppercase tracking-wide">{block.text}</h4>
              );
            }
            return (
              <h3 key={i} className="font-heading font-bold text-base md:text-lg text-outback-charcoal mt-6 mb-2">{block.text}</h3>
            );

          case 'paragraph':
            return (
              <p key={i} className="text-sm md:text-base text-muted-foreground leading-relaxed">
                {renderTextWithLinks(block.text)}
              </p>
            );

          case 'quote':
            return (
              <blockquote key={i} className="relative bg-outback-concrete border-l-4 border-outback-red p-6 my-8">
                <Quote className="absolute top-3 right-3 w-8 h-8 text-outback-red/10" />
                <p className="font-heading font-bold text-base md:text-lg text-outback-charcoal italic leading-relaxed pr-10">
                  "{block.text}"
                </p>
                {block.author && (
                  <cite className="block mt-3 text-xs font-mono text-muted-foreground uppercase tracking-wider not-italic">— {block.author}</cite>
                )}
              </blockquote>
            );

          case 'highlight':
            return (
              <div key={i} className="bg-outback-red/5 border-2 border-outback-red/20 border-l-4 border-l-outback-red p-5 my-6">
                {block.title && (
                  <h4 className="font-heading font-black text-sm uppercase text-outback-red tracking-wider mb-2">{block.title}</h4>
                )}
                <p className="text-sm text-outback-charcoal leading-relaxed font-medium">{renderTextWithLinks(block.text)}</p>
              </div>
            );

          case 'callout':
            return (
              <div key={i} className={`flex items-start gap-3 p-4 my-6 border-2 ${
                block.variant === 'warning' ? 'bg-[#FFD500]/5 border-[#FFD500]/30' :
                block.variant === 'info' ? 'bg-blue-50 border-blue-200' :
                'bg-outback-concrete border-outback-charcoal/10'
              }`}>
                <div className="shrink-0 mt-0.5"><CalloutIcon variant={block.variant} /></div>
                <p className="text-sm text-outback-charcoal leading-relaxed">{renderTextWithLinks(block.text)}</p>
              </div>
            );

          case 'list':
            return block.ordered ? (
              <ol key={i} className="space-y-2 my-4 list-none">
                {block.items.map((item, j) => (
                  <li key={j} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                    <span className="w-6 h-6 bg-outback-red text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">{j + 1}</span>
                    <span className="pt-0.5">{renderTextWithLinks(item)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={i} className="space-y-2 my-4">
                {block.items.map((item, j) => (
                  <li key={j} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                    <CheckCircle className="w-4 h-4 text-outback-red shrink-0 mt-0.5" strokeWidth={1.5} />
                    <span>{renderTextWithLinks(item)}</span>
                  </li>
                ))}
              </ul>
            );

          case 'table':
            return (
              <div key={i} className="my-6 overflow-x-auto">
                <div className="inline-block min-w-full border-2 border-outback-charcoal/10">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-outback-charcoal">
                        {block.headers.map((h, j) => (
                          <th key={j} className="px-4 py-3 text-left font-heading font-bold text-xs uppercase tracking-wider text-white">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, j) => (
                        <tr key={j} className={j % 2 === 0 ? 'bg-white' : 'bg-outback-concrete'}>
                          {row.map((cell, k) => (
                            <td key={k} className={`px-4 py-3 text-muted-foreground ${k === 0 ? 'font-heading font-bold text-outback-charcoal' : ''}`}>{renderTextWithLinks(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );

          case 'image':
            return (
              <figure key={i} className="my-8">
                <div className="overflow-hidden border-2 border-outback-charcoal/10">
                  <img src={block.src} alt={block.alt || ''} className="w-full h-auto" loading="lazy" />
                </div>
                {block.caption && (
                  <figcaption className="mt-2 text-xs text-muted-foreground text-center italic">{block.caption}</figcaption>
                )}
              </figure>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

export { slugify };