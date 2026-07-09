import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Calendar } from 'lucide-react';
import PageHero from '@/components/shared/PageHero';
import RevealSection from '@/components/RevealSection';
import PolicySidebar from '@/components/policy/PolicySidebar';
import PolicyBusinessInfo from '@/components/policy/PolicyBusinessInfo';
import { POLICIES } from '@/utils/policyData';

const HERO_BG = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png';

export default function PolicyPage() {
  const path = window.location.pathname.replace(/^\//, '');
  const policy = POLICIES[path];

  if (!policy) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-heading font-black text-2xl uppercase mb-2">Page Not Found</h1>
          <Link to="/" className="text-outback-red font-medium hover:underline">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-outback-concrete">
      {/* Hero */}
      <PageHero
        badge="Legal & Policies"
        title={policy.title}
        subtitle={policy.subtitle}
        bgImage={HERO_BG}
      />

      {/* Breadcrumb + last updated */}
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-outback-red transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/faq" className="hover:text-outback-red transition-colors">Policies</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-outback-charcoal font-medium">{policy.title}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Calendar className="w-3.5 h-3.5 text-outback-red" />
            <span className="font-mono text-muted-foreground uppercase tracking-wider">Last Updated: {policy.lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-3 order-2 lg:order-1">
            <PolicySidebar sections={policy.sections} />
          </aside>

          {/* Content */}
          <div className="lg:col-span-9 order-1 lg:order-2">
            <RevealSection>
              <div className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-10">
                <div className="space-y-8">
                  {policy.sections.map((section, i) => (
                    <div key={section.id} id={section.id} className="scroll-mt-28">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="font-mono font-black text-sm text-outback-red/30">{String(i + 1).padStart(2, '0')}</span>
                        <h2 className="font-heading font-bold text-base md:text-lg uppercase text-outback-charcoal">{section.title}</h2>
                      </div>
                      <div className="pl-0 sm:pl-8">
                        <p className="text-muted-foreground text-sm leading-relaxed">{section.content}</p>
                      </div>
                      {i < policy.sections.length - 1 && (
                        <div className="mt-8 border-b border-outback-charcoal/5" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </RevealSection>

            {/* GMC Business Info + Related Policies */}
            <div className="mt-8">
              <PolicyBusinessInfo currentSlug={path} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}