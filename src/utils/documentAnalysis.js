/* === Shared AI analysis schemas & prompts for Proposal and Invoice generators ===
   Reuses the same vision-LLM pattern as quoteAnalysis.js — upload client chat
   screenshots, AI extracts structured data, auto-fills the document form. */

/* ───────── PROPOSAL ANALYSIS ───────── */
export const PROPOSAL_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    client_info: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        company: { type: 'string' },
        address: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' }
      }
    },
    product_info: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        size: { type: 'string' },
        category: { type: 'string' },
        condition: { type: 'string' }
      }
    },
    project_summary: { type: 'string' },
    features: { type: 'array', items: { type: 'string' } },
    delivery: {
      type: 'object',
      properties: {
        address: { type: 'string' },
        included: { type: 'boolean' },
        notes: { type: 'string' }
      }
    },
    scope_of_work: { type: 'string' },
    line_items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          amount: { type: 'number' }
        }
      }
    },
    total: { type: 'number' },
    special_instructions: { type: 'string' },
    summary: { type: 'string' }
  }
};

export function buildProposalAnalysisPrompt(product, company) {
  return `You are an expert sales assistant analyzing client conversation screenshots for ${company?.company_name || 'a shipping container company'}.

You are given screenshots, images, or PDFs of conversations between a sales representative and a client. Your task is to carefully read and understand the FULL conversation context, then extract structured information to prepare a professional project proposal.

CRITICAL RULES:
1. Extract the client's name, company (if any), delivery address, email, and phone from the conversation.
2. Identify the product being discussed and its specifications (size, category, condition).
3. Write a concise project_summary (2-4 sentences) describing what the client wants and the project scope.
4. List ALL features, customizations, and included items discussed as an array of descriptive strings. Be specific (e.g., "3x 72-inch French patio doors", "Closed-cell spray foam insulation R21").
5. Extract delivery details: the delivery address, whether delivery is included in the proposal, and any delivery notes.
6. Write a scope_of_work paragraph describing the fabrication, customization, delivery, and installation process.
7. If specific pricing was discussed, list line_items with names and amounts. If no pricing was discussed, leave line_items empty and set total to 0.
8. NEVER fabricate specifications, prices, certifications, warranties, or delivery timelines not mentioned in the conversation.
9. If information is not in the conversation, use empty string "" or empty array [].

SELECTED PRODUCT INFORMATION (from the website catalog):
- Name: ${product?.name || 'N/A'}
- SKU: ${product?.sku || 'N/A'}
- Category: ${product?.category || 'N/A'}
- Size: ${product?.size || 'N/A'}
- Condition: ${product?.condition || 'N/A'}
- Base Price: $${product?.sale_price || product?.price || 'N/A'}
- Standard Features: ${JSON.stringify(product?.features || [])}
- Specifications: ${JSON.stringify(product?.specifications || {})}
- Applications: ${JSON.stringify(product?.applications || [])}

Use the product information above to enrich the features list and project summary, but prioritize what the client specifically discussed in the conversation. Provide your analysis as structured JSON.`;
}

/* ───────── INVOICE ANALYSIS ───────── */
export const INVOICE_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    client_info: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        address: { type: 'string' }
      }
    },
    line_items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          quantity: { type: 'number' },
          price: { type: 'number' }
        }
      }
    },
    shipping_cost: { type: 'number' },
    tax: { type: 'number' },
    total: { type: 'number' },
    notes: { type: 'string' },
    summary: { type: 'string' }
  }
};

export function buildInvoiceAnalysisPrompt(product, company) {
  return `You are an expert sales assistant analyzing client conversation screenshots for ${company?.company_name || 'a shipping container company'}.

You are given screenshots, images, or PDFs of conversations between a sales representative and a client. Your task is to carefully read and understand the FULL conversation context, then extract structured information to prepare an invoice (bill).

CRITICAL RULES:
1. Extract the client's name, email, phone, and address from the conversation.
2. Identify all line items discussed — each with a descriptive name, quantity, and unit price. If the client discussed a specific product, include it as a line item.
3. Extract shipping_cost, tax, and total if mentioned. If not mentioned, set them to 0.
4. Extract any notes about payment terms, delivery, or special conditions.
5. NEVER fabricate prices, quantities, or terms not discussed in the conversation.
6. If a price was not explicitly discussed, use the product's base price as the line item price.
7. If information is not in the conversation, use empty string "" or 0.

SELECTED PRODUCT INFORMATION (from the website catalog):
- Name: ${product?.name || 'N/A'}
- SKU: ${product?.sku || 'N/A'}
- Category: ${product?.category || 'N/A'}
- Size: ${product?.size || 'N/A'}
- Condition: ${product?.condition || 'N/A'}
- Base Price: $${product?.sale_price || product?.price || 'N/A'}

Use the product information to fill line item details when the client discussed this product. Provide your analysis as structured JSON.`;
}