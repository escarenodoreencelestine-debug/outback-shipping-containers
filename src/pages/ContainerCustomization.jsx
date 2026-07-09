import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, RotateCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHero from '@/components/shared/PageHero';
import PageCTA from '@/components/shared/PageCTA';
import RevealSection from '@/components/RevealSection';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useToast } from '@/components/ui/use-toast';
import { base44 } from '@/api/base44Client';
import CategorySelect from '@/components/customization/CategorySelect';
import OptionPanel from '@/components/customization/OptionPanel';
import PricePanel from '@/components/customization/PricePanel';
import ConfigActions from '@/components/customization/ConfigActions';
import QuoteRequestModal from '@/components/customization/QuoteRequestModal';
import Container3DPreview from '@/components/customization/Container3DPreview';
import {
  CATEGORIES, CATEGORY_OPTIONS, DEFAULT_CONFIGS, calculateConfigPrice,
  buildSpecLines, generateRefNumber,
} from '@/utils/configuratorData';
import { generateSpecSheet, generateBrochure } from '@/utils/configuratorPdf';

const HERO_BG = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7bedb2958_generated_3de7fbe4.png';

const CUSTOM_FAQS = [
  { q: 'How does the configurator estimate pricing?', a: 'The configurator provides a close estimate based on standard modification pricing for each category. Your final quote may vary based on delivery distance, site conditions, material availability, and custom requirements.' },
  { q: 'What is the Specification Sheet?', a: 'When you finish configuring, the system generates a branded PDF Specification Sheet unique to your design — including all selections, dimensions, estimated cost, and build timeline. Download it and attach it to your quote request so our team receives your exact configuration.' },
  { q: 'How long does a custom build take?', a: 'Shipping containers take 1–2 weeks, offices 3–5 weeks, pools 4–6 weeks, and container homes 6–8 weeks depending on complexity. Delivery times vary by location.' },
  { q: 'Can I save my configuration and return later?', a: 'Yes. Use "Save Configuration" to store your design. Your configuration reference number lets our team retrieve your exact build at any time.' },
  { q: 'Do you provide engineering documentation?', a: 'Yes. All custom projects include professional engineering documentation, floor plans, and specification sheets for permitting and records.' },
];

export default function ContainerCustomization() {
  const { toast } = useToast();
  const [step, setStep] = useState('category');
  const [category, setCategory] = useState(null);
  const [config, setConfig] = useState({});
  const [refNumber, setRefNumber] = useState('');
  const [quoteOpen, setQuoteOpen] = useState(false);
  const captureRef = useRef(null);

  const FINDER_TO_CONFIG = { shipping: 'container', home: 'home', office: 'office', pool: 'pool' };
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat && FINDER_TO_CONFIG[cat] && !category) selectCategory(FINDER_TO_CONFIG[cat]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectCategory = (catId) => {
    setCategory(catId);
    setConfig(DEFAULT_CONFIGS[catId]);
    setRefNumber(generateRefNumber(catId));
    setStep('configure');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateConfig = (key, value) => {
    const groups = CATEGORY_OPTIONS[category] || [];
    const group = groups.find(g => g.id === key);
    if (group && group.type === 'multi') {
      setConfig(prev => {
        const arr = prev[key] || [];
        return { ...prev, [key]: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value] };
      });
    } else {
      setConfig(prev => ({ ...prev, [key]: value }));
    }
  };

  const getDocData = () => {
    const cat = CATEGORIES.find(c => c.id === category);
    const priceData = calculateConfigPrice(category, config);
    const specLines = buildSpecLines(category, config, priceData).map(l => l.label === 'Configuration Reference' ? { ...l, value: refNumber } : l);
    const previewDataUrl = captureRef.current ? captureRef.current() : null;
    return { category: cat.id, categoryLabel: cat.label, config, priceData, specLines, refNumber, previewDataUrl };
  };

  const handleSpecSheet = () => { generateSpecSheet(getDocData()); toast({ title: 'Specification Sheet downloaded' }); };
  const handleBrochure = () => { generateBrochure(getDocData()); toast({ title: 'Brochure downloaded' }); };

  const handleEmail = async () => {
    const email = window.prompt('Enter your email to receive your design:');
    if (!email) return;
    const data = getDocData();
    const summary = data.specLines.map(l => `${l.label}: ${l.value}`).join('\n');
    try {
      await base44.integrations.Core.SendEmail({
        to: email,
        subject: `Your Container Design — ${data.refNumber}`,
        body: `Thank you for designing with Outback Shipping Containers!\n\nConfiguration Reference: ${data.refNumber}\nCategory: ${data.categoryLabel}\nEstimated Total: $${data.priceData.total.toLocaleString()}\n\n${summary}\n\nPlease download your full Specification Sheet and Brochure from the configurator page. An Outback specialist will follow up with an official quotation.`,
      });
      toast({ title: 'Design emailed to you!' });
    } catch {
      toast({ title: 'Email failed to send', variant: 'destructive' });
    }
  };

  const handleSave = () => {
    try {
      localStorage.setItem('osc_saved_config', JSON.stringify({ category, config, refNumber, savedAt: Date.now() }));
      toast({ title: 'Configuration saved', description: `Ref: ${refNumber}` });
    } catch {
      toast({ title: 'Save failed', variant: 'destructive' });
    }
  };

  const handleNewDesign = () => {
    setStep('category');
    setCategory(null);
    setConfig({});
    setQuoteOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cat = category ? CATEGORIES.find(c => c.id === category) : null;

  return (
    <div className="bg-outback-concrete">
      <PageHero
        badge="Premium Container Configurator"
        title="Design Your Custom Container"
        subtitle="Configure a shipping container, home, office, or pool in real time. Select your options, watch the 3D model update instantly, and generate a branded Specification Sheet and Brochure for your exact design."
        bgImage={HERO_BG}
      />

      <AnimatePresence mode="wait">
        {step === 'category' ? (
          <motion.div key="category" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <CategorySelect onSelect={selectCategory} />
          </motion.div>
        ) : (
          <motion.div key="configure" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="bg-white border-b-2 border-outback-charcoal/10">
              <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
                <button onClick={handleNewDesign} className="flex items-center gap-2 text-xs font-heading font-bold uppercase tracking-wider text-muted-foreground hover:text-outback-red transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Change Category
                </button>
                <div className="flex items-center gap-3">
                  <span className="font-heading font-black text-sm md:text-base uppercase text-outback-charcoal">{cat?.label}</span>
                  <span className="font-mono text-[10px] text-outback-red font-bold bg-outback-red/5 px-2 py-1 border border-outback-red/20">{refNumber}</span>
                </div>
              </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
                <div className="lg:col-span-4 order-3 lg:order-1">
                  <OptionPanel category={category} config={config} updateConfig={updateConfig} />
                </div>
                <div className="lg:col-span-5 order-1 lg:order-2">
                  <Container3DPreview category={category} config={config} captureRef={captureRef} />
                  <div className="mt-3 bg-outback-concrete border-2 border-outback-charcoal/10 p-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
                    <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <RotateCw className="w-3 h-3 text-outback-red" /> Live Preview Updates With Every Selection
                    </span>
                  </div>
                </div>
                <div className="lg:col-span-3 order-2 lg:order-3">
                  <div className="lg:sticky lg:top-28">
                    <PricePanel category={category} config={config} onRequestQuote={() => setQuoteOpen(true)} />
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <ConfigActions
                  onSpecSheet={handleSpecSheet}
                  onBrochure={handleBrochure}
                  onEmail={handleEmail}
                  onSave={handleSave}
                  onNewDesign={handleNewDesign}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAQ */}
      <section className="bg-white border-t-2 border-outback-charcoal/10 py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4">
          <RevealSection className="text-center mb-12">
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Configurator Questions</span>
            <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">How the Configurator Works</h2>
          </RevealSection>
          <Accordion type="single" collapsible className="space-y-3">
            {CUSTOM_FAQS.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border-b-0 bg-outback-concrete border-2 border-outback-charcoal/10 px-6">
                <AccordionTrigger className="hover:no-underline text-left font-heading font-bold text-sm text-outback-charcoal py-5">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <PageCTA
        title="Ready to Bring Your Design to Life?"
        subtitle="Request a quote with your configuration reference, or browse our nationwide inventory of ready-to-ship containers."
        buttons={[
          { to: '/shop', label: 'Browse Inventory', variant: 'primary' },
          { to: '/contact', label: 'Talk to a Specialist', variant: 'yellow' },
        ]}
      />

      <QuoteRequestModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        category={category}
        config={config}
        refNumber={refNumber}
      />
    </div>
  );
}