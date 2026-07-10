import { base44 } from '@/api/base44Client';

const INTENT_PROMPT = `You are an intent classifier for an AI assistant. The admin has uploaded a document (which has been analyzed) and is now giving instructions. Classify what they want to do with the document.

DOCUMENT ANALYSIS SUMMARY:
{ANALYSIS_SUMMARY}

USER INSTRUCTION: "{USER_MESSAGE}"

Classify the user's intent into exactly one category:

1. "edit" — The user wants to MODIFY or FIX the uploaded document itself. They want changes applied to the existing document while preserving its layout. Keywords: fix, change, update, correct, edit, modify, replace. Examples: "fix the customer name", "change the delivery policy", "update the pricing", "correct the address".

2. "generate_document" — The user wants to CREATE A NEW document based on information found in the uploaded file. The uploaded file is a SOURCE of information (conversation transcript, email thread, requirements doc), NOT the document to be edited. Keywords: generate, create, make, build, produce + document type. Examples: "generate a quote from this conversation", "create a proposal", "make an invoice", "create a contract", "generate a work order", "create a report", "make a brochure".

3. "generate_code" — The user wants to generate CODE from the document's contents. Keywords: code, function, component, script, HTML, CSS, JavaScript, React, SQL, Python, API, program, algorithm. Examples: "create a React component from these requirements", "generate SQL from this spec", "write HTML based on this", "create an API integration".

4. "analyze" — The user wants to SUMMARIZE, EXTRACT DATA, ANSWER QUESTIONS, COMPARE, or REASON about the document. Examples: "summarize this", "what are the key points", "extract all email addresses", "compare this with standard terms", "answer questions about this".

For "generate_document", set document_type to: quote, proposal, invoice, brochure, contract, work_order, report, spec_sheet, bill_of_sale, or other.
For "generate_code", set code_language to: html, css, javascript, react, sql, python, nodejs, or other.
Always provide a brief explanation of what you'll do.`;

const INTENT_SCHEMA = {
  type: 'object',
  properties: {
    intent: { type: 'string', enum: ['edit', 'generate_document', 'generate_code', 'analyze'] },
    document_type: { type: 'string', enum: ['quote', 'proposal', 'invoice', 'brochure', 'contract', 'work_order', 'report', 'spec_sheet', 'bill_of_sale', 'other'] },
    code_language: { type: 'string', enum: ['html', 'css', 'javascript', 'react', 'sql', 'python', 'nodejs', 'other'] },
    explanation: { type: 'string' },
  },
  required: ['intent', 'explanation'],
};

export async function classifyIntent(userMessage, docAnalysis) {
  let analysisSummary = 'No document analysis available.';
  if (docAnalysis) {
    const ed = docAnalysis.extracted_data || {};
    analysisSummary = [
      `Document type: ${docAnalysis.document_type || 'unknown'}`,
      `Content summary: ${docAnalysis.content_summary || 'N/A'}`,
      `Detected company: ${docAnalysis.detected_company || 'N/A'}`,
      `Client: ${ed.client_name || 'N/A'}`,
      `Line items: ${(ed.items || []).length}`,
      `Total: ${ed.total != null ? '$' + ed.total : 'N/A'}`,
      `Full text excerpt: ${(ed.full_text || '').slice(0, 600)}`,
    ].join('\n');
  }

  const prompt = INTENT_PROMPT
    .replace('{ANALYSIS_SUMMARY}', analysisSummary)
    .replace('{USER_MESSAGE}', userMessage);

  const res = await base44.integrations.Core.InvokeLLM({
    prompt,
    model: 'claude_sonnet_4_6',
    response_json_schema: INTENT_SCHEMA,
  });

  if (res && res.response && typeof res.response === 'object' && res.response.intent) {
    return res.response;
  }
  return res;
}