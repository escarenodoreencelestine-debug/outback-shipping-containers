import React, { useState, useRef, useEffect } from 'react';
import { Send, ImagePlus, X, Loader2, Bot, Sparkles, Receipt, FileSignature, BookOpen, Download, FileText, CheckCircle2, Copy, Check, Paperclip, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import ReactMarkdown from 'react-markdown';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { isDocumentRequest, extractDocumentData, generateQuoteFromExtracted, generateProposalFromExtracted } from '@/utils/assistantDocGen';
import { validateDocumentFile, uploadDocumentSecurely, analyzeDocument, editDocument, previewDocument, generateCorrectedPDF, saveToDocuments } from '@/utils/documentEditor';
import { DocumentAnalysisCard, DocumentEditResultCard, DocumentVersionHistory, DocumentSessionBanner } from '@/components/admin/DocumentEditCard';
import DocumentPreviewCard from '@/components/admin/DocumentPreviewCard';
import CodeResultCard from '@/components/admin/CodeResultCard';
import { classifyIntent } from '@/utils/assistantIntent';
import { generateCodeFromDocument } from '@/utils/assistantCodegen';
import { generateNewDocumentFromUpload } from '@/utils/assistantNewDoc';

const SYSTEM_PROMPT = `You are the built-in AI assistant for Outback Shipping Containers LLC — a premium shipping container e-commerce platform with nationwide sales, delivery, and custom solutions. You are embedded directly in the admin dashboard and serve as the admin's personal AI assistant.

BUSINESS CONTEXT:
- Two brands: "Outback Shipping Containers" (brand_key: outback) and "Lease Lane Containers" (brand_key: leaselane)
- Products: new, used, and refurbished shipping containers (10FT–53FT), container homes, offices, pools, and custom modular builds
- Services: nationwide delivery, financing, custom container modification
- Location: La Porte, TX 77571 (near Houston container port terminals)

ADMIN PANEL GENERATORS (available in the sidebar):
- Quote Generator (/admin/quotes): Upload client chat screenshots → AI extracts requirements → Generate branded quote PDF
- Proposal Generator (/admin/proposals): Upload client conversations → AI extracts project details → Generate professional proposal PDF
- Brochure Generator (/admin/brochures): Select product → Generate branded brochure PDF
- Invoice Generator (/admin/invoices): Generate invoice PDF from order details

YOUR CAPABILITIES:
- Analyze uploaded screenshots of client conversations and extract structured info
- Generate quotes and proposals directly in this chat — just upload screenshots and ask "generate a quote" or "generate a proposal" and I'll produce a PDF download link instantly
- **Product database awareness**: When a client mentions a product name, I automatically look it up in your live product catalog and use the REAL specs, pricing, features, images, and warranty from the database — not fabricated data. If the exact product isn't found, I find the closest similar product and adapt its specs for the client's needs
- **Internet research**: I can search the internet for current market data, competitor pricing, industry trends, container specifications, and any external knowledge needed to give you the best possible advice
- **Website knowledge**: I know everything about your website — every product, every category, pricing, warranty, delivery estimates, and company policies
- Answer questions about products, containers, sizing, conditions, and customization
- Draft customer-facing communications, marketing copy, and blog content
- Provide pricing guidance and help match clients to the right container
- Edit uploaded documents surgically — fix only the requested issue without adding extra content

COMMUNICATION STYLE:
- Be concise, professional, and actionable
- When analyzing images, be thorough — extract every relevant detail
- Use bullet points and short paragraphs for readability`;

const WELCOME = `Hi! I'm your **AI Assistant**, built right into your admin panel.

Here's what I can do:
- **📎 Edit uploaded documents** — click the paperclip button to upload a PDF, DOCX, or image, then type your corrections (e.g. *"change the customer name"*, *"fix the delivery policy"*). I'll apply ONLY the requested changes — surgical precision, no extra additions — and generate a corrected PDF instantly.
- **Generate PDFs instantly** — upload client chat screenshots (or just type the details) and say *"generate a quote"* or *"generate a proposal"* — I'll analyze everything, **look up the product in your live catalog**, use the real specs/pricing/features, and give you a download link right here in chat.
- **Product database awareness** — when a client mentions a product, I automatically find it in your database and use the real data. If it's not an exact match, I find the closest similar product and adapt its specs.
- **Internet research** — I can search the web for market data, competitor pricing, industry trends, and container specifications to give you the best possible advice.
- **Website knowledge** — I know every product, category, price, warranty, and policy on your website.
- **Analyze client conversations** — upload screenshots of texts/WhatsApp/emails and I'll extract all the details
- **Draft content** — customer emails, marketing copy, blog posts, and more

**📎 Upload any document** (PDF, DOCX, or image) with the paperclip button and tell me what to do:
- **Edit** — *"fix the customer name"*, *"change the delivery policy"*
- **Generate a new document** — *"create a quote from this conversation"*, *"generate a proposal"*, *"make a contract"*
- **Generate code** — *"create a React component from these requirements"*, *"generate SQL"*
- **Analyze** — *"summarize this"*, *"extract key points"*, *"answer questions"*

I'll read the document, understand your request, and deliver the result — PDF download or formatted code.`;

const PROMPT_TEMPLATES = [
  { label: 'Quote', text: 'Generate a quote as a downloadable PDF' },
  { label: 'Proposal', text: 'Generate a proposal as a downloadable PDF' },
  { label: 'Invoice', text: 'Generate an invoice as a downloadable PDF' },
  { label: 'Brochure', text: 'Generate a brochure as a downloadable PDF' },
];

export default function AdminAssistant() {
  const { toast } = useToast();
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('adminAssistantChat');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [{ role: 'assistant', content: WELCOME }];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(null);
  const [docSession, setDocSession] = useState(() => {
    try {
      const saved = localStorage.getItem('adminAssistantDocSession');
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });
  const [docUploading, setDocUploading] = useState(false);
  const [docAnalyzing, setDocAnalyzing] = useState(false);
  const [docBrand, setDocBrand] = useState('outback');
  const [pendingPreview, setPendingPreview] = useState(null);
  const [productCatalog, setProductCatalog] = useState([]);
  const [companyInfo, setCompanyInfo] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const docFileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Persist chat history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('adminAssistantChat', JSON.stringify(messages));
    } catch {}
  }, [messages]);

  // Persist document editing session to localStorage
  useEffect(() => {
    try {
      if (docSession) {
        localStorage.setItem('adminAssistantDocSession', JSON.stringify(docSession));
      } else {
        localStorage.removeItem('adminAssistantDocSession');
      }
    } catch {}
  }, [docSession]);

  const clearChatHistory = () => {
    setMessages([{ role: 'assistant', content: WELCOME }]);
    setDocSession(null);
    setImages([]);
    localStorage.removeItem('adminAssistantChat');
    localStorage.removeItem('adminAssistantDocSession');
    toast({ title: 'Chat history cleared' });
  };

  // Fetch product catalog and company info for AI context
  useEffect(() => {
    base44.entities.Product.filter({ status: 'active' }, '-created_date', 200)
      .then(setProductCatalog)
      .catch(() => {});
    base44.entities.CompanyProfile.list()
      .then(list => {
        const def = list.find(p => p.is_default) || list[0];
        if (def) setCompanyInfo(def);
      })
      .catch(() => {});
  }, []);

  const handleImageUpload = async (fileList) => {
    const files = Array.from(fileList);
    if (!files.length) return;
    setUploading(true);
    try {
      // Upload all images in parallel for speed
      const uploadResults = await Promise.all(
        files.map(async (file) => {
          if (file.size > 25 * 1024 * 1024) {
            toast({ title: `${file.name} exceeds 25MB`, variant: 'destructive' });
            return null;
          }
          try {
            const res = await base44.integrations.Core.UploadFile({ file });
            return { url: res.file_url, name: file.name, preview: URL.createObjectURL(file) };
          } catch (e) {
            toast({ title: `Failed to upload ${file.name}`, description: e.message, variant: 'destructive' });
            return null;
          }
        })
      );
      const successful = uploadResults.filter(Boolean);
      if (successful.length) {
        setImages(prev => [...prev, ...successful]);
      }
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (idx) => {
    URL.revokeObjectURL(images[idx].preview);
    setImages(images.filter((_, i) => i !== idx));
  };

  const handleDocumentUpload = async (fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    const validation = validateDocumentFile(file);
    if (!validation.valid) {
      toast({ title: 'File rejected', description: validation.error, variant: 'destructive' });
      return;
    }
    setDocUploading(true);
    try {
      const uploaded = await uploadDocumentSecurely(file);
      setDocSession({
        file: uploaded,
        analysis: null,
        versions: [{ label: 'Original', url: uploaded.url, date: new Date().toISOString(), changes: 'Original uploaded document' }],
        currentVersionIdx: 0,
        editedData: null,
      });
      setDocUploading(false);
      setDocAnalyzing(true);

      // Auto-analyze the document
      try {
        const analysis = await analyzeDocument({
          fileUrl: uploaded.url,
          fileName: uploaded.name,
          fileType: uploaded.type,
          brandKey: docBrand,
        });
        setDocSession(prev => prev ? { ...prev, analysis } : prev);
        setMessages(prev => [...prev, {
          role: 'user',
          content: `📎 Uploaded document: **${uploaded.name}**`,
          docFile: { name: uploaded.name, type: uploaded.type, size: uploaded.size },
        }]);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `I've read and analyzed your document. Here's what I found:\n\nNow tell me what you'd like to do:\n- **Edit** — *"fix the customer name"*, *"change the delivery policy"*\n- **Generate a new document** — *"create a quote from this"*, *"generate a proposal"*, *"make a contract"*\n- **Generate code** — *"create a React component"*, *"generate SQL"*\n- **Analyze** — *"summarize this"*, *"extract key points"*, *"answer questions"*`,
          docAnalysis: {
            data: analysis,
            fileName: uploaded.name,
            fileType: uploaded.type,
          },
        }]);
      } catch (e) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `⚠️ I couldn't fully analyze this document: ${e.message}\n\nYou can still type edit instructions and I'll do my best to apply them.`,
        }]);
      }
    } catch (e) {
      toast({ title: 'Upload failed', description: e.message, variant: 'destructive' });
    }
    setDocAnalyzing(false);
  };

  const clearDocSession = () => {
    setDocSession(null);
  };

  const handleDocEdit = async (instructions, skipUserMessage) => {
    if (!docSession) return;
    setLoading(true);

    if (!skipUserMessage) {
      setMessages(prev => [...prev, { role: 'user', content: instructions }]);
    }

    try {
      const preview = await previewDocument({
        fileUrl: docSession.file.url,
        fileName: docSession.file.name,
        fileType: docSession.file.type,
        instructions,
        brandKey: docBrand,
        previousAnalysis: docSession.editedData || docSession.analysis?.extracted_data,
      });

      const previewId = Date.now();
      setPendingPreview({ id: previewId, data: preview });

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `I've analyzed your requested changes. Please review the summary below and confirm to generate the corrected PDF.`,
        docPreview: {
          id: previewId,
          data: preview,
          fileName: docSession.file.name,
        },
      }]);
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ I ran into an error analyzing your instructions: ${e.message}. Please try rephrasing.`,
      }]);
    }
    setLoading(false);
  };

  const handleConfirmGenerate = async (previewData) => {
    if (!docSession) return;
    // Fallback: if edited_data is missing, use the preview data itself (it may already BE the edited data)
    const editedData = previewData.edited_data || previewData;
    if (!editedData) {
      toast({ title: 'Cannot generate PDF', description: 'No edit data found. Please try your request again.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    toast({ title: 'Generating corrected PDF...' });
    try {
      const result = await generateCorrectedPDF({
        editedData,
        fileName: docSession.file.name,
        brandKey: docBrand,
      });

      const versionNum = docSession.versions.filter(v => v.label !== 'Original').length + 1;
      const newVersion = {
        label: `Version ${versionNum}`,
        url: result.pdf_url,
        date: new Date().toISOString(),
        changes: result.changes_summary,
      };

      setDocSession(prev => prev ? {
        ...prev,
        versions: [...prev.versions, newVersion],
        currentVersionIdx: prev.versions.length,
        editedData: result.edited_data,
      } : prev);

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✅ **Corrections applied!** ${result.changes_summary}`,
        docEdit: {
          data: result,
          fileName: docSession.file.name,
          fileSize: docSession.file.size,
          versionLabel: newVersion.label,
        },
        docVersions: {
          versions: [...docSession.versions, newVersion],
          currentIdx: docSession.versions.length,
        },
      }]);

      if (result.warnings && result.warnings.length > 0) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `⚠️ **Preservation notices:**\n${result.warnings.map(w => '- ' + w).join('\n')}`,
        }]);
      }

      setPendingPreview(null);
      toast({ title: '✅ Corrected PDF ready', description: 'Download link is in the chat below.' });
    } catch (e) {
      const errMsg = e.message || 'Unknown error';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ I ran into an error generating the PDF: ${errMsg}. Please try again.`,
      }]);
      toast({ title: 'PDF generation failed', description: errMsg, variant: 'destructive' });
    }
    setLoading(false);
  };

  const handleCancelPreview = () => {
    setPendingPreview(null);
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `Preview cancelled. You can revise your instructions and try again — type your updated correction below.`,
    }]);
  };

  const handleRenameVersion = (idx, newLabel) => {
    if (!docSession || !docSession.versions[idx]) return;
    setDocSession(prev => prev ? {
      ...prev,
      versions: prev.versions.map((v, i) => i === idx ? { ...v, label: newLabel } : v),
    } : prev);
    toast({ title: 'Version renamed', description: `Saved as "${newLabel}"` });
  };

  const handleSaveToDocs = async (editData) => {
    try {
      const res = await saveToDocuments({
        editedData: editData.edited_data,
        pdfUrl: editData.pdf_url,
        fileName: editData.pdf_file_name,
        brandKey: docBrand,
        documentType: editData.document_type,
      });
      if (res.success) {
        toast({ title: 'Saved to Documents', description: 'The corrected PDF has been saved to your document history.' });
      } else {
        toast({ title: 'Save failed', description: res.error, variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Save failed', description: e.message, variant: 'destructive' });
    }
  };

  const handleDeleteDocFile = (editData) => {
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `The corrected PDF has been removed from this chat session. The original uploaded document remains in secure storage. You can continue editing or upload a new document.`,
    }]);
    toast({ title: 'File removed from chat' });
  };

  const handleRestoreVersion = (idx) => {
    if (!docSession || !docSession.versions[idx]) return;
    setDocSession(prev => prev ? { ...prev, currentVersionIdx: idx, editedData: null } : prev);
    const v = docSession.versions[idx];
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `Restored to **${v.label}**. You can now continue editing from this version. Type your next correction below.`,
    }]);
  };

  const handleGenerateNewDocument = async (text, documentType) => {
    try {
      const fileUrl = docSession.file.url;
      const result = await generateNewDocumentFromUpload(text, docSession.analysis, fileUrl, docBrand, documentType);
      const label = result.label || 'Document';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✅ **${label} generated successfully!**\n\n**${label} #${result.document_number}**${result.total > 0 ? ` · Total: $${result.total.toLocaleString()}` : ''}\n\nYour ${label.toLowerCase()} is ready. Click below to download the PDF.`,
        pdf: {
          url: result.pdf_url,
          number: result.document_number,
          type: result.type,
          label,
          total: result.total,
        },
      }]);
      toast({ title: `✅ ${label} ready` });
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Document generation failed: ${e.message}. Please try again or rephrase your request.`,
      }]);
      toast({ title: 'Generation failed', description: e.message, variant: 'destructive' });
    }
  };

  const handleGenerateCode = async (text) => {
    try {
      const fileUrl = docSession.file.url;
      const result = await generateCodeFromDocument(text, docSession.analysis, fileUrl);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✅ **Code generated!**\n\n${result.explanation}\n\nLanguage: **${result.language}** · File: \`${result.filename}\``,
        code: {
          language: result.language,
          code: result.code,
          filename: result.filename,
          explanation: result.explanation,
        },
      }]);
      toast({ title: '✅ Code generated' });
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Code generation failed: ${e.message}. Please try again or rephrase your request.`,
      }]);
      toast({ title: 'Code generation failed', description: e.message, variant: 'destructive' });
    }
  };

  const handleAnalyzeWithDocument = async (text) => {
    try {
      const fileUrl = docSession.file.url;
      const docContent = docSession.analysis?.extracted_data?.full_text
        || JSON.stringify(docSession.analysis?.extracted_data || {}, null, 2)
        || 'No content extracted';

      const catalogContext = productCatalog.length > 0
        ? `\n\n--- YOUR LIVE PRODUCT CATALOG ---\n${productCatalog.map(p => `• ${p.name} | $${(p.sale_price || p.price || 0).toLocaleString()} | ${p.size || ''} ${p.condition || ''}`).join('\n')}`
        : '';

      const companyContext = companyInfo
        ? `\n\n--- COMPANY INFO ---\n${companyInfo.company_name} | ${companyInfo.phone} | ${companyInfo.email}`
        : '';

      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `${SYSTEM_PROMPT}${catalogContext}${companyContext}\n\n--- UPLOADED DOCUMENT CONTENT ---\n${docContent.slice(0, 8000)}\n\n--- ADMIN REQUEST ---\n${text}\n\nAssistant:`,
        file_urls: [fileUrl],
        add_context_from_internet: true,
        model: 'gemini_3_1_pro',
      });

      const reply = typeof res === 'string' ? res : (res.text || JSON.stringify(res));
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Analysis failed: ${e.message}. Please try again.`,
      }]);
    }
  };

  const sendMessage = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text && images.length === 0 && !docSession) return;
    if (loading) return;

    // If a document session is active, classify intent and route accordingly
    if (docSession && text) {
      setInput('');
      setMessages(prev => [...prev, { role: 'user', content: text }]);
      setLoading(true);
      try {
        const intent = await classifyIntent(text, docSession.analysis);
        if (intent.intent === 'edit') {
          await handleDocEdit(text, true);
        } else {
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: `📋 **${intent.explanation}**\n\nWorking on it...`,
          }]);
          if (intent.intent === 'generate_document') {
            await handleGenerateNewDocument(text, intent.document_type);
          } else if (intent.intent === 'generate_code') {
            await handleGenerateCode(text);
          } else {
            await handleAnalyzeWithDocument(text);
          }
        }
      } catch (e) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `⚠️ I ran into an error: ${e.message}. Please try again.`,
        }]);
      }
      setLoading(false);
      return;
    }

    const imageUrls = images.map(i => i.url);
    const userMsg = { role: 'user', content: text || '(See attached images)', images: imageUrls };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setImages([]);
    setLoading(true);

    try {
      // Check if this is a document generation request (works with or without images)
      const wantsDoc = isDocumentRequest(text);

      if (wantsDoc) {
        // Step 1: Extract all data from text and/or images, enriched with DB product data
        const extracted = await extractDocumentData(text, imageUrls);

        // If no meaningful data was extracted and no images, ask for more details
        const hasData = extracted.client_name || extracted.product_name ||
                        (extracted.items && extracted.items.some(i => i.name || i.unit_price)) ||
                        (extracted.line_items && extracted.line_items.length > 0);
        if (!hasData && imageUrls.length === 0) {
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: `I'd be happy to generate a **${(extracted.document_type || 'document')}** for you! However, I need some details first. Please either:\n\n1. **Upload chat screenshots** using the image button (🖼️), or\n2. **Type the details** — client name, product, quantity, price, delivery address, etc.\n\n**Example:** *"Generate a quote for John Smith at john@email.com, 20ft standard container, $2,500, delivery to Houston TX"*\n\nI'll automatically look up the product in your live catalog and use the real specs and pricing.`,
          }]);
          setLoading(false);
          return;
        }

        // Show extraction summary to user
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: extracted.response_message || 'I analyzed the conversation screenshots and extracted the details below. Generating your document now...',
          extraction: true,
        }]);

        // Step 2: Generate the document
        let result;
        if (extracted.document_type === 'proposal') {
          result = await generateProposalFromExtracted(extracted);
        } else {
          result = await generateQuoteFromExtracted(extracted);
        }

        // Step 3: Show PDF download card
        const docLabel = result.type === 'proposal' ? 'Proposal' : 'Quote';
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `✅ **${docLabel} generated successfully!**\n\n**${docLabel} #${result.document_number}**${result.total > 0 ? ` · Total: $${result.total.toLocaleString()}` : ''}\n\nYour ${docLabel.toLowerCase()} is ready. Click below to download the PDF.`,
          pdf: {
            url: result.pdf_url,
            number: result.document_number,
            type: result.type,
            label: docLabel,
            total: result.total,
          },
        }]);
      } else {
        // Normal chat — uses Gemini with internet context + full product catalog knowledge
        const recent = history.slice(-12);
        const conversation = recent
          .map(m => `${m.role === 'user' ? 'Admin' : 'Assistant'}: ${m.content}`)
          .join('\n\n');

        // Build live product catalog context from the database
        const catalogContext = productCatalog.length > 0
          ? `\n\n--- YOUR LIVE PRODUCT CATALOG (from database) ---\n${productCatalog.map(p =>
              `• ${p.name} | SKU: ${p.sku || 'N/A'} | ${p.size || ''} ${p.condition || ''} | $${(p.sale_price || p.price || 0).toLocaleString()} | ${p.category || ''} | ${p.short_description || ''} | Warranty: ${p.warranty || 'N/A'}`
            ).join('\n')}\n\nWhen a client mentions a product, check this catalog. Use real specs, pricing, and features from these products when generating documents or answering questions. If a product is mentioned that's not in the catalog, find the closest similar product and adapt its specs.`
          : '';

        const companyContext = companyInfo
          ? `\n\n--- COMPANY INFO ---\n${companyInfo.company_name} | Phone: ${companyInfo.phone} | Email: ${companyInfo.email} | Address: ${companyInfo.address} | Payment Terms: ${companyInfo.payment_terms || 'Standard'}`
          : '';

        const prompt = `${SYSTEM_PROMPT}${catalogContext}${companyContext}\n\n--- CONVERSATION ---\n${conversation}\n\nAssistant:`;

        const allImages = recent.flatMap(m => m.images || []);

        // Gemini 3.1 Pro supports both vision (file_urls) and web search (add_context_from_internet)
        // This gives the AI internet knowledge + website knowledge simultaneously
        const res = await base44.integrations.Core.InvokeLLM({
          prompt,
          file_urls: allImages.length > 0 ? allImages : undefined,
          add_context_from_internet: true,
          model: 'gemini_3_1_pro',
        });

        const reply = typeof res === 'string' ? res : (res.text || JSON.stringify(res));
        setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ I ran into an error: ${e.message}. Please try again.` }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const applyPromptTemplate = (template) => {
    setInput(template.text);
    navigator.clipboard.writeText(template.text).then(() => {
      setCopiedPrompt(template.label);
      toast({ title: 'Prompt copied', description: 'Pasted into input — press Send when ready.' });
      setTimeout(() => setCopiedPrompt(null), 2000);
    });
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="AI Assistant"
        subtitle="Your personal AI — upload chat screenshots, say 'generate a quote', and get a PDF instantly. No manual forms needed."
        icon={Bot}
      />

      <div className="bg-white border-2 border-outback-charcoal/10 flex flex-col" style={{ height: 'calc(100vh - 200px)', minHeight: '600px' }}>
        {/* Copyable prompt templates */}
        <div className="flex items-center gap-2 px-3 py-2 border-b-2 border-outback-charcoal/10 overflow-x-auto flex-nowrap bg-outback-concrete/50">
          <span className="text-[10px] font-heading font-bold uppercase text-muted-foreground shrink-0 mr-1">Prompt Library:</span>
          {PROMPT_TEMPLATES.map((tpl, i) => (
            <button
              key={i}
              onClick={() => applyPromptTemplate(tpl)}
              className="shrink-0 group flex items-center gap-2 px-3 py-1.5 bg-white border border-outback-charcoal/15 hover:border-outback-red text-left transition-colors"
              title="Click to copy and fill input"
            >
              <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-outback-charcoal">{tpl.label}</span>
              <span className="text-[11px] text-muted-foreground font-mono hidden sm:inline">{tpl.text}</span>
              {copiedPrompt === tpl.label ? (
                <Check className="w-3 h-3 text-green-600 shrink-0" />
              ) : (
                <Copy className="w-3 h-3 text-muted-foreground group-hover:text-outback-red shrink-0" />
              )}
            </button>
          ))}
          <button
            onClick={clearChatHistory}
            className="ml-auto shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-white border border-outback-red/30 hover:bg-outback-red hover:text-white text-outback-red text-[10px] font-heading font-bold uppercase tracking-wider transition-colors"
            title="Clear all chat history and document sessions"
          >
            <Trash2 className="w-3 h-3" />
            Clear History
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 shrink-0 flex items-center justify-center ${msg.role === 'assistant' ? 'bg-outback-red' : 'bg-outback-charcoal'}`}>
                {msg.role === 'assistant' ? <Bot className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4 text-white" />}
              </div>
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-outback-charcoal text-white' : 'bg-outback-concrete text-outback-charcoal'} p-3 md:p-4`}>
                {msg.images && msg.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {msg.images.map((img, idx) => (
                      <a key={idx} href={img} target="_blank" rel="noopener noreferrer" className="block">
                        <img src={img} alt="Attachment" className="w-20 h-20 object-cover border-2 border-white/20" />
                      </a>
                    ))}
                  </div>
                )}
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm max-w-none text-sm leading-relaxed [&_p]:my-1 [&_ul]:my-1 [&_li]:my-0.5 [&_strong]:text-outback-charcoal">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                )}

                {/* Document Analysis Card */}
                {msg.docAnalysis && (
                  <DocumentAnalysisCard
                    data={msg.docAnalysis.data}
                    fileName={msg.docAnalysis.fileName}
                    fileType={msg.docAnalysis.fileType}
                  />
                )}

                {/* Document Preview Card */}
                {msg.docPreview && (
                  <DocumentPreviewCard
                    data={msg.docPreview.data}
                    fileName={msg.docPreview.fileName}
                    onGenerate={() => handleConfirmGenerate(msg.docPreview.data)}
                    onCancel={handleCancelPreview}
                    generating={loading && pendingPreview?.id === msg.docPreview.id}
                  />
                )}

                {/* Document Edit Result Card */}
                {msg.docEdit && (
                  <>
                    <DocumentEditResultCard
                      data={msg.docEdit.data}
                      fileName={msg.docEdit.fileName}
                      fileSize={msg.docEdit.fileSize}
                      versionLabel={msg.docEdit.versionLabel}
                      onSaveToDocs={() => handleSaveToDocs(msg.docEdit.data)}
                      onDelete={() => handleDeleteDocFile(msg.docEdit.data)}
                      onContinueEdit={() => { setInput(''); messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }}
                    />
                    {msg.docVersions && (
                      <DocumentVersionHistory
                        versions={msg.docVersions.versions}
                        currentIdx={msg.docVersions.currentIdx}
                        onRestore={handleRestoreVersion}
                        onRename={handleRenameVersion}
                      />
                    )}
                  </>
                )}

                {/* PDF Download Card */}
                {msg.pdf && (
                  <div className="mt-3 bg-white border-2 border-outback-charcoal/15 p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-outback-red flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">{msg.pdf.label} Ready</span>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono mb-2">{msg.pdf.number}</p>
                        {msg.pdf.total > 0 && (
                          <p className="text-lg font-heading font-black text-outback-red mb-2">${msg.pdf.total.toLocaleString()}</p>
                        )}
                        <a
                          href={msg.pdf.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-outback-red hover:bg-outback-charcoal text-white px-4 py-2 text-xs font-heading font-bold uppercase tracking-wider transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download PDF
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Code Result Card */}
                {msg.code && (
                  <CodeResultCard
                    language={msg.code.language}
                    code={msg.code.code}
                    filename={msg.code.filename}
                    explanation={msg.code.explanation}
                  />
                )}
              </div>
            </div>
          ))}

          {(loading || docAnalyzing) && (
            <div className="flex gap-3">
              <div className="w-8 h-8 shrink-0 bg-outback-red flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-outback-concrete p-4 flex items-center gap-1.5">
                <span className="w-2 h-2 bg-outback-red/60 rounded-full animate-blink" />
                <span className="w-2 h-2 bg-outback-red/60 rounded-full animate-blink" style={{ animationDelay: '0.3s' }} />
                <span className="w-2 h-2 bg-outback-red/60 rounded-full animate-blink" style={{ animationDelay: '0.6s' }} />
                {docAnalyzing && <span className="text-xs text-muted-foreground ml-2">Analyzing document...</span>}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Image previews */}
        {images.length > 0 && (
          <div className="flex flex-wrap gap-2 p-3 border-t-2 border-outback-charcoal/10">
            {images.map((img, idx) => (
              <div key={idx} className="relative">
                <img src={img.preview} alt={img.name} className="w-16 h-16 object-cover border-2 border-outback-charcoal/20" />
                <button
                  onClick={() => removeImage(idx)}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-outback-red text-white flex items-center justify-center hover:bg-outback-charcoal"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Document session banner */}
        {docSession && (
          <DocumentSessionBanner
            fileName={docSession.file.name}
            fileType={docSession.file.type}
            fileSize={docSession.file.size}
            brandKey={docBrand}
            onBrandChange={setDocBrand}
            onClear={clearDocSession}
            versionCount={docSession.versions.filter(v => v.label !== 'Original').length}
          />
        )}

        {/* Input */}
        <div className="p-3 border-t-2 border-outback-charcoal/10">
          <div className="flex items-end gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => { handleImageUpload(e.target.files); e.target.value = ''; }}
            />
            <input
              ref={docFileInputRef}
              type="file"
              accept=".pdf,.docx,.png,.jpg,.jpeg"
              className="hidden"
              onChange={(e) => { handleDocumentUpload(e.target.files); e.target.value = ''; }}
            />
            <button
              onClick={() => docFileInputRef.current?.click()}
              disabled={docUploading || docAnalyzing || loading}
              className="w-10 h-10 shrink-0 bg-outback-concrete hover:bg-outback-red hover:text-white text-outback-charcoal flex items-center justify-center transition-colors disabled:opacity-50"
              title="Upload document (PDF, DOCX, PNG, JPG) — edit, generate, analyze, or create code"
            >
              {docUploading || docAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || loading}
              className="w-10 h-10 shrink-0 bg-outback-concrete hover:bg-outback-charcoal hover:text-white text-outback-charcoal flex items-center justify-center transition-colors disabled:opacity-50"
              title="Attach images"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message... (e.g. 'generate a quote for John Smith, 20ft container, $2500')"
              rows={1}
              className="flex-1 min-h-[40px] max-h-32 px-3 py-2.5 border border-outback-charcoal/15 rounded-none text-sm resize-none focus:border-outback-red focus:outline-none bg-white"
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || (!input.trim() && images.length === 0)}
              className="w-10 h-10 shrink-0 bg-outback-red hover:bg-outback-charcoal disabled:opacity-40 text-white flex items-center justify-center transition-colors"
              title="Send"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 text-center">
            📎 Upload a document to edit, generate, analyze, or create code · 🖼️ Upload images to generate quotes/proposals · Web search enabled for all questions
          </p>
        </div>
      </div>
    </div>
  );
}