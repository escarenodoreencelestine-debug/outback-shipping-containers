import { getContainerSpecs } from '@/utils/containerSpecs';
import { getProductKind } from '@/utils/productIntelligence';
import {
  floorPlan, electricalLayout, plumbingLayout, structuralDiagram,
  foundationPlan, elevationViews, crossSection,
} from './blueprint/diagrams';

/* ============================================================
   MAIN EXPORT — assembles the full permit-ready drawing set
   ============================================================ */

export function getBlueprints(product) {
  const specs = getContainerSpecs(product);
  const dims = specs.dimensions;
  const kind = getProductKind(product);
  const list = [];

  if (kind === 'home' || kind === 'office' || kind === 'custom') {
    const total = 7;
    list.push(floorPlan(product, dims, 1, total));
    list.push(electricalLayout(product, dims, 2, total));
    list.push(plumbingLayout(product, dims, 3, total));
    list.push(structuralDiagram(product, dims, 4, total));
    list.push(foundationPlan(product, dims, 5, total));
    list.push(elevationViews(product, dims, 6, total));
    list.push(crossSection(product, dims, 7, total));
  } else if (kind === 'pool') {
    const total = 5;
    list.push(floorPlan(product, dims, 1, total));
    list.push(plumbingLayout(product, dims, 2, total));
    list.push(structuralDiagram(product, dims, 3, total));
    list.push(foundationPlan(product, dims, 4, total));
    list.push(elevationViews(product, dims, 5, total));
  } else {
    const total = 5;
    list.push(floorPlan(product, dims, 1, total));
    list.push(structuralDiagram(product, dims, 2, total));
    list.push(foundationPlan(product, dims, 3, total));
    list.push(elevationViews(product, dims, 4, total));
    list.push(crossSection(product, dims, 5, total));
  }
  return list;
}