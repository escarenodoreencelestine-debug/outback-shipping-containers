import React from 'react';
import { Link } from 'react-router-dom';
import {
  Truck, Clock, Phone, ArrowRight, Check, Building2, MapPin, Mail,
  Shield, BadgeCheck, Award, CreditCard, FileText,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import PageHero from '@/components/shared/PageHero';
import PageCTA from '@/components/shared/PageCTA';
import RevealSection from '@/components/RevealSection';
import SitePrepGuide from '@/components/delivery/SitePrepGuide';

const HERO_BG = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/2a769865f_generated_image.png';

const DELIVERY_STEPS = [
  { step: '01', title: 'Order', desc: 'Place your order online or by phone. Confirm container type, size, and condition.' },
  { step: '02', title: 'Coordinate', desc: 'Our logistics team contacts you within 1 business day to arrange delivery details and schedule.' },
  { step: '03', title: 'Transport', desc: 'Container ships via tilt-bed or flatbed truck with a professional driver trained in container placement.' },
  { step: '04', title: 'Placement', desc: 'Professional placement at your desired location. Driver ensures level positioning before departure.' },
];

const DELIVERY_OPTIONS = [
  { name: 'Tilt Bed Truck', price: '$350', desc: 'Flat rate. Available throughout the United States where suitable. Container is tilted off the truck directly onto the ground — no crane required. Most popular and convenient option.', badge: 'Most Popular' },
  { name: 'Flatbed Truck', price: '$450', desc: 'Flat rate. Available throughout the United States where suitable. Outback Shipping Containers coordinates and provides all required offloading equipment (crane or forklift) as part of the delivery. Used when tilt-bed access is not available.', badge: null },
  { name: 'International Shipping', price: 'Quote', desc: 'Available worldwide. Shipping cost is provided only after requesting a quotation. Includes customs documentation and port coordination.', badge: null },
];

const REGIONS = [
  { name: 'West Coast', states: 'CA, OR, WA, NV, AZ', timeline: '5-10 Business Days' },
  { name: 'Mountain', states: 'CO, UT, MT, ID, WY, NM', timeline: '5-10 Business Days' },
  { name: 'Midwest', states: 'IL, OH, MI, MN, WI, IN, IA, MO', timeline: '5-10 Business Days' },
  { name: 'South', states: 'TX, FL, GA, NC, SC, TN, AL, LA', timeline: '5-10 Business Days' },
  { name: 'Northeast', states: 'NY, PA, NJ, MA, CT, ME', timeline: '5-10 Business Days' },
  { name: 'Plains', states: 'KS, NE, SD, ND, OK, AR', timeline: '5-10 Business Days' },
];

const DELIVERY_FAQS = [
  { q: 'How is the container delivered?', a: 'Containers are delivered using tilt-bed or flatbed trucks. With tilt-bed delivery, the truck tilts the container off the bed directly onto the ground at your site — no crane needed. With flatbed delivery, Outback Shipping Containers provides and coordinates the required crane or forklift for unloading and placement at your site — you never need to arrange unloading equipment yourself.' },
  { q: 'Do I need to be present for delivery?', a: 'Yes, someone 18 or older must be present to sign for delivery and direct the driver to the exact placement location. The driver will confirm site access and positioning with you before unloading.' },
  { q: 'Can the delivery truck access my property?', a: 'The truck requires a minimum 12ft wide access path, 75ft of straight approach for the trailer, and no overhead obstructions. Our logistics team will review your site access during scheduling to confirm compatibility.' },
  { q: "What if my site isn't ready when the truck arrives?", a: 'If the site is not accessible or prepared, the driver will attempt to place the container as close as possible. If delivery cannot be completed, a re-delivery fee may apply. We recommend completing all site preparation before scheduling delivery.' },
  { q: 'Can you place the container exactly where I want it?', a: 'The driver will make every effort to place the container in your preferred location, as long as the site is accessible and safe for the truck. Tilt-bed trucks can place containers with precision, but final placement depends on ground conditions and access.' },
  { q: 'What happens if there are access issues on delivery day?', a: 'If access issues arise (narrow roads, low power lines, soft ground), the driver will assess the situation and discuss alternatives with you. If delivery is not possible, we will work with you to reschedule or arrange alternative equipment such as a crane.' },
  { q: 'Do you deliver to all 50 states?', a: 'Yes, we deliver to all 50 states. Delivery timelines vary by region — typically 5-10 business days. Remote or difficult-to-access locations may require additional time or specialized equipment.' },
  { q: 'How far in advance should I schedule delivery?', a: 'We recommend scheduling delivery at least 1-2 weeks in advance. This allows time for site preparation, permit processing, and coordinating with our logistics team. Rush delivery may be available for an additional fee.' },
];

const BUSINESS_INFO = [
  { icon: Building2, label: 'Legal Entity', value: 'Outback Shipping Containers LLC' },
  { icon: MapPin, label: 'Headquarters', value: 'Capital Heights Blvd, Houston, TX 77983' },
  { icon: Phone, label: 'Phone', value: '1-800-123-4567', href: 'tel:+18001234567' },
  { icon: Mail, label: 'Email', value: 'sales@outbackshippingcontainers.com', href: 'mailto:sales@outbackshippingcontainers.com' },
  { icon: Clock, label: 'Business Hours', value: 'Mon–Fri: 10:00 AM – 6:00 PM CST' },
  { icon: Truck, label: 'Service Area', value: 'Nationwide delivery to all 50 states' },
];

const POLICY_LINKS = [
  { label: 'Shipping & Delivery Policy', path: '/shipping-policy' },
  { label: 'Returns & Refund Policy', path: '/refund-policy' },
  { label: 'Payment Policy', path: '/payment-policy' },
  { label: 'Warranty Policy', path: '/warranty-policy' },
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Terms of Service', path: '/terms-of-service' },
];

export default function Delivery() {
  return (
    <div className="bg-outback-concrete">
      {/* Hero */}
      <PageHero
        badge="Nationwide Delivery & Site Preparation"
        title="Container Delivery & Site Preparation Guide"
        subtitle="We deliver shipping containers to all 50 states with professional placement. Learn about delivery options, timelines, site preparation requirements, and foundation choices to ensure a smooth, successful delivery."
        bgImage={HERO_BG}
      />

      {/* How Delivery Works */}
      <section className="bg-white border-b-2 border-outback-charcoal/10 py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Simple Process</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">How Delivery Works</h2>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {DELIVERY_STEPS.map((s, i) => (
              <RevealSection key={s.step} delay={Math.min(i * 0.08, 0.32)}>
                <div className="text-center">
                  <div className="w-14 h-14 bg-outback-red flex items-center justify-center mx-auto mb-4">
                    <span className="font-mono font-black text-xl text-white">{s.step}</span>
                  </div>
                  <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery Options */}
      <section className="py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Delivery Methods</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Delivery Options</h2>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {DELIVERY_OPTIONS.map((opt, i) => (
              <RevealSection key={opt.name} delay={Math.min(i * 0.08, 0.24)}>
                <div className="bg-white border-2 border-outback-charcoal/10 p-6 h-full relative hover-lift">
                  {opt.badge && (
                    <div className="absolute top-0 right-0 bg-outback-red text-white text-[10px] font-heading font-bold uppercase tracking-wider px-3 py-1">
                      {opt.badge}
                    </div>
                  )}
                  <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-1 pr-16">{opt.name}</h3>
                  <div className="font-mono font-black text-2xl text-outback-red mb-3">{opt.price}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{opt.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>

          {/* Timing strip */}
          <RevealSection delay={0.2}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-outback-charcoal p-6">
              <div className="text-center">
                <div className="font-mono text-xs text-white/40 uppercase tracking-wider">Handling Time</div>
                <div className="font-heading font-bold text-lg text-white mt-1">1-3 Business Days</div>
              </div>
              <div className="text-center md:border-x md:border-white/10">
                <div className="font-mono text-xs text-white/40 uppercase tracking-wider">Transit Time</div>
                <div className="font-heading font-bold text-lg text-white mt-1">4-7 Business Days</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-xs text-white/40 uppercase tracking-wider">Estimated Delivery</div>
                <div className="font-heading font-bold text-lg text-[#FFD500] mt-1">5-10 Business Days</div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Delivery Timelines by Region */}
      <section className="bg-white border-y-2 border-outback-charcoal/10 py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Coast to Coast</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Delivery Timelines by Region</h2>
            <p className="text-muted-foreground mt-4 text-sm max-w-2xl mx-auto">We deliver to all 50 states. Timelines vary by region and site accessibility.</p>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {REGIONS.map((region, i) => (
              <RevealSection key={region.name} delay={Math.min(i * 0.05, 0.3)}>
                <div className="bg-outback-concrete border-2 border-outback-charcoal/10 p-6 h-full hover-lift">
                  <h3 className="font-heading font-bold text-base uppercase text-outback-charcoal">{region.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{region.states}</p>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-outback-charcoal/10">
                    <Clock className="w-4 h-4 text-outback-red" />
                    <span className="font-mono text-sm font-semibold text-outback-charcoal">{region.timeline}</span>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Site Preparation Guide */}
      <section className="py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Prepare Your Site</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Site Preparation Guide</h2>
            <p className="text-muted-foreground mt-4 text-sm max-w-2xl mx-auto">Proper site preparation ensures safe delivery, level placement, and long-term structural integrity. Follow our comprehensive guide below.</p>
          </RevealSection>
          <SitePrepGuide />
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white border-y-2 border-outback-charcoal/10 py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Questions & Answers</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Delivery FAQ</h2>
          </RevealSection>
          <Accordion type="single" collapsible className="space-y-3">
            {DELIVERY_FAQS.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border-b-0 bg-outback-concrete border-2 border-outback-charcoal/10 px-6">
                <AccordionTrigger className="hover:no-underline text-left font-heading font-bold text-sm text-outback-charcoal py-5">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Business Information — Google Merchant Center */}
      <section className="bg-outback-concrete py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Business Information</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">About Our Company</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm md:text-base">
              Outback Shipping Containers LLC is a registered, licensed, and insured business based in Houston, Texas. We deliver nationwide with full compliance with all consumer protection and shipping policies.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
            {BUSINESS_INFO.map((info, i) => (
              <RevealSection key={info.label} delay={Math.min(i * 0.08, 0.32)}>
                <div className="bg-white p-6 h-full flex items-start gap-4">
                  <div className="w-11 h-11 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center shrink-0">
                    <info.icon className="w-5 h-5 text-outback-red" strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-xs text-muted-foreground uppercase tracking-wider mb-1">{info.label}</div>
                    {info.href ? (
                      <a href={info.href} className="font-heading font-bold text-sm text-outback-charcoal break-words hover:text-outback-red transition-colors">{info.value}</a>
                    ) : (
                      <div className="font-heading font-bold text-sm text-outback-charcoal break-words">{info.value}</div>
                    )}
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>

          <RevealSection delay={0.2}>
            <div className="bg-outback-charcoal p-6 md:p-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
              {[
                { icon: Shield, label: 'Licensed & Insured' },
                { icon: BadgeCheck, label: 'BBB A+ Accredited' },
                { icon: Award, label: '5+ Years Established' },
                { icon: Building2, label: 'USA Owned & Operated' },
                { icon: Truck, label: 'All 50 States' },
                { icon: CreditCard, label: 'Flexible Financing' },
              ].map(badge => (
                <div key={badge.label} className="flex items-center gap-2.5">
                  <badge.icon className="w-5 h-5 text-[#FFD500]" strokeWidth={1.5} />
                  <span className="font-heading font-bold text-xs uppercase tracking-wider text-white">{badge.label}</span>
                </div>
              ))}
            </div>
          </RevealSection>

          <RevealSection delay={0.3} className="mt-10">
            <div className="text-center">
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Customer Policies</span>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 mt-4">
                {POLICY_LINKS.map(policy => (
                  <Link key={policy.path} to={policy.path} className="flex items-center gap-1.5 text-sm font-medium text-outback-charcoal hover:text-outback-red transition-colors">
                    <FileText className="w-3.5 h-3.5 text-outback-red" />
                    {policy.label}
                  </Link>
                ))}
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* CTA */}
      <PageCTA
        title="Ready to Schedule Your Delivery?"
        subtitle="Get a free delivery quote or browse our nationwide inventory of ready-to-ship containers. Our logistics team is standing by."
        buttons={[
          { to: '/contact', label: 'Get Delivery Quote', variant: 'primary', icon: ArrowRight },
          { to: '/shop', label: 'Browse Inventory', variant: 'yellow' },
        ]}
      />
    </div>
  );
}