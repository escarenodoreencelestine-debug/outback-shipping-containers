import React, { useState, useRef, useEffect } from 'react';
import { Send, ImagePlus, X, Loader2, Bot, Sparkles, Receipt, FileSignature, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import ReactMarkdown from 'react-markdown';
import AdminPageHeader from '@/components/admin/AdminPageHeader';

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
- Bill of Sale: Generated automatically for completed orders

YOUR CAPABILITIES:
- Analyze uploaded screenshots of client conversations (texts, WhatsApp, emails) and extract structured info
- Help prepare information for document generation (guide admin to the right generator)
- Answer questions about products, containers, sizing, conditions, and customization options
- Draft customer-facing communications, marketing copy, and blog content
- Provide pricing guidance and help match clients to the right container
- Answer general business and operational questions

COMMUNICATION STYLE:
- Be concise, professional, and actionable
- When analyzing images, be thorough — extract every relevant detail (names, phone, email, product specs, pricing, delivery address, deadlines, special requests)
- When the admin asks to generate a document, guide them to the correct generator tool or help prepare the needed information
- Use bullet points and short paragraphs for readability
- If you don't know something specific (like exact current inventory), say so and suggest where to find it in the admin panel`;

const WELCOME = `Hi! I'm your **AI Assistant**, built right into your admin panel.

Here's what I can help you with:
- **Analyze client conversations** — upload screenshots of texts/WhatsApp/emails and I'll extract all the details
- **Document prep** — I'll help you prepare info for quotes, proposals, brochures, and invoices
- **Product & pricing guidance** — ask me about container types, sizes, conditions, and matching
- **Draft content** — customer emails, marketing copy, blog posts, and more

Upload an image or type a message below to get started.`;

const QUICK_ACTIONS = [
  { label: 'Generate Quote', icon: Receipt, href: '/admin/quotes' },
  { label: 'Generate Proposal', icon: FileSignature, href: '/admin/proposals' },
  { label: 'Generate Brochure', icon: BookOpen, href: '/admin/brochures' },
  { label: 'Analyze Client Chat', icon: Sparkles, prompt: "I want to analyze a client conversation. I'll upload screenshots — please extract all client requirements, product details, pricing discussed, delivery address, and any special requests." },
];

export default function AdminAssistant() {
  const { toast } = useToast();
  const [messages, setMessages] = useState([{ role: 'assistant', content: WELCOME }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleImageUpload = async (fileList) => {
    const files = Array.from(fileList);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        if (file.size > 25 * 1024 * 1024) {
          toast({ title: `${file.name} exceeds 25MB`, variant: 'destructive' });
          continue;
        }
        const res = await base44.integrations.Core.UploadFile({ file });
        uploaded.push({ url: res.file_url, name: file.name, preview: URL.createObjectURL(file) });
      }
      setImages(prev => [...prev, ...uploaded]);
    } catch (e) {
      toast({ title: 'Upload failed', description: e.message, variant: 'destructive' });
    }
    setUploading(false);
  };

  const removeImage = (idx) => {
    URL.revokeObjectURL(images[idx].preview);
    setImages(images.filter((_, i) => i !== idx));
  };

  const sendMessage = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text && images.length === 0) return;
    if (loading) return;

    const userMsg = { role: 'user', content: text || '(See attached images)', images: images.map(i => i.url) };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setImages([]);
    setLoading(true);

    try {
      const recent = history.slice(-12);
      const conversation = recent
        .map(m => `${m.role === 'user' ? 'Admin' : 'Assistant'}: ${m.content}`)
        .join('\n\n');

      const prompt = `${SYSTEM_PROMPT}\n\n--- CONVERSATION ---\n${conversation}\n\nAssistant:`;

      const allImages = recent.flatMap(m => m.images || []);
      const res = await base44.integrations.Core.InvokeLLM({
        prompt,
        file_urls: allImages.length > 0 ? allImages : undefined,
      });

      const reply = typeof res === 'string' ? res : (res.text || JSON.stringify(res));
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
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

  const startQuickAction = (action) => {
    if (action.href) return;
    if (action.prompt) sendMessage(action.prompt);
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="AI Assistant"
        subtitle="Your personal AI — analyze client conversations, prep documents, answer questions, and draft content."
        icon={Bot}
      />

      <div className="bg-white border-2 border-outback-charcoal/10 flex flex-col" style={{ height: 'calc(100vh - 280px)', minHeight: '500px' }}>
        {/* Quick actions bar */}
        <div className="flex items-center gap-2 p-3 border-b-2 border-outback-charcoal/10 overflow-x-auto flex-nowrap">
          <span className="text-[10px] font-heading font-bold uppercase text-muted-foreground shrink-0 mr-1">Quick Actions:</span>
          {QUICK_ACTIONS.map((action, i) => {
            const content = (
              <span className="flex items-center gap-1.5">
                <action.icon className="w-3 h-3" />
                {action.label}
              </span>
            );
            return action.href ? (
              <Link
                key={i}
                to={action.href}
                className="shrink-0 px-3 py-1.5 bg-outback-concrete hover:bg-outback-red hover:text-white text-outback-charcoal text-[10px] font-heading font-bold uppercase tracking-wider transition-colors"
              >
                {content}
              </Link>
            ) : (
              <button
                key={i}
                onClick={() => startQuickAction(action)}
                disabled={loading}
                className="shrink-0 px-3 py-1.5 bg-outback-concrete hover:bg-outback-red hover:text-white text-outback-charcoal text-[10px] font-heading font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
              >
                {content}
              </button>
            );
          })}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 shrink-0 flex items-center justify-center ${msg.role === 'assistant' ? 'bg-outback-red' : 'bg-outback-charcoal'}`}>
                {msg.role === 'assistant' ? <Bot className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4 text-white" />}
              </div>
              <div className={`max-w-[80%] ${msg.role === 'user' ? 'bg-outback-charcoal text-white' : 'bg-outback-concrete text-outback-charcoal'} p-3 md:p-4`}>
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
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 shrink-0 bg-outback-red flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-outback-concrete p-4 flex items-center gap-1.5">
                <span className="w-2 h-2 bg-outback-red/60 rounded-full animate-blink" />
                <span className="w-2 h-2 bg-outback-red/60 rounded-full animate-blink" style={{ animationDelay: '0.3s' }} />
                <span className="w-2 h-2 bg-outback-red/60 rounded-full animate-blink" style={{ animationDelay: '0.6s' }} />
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
              placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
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
            AI Assistant uses your conversation history for context. Images are uploaded securely for analysis.
          </p>
        </div>
      </div>
    </div>
  );
}