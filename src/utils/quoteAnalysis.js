export const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    client_info: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        address: { type: 'string' },
        zip_code: { type: 'string' }
      }
    },
    confidence: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        address: { type: 'string' },
        zip_code: { type: 'string' }
      }
    },
    product_request: {
      type: 'object',
      properties: {
        product_requested: { type: 'string' },
        quantity: { type: 'string' },
        size: { type: 'string' },
        condition: { type: 'string' },
        color: { type: 'string' }
      }
    },
    comparison: {
      type: 'object',
      properties: {
        already_included: { type: 'array', items: { type: 'string' } },
        requested_additions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              feature: { type: 'string' },
              category: { type: 'string' },
              estimated_cost: { type: 'number' },
              notes: { type: 'string' }
            }
          }
        },
        requested_changes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              feature: { type: 'string' },
              change_from: { type: 'string' },
              change_to: { type: 'string' },
              estimated_cost: { type: 'number' },
              notes: { type: 'string' }
            }
          }
        },
        unconfirmed: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              feature: { type: 'string' },
              reason: { type: 'string' }
            }
          }
        },
        conflicts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              feature: { type: 'string' },
              conflict: { type: 'string' }
            }
          }
        }
      }
    },
    delivery_requirements: { type: 'string' },
    installation_requirements: { type: 'string' },
    financing_questions: { type: 'string' },
    deadline: { type: 'string' },
    special_instructions: { type: 'string' },
    agreed_pricing: { type: 'string' },
    discounts_mentioned: { type: 'string' },
    summary: { type: 'string' }
  }
};

export function buildAnalysisPrompt(product, company) {
  return `You are an expert sales assistant analyzing client conversation screenshots for ${company?.company_name || 'a shipping container company'}.

You are given screenshots, images, or PDFs of conversations between a sales representative and a client. Your task is to carefully read and understand the FULL conversation context, then extract structured information.

CRITICAL RULES:
1. Distinguish between:
   - A feature the client is ASKING ABOUT (unclear, not confirmed)
   - A feature the client CONFIRMED they want (confirmed)
   - A feature already included in the product (already_included)
   - A feature that requires an additional charge (requested_additions with estimated_cost > 0)
   - A feature that was discussed but DECLINED (do not include in additions)
2. Do NOT treat every mentioned feature as an approved customization.
3. Mark confidence levels: "confirmed" (explicitly stated), "likely" (strongly implied), "unclear" (mentioned but uncertain), "missing" (not mentioned).
4. NEVER fabricate product specifications, prices, certifications, warranties, engineering claims, permit approvals, or delivery timelines.
5. If information is not in the conversation, use empty string "" and mark confidence as "missing".
6. For estimated costs, only provide a number if a price was explicitly discussed; otherwise use 0.
7. Do not invent DNV, CSC, engineering approvals, permit approvals, stamped drawings, or manufacturer documentation.

SELECTED PRODUCT INFORMATION:
- Name: ${product?.name || 'N/A'}
- SKU: ${product?.sku || 'N/A'}
- Category: ${product?.category || 'N/A'}
- Size: ${product?.size || 'N/A'}
- Condition: ${product?.condition || 'N/A'}
- Base Price: $${product?.sale_price || product?.price || 'N/A'}
- Standard Features: ${JSON.stringify(product?.features || [])}
- Specifications: ${JSON.stringify(product?.specifications || {})}
- Dimensions: ${JSON.stringify(product?.dimensions || {})}
- Applications: ${JSON.stringify(product?.applications || [])}
- Warranty: ${product?.warranty || 'N/A'}

Compare the client's requests with the product's standard features. Categorize each request:
- already_included: Client-requested features that are already in the product's standard features (no extra charge)
- requested_additions: Features the client wants that are NOT standard (may have additional cost)
- requested_changes: Features where the client wants to modify or replace the standard configuration
- unconfirmed: Items discussed but not clearly approved by the client (explain why in "reason")
- conflicts: Requests that conflict with product specifications or need clarification (explain in "conflict")

Provide your analysis as structured JSON.`;
}