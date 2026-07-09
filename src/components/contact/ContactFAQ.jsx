import React, { useState, useMemo } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Link } from 'react-router-dom';
import { Search, Phone, ArrowRight } from 'lucide-react';
import RevealSection from '@/components/RevealSection';

const FAQS = [
  {
    question: 'How quickly do you respond to contact form submissions?',
    answer: 'We respond to all contact form submissions and emails within 24 hours during business days (Mon–Fri, 10 AM–6 PM CST). For urgent inquiries, calling 1-800-123-4567 gets you immediate assistance during business hours.',
    category: 'Response Times',
  },
  {
    question: 'Can I get a container quote over the phone?',
    answer: 'Yes. Call 1-800-123-4567 and our container specialists will provide an instant verbal quote including container pricing, delivery costs, and estimated timeline. For a written quote, we can email a detailed estimate within the same business day.',
    category: 'Quotes',
  },
  {
    question: 'Can I visit your Houston warehouse to see containers in person?',
    answer: 'Absolutely. Our Houston headquarters at Capital Heights Blvd has container inventory on-site for inspection. We recommend calling ahead to schedule a visit so our team can prepare specific containers for your review and have a specialist available to answer questions.',
    category: 'Visits',
  },
  {
    question: 'What information should I include when requesting a quote?',
    answer: 'For the most accurate quote, include: desired container size (10ft, 20ft, 40ft, etc.), condition preference (new, used, refurbished), container type (standard, high cube, refrigerated, etc.), delivery zip code, site access details, and any modification needs. The more detail you provide, the faster and more precise your quote.',
    category: 'Quotes',
  },
  {
    question: 'Do you serve customers outside of Texas?',
    answer: 'Yes — we deliver to all 50 states from our Houston headquarters. Our nationwide logistics network includes tilt-bed trailers, flatbeds with crane service, and specialized long-haul transport. Delivery times vary by region: 3–5 business days for the South, up to 10–14 days for Alaska and Hawaii.',
    category: 'Delivery',
  },
  {
    question: 'Can I get a custom modification quote through the contact form?',
    answer: 'Yes. Select "Custom Modification" as your subject and describe your project in the message — windows, doors, insulation, electrical, plumbing, painting, or full build-outs. For complex projects, visit our Container Customization page to use the interactive 3D configurator with real-time pricing, then contact us to finalize details.',
    category: 'Customization',
  },
  {
    question: 'Do you offer financing, and can I ask about it through this form?',
    answer: 'Yes. We offer flexible financing with terms from 12 to 84 months through our lending partners, available for container homes and custom build projects. Select "Financing Question" as your subject, or visit our Financing page to apply online in minutes with no impact to your credit score.',
    category: 'Financing',
  },
  {
    question: 'What are your customer support hours?',
    answer: 'Our container experts are available Monday through Friday, 10:00 AM to 6:00 PM CST. We are closed Saturdays and Sundays. Contact form submissions and emails received outside business hours are answered the next business day. For after-hours emergencies on active deliveries, our logistics team provides a direct contact number.',
    category: 'Support',
  },
];

export function buildContactFAQSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(f => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export default function ContactFAQ() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...new Set(FAQS.map(f => f.category))],
    []
  );

  const filtered = useMemo(() => {
    let result = activeCategory === 'All' ? FAQS : FAQS.filter(f => f.category === activeCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(f =>
        f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
      );
    }
    return result;
  }, [activeCategory, searchQuery]);

  return (
    <section className="bg-outback-concrete py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-4">
        <RevealSection className="text-center mb-10">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Contact FAQ</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Quick Answers Before You Reach Out</h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm md:text-base">
            Common questions about contacting us, getting quotes, visiting our warehouse, and our response times.
          </p>
        </RevealSection>

        {/* Search */}
        <RevealSection className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search questions..."
              className="w-full h-12 pl-12 pr-4 bg-white border-2 border-outback-charcoal/10 focus:border-outback-red outline-none text-sm font-body rounded-none transition-colors"
            />
          </div>
        </RevealSection>

        {/* Category tabs */}
        <RevealSection className="mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-xs font-heading font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-outback-charcoal text-white' : 'bg-white hover:bg-outback-charcoal/5 text-outback-charcoal'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </RevealSection>

        {/* Accordion */}
        <RevealSection>
          <Accordion type="single" collapsible className="space-y-3">
            {filtered.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="bg-white border-2 border-transparent data-[state=open]:border-outback-red/20 px-6 transition-all">
                <AccordionTrigger className="text-left font-heading font-bold text-sm md:text-base text-outback-charcoal hover:text-outback-red py-5 hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </RevealSection>

        {/* Still need help */}
        <RevealSection className="text-center mt-10">
          <div className="bg-white border-2 border-outback-charcoal/10 p-8">
            <h3 className="font-heading font-bold text-lg uppercase text-outback-charcoal mb-2">Didn't Find Your Answer?</h3>
            <p className="text-muted-foreground text-sm mb-5">Our container experts are one call away — we respond fast and speak plain English.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="tel:+18001234567" className="inline-flex items-center gap-2 h-11 px-6 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
                <Phone className="w-4 h-4" /> 1-800-123-4567
              </a>
              <Link to="/faq" className="inline-flex items-center gap-2 h-11 px-6 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
                Full Buyer's Guide & FAQ <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}