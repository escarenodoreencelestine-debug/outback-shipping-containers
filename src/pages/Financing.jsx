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
import FinancingCalculator from '@/components/financing/FinancingCalculator';
import { FINANCING_PLANS, PREMIUM_EXAMPLES, FINANCING_DISCLAIMER } from '@/utils/financingData';

const HOME_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7bedb2958_generated_3de7fbe4.png';

const FAQS = [
  { q: 'Is financing available for all products?', a: 'No. Financing is exclusively available for Container Homes. Standard shipping containers, container offices, container pools, and other products are not eligible for financing. This policy applies consistently across our entire website, checkout process, and customer communications.' },
  { q: 'Will checking my rate affect my credit score?', a: 'No. Checking your rate uses a soft credit pull, which does not impact your credit score in any way.' },
  { q: 'How long does the approval process take?', a: 'Most applications receive a decision within minutes. In some cases, additional documentation may be needed, which can extend the process to 24-48 hours.' },
  { q: 'What are the interest rates?', a: 'Competitive financing rates are available for qualified buyers. The 12-month promotional term offers 0% financing for qualified buyers. Longer terms (24, 60, and 84 months) feature competitive rates subject to credit approval. Your exact rate depends on your credit profile, down payment, and the container home you are purchasing. We do not advertise fixed APRs — your personalized rate is provided during the application process.' },
  { q: 'Can I pay off my loan early?', a: 'Yes! There are no prepayment penalties. You can pay off your container home loan at any time without additional fees.' },
  { q: 'What do I need to apply?', a: 'You will need a valid ID, proof of income, and a U.S. bank account. The application takes about 2 minutes to complete.' },
  { q: 'Can I finance a custom container home build?', a: 'Yes! Financing is available for both standard container home models and fully custom container home builds. Since financing is for Container Homes only, custom projects must be container home conversions to qualify.' },
  { q: 'What is the minimum purchase price for financing?', a: 'Financing is available for container home purchases starting at $50,000. Our financing program is designed for premium container homes and luxury modular buildings, with purchase prices typically ranging from $50,000 to $300,000 and above.' },
];

export default function Financing() {
  return (
    <div className="bg-outback-concrete min-h-screen">
      <PageHero
        badge="Premium Financing Options"
        title="Container Home Financing"
        subtitle="Premium financing for luxury container homes and modular buildings. Competitive rates for qualified buyers, with approval in minutes and no impact to your credit score."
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
          { icon: CreditCard, title: 'Premium Plans', desc: 'Monthly payments starting from $1,799/mo for qualified buyers.' },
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
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto text-sm">All plans are available for Container Home purchases. Rates are competitive and subject to credit approval — your personalized rate is provided during the application process.</p>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {FINANCING_PLANS.map((plan, i) => (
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
                <div className="font-heading font-black text-xl text-outback-red mt-2">{plan.rateLabel}</div>
                <p className="text-xs text-muted-foreground mt-2">{plan.desc}</p>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6 max-w-2xl mx-auto">
            {FINANCING_DISCLAIMER}
          </p>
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
          'Minimum purchase: $50,000',
          'Valid U.S. ID and proof of income required',
          'U.S. bank account needed for automatic payments',
          'Soft credit check — no score impact to apply',
        ]}
        reverse
      />

      {/* Calculator + Premium Examples */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Estimate Your Payment</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Financing Calculator</h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto text-sm">Enter your container home price to see estimated monthly payments across all four financing terms.</p>
          </RevealSection>
          <FinancingCalculator />
        </div>
      </section>

      {/* Premium Examples */}
      <section className="bg-outback-charcoal py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">Illustrative Examples</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-white mt-3">Premium Container Home Financing</h2>
            <p className="text-white/50 mt-4 max-w-xl mx-auto text-sm">These are illustrative financing examples only, not guaranteed offers. Actual payments depend on your credit profile and final lender terms.</p>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PREMIUM_EXAMPLES.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                transition={{ delay: i * 0.1, duration: 0.5, ease: 'easeOut' }}
                className="bg-white/5 border border-white/10 p-6 hover:border-[#FFD500]/30 transition-colors"
              >
                <h3 className="font-heading font-bold text-sm uppercase text-white mb-2">{s.title}</h3>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-heading font-black text-2xl text-[#FFD500]">{s.monthly}</span>
                  <span className="text-xs text-white/40">/mo</span>
                </div>
                <p className="text-xs text-white/50 mb-3">{s.desc}</p>
                <div className="flex justify-between text-xs text-white/40 pt-3 border-t border-white/10">
                  <span>Starting Price: {s.price}</span>
                  <span>Term: {s.term}</span>
                </div>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-xs text-white/40 mt-6 max-w-2xl mx-auto">
            {FINANCING_DISCLAIMER}
          </p>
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