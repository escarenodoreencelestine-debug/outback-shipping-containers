import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock, Shield, CreditCard, Calculator, Home, Check, ArrowRight,
  FileCheck, Wallet, Truck, Star,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import PageHero from '@/components/shared/PageHero';
import FeatureGrid from '@/components/shared/FeatureGrid';
import ProcessSteps from '@/components/shared/ProcessSteps';
import ImageTextSection from '@/components/shared/ImageTextSection';
import PageCTA from '@/components/shared/PageCTA';
import RevealSection from '@/components/RevealSection';

const HOME_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7bedb2958_generated_3de7fbe4.png';

const PLANS = [
  { term: '12 Months', rate: '0% APR', desc: 'No interest for qualifying container home buyers', badge: 'Most Popular' },
  { term: '24 Months', rate: '4.99% APR', desc: 'Low monthly payments for your container home', badge: null },
  { term: '60 Months', rate: '6.99% APR', desc: 'Extended payment plan for larger home projects', badge: null },
  { term: '84 Months', rate: '8.99% APR', desc: 'Maximum flexibility for luxury container homes', badge: 'Lowest Payment' },
];

const SCENARIOS = [
  { title: 'Compact Container Home', price: '$25,000', term: '60 months', monthly: '$499/mo', desc: '20ft container home with basic insulation, electrical, and finishes.' },
  { title: 'Family Container Home', price: '$55,000', term: '84 months', monthly: '$775/mo', desc: '40ft container home with full insulation, plumbing, HVAC, and premium finishes.' },
  { title: 'Luxury Container Home', price: '$120,000', term: '84 months', monthly: '$1,692/mo', desc: 'Multi-container luxury home with custom floor plan, high-end finishes, and solar.' },
];

const FAQS = [
  { q: 'Is financing available for all products?', a: 'No. Financing is exclusively available for Container Homes. Standard shipping containers, container offices, container pools, and other products are not eligible for financing. This policy applies consistently across our entire website, checkout process, and customer communications.' },
  { q: 'Will checking my rate affect my credit score?', a: 'No. Checking your rate uses a soft credit pull, which does not impact your credit score in any way.' },
  { q: 'How long does the approval process take?', a: 'Most applications receive a decision within minutes. In some cases, additional documentation may be needed, which can extend the process to 24-48 hours.' },
  { q: 'What are the interest rates?', a: 'Rates range from 0% APR for qualifying buyers on 12-month terms up to 8.99% APR for 84-month terms. Your exact rate depends on your credit profile and the container home you are purchasing.' },
  { q: 'Can I pay off my loan early?', a: 'Yes! There are no prepayment penalties. You can pay off your container home loan at any time without additional fees.' },
  { q: 'What do I need to apply?', a: 'You will need a valid ID, proof of income, and a U.S. bank account. The application takes about 2 minutes to complete.' },
  { q: 'Can I finance a custom container home build?', a: 'Yes! Financing is available for both standard container home models and fully custom container home builds. Since financing is for Container Homes only, custom projects must be container home conversions to qualify.' },
];

export default function Financing() {
  return (
    <div className="bg-outback-concrete min-h-screen">
      <PageHero
        badge="Flexible Payment Options"
        title="Container Home Financing"
        subtitle="Get the container home you need today with affordable monthly payments. Approval in minutes with no impact to your credit score."
        bgImage={HOME_IMAGE}
      />

      {/* Container Homes Only notice */}
      <div className="bg-outback-red">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-center gap-3 text-center">
          <Home className="w-5 h-5 text-white shrink-0" />
          <p className="text-white text-sm font-heading font-bold uppercase tracking-wide">
            Financing is exclusively available for Container Homes
          </p>
        </div>
      </div>

      {/* Benefits */}
      <FeatureGrid
        badge="Why Finance"
        title="Benefits of Home Financing"
        features={[
          { icon: Clock, title: 'Instant Decision', desc: 'Apply in 2 minutes and get a decision immediately.' },
          { icon: Shield, title: 'No Credit Impact', desc: 'Checking your rate uses a soft pull only.' },
          { icon: CreditCard, title: 'Low Payments', desc: 'Monthly payments starting at $208/mo for container homes.' },
          { icon: Calculator, title: 'Flexible Terms', desc: 'Choose from 12 to 84 month repayment terms.' },
        ]}
        cols={4}
      />

      {/* Plans */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Financing Plans</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Choose Your Term</h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto text-sm">All plans are available for Container Home purchases. Select the term that fits your budget.</p>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLANS.map((plan, i) => (
              <motion.div
                key={plan.term}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                transition={{ delay: i * 0.1, duration: 0.5, ease: 'easeOut' }}
                className="bg-outback-concrete border-2 border-outback-charcoal/10 hover:border-outback-red/30 p-6 text-center relative hover-lift shine"
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-outback-red text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 whitespace-nowrap">
                    {plan.badge}
                  </span>
                )}
                <div className="font-heading font-bold text-lg uppercase text-outback-charcoal">{plan.term}</div>
                <div className="font-heading font-black text-3xl text-outback-red mt-2">{plan.rate}</div>
                <p className="text-xs text-muted-foreground mt-2">{plan.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <ProcessSteps
        badge="Simple Process"
        title="How Home Financing Works"
        subtitle="From application to delivery, we make financing your container home simple and transparent."
        steps={[
          { icon: FileCheck, title: 'Apply Online', desc: 'Fill out a quick 2-minute application. No impact to your credit score.' },
          { icon: Wallet, title: 'Get Approved', desc: 'Receive a decision in minutes with your personalized rate and terms.' },
          { icon: Home, title: 'Choose Your Home', desc: 'Select the container home that fits your needs and budget.' },
          { icon: Truck, title: 'Move In', desc: 'We deliver your container home. Your financing covers the full purchase.' },
        ]}
        dark
      />

      {/* Who Qualifies */}
      <ImageTextSection
        image={HOME_IMAGE}
        badge="Eligibility"
        title="Who Qualifies for Financing?"
        paragraphs={[
          'Financing is available for Container Home purchases only. Whether you are buying a standard container home model or building a fully custom container home, financing can help make your project affordable.',
          'Our lending partners work with a wide range of credit profiles, and checking your rate will not impact your credit score.',
        ]}
        bullets={[
          'Financing available for Container Homes only',
          'Minimum purchase: $10,000',
          'Valid U.S. ID and proof of income required',
          'U.S. bank account needed for automatic payments',
          'Soft credit check — no score impact to apply',
        ]}
        reverse
      />

      {/* Scenarios */}
      <section className="bg-outback-charcoal py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">Real Examples</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-white mt-3">Container Home Financing Scenarios</h2>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SCENARIOS.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                transition={{ delay: i * 0.1, duration: 0.5, ease: 'easeOut' }}
                className="bg-white/5 border border-white/10 p-6"
              >
                <h3 className="font-heading font-bold text-sm uppercase text-white mb-2">{s.title}</h3>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-heading font-black text-2xl text-[#FFD500]">{s.monthly}</span>
                  <span className="text-xs text-white/40">/mo</span>
                </div>
                <p className="text-xs text-white/50 mb-3">{s.desc}</p>
                <div className="flex justify-between text-xs text-white/40 pt-3 border-t border-white/10">
                  <span>Price: {s.price}</span>
                  <span>Term: {s.term}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Questions & Answers</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Financing FAQ</h2>
          </RevealSection>
          <Accordion type="single" collapsible className="space-y-3">
            {FAQS.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border-b-0 bg-outback-concrete border-2 border-outback-charcoal/10 px-6">
                <AccordionTrigger className="hover:no-underline text-left font-heading font-bold text-sm text-outback-charcoal py-5">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <PageCTA
        title="Ready to Finance Your Container Home?"
        subtitle="Apply today and get approved in minutes. No credit score impact to check your rate."
        buttons={[
          { to: '/contact', label: 'Apply for Financing', variant: 'primary', icon: ArrowRight },
          { to: '/shop?category=container-homes', label: 'Browse Container Homes', variant: 'outline' },
        ]}
      />
    </div>
  );
}