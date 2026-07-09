// Resolves a pre-generated (server-side) product document URL, if present.
// Backend function `generateProductDocuments` stores URLs on product.documents.
export function getStoredDocUrl(product, key) {
  const docs = product && product.documents;
  if (!docs) return null;
  return docs[key] || null;
}

// Opens the stored PDF in a new tab when available; otherwise falls back to the
// supplied client-side generator (on-demand dynamic generation per product).
export async function downloadProductDoc(key, product, generateFn) {
  const stored = getStoredDocUrl(product, key);
  if (stored) {
    window.open(stored, '_blank');
    return;
  }
  if (typeof generateFn === 'function') {
    await generateFn();
  }
}