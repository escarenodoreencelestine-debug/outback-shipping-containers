import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Shield, Users, Target, Heart, Truck, Package, Wrench,
  BadgeCheck, Building2, MapPin, Clock, Phone, Mail, CreditCard,
  Award, Leaf, FileText, Check, ShieldCheck, HardHat, Search,
} from 'lucide-react';
import PageHero from '@/components/shared/PageHero';
import ImageTextSection from '@/components/shared/ImageTextSection';
import FeatureGrid from '@/components/shared/FeatureGrid';
import StatsStrip from '@/components/shared/StatsStrip';
import ProcessSteps from '@/components/shared/ProcessSteps';
import CompanyTimeline from '@/components/shared/CompanyTimeline';
import PageCTA from '@/components/shared/PageCTA';
import RevealSection from '@/components/RevealSection';
import SEO from '@/components/SEO';

const PORT_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/902b8b6c4_generated_image.png';
const TRUCK_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/c466e75b1_generated_image.png';
const INSPECTION_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/1667b97ce_generated_image.png';
const FABRICATION_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7d4df6cca_generated_image.png';
const HERO_BG = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png';

const STATS = [
  { icon: Package, value: '5,000+', label: 'Containers Delivered' },
  { icon: MapPin, value: '50', label: 'States Served' },
  { icon: Award, value: '5+', label: 'Years in Business' },
  { icon: Heart, value: '98%', label: 'Customer Satisfaction' },
];

const MILESTONES = [
  { year: '2020', title: 'Founded in Houston', desc: 'Outback Shipping Containers launches near the Port of Houston with a mission to make quality containers accessible to everyone, everywhere in the United States.' },
  { year: '2021', title: 'Nationwide Delivery Network', desc: 'Expanded door-to-door delivery to all 50 states with a dedicated tilt-bed and crane logistics fleet and a team of route coordinators.' },
  { year: '2022', title: 'Custom Modification Division', desc: 'Opened an in-house fabrication shop for roll-up doors, windows, insulation, electrical, and complete architectural build-outs.' },
  { year: '2023', title: '5,000 Containers Delivered', desc: 'Crossed 5,000 containers delivered to homeowners, contractors, businesses, and government agencies across the country.' },
  { year: '2024', title: 'Specialty Inventory at Scale', desc: 'Added refrigerated reefers, open-top, flat-rack, and high-cube units in volume, plus a one-trip import program for premium condition stock.' },
  { year: '2025', title: 'Enterprise & Government Programs', desc: 'Selected for commercial, agricultural, and government container programs — trusted for scale, compliance, and reliability.' },
];

const WORKFLOW = [
  { icon: Search, title: 'Source & Select', desc: 'We source premium containers directly from major shipping lines and port import programs before they reach the secondary market.' },
  { icon: ShieldCheck, title: 'Inspect & Grade', desc: 'Every unit passes a documented multi-point inspection and is certified wind & watertight before it is ever listed for sale.' },
  { icon: FileText, title: 'Quote & Customize', desc: 'Receive a transparent, all-in quote including delivery and any modifications — no hidden fees, no surprise charges.' },
  { icon: Truck, title: 'Deliver & Place', desc: 'Tilt-bed or crane delivery places your container exactly where you need it, with permits and route planning handled for you.' },
];

const SAFETY = [
  { icon: Shield, title: 'Safety-First Operations', desc: 'OSHA-aligned protocols across our storage yards, fabrication shop, and delivery fleet — safety is built into every step.' },
  { icon: BadgeCheck, title: 'IICL Inspection Grading', desc: 'Containers inspected and graded to International Institute of Container Lessors standards with written condition reports.' },
  { icon: Award, title: 'Documented QA Process', desc: 'A multi-point quality checklist is recorded for each unit before release, so you know exactly what you are buying.' },
  { icon: Truck, title: 'DOT-Compliant Transport', desc: 'Permitted, insured loads meeting federal and state transportation regulations on every nationwide delivery.' },
  { icon: HardHat, title: 'Certified Fabricators', desc: 'AWS-certified welders and trained modification specialists handle every cut, weld, and finish to professional standards.' },
  { icon: Leaf, title: 'ISPM-15 Compliance', desc: 'Heat-treated, pest-certified timber flooring on all international units, fully compliant with ISPM-15 standards.' },
];

const SERVICES = [
  { icon: Package, title: 'Container Sales', desc: 'New one-trip, used, and refurbished containers in 10ft to 40ft sizes — including high cube, refrigerated, open-top, double door, and flat rack varieties.' },
  { icon: Truck, title: 'Nationwide Delivery', desc: 'Door-to-door delivery to all 50 states with tilt-bed trailers, crane service, and on-site placement included in your quote.' },
  { icon: Wrench, title: 'Custom Modifications', desc: 'Roll-up doors, windows, insulation, electrical, plumbing, HVAC, and complete architectural build-outs by our in-house fabrication team.' },
  { icon: CreditCard, title: 'Flexible Financing', desc: 'Competitive financing options for qualified buyers on container homes and custom build projects with transparent, upfront terms.' },
];

const TRUST = [
  { icon: Shield, title: 'Licensed & Insured', desc: 'Fully licensed and insured container dealer operating in compliance with all state and federal regulations.' },
  { icon: BadgeCheck, title: 'Wind & Watertight Guarantee', desc: 'Every container is inspected, graded, and certified wind and watertight before it leaves our yard — guaranteed in writing.' },
  { icon: Award, title: 'BBB Accredited', desc: 'Accredited business with the Better Business Bureau, maintaining an A+ rating through honest, transparent practices.' },
  { icon: FileText, title: 'Transparent Pricing', desc: 'Honest, upfront pricing with accurate condition reports. No hidden fees, no surprise charges, ever.' },
  { icon: Users, title: 'Expert Support', desc: 'Our team brings decades of combined experience in logistics, construction, modification, and customer service.' },
  { icon: Building2, title: 'USA Owned & Operated', desc: 'Proudly American-owned and operated, headquartered in Houston, Texas since 2020.' },
  { icon: Leaf, title: 'Sustainable Practices', desc: 'Repurposing shipping containers reduces industrial waste and creates sustainable building and storage solutions.' },
  { icon: Target, title: 'On-Time Delivery', desc: 'Reliable nationwide logistics network ensuring your container arrives when promised, every single time.' },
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

export default function About() {
  return (
    <div className="bg-outback-concrete">
      <SEO
        title="About Outback Shipping Containers | Nationwide Container Supplier"
        description="Outback Shipping Containers LLC is a Houston-based nationwide supplier of new, used, and custom-modified shipping containers. Learn how we source, inspect, modify, and deliver containers to all 50 states."
        canonical="/about"
        image={HERO_BG}
        type="website"
        keywords={['about outback shipping containers', 'nationwide container supplier', 'houston shipping container company', 'custom container modifications', 'container delivery all 50 states']}
      />

      {/* Hero */}
      <PageHero
        badge="About Outback Shipping Containers"
        title="Built on Strength. Delivered with Trust."
        subtitle="Outback Shipping Containers LLC is a leading nationwide supplier of new, used, and custom-modified shipping containers — serving homeowners, contractors, businesses, and government agencies across all 50 states with quality products, honest pricing, and reliable delivery."
        bgImage={HERO_BG}
      />

      {/* Stats */}
      <StatsStrip stats={STATS} dark={false} />

      {/* Company Story — Port of Houston logistics */}
      <ImageTextSection
        image={PORT_IMAGE}
        imageAlt="Port of Houston with gantry cranes loading shipping containers and trucks preparing for nationwide delivery"
        badge="Our Story"
        title="From Houston Docks to Nationwide Doorsteps"
        paragraphs={[
          'Founded in Houston, Texas in 2020, Outback Shipping Containers began with a simple mission: make quality shipping containers accessible to everyone, everywhere in the United States. Located minutes from the Port of Houston — one of the busiest container ports in the nation — we built direct relationships with shipping lines, importers, and logistics providers to source premium containers at competitive prices before they ever reach the secondary market.',
          'What started as a small yard operation has grown into a nationwide container supplier serving homeowners, contractors, businesses, and government agencies across all 50 states. Our team of container specialists brings decades of combined experience in logistics, construction, modification, and customer service — ensuring every project, large or small, is handled with expertise and care.',
          'Today, we carry one of the largest container inventories in the country, offering everything from standard 10ft storage units to 40ft high-cube containers, refrigerated reefers, open-top units, and flat racks. Every container is inspected, graded, and certified wind & watertight before it reaches your property — backed by our written quality guarantee.',
        ]}
        bullets={[
          'Direct sourcing from shipping lines and Port of Houston import programs',
          'In-house fabrication team for full custom build-outs',
          'One of the largest container inventories in the country',
          'Nationwide logistics network covering all 50 states',
        ]}
      />

      {/* Company Growth Timeline */}
      <CompanyTimeline
        badge="Our Journey"
        title="From Local Yard to National Supplier"
        subtitle="Five years of disciplined growth, expanding capabilities, and an unwavering focus on quality and trust."
        milestones={MILESTONES}
        dark
      />

      {/* Sourcing & Quality Inspection */}
      <ImageTextSection
        image={INSPECTION_IMAGE}
        imageAlt="Shipping container quality inspection — specialist checking doors and seals in a container depot yard"
        badge="How We Source"
        title="Direct Sourcing & Quality Inspection"
        paragraphs={[
          'We source our containers directly from major shipping lines, port import programs, and one-trip international arrivals — securing premium units before they reach the secondary market. This direct pipeline means better condition, better pricing, and consistent availability across every size and type, from standard dry vans to reefers and specialty containers.',
          'Every container passes a documented multi-point inspection before it is listed for sale. Our specialists check doors, seals, flooring, structural integrity, and weatherproofing, then grade each unit and certify it wind & watertight in writing — so you know exactly what you are buying before it ever leaves our yard.',
        ]}
        bullets={[
          'Direct sourcing from shipping lines and port import programs',
          'Multi-point inspection: doors, seals, flooring, structure, weatherproofing',
          'IICL-aligned grading with written condition reports',
          'Wind & watertight certification guaranteed in writing',
        ]}
      />

      {/* Modification & Fabrication */}
      <ImageTextSection
        image={FABRICATION_IMAGE}
        imageAlt="Custom shipping container modification — fabricator plasma-cutting a doorway opening in a steel container"
        badge="Modification Capabilities"
        title="In-House Fabrication & Custom Builds"
        paragraphs={[
          'Our in-house fabrication team turns standard containers into purpose-built spaces — from insulated offices and climate-controlled storage to full container homes, workshops, and specialty commercial builds. Roll-up doors, windows, insulation, electrical, plumbing, and HVAC are all handled under one roof, eliminating the delays and coordination headaches of multiple contractors.',
          'AWS-certified welders and trained specialists handle every cut, weld, and finish to professional standards. Whether you need a single roll-up door or a complete architectural build-out, we manage the entire process from design and engineering through final inspection and delivery.',
        ]}
        bullets={[
          'Roll-up doors, windows, partitions, and custom cutouts',
          'Insulation, electrical, plumbing, and HVAC installation',
          'AWS-certified welders and trained fabrication specialists',
          'Complete architectural build-outs for homes and offices',
        ]}
        reverse
        dark
      />

      {/* Delivery & Logistics — authentic truck photography */}
      <ImageTextSection
        image={TRUCK_IMAGE}
        imageAlt="Tilt-bed delivery truck lowering a shipping container onto a residential driveway"
        badge="Nationwide Logistics"
        title="Delivery to All 50 States"
        paragraphs={[
          'Our nationwide logistics network ensures your container arrives safely and on time, wherever you are. We coordinate tilt-bed trailers, crane service, and specialized transport to handle even the most challenging delivery locations — from tight residential driveways to remote commercial job sites.',
          'Every delivery quote includes site placement, so your container is positioned exactly where you need it. Our experienced drivers and logistics coordinators handle permits, route planning, and scheduling to make the process seamless from order to placement.',
        ]}
        bullets={[
          'Tilt-bed and crane delivery for precise site placement',
          'Permit coordination and route planning included',
          'Real-time delivery updates and scheduling',
          'Experienced drivers trained for residential and commercial sites',
        ]}
        reverse
      />

      {/* Core Services */}
      <FeatureGrid
        badge="What We Do"
        title="Our Core Services"
        subtitle="From a single storage container to a complete custom build-out, we handle every aspect of your container project under one roof."
        features={SERVICES}
        dark
        cols={4}
      />

      {/* Delivery Workflow */}
      <ProcessSteps
        badge="How It Works"
        title="From Order to Placement"
        subtitle="A simple, transparent process designed to get the right container to your site — on time and exactly where you need it."
        steps={WORKFLOW}
      />

      {/* Trust & Why Choose Us */}
      <FeatureGrid
        badge="Why Choose Us"
        title="The Outback Guarantee"
        subtitle="We earn our customers' trust through transparency, quality, and accountability — on every container, every delivery, every project."
        features={TRUST}
        cols={4}
      />

      {/* Safety & Quality Standards */}
      <FeatureGrid
        badge="Safety & Standards"
        title="Built to Professional Standards"
        subtitle="Every container, modification, and delivery meets documented safety and quality standards — because trust is engineered, not assumed."
        features={SAFETY}
        dark
        cols={3}
      />

      {/* Business Information — Google Merchant Center */}
      <section className="bg-white border-y-2 border-outback-charcoal/10">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Business Information</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Who We Are</h2>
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
                { icon: Leaf, label: 'Eco-Friendly Practices' },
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
        title="Ready to Find Your Container?"
        subtitle="Browse our nationwide inventory or contact our team for a free, no-obligation consultation and custom quote tailored to your project."
        buttons={[
          { label: 'Shop Containers', to: '/shop', icon: ArrowRight, variant: 'primary' },
          { label: 'Get a Free Quote', to: '/contact', variant: 'default' },
          { label: 'Container Finder', to: '/', variant: 'yellow' },
        ]}
      />
    </div>
  );
}