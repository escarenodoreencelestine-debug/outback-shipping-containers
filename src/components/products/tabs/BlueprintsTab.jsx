import React from 'react';
import { Info } from 'lucide-react';
import { getBlueprints } from '@/utils/blueprintGenerator';
import BlueprintDiagram from '@/components/products/BlueprintDiagram';

export default function BlueprintsTab({ product }) {
  const blueprints = getBlueprints(product);

  if (!blueprints || blueprints.length === 0) {
    return (
      <div className="flex items-start gap-3 bg-outback-concrete border-l-4 border-outback-charcoal/30 p-4">
        <Info className="w-5 h-5 text-outback-charcoal/50 shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          Professional architectural blueprints are not applicable for this standard shipping container. Full permit-ready drawing sets are included with our container homes, offices, and custom modular builds — explore our <a href="/shop?category=container-homes" className="text-outback-red font-medium hover:underline">Container Homes</a> or <a href="/customization" className="text-outback-red font-medium hover:underline">Customization</a> options.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">
        {product.name} includes a full set of professional, permit-ready blueprints — uniquely generated from this unit's exact dimensions and layout per IBC 2021 & ASCE 7-22. Each drawing is available to view, expand, and download as a PDF.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {blueprints.map((diagram, i) => (
          <BlueprintDiagram key={i} diagram={diagram} product={product} />
        ))}
      </div>
    </div>
  );
}