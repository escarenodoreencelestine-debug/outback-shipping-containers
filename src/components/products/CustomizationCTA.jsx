import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, ArrowRight, FileText } from 'lucide-react';

export default function CustomizationCTA({ productName = '' }) {
  return (
    <div className="bg-outback-charcoal border-2 border-outback-charcoal overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red" />
      <div className="p-5 md:p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="w-12 h-12 bg-outback-red flex items-center justify-center shrink-0">
            <Wrench className="w-6 h-6 text-white" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h3 className="font-heading font-black text-base md:text-lg uppercase text-white tracking-wide">
              Need a Custom Modification?
            </h3>
            <p className="text-white/60 text-sm mt-1 leading-relaxed">
              Add roll-up doors, windows, insulation, electrical, plumbing, or request a full custom build-out. Our in-house fabrication team delivers your exact specifications — nationwide.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <Link
              to="/customization"
              className="bg-[#FFD500] hover:bg-yellow-400 text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider px-5 h-11 flex items-center justify-center gap-2 transition-colors shine"
            >
              Explore Options <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={`/contact?subject=Custom Quote Request - ${encodeURIComponent(productName)}`}
              className="border-2 border-white/20 hover:border-[#FFD500] text-white font-heading font-bold uppercase text-xs tracking-wider px-5 h-11 flex items-center justify-center gap-2 transition-colors"
            >
              <FileText className="w-4 h-4" /> Get a Quote
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}