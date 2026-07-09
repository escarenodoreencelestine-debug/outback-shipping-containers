import React from 'react';
import { Check, Building2, Home, Wrench, Layers, Award } from 'lucide-react';

export default function DescriptionTab({ description }) {
  return (
    <div className="space-y-8">
      <Section icon={Layers} title="Overview">
        <p className="text-sm text-muted-foreground leading-relaxed">{description.overview}</p>
      </Section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Section icon={Check} title="Primary Uses">
          <ul className="space-y-2">
            {description.primaryUses.map((u, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />{u}
              </li>
            ))}
          </ul>
        </Section>
        <Section icon={Award} title="Benefits">
          <ul className="space-y-2">
            {description.benefits.map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />{b}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <Section icon={Wrench} title="Construction">
        <p className="text-sm text-muted-foreground leading-relaxed">{description.construction}</p>
      </Section>

      <Section icon={Layers} title="Materials">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {description.materials.map((m, i) => (
            <div key={i} className="bg-outback-concrete p-3 text-sm text-outback-charcoal font-medium">{m}</div>
          ))}
        </div>
      </Section>

      <Section icon={Check} title="Features">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {description.featureList.map((f, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />{f}
            </div>
          ))}
        </div>
      </Section>

      <Section icon={Award} title="Advantages">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {description.advantages.map((a, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />{a}
            </div>
          ))}
        </div>
      </Section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Section icon={Building2} title="Industries Served">
          <div className="flex flex-wrap gap-1.5">
            {description.industries.map((ind, i) => (
              <span key={i} className="text-[10px] font-bold uppercase tracking-wider bg-outback-concrete text-outback-charcoal px-2 py-1">{ind}</span>
            ))}
          </div>
        </Section>
        <Section icon={Home} title="Residential Applications">
          <p className="text-sm text-muted-foreground leading-relaxed">{description.residential}</p>
        </Section>
        <Section icon={Building2} title="Commercial Applications">
          <p className="text-sm text-muted-foreground leading-relaxed">{description.commercial}</p>
        </Section>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div>
      <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-3 flex items-center gap-2">
        <Icon className="w-4 h-4 text-outback-red" /> {title}
      </h3>
      {children}
    </div>
  );
}