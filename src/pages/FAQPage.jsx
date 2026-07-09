import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Search, Phone, Mail, Building2, MapPin, Clock, Shield,
  FileText, BadgeCheck, Award, CreditCard, Package, Ruler, Heart,
} from 'lucide-react';
import { motion } from 'framer-motion';
import RevealSection from '@/components/RevealSection';
import PageHero from '@/components/shared/PageHero';
import StatsStrip from '@/components/shared/StatsStrip';
import PageCTA from '@/components/shared/PageCTA';
import SizeGuide from '@/components/buyers-guide/SizeGuide';
import ConditionGuide from '@/components/buyers-guide/ConditionGuide';
import TypeGuide from '@/components/buyers-guide/TypeGuide';
import DeliveryGuide from '@/components/buyers-guide/DeliveryGuide';
import FinancingGuide from '@/components/buyers-guide/FinancingGuide';
import PermitGuide from '@/components/buyers-guide/PermitGuide';
import CommonMistakesGuide from '@/components/buyers-guide/CommonMistakesGuide';
import WhyChooseOutback from '@/components/buyers-guide/WhyChooseOutback';
import HowToChoose from '@/components/buyers-guide/HowToChoose';
import RelatedContent from '@/components/buyers-guide/RelatedContent';
import SEO from '@/components/SEO';
import { SITE_URL } from '@/components/SEO';

const HERO_BG = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png';

const STATS = [
  { icon: Package, value: '5,000+', label: 'Containers Delivered' },
  { icon: MapPin, value: '50', label: 'States Served' },
  { icon: Award, value: '5+', label: 'Years in Business' },
  { icon: Heart, value: '98%', label: 'Customer Satisfaction' },
];

const QUICK_NAV = [
  { label: 'Why Us', href: '#why-us' },
  { label: 'How to Choose', href: '#how-to-choose' },
  { label: 'Sizes & Dimensions', href: '#sizes' },
  { label: 'Conditions', href: '#conditions' },
  { label: 'Container Types', href: '#types' },
  { label: 'Delivery', href: '#delivery' },
  { label: 'Financing', href: '#financing' },
  { label: 'Permits', href: '#permits' },
  { label: 'Common Mistakes', href: '#mistakes' },
  { label: 'FAQ', href: '#faq' },
];

const DEFAULT_FAQS = [
  // General
  { question: 'What is a shipping container and what can it be used for?', answer: 'A shipping container is a standardized steel box originally designed for transporting cargo by ship, truck, and train. Beyond freight, containers are incredibly versatile — used for on-site storage, container homes, offices, workshops, swimming pools, retail pop-ups, emergency shelters, and more. Their durable corten steel construction makes them weatherproof, secure, and stackable, opening endless possibilities for both residential and commercial applications.', category: 'General' },
  { question: 'How long do shipping containers last?', answer: 'With proper maintenance, a shipping container can last 25+ years. New (one-trip) containers offer the longest lifespan, while used containers typically have 15-20 years of remaining service life. Containers are built from corrosion-resistant corten steel and designed to withstand harsh ocean conditions. Regular maintenance — treating surface rust, ensuring proper drainage, and elevating off ground contact — extends the lifespan significantly.', category: 'General' },
  { question: 'Are shipping containers weatherproof and secure?', answer: 'Yes. All our containers are certified wind and watertight (WWT), meaning they keep out rain, snow, wind, and pests. Containers feature heavy-duty marine plywood floors, secure locking door hardware, and rodent-proof seals. For added security, we offer lock boxes and high-security hasps. Whether you\'re storing equipment, building a home, or creating a workspace, your container will protect your belongings in any climate.', category: 'General' },
  { question: 'Do I need a permit for a shipping container?', answer: 'Permit requirements vary by location, zoning, and intended use. Most areas allow containers for temporary storage without permits, but permanent placements — especially for container homes or offices — typically require permits. We recommend checking with your local zoning and building department. Our team can provide specification sheets, engineering documents, and site plans to support your permit application.', category: 'General' },

  // Products & Sizing
  { question: 'What sizes do shipping containers come in?', answer: 'We carry 10ft, 20ft, 40ft, 45ft, and 53ft containers in various configurations. The most popular sizes are 20ft and 40ft. Standard containers are 8\'6" tall, while High Cube containers are 9\'6" tall for extra headroom. Each size is available in multiple conditions (new, used, refurbished) and types (standard, high cube, reefer, open top, flat rack, and more). See our Sizes & Dimensions guide above for complete specifications.', category: 'Products' },
  { question: 'What is the difference between Standard and High Cube containers?', answer: 'Standard containers are 8\'6" tall externally (approximately 7\'10" internally), while High Cube containers are 9\'6" tall externally (approximately 8\'10" internally). That extra foot of height makes High Cubes ideal for container homes, offices, workshops, and any application where people will spend time inside. High Cubes are also preferred for tall cargo and storage of oversized items.', category: 'Products' },
  { question: 'What condition are your used containers in?', answer: 'All our used containers are thoroughly inspected, graded, and certified wind and watertight (WWT). They have functioning doors, intact floors, and no structural holes. Used containers may show cosmetic wear like surface rust, dents, or faded paint — but they are fully functional and weatherproof. We provide detailed photos and condition reports for every unit so you know exactly what you\'re getting.', category: 'Products' },
  { question: 'What types of containers do you sell?', answer: 'We carry every type of shipping container: Standard Dry Van, High Cube, Refrigerated (Reefer), Open Top, Flat Rack, Open Side, Double Door, plus custom-modified Container Homes, Container Offices, and Container Pools. See our Container Types guide above for detailed descriptions of each type and their ideal applications.', category: 'Products' },
  { question: 'How much does a shipping container cost?', answer: 'Pricing depends on size, condition, type, and location. Used 20ft containers typically start around $1,500-$3,000, while new 40ft high cubes can range from $3,500-$6,000+. Custom modifications, delivery distance, and market conditions all affect final price. For an accurate quote, contact us at 1-800-123-4567 or request a quote through our website. We offer transparent, upfront pricing with no hidden fees.', category: 'Products' },

  // Delivery
  { question: 'How long does delivery take?', answer: 'Delivery typically takes 5-10 business days total: 1-3 business days handling time plus 4-7 business days transit time. We serve all 50 states with our nationwide logistics network. A delivery specialist will contact you to coordinate timing and confirm site requirements. Remote locations may require additional transit time.', category: 'Delivery' },
  { question: 'How do I prepare my site for container delivery?', answer: 'Your site needs a level surface, at least 12 feet of width access, 75 feet of straight approach for the delivery truck, and no overhead obstructions like power lines or tree branches. The ground should be firm enough to support a truck and the container. Our team walks you through specific requirements during scheduling. See our Delivery & Site Preparation guide above for the full checklist.', category: 'Delivery' },
  { question: 'Do you deliver to all 50 states?', answer: 'Yes! We deliver to all 50 states through our nationwide logistics network. We coordinate tilt-bed trailers, crane service, and specialized transport to handle even the most challenging delivery locations — from tight residential driveways to remote commercial job sites. Every delivery quote includes site placement, so your container is positioned exactly where you need it.', category: 'Delivery' },
  { question: 'What delivery methods are available?', answer: 'We offer tilt-bed delivery (container slides off, no crane needed — ideal for residential), flatbed with crane service (for tight spaces or elevated placement), and step-deck trailers (for high cube containers needing extra clearance). The best method depends on your site access and container size. Our logistics team determines the optimal delivery method for your location.', category: 'Delivery' },

  // Financing
  { question: 'Do you offer financing for shipping containers?', answer: 'Yes! We offer flexible financing options through our lending partners with repayment terms from 12 to 84 months. You can apply online in minutes with no impact to your credit score. Financing is available for qualified buyers on container homes and custom build projects. Visit our Financing page or call 1-800-123-4567 to learn more and apply.', category: 'Financing' },
  { question: 'What payment methods do you accept?', answer: 'We accept credit cards, bank transfers, ACH payments, checks, and financing. For large orders or custom projects, we can arrange payment plans and milestone-based payments. All transactions are secure and transparent — no hidden fees or surprise charges. Contact our team to discuss the best payment option for your purchase.', category: 'Financing' },
  { question: 'Can I get a discount for multiple containers?', answer: 'Yes, we offer volume discounts for bulk orders. If you\'re purchasing multiple containers — whether for a storage facility, construction project, or container community — contact us directly for customized pricing. The more containers you order, the better the per-unit price and the more efficient the delivery logistics.', category: 'Financing' },

  // Customization
  { question: 'Can I customize my shipping container?', answer: 'Absolutely. Our in-house fabrication team offers a full range of modifications: roll-up doors, windows, insulation, electrical, plumbing, HVAC, partition walls, painting, flooring, and complete architectural build-outs. Whether you need a simple storage upgrade or a full container home conversion, we handle it all. Visit our Customization page to explore the possibilities.', category: 'Customization' },
  { question: 'Can shipping containers be converted into homes?', answer: 'Yes — container homes are one of our most popular custom projects. We convert standard and high cube containers into beautiful, functional living spaces with windows, insulation, electrical, plumbing, kitchens, bathrooms, and finishes. Container homes are sustainable, affordable, and faster to build than traditional construction. Single-container studios to multi-container family homes are all possible.', category: 'Customization' },
  { question: 'Do you offer insulation and electrical for containers?', answer: 'Yes. We offer spray foam insulation, panel insulation, full electrical wiring (outlets, lighting, switches), plumbing, HVAC, and data/low-voltage systems. These modifications are essential for container offices, homes, and workshops where climate control and power are needed. All work is done by licensed professionals and meets local building codes.', category: 'Customization' },

  // Policies
  { question: 'What is your return policy?', answer: 'If your container doesn\'t match the described condition, contact us within 48 hours of delivery for a full resolution — including replacement or refund. We stand behind every container we sell with our written quality guarantee. See our Returns & Refund Policy page for complete details.', category: 'Policies' },
  { question: 'Do shipping containers come with a warranty?', answer: 'New (one-trip) containers include a manufacturer warranty. Used containers are sold with our written quality guarantee — if the container doesn\'t match the described condition, we make it right within 48 hours of delivery. Refurbished containers include our restoration guarantee. See our Warranty Policy page for full details.', category: 'Policies' },
  { question: 'Are you a licensed and insured business?', answer: 'Yes. Outback Shipping Containers LLC is a fully licensed and insured container dealer operating in compliance with all state and federal regulations. We are insured for transport and liability, BBB accredited with an A+ rating, and proudly American-owned and operated, headquartered in Houston, Texas since 2020.', category: 'Policies' },
  { question: 'What happens if my container arrives damaged?', answer: 'Every container is inspected and certified before it leaves our yard. In the rare event your container arrives with damage not present in the condition report, contact us within 48 hours of delivery. We will arrange for repair, replacement, or refund at no cost to you. Your satisfaction is guaranteed.', category: 'Policies' },
];

const BUSINESS_INFO = [
  { icon: Building2, label: 'Legal Entity', value: 'Outback Shipping Containers LLC' },
  { icon: MapPin, label: 'Headquarters', value: 'Capital Heights Blvd, Houston, TX 77983' },
  { icon: Phone, label: 'Phone', value: '1-800-123-4567' },
  { icon: Mail, label: 'Email', value: 'sales@outbackshippingcontainers.com' },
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

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: DEFAULT_FAQS.map(f => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
};

const BREADCRUMB_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: "Buyer's Guide & FAQ", item: `${SITE_URL}/faq` },
  ],
};

export default function FAQPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    base44.entities.FAQ.list('sort_order', 100)
      .then(data => setFaqs(data.length > 0 ? data : DEFAULT_FAQS))
      .catch(() => setFaqs(DEFAULT_FAQS))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ['All', ...new Set(faqs.map(f => f.category).filter(Boolean))],
    [faqs]
  );

  const filtered = useMemo(() => {
    let result = activeCategory === 'All' ? faqs : faqs.filter(f => f.category === activeCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(f =>
        f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
      );
    }
    return result;
  }, [faqs, activeCategory, searchQuery]);

  return (
    <div className="bg-outback-concrete">
      <SEO
        title="Shipping Container Buyer's Guide & FAQ | Outback Shipping Containers"
        description="Complete shipping container buyer's guide and FAQ — sizes, conditions, new vs used, high cube vs standard, delivery, site prep, container home financing, permits, common mistakes, and expert answers. Houston TX, nationwide delivery."
        canonical="/faq"
        keywords={['shipping container buyer guide', 'container sizes explained', 'new vs used containers', 'high cube vs standard', 'container condition grades', 'container delivery process', 'site preparation container', 'container home financing', 'container permits', 'shipping container FAQ', 'buy shipping containers', 'container buying tips']}
        image={HERO_BG}
        faqData={FAQ_SCHEMA}
        breadcrumbData={BREADCRUMB_SCHEMA}
      />

      {/* Hero */}
      <PageHero
        badge="Buyer's Guide & FAQ"
        title="The Complete Shipping Container Buyer's Guide"
        subtitle="Everything you need to know before buying a shipping container — sizes, conditions, types, delivery, financing, permits, and expert answers to the most common questions. Designed to help you make an informed, confident purchase."
        bgImage={HERO_BG}
      />

      {/* Stats */}
      <StatsStrip stats={STATS} dark={false} />

      {/* Quick Navigation */}
      <section className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider shrink-0">Jump to:</span>
            {QUICK_NAV.map(item => (
              <a
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 text-xs font-heading font-bold uppercase tracking-wider text-outback-charcoal bg-outback-concrete hover:bg-outback-red hover:text-white transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <WhyChooseOutback />

      {/* How to Choose */}
      <HowToChoose />

      {/* Guide Sections */}
      <SizeGuide />
      <ConditionGuide />
      <TypeGuide />
      <DeliveryGuide />
      <FinancingGuide />
      <PermitGuide />
      <CommonMistakesGuide />

      {/* FAQ Section */}
      <section className="bg-outback-concrete py-16 md:py-24" id="faq">
        <div className="max-w-4xl mx-auto px-4">
          <RevealSection className="text-center mb-10">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Frequently Asked Questions</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Got Questions? We've Got Answers</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm md:text-base">
              Browse our comprehensive FAQ by category or search for specific topics. Can't find your answer? Our team is one call away.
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
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-outback-charcoal/20 border-t-outback-red rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 bg-white">
              <p className="text-muted-foreground text-sm">No questions match your search. Try a different term or <Link to="/contact" className="text-outback-red font-medium hover:underline">contact us</Link> directly.</p>
            </div>
          ) : (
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
          )}

          {/* Contact prompt */}
          <RevealSection className="text-center mt-10">
            <div className="bg-white border-2 border-outback-charcoal/10 p-8">
              <h3 className="font-heading font-bold text-lg uppercase text-outback-charcoal mb-2">Still Have Questions?</h3>
              <p className="text-muted-foreground text-sm mb-5">Our container experts are ready to help. Reach out anytime — we respond fast.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a href="tel:+18001234567" className="inline-flex items-center gap-2 h-11 px-6 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
                  <Phone className="w-4 h-4" /> 1-800-123-4567
                </a>
                <Link to="/contact" className="inline-flex items-center gap-2 h-11 px-6 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
                  Contact Us <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Business Information — Google Merchant Center */}
      <section className="bg-white border-y-2 border-outback-charcoal/10">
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
                <div className="bg-outback-concrete p-6 h-full flex items-start gap-4">
                  <div className="w-11 h-11 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center shrink-0">
                    <info.icon className="w-5 h-5 text-outback-red" strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-xs text-muted-foreground uppercase tracking-wider mb-1">{info.label}</div>
                    <div className="font-heading font-bold text-sm text-outback-charcoal break-words">{info.value}</div>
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
                  <Link
                    key={policy.path}
                    to={policy.path}
                    className="flex items-center gap-1.5 text-sm font-medium text-outback-charcoal hover:text-outback-red transition-colors"
                  >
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
        title="Ready to Buy Your Container?"
        subtitle="Browse our nationwide inventory or contact our team for a free, no-obligation consultation and custom quote tailored to your project."
        buttons={[
          { label: 'Shop Containers', to: '/shop', icon: ArrowRight, variant: 'primary' },
          { label: 'Get a Free Quote', to: '/contact', variant: 'default' },
          { label: 'Explore Financing', to: '/financing', variant: 'yellow' },
        ]}
      />

      {/* Related Blog Posts & Products */}
      <RelatedContent />
    </div>
  );
}