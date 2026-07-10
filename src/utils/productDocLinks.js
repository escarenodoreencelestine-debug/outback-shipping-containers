import { triggerFileDownload } from '@/utils/fileDownload';

// Maps document keys to filename labels so every downloaded PDF has a clean,
// descriptive .pdf filename regardless of source.
const LABELS = {
  'spec-sheet': 'SpecSheet',
  'brochure': 'Brochure',
  'warranty': 'Warranty',
  'certification': 'Certification',
  'inspection': 'Inspection',
  'maintenance': 'Maintenance',
  'site-prep': 'SitePrep',
  'datasheet': 'Datasheet',
  'delivery': 'Delivery',
  'structural': 'Structural',
  'utility': 'Utility',
  'floor-plan': 'FloorPlan',
  'plumbing': 'Plumbing',
  'electrical': 'Electrical',
  'pool-installation': 'PoolInstall',
  'office-layout': 'OfficeLayout',
  'bill-of-sale': 'BillOfSale',
  'stamped-plans': 'StampedPlans',
  'blueprint': 'Blueprint',
};

// Resolves a pre-generated (server-side) product document URL, if present.
// Backend function `generateProductDocuments` stores URLs on product.documents.
export function getStoredDocUrl(product, key) {
  const docs = product && product.documents;
  if (!docs) return null;
  return docs[key] || null;
}

function refOf(product) {
  return (product && (product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : null))) || 'DOC';
}

function filenameFor(key, product) {
  const label = LABELS[key] || 'Document';
  return `OSC-${label}-${refOf(product)}.pdf`;
}

// Saves the stored PDF to disk when available; otherwise falls back to the
// supplied client-side generator (on-demand dynamic generation per product,
// which calls doc.save() and triggers its own .pdf download).
export async function downloadProductDoc(key, product, generateFn) {
  const stored = getStoredDocUrl(product, key);
  if (stored) {
    await triggerFileDownload(stored, filenameFor(key, product));
    return;
  }
  if (typeof generateFn === 'function') {
    await generateFn();
  }
}