import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone, Mail, MapPin, Clock, ChevronDown, ArrowRight, Shield,
  BadgeCheck, Award, Building2, FileText, CreditCard, MessageSquare,
  Truck, Wrench, DollarSign, Package, Navigation,
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import RevealSection from '@/components/RevealSection';
import PageHero from '@/components/shared/PageHero';
import PageCTA from '@/components/shared/PageCTA';
import SocialIcons from '@/components/layout/SocialIcons';
import ContactMap from '@/components/contact/ContactMap';
import ContactServiceAreas from '@/components/contact/ContactServiceAreas';
import ContactFAQ, { buildContactFAQSchema } from '@/components/contact/ContactFAQ';
import SEO from '@/components/SEO';
import { SITE_URL } from '@/components/SEO';

const HERO_BG = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png';

const CONTACT_METHODS = [
  { icon: Phone, title: 'Call Us', primary: '1-800-123-4567', secondary: 'Mon–Fri: 10AM–6PM CST', href: 'tel:+18001234567', cta: 'Call Now' },
  { icon: Mail, title: 'Email Us', primary: 'sales@outbackshippingcontainers.com', secondary: 'Response within 24 hours', href: 'mailto:sales@outbackshippingcontainers.com', cta: 'Send Email' },
  { icon: MapPin, title: 'Visit Us', primary: 'Capital Heights Blvd', secondary: 'Houston, TX 77983', href: '#map', cta: 'View Map' },
  { icon: Clock, title: 'Business Hours', primary: 'Mon–Fri: 10AM–6PM', secondary: 'Sat–Sun: Closed', cta: null },
];

const SUBJECTS = [
  'General Inquiry',
  'Request a Quote',
  'Delivery Question',
  'Custom Modification',
  'Financing Question',
  'After-Sales Support',
];

const HELP_TOPICS = [
  { icon: DollarSign, label: 'Container Pricing & Quotes' },
  { icon: Truck, label: 'Delivery & Site Logistics' },
  { icon: Wrench, label: 'Custom Modifications' },
  { icon: CreditCard, label: 'Financing Options' },
  { icon: FileText, label: 'Permit Guidance' },
  { icon: Package, label: 'Product Availability' },
];

const BUSINESS_INFO = [
  { icon: Building2, label: 'Legal Entity', value: 'Outback Shipping Containers LLC' },
  { icon: MapPin, label: 'Headquarters', value: 'Capital Heights Blvd, Houston, TX 77983' },
  { icon: Phone, label: 'Phone', value: '1-800-123-4567', href: 'tel:+18001234567' },
  { icon: Mail, label: 'Email', value: 'sales@outbackshippingcontainers.com', href: 'mailto:sales@outbackshippingcontainers.com' },
  { icon: Clock, label: 'Business Hours', value: 'Mon–Fri: 10:00 AM – 6:00 PM CST' },
  { icon: Shield, label: 'License & Insurance', value: 'Fully licensed dealer · Insured for transport & liability' },
];

const POLICY_LINKS = [
  { label: 'Shipping & Delivery Policy', path: '/shipping-policy' },
  { label: 'Returns & Refund Policy', path: '/refund-policy' },
  { label: 'Payment Policy', path: '/payment-policy' },
  { label: 'Warranty Policy', path: '/warranty-policy' },
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Terms of Service', path: '/terms-of-service' },
];

const CONTACT_FAQ_SCHEMA = buildContactFAQSchema();

const LOCAL_BUSINESS_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE_URL}/contact`,
  name: 'Outback Shipping Containers LLC',
  image: HERO_BG,
  logo: `${SITE_URL}/logo.png`,
  url: `${SITE_URL}/contact`,
  telephone: '+1-800-123-4567',
  email: 'sales@outbackshippingcontainers.com',
  foundingDate: '2020',
  currenciesAccepted: 'USD',
  paymentAccepted: 'Credit Card, Bank Transfer, ACH, Check, Financing',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Capital Heights Blvd',
    addressLocality: 'Houston',
    addressRegion: 'TX',
    postalCode: '77983',
    addressCountry: 'US',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 29.7604,
    longitude: -95.3698,
  },
  hasMap: 'https://www.google.com/maps/dir/?api=1&destination=Capital+Heights+Blvd+Houston+TX+77983',
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '10:00',
    closes: '18:00',
  }],
  areaServed: { '@type': 'Country', name: 'United States' },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    reviewCount: '312',
  },
};

const CONTACT_BREADCRUMB_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE_URL}/contact` },
  ],
};

export default function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const update = (f, v) => setForm(p => ({ ...p, [f]: v }));

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const subject = params.get('subject');
    const message = params.get('message');
    if (subject || message) {
      setForm(prev => ({ ...prev, subject: subject || prev.subject, message: message || prev.message }));
    }
  }, []);

  const inputClass = "w-full h-12 px-4 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red transition-colors bg-white";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await base44.entities.ContactSubmission.create(form);
      toast({ title: 'Message sent!', description: 'We\'ll get back to you within 24 hours.' });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      toast({ title: 'Error', description: 'Could not send message. Please try again.', variant: 'destructive' });
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-outback-concrete">
      <SEO
        title="Contact Outback Shipping Containers | Houston, TX | 1-800-123-4567"
        description="Contact Outback Shipping Containers LLC for shipping container sales, delivery, custom modifications, and financing. Houston, TX headquarters. Nationwide delivery to all 50 states. Call 1-800-123-4567 or request a free quote online."
        canonical="/contact"
        keywords={['contact shipping containers', 'container dealer Houston TX', 'buy shipping containers', 'container delivery quote', 'container modifications contact', 'container financing', 'Outback Shipping Containers', 'container sales nationwide', '1-800-123-4567', 'Houston container warehouse']}
        image={HERO_BG}
        faqData={CONTACT_FAQ_SCHEMA}
        breadcrumbData={CONTACT_BREADCRUMB_SCHEMA}
        articleData={LOCAL_BUSINESS_SCHEMA}
      />

      {/* Hero */}
      <PageHero
        badge="Contact Outback Shipping Containers"
        title="Get in Touch with Our Container Experts"
        subtitle="Have questions about shipping containers, delivery, custom modifications, or financing? Our nationwide team is ready to help. Call, email, or send us a message — we respond within 24 hours."
        bgImage={HERO_BG}
      />

      {/* Quick Contact Methods */}
      <section className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CONTACT_METHODS.map((item, i) => (
              <RevealSection key={item.title} delay={Math.min(i * 0.08, 0.32)}>
                <div className="bg-outback-concrete p-6 h-full flex flex-col hover-lift">
                  <div className="w-12 h-12 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-outback-red" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-2">{item.title}</h3>
                  {item.href ? (
                    <a href={item.href} className="text-sm font-medium text-outback-charcoal hover:text-outback-red transition-colors break-words block">{item.primary}</a>
                  ) : (
                    <p className="text-sm font-medium text-outback-charcoal">{item.primary}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">{item.secondary}</p>
                  {item.cta && item.href && (
                    <a href={item.href} className="inline-flex items-center gap-1.5 mt-4 text-xs font-heading font-bold uppercase tracking-wider text-outback-red hover:gap-2.5 transition-all">
                      {item.cta} <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Form + Info */}
      <section className="py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <RevealSection x={-30} className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-8">
                <div className="mb-6">
                  <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Send a Message</span>
                  <h2 className="font-heading font-black text-xl md:text-2xl uppercase text-outback-charcoal mt-2">Request a Quote or Ask a Question</h2>
                  <p className="text-sm text-muted-foreground mt-2">Fill out the form below and our team will get back to you within 24 hours. Fields marked with * are required.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Full Name *</label>
                    <input value={form.name} onChange={e => update('name', e.target.value)} className={inputClass} required />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Email Address *</label>
                    <input type="email" value={form.email} onChange={e => update('email', e.target.value)} className={inputClass} required />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Phone Number</label>
                    <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Subject</label>
                    <div className="relative">
                      <select value={form.subject} onChange={e => update('subject', e.target.value)} className={inputClass + " appearance-none pr-10 cursor-pointer"}>
                        <option value="">Select a topic...</option>
                        {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Message *</label>
                    <textarea value={form.message} onChange={e => update('message', e.target.value)} rows={5} className="w-full px-4 py-3 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red transition-colors bg-white resize-none" required />
                  </div>
                </div>
                <button type="submit" disabled={submitting} className="w-full h-12 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none mt-6 transition-colors flex items-center justify-center gap-2">
                  {submitting ? 'Sending...' : <><MessageSquare className="w-4 h-4" /> Send Message</>}
                </button>
              </form>
            </RevealSection>

            {/* Sidebar */}
            <RevealSection x={30} delay={0.15}>
              <div className="space-y-4">
                {/* Help topics */}
                <div className="bg-white border-2 border-outback-charcoal/10 p-6">
                  <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-4">What We Can Help With</h3>
                  <div className="space-y-3">
                    {HELP_TOPICS.map(topic => (
                      <div key={topic.label} className="flex items-center gap-3">
                        <topic.icon className="w-4 h-4 text-outback-red shrink-0" strokeWidth={1.5} />
                        <span className="text-sm text-muted-foreground">{topic.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick links */}
                <div className="bg-outback-charcoal p-6">
                  <h3 className="font-heading font-bold text-sm uppercase text-[#FFD500] mb-4">Quick Links</h3>
                  <div className="space-y-2.5">
                    {[
                      { label: 'Shop Containers', to: '/shop' },
                      { label: 'Get a Delivery Quote', to: '/delivery' },
                      { label: 'Explore Financing', to: '/financing' },
                      { label: 'Custom Modifications', to: '/customization' },
                      { label: "Buyer's Guide & FAQ", to: '/faq' },
                    ].map(link => (
                      <Link key={link.to} to={link.to} className="flex items-center gap-2 text-sm text-white/80 hover:text-[#FFD500] transition-colors group">
                        <ArrowRight className="w-3.5 h-3.5 text-outback-red group-hover:gap-2 transition-all" />
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Social */}
                <div className="bg-white border-2 border-outback-charcoal/10 p-6">
                  <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-4">Follow Us</h3>
                  <SocialIcons size="md" />
                  <p className="text-xs text-muted-foreground mt-3">Stay updated on new inventory, projects, and container tips.</p>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section id="map" className="bg-white border-y-2 border-outback-charcoal/10">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <RevealSection className="text-center mb-10 max-w-2xl mx-auto">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Find Us</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Our Houston Headquarters</h2>
            <p className="text-muted-foreground mt-4 text-sm md:text-base">
              Located near the Port of Houston — one of the nation's busiest container ports — giving us direct access to premium container inventory and nationwide logistics networks.
            </p>
          </RevealSection>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
            {/* Map */}
            <RevealSection x={-20} delay={0.1} className="lg:col-span-2">
              <ContactMap />
            </RevealSection>

            {/* Details Panel */}
            <RevealSection x={20} delay={0.2}>
              <div className="bg-outback-charcoal p-6 md:p-8 h-full">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-outback-red flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-white" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-heading font-black text-sm uppercase text-[#FFD500] tracking-wider">Warehouse & HQ</h3>
                </div>

                <div className="space-y-5 text-sm">
                  <div>
                    <div className="font-mono text-[10px] text-white/40 uppercase tracking-wider mb-1">Street Address</div>
                    <p className="text-white leading-relaxed">Capital Heights Blvd<br />Houston, TX 77983<br />United States</p>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <div className="font-mono text-[10px] text-white/40 uppercase tracking-wider mb-1">Coordinates</div>
                    <p className="text-white font-mono text-xs">29.7604° N, 95.3698° W</p>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <div className="font-mono text-[10px] text-white/40 uppercase tracking-wider mb-1">Business Hours</div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-white">
                        <span>Mon – Fri</span>
                        <span className="font-mono text-xs">10:00 AM – 6:00 PM</span>
                      </div>
                      <div className="flex justify-between text-white/50">
                        <span>Sat – Sun</span>
                        <span className="font-mono text-xs">Closed</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-[#FFD500] mt-2 font-mono">All times Central (CST)</p>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <div className="font-mono text-[10px] text-white/40 uppercase tracking-wider mb-1">Port Proximity</div>
                    <p className="text-white/80 text-xs leading-relaxed">Located 15 minutes from the Port of Houston — one of America's busiest container ports — giving us first access to premium one-trip and used container inventory.</p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
                    <a href="https://www.google.com/maps/dir/?api=1&destination=Capital+Heights+Blvd+Houston+TX+77983" target="_blank" rel="noopener noreferrer" className="shine inline-flex items-center justify-center gap-2 h-11 px-5 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-xs tracking-wider transition-colors">
                      <Navigation className="w-4 h-4" /> Get Directions
                    </a>
                    <a href="tel:+18001234567" className="inline-flex items-center justify-center gap-2 h-11 px-5 border-2 border-white/20 hover:border-[#FFD500] text-white font-heading font-bold uppercase text-xs tracking-wider transition-colors">
                      <Phone className="w-4 h-4" /> Call Before Visit
                    </a>
                  </div>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* Business Information — Google Merchant Center */}
      <section className="bg-outback-concrete">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Business Information</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">About Our Company</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm md:text-base">
              Outback Shipping Containers LLC is a registered, licensed, and insured business based in Houston, Texas. We are committed to transparency and full compliance with all consumer protection policies.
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

          {/* Trust badges */}
          <RevealSection delay={0.2}>
            <div className="bg-outback-charcoal p-6 md:p-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
              {[
                { icon: Shield, label: 'Licensed & Insured' },
                { icon: BadgeCheck, label: 'BBB A+ Accredited' },
                { icon: Award, label: '5+ Years Established' },
                { icon: Building2, label: 'USA Owned & Operated' },
                { icon: CreditCard, label: 'Flexible Financing Available' },
              ].map(badge => (
                <div key={badge.label} className="flex items-center gap-2.5">
                  <badge.icon className="w-5 h-5 text-[#FFD500]" strokeWidth={1.5} />
                  <span className="font-heading font-bold text-xs uppercase tracking-wider text-white">{badge.label}</span>
                </div>
              ))}
            </div>
          </RevealSection>

          {/* Policy links */}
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

      {/* Service Areas */}
      <ContactServiceAreas />

      {/* Contact FAQ */}
      <ContactFAQ />

      {/* CTA */}
      <PageCTA
        title="Ready to Find Your Container?"
        subtitle="Browse our nationwide inventory or use our Container Finder to get matched with the perfect container for your project."
        buttons={[
          { label: 'Shop Containers', to: '/shop', icon: ArrowRight, variant: 'primary' },
          { label: "Buyer's Guide & FAQ", to: '/faq', variant: 'default' },
          { label: 'Get a Quote', to: '/contact', variant: 'yellow' },
        ]}
      />
    </div>
  );
}