import React from 'react';
import { HardHat, Building2, Wrench, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const SECTIONS = [
  {
    icon: HardHat,
    title: 'Site Preparation',
    color: 'text-outback-red',
    tips: [
      'Clear and level the delivery area — remove rocks, vegetation, and debris extending at least 5 ft around the container footprint.',
      'Ensure a minimum 12 ft wide access path for the tilt-bed or roll-off delivery truck, with adequate overhead clearance (no low power lines or tree branches).',
      'Prepare a flat, compacted surface before delivery. An unlevel site causes door misalignment, structural stress, and water pooling.',
      'Plan drainage away from the container — grade the surrounding soil at a 1/4" per foot slope to prevent water accumulation under the unit.',
      'For multi-container setups, mark exact placement locations with stakes and string lines to ensure precise positioning during delivery.',
    ],
  },
  {
    icon: Building2,
    title: 'Foundation Requirements',
    color: 'text-blue-700',
    tips: [
      'Concrete pad: 6" reinforced slab (f\'c=3000 PSI) with #4 rebar @ 12" O.C. each way — ideal for permanent installations and habitable structures.',
      'Gravel bed: 6" compacted 3/4" minus crushed stone over geotextile fabric — cost-effective for storage containers and temporary placements.',
      'Concrete pier blocks or railroad ties at each corner casting — minimum 2000 PSF soil bearing capacity required.',
      'Install 5/8" anchor bolts embedded 7" into concrete at all eight ISO 1161 corner castings for wind/seismic resistance in permanent installations.',
      'Use a 6mil polyethylene vapor barrier under the slab to prevent ground moisture from corroding the container floor from below.',
      'For high-cube containers (9\'6" height), verify overhead clearance on the delivery route and at the final placement site.',
    ],
  },
  {
    icon: Wrench,
    title: 'Steel & Container Maintenance',
    color: 'text-outback-red',
    tips: [
      'Inspect the container exterior annually for rust, dents, and paint damage — pay special attention to corner castings, door frames, and weld seams.',
      'Touch up scratches and bare metal immediately with rust-inhibiting primer and matching industrial enamel paint to prevent corrosion spread.',
      'For Corten (weathering) steel containers, allow the protective patina to form naturally — do not paint unless required by local ordinance or aesthetic preference.',
      'Lubricate door hinges, locking bar cams, and cam keepers every 6 months with a silicone-based or lithium grease for smooth door operation.',
      'Check and replace door weatherproofing seals (gaskets) when they show cracking, compression set, or water intrusion — maintain a weathertight seal.',
      'Keep the roof free of debris, standing water, and snow accumulation — inspect corrugated roof panels for dents that could create water pooling.',
      'Ensure floor cross-members remain dry and ventilated — check for signs of wood rot in the 28mm marine plywood floor, especially in humid climates.',
      'Repaint painted containers every 5–7 years with industrial-grade polyurethane or epoxy coating systems for maximum service life.',
    ],
  },
];

export default function ConstructionGuideSection({ product }) {
  return (
    <div className="max-w-7xl mx-auto px-4 pb-12">
      <div className="bg-white border-2 border-outback-charcoal/10 overflow-hidden">
        {/* Header */}
        <div className="bg-outback-charcoal px-6 py-6 md:px-8 md:py-8">
          <div className="flex items-center gap-3 mb-2">
            <HardHat className="w-6 h-6 text-[#FFD500]" />
            <h2 className="font-heading font-black text-xl md:text-2xl uppercase text-white tracking-tight">
              Construction Guide
            </h2>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed max-w-3xl">
            Essential tips for preparing your site, installing a proper foundation, and maintaining your{' '}
            <span className="text-white font-medium">{product.name}</span> for decades of reliable service.
            Following these guidelines ensures your container remains level, weathertight, and structurally sound.
          </p>
        </div>

        {/* Guide sections */}
        <div className="divide-y-2 divide-outback-charcoal/10">
          {SECTIONS.map((section, idx) => {
            const Icon = section.icon;
            return (
              <div key={idx} className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 bg-outback-concrete flex items-center justify-center shrink-0">
                    <Icon className={`w-5 h-5 ${section.color}`} />
                  </div>
                  <h3 className="font-heading font-bold text-lg uppercase text-outback-charcoal tracking-tight">
                    {section.title}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 md:pl-13">
                  {section.tips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground leading-relaxed">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA footer */}
        <div className="bg-outback-concrete px-6 py-5 md:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="font-heading font-bold text-sm uppercase text-outback-charcoal">
              Need help with site prep or delivery?
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Our team provides nationwide delivery and site consultation for every container purchase.
            </p>
          </div>
          <Link
            to="/contact"
            className="h-10 px-5 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-colors press shrink-0"
          >
            Contact Our Team
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}