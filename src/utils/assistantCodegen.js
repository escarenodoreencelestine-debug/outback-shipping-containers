import { base44 } from '@/api/base44Client';

const CODEGEN_PROMPT = `You are an expert software engineer. The admin has uploaded a document and wants you to generate code based on its contents and their instructions.

The uploaded document may be a transcript, requirements document, specification, proposal, or any other file. Read it carefully and generate clean, production-ready code that fulfills the user's request.

RULES:
- Generate complete, working code — no placeholders or TODOs
- Follow best practices for the requested language/framework
- Include helpful comments where appropriate
- If the user asks for a specific framework or pattern, use it
- If the document contains data (e.g. product specs, form fields), use that data in the code
- Return a single code file (if multiple files are needed, combine them with clear section separators)
- Choose an appropriate filename with the correct file extension for the language

Return the code, the language, a suggested filename, and a brief explanation of what you generated.`;

const CODEGEN_SCHEMA = {
  type: 'object',
  properties: {
    language: { type: 'string' },
    filename: { type: 'string' },
    code: { type: 'string' },
    explanation: { type: 'string' },
  },
  required: ['code', 'language', 'filename', 'explanation'],
};

export async function generateCodeFromDocument(userMessage, docAnalysis, fileUrl) {
  const docContent = docAnalysis?.extracted_data?.full_text
    || JSON.stringify(docAnalysis?.extracted_data || {}, null, 2)
    || 'No content extracted';

  const prompt = `${CODEGEN_PROMPT}\n\nUPLOADED DOCUMENT CONTENT:\n${docContent.slice(0, 8000)}\n\nUSER INSTRUCTION:\n${userMessage}`;

  const res = await base44.integrations.Core.InvokeLLM({
    prompt,
    file_urls: fileUrl ? [fileUrl] : undefined,
    model: 'claude_sonnet_4_6',
    response_json_schema: CODEGEN_SCHEMA,
  });

  if (res && res.response && typeof res.response === 'object' && res.response.code) {
    return res.response;
  }
  return res;
}

const MIME_TYPES = {
  html: 'text/html',
  css: 'text/css',
  javascript: 'text/javascript',
  react: 'text/jsx',
  sql: 'application/sql',
  python: 'text/x-python',
  nodejs: 'text/javascript',
  other: 'text/plain',
};

const EXTENSIONS = {
  html: '.html',
  css: '.css',
  javascript: '.js',
  react: '.jsx',
  sql: '.sql',
  python: '.py',
  nodejs: '.js',
  other: '.txt',
};

export function downloadCodeFile(code, filename, language) {
  let fn = filename || 'generated-code';
  if (!fn.includes('.')) {
    fn += EXTENSIONS[language] || '.txt';
  }
  const mime = MIME_TYPES[language] || 'text/plain';
  const blob = new Blob([code], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fn;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}