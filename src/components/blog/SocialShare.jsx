import React, { useState } from 'react';
import { Share2, Printer, Link2, Check, Facebook, Twitter, Linkedin } from 'lucide-react';

export default function SocialShare({ title, url }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const handlePrint = () => window.print();

  const shareLinks = [
    { icon: Twitter, label: 'Share on X', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}` },
    { icon: Facebook, label: 'Share on Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
    { icon: Linkedin, label: 'Share on LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}` },
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-wider text-muted-foreground mr-1">
        <Share2 className="w-3.5 h-3.5" /> Share
      </span>
      {shareLinks.map(s => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label}
          className="w-9 h-9 flex items-center justify-center bg-outback-concrete border border-outback-charcoal/10 hover:bg-outback-red hover:border-outback-red hover:text-white text-outback-charcoal transition-colors"
        >
          <s.icon className="w-4 h-4" strokeWidth={1.5} />
        </a>
      ))}
      <button
        onClick={handleCopyLink}
        aria-label="Copy link"
        className="w-9 h-9 flex items-center justify-center bg-outback-concrete border border-outback-charcoal/10 hover:bg-outback-red hover:border-outback-red hover:text-white text-outback-charcoal transition-colors"
      >
        {copied ? <Check className="w-4 h-4 text-green-600" strokeWidth={2} /> : <Link2 className="w-4 h-4" strokeWidth={1.5} />}
      </button>
      <button
        onClick={handlePrint}
        aria-label="Print article"
        className="w-9 h-9 flex items-center justify-center bg-outback-concrete border border-outback-charcoal/10 hover:bg-outback-red hover:border-outback-red hover:text-white text-outback-charcoal transition-colors"
      >
        <Printer className="w-4 h-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}