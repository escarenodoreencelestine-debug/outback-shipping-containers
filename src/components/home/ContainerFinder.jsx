import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import {
  ArrowRight, ArrowLeft, Search, Check, RefreshCw, Loader2, User, Mail, Phone,
  Zap, Sparkles,
} from 'lucide-react';
import { CATEGORIES, QUESTION_SETS } from '@/components/home/finderData';
import { matchProducts } from '@/components/home/finderMatch';
import FinderResults from '@/components/home/finder/FinderResults';

export default function ContainerFinder() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState('intro');
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState(null);
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [results, setResults] = useState(null);
  const [multiSelected, setMultiSelected] = useState([]);
  const [textValue, setTextValue] = useState('');

  const questions = category ? QUESTION_SETS[category] || [] : [];
  const totalSteps = 1 + questions.length + 1;
  const currentQuestion = step > 0 && step <= questions.length ? questions[step - 1] : null;

  useEffect(() => {
    if (currentQuestion?.type === 'multi') {
      setMultiSelected(Array.isArray(answers[currentQuestion.key]) ? answers[currentQuestion.key] : []);
    } else if (currentQuestion?.type === 'text') {
      setTextValue(answers[currentQuestion.key] || '');
    }
  }, [step]);

  const selectCategory = (cat) => {
    setCategory(cat);
    setStep(1);
  };

  const advance = () => {
    if (step < totalSteps - 1) setStep(prev => prev + 1);
  };

  const handleSingleSelect = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
    setTimeout(() => advance(), 300);
  };

  const handleMultiToggle = (value) => {
    setMultiSelected(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
  };

  const handleMultiContinue = (key) => {
    setAnswers(prev => ({ ...prev, [key]: multiSelected }));
    setTimeout(() => advance(), 200);
  };

  const handleTextContinue = (key) => {
    setAnswers(prev => ({ ...prev, [key]: textValue }));
    setTimeout(() => advance(), 200);
  };

  const handleContactSubmit = async () => {
    setPhase('loading');
    try {
      const products = await base44.entities.Product.filter({ status: 'active' }, '-created_date', 50);
      const matches = matchProducts(products, answers, category);
      setResults(matches);
      saveSubmission(matches);
    } catch {
      setResults([]);
    }
    setPhase('results');
  };

  const saveSubmission = async (matches) => {
    try {
      await base44.entities.ContainerFinderSubmission.create({
        category,
        answers,
        customer_name: contact.name,
        customer_email: contact.email,
        customer_phone: contact.phone,
        matched_product_ids: matches.map(m => m.product.id),
        matched_product_names: matches.map(m => m.product.name),
        has_match: matches.length > 0,
      });
    } catch { /* non-critical */ }
  };

  const goBack = () => {
    if (phase === 'results') {
      setResults(null);
      setPhase('quiz');
      setStep(totalSteps - 1);
      return;
    }
    if (step > 0) setStep(prev => prev - 1);
    else { setPhase('intro'); setCategory(null); }
  };

  const restart = () => {
    setPhase('intro');
    setStep(0);
    setCategory(null);
    setAnswers({});
    setContact({ name: '', email: '', phone: '' });
    setResults(null);
    setMultiSelected([]);
    setTextValue('');
  };

  const progress = phase === 'results' ? 100 : phase === 'intro' ? 0 : ((step + 1) / totalSteps) * 100;
  const stepHeading = step === 0 ? 'What are you looking for?' : currentQuestion?.question || 'Your Contact Details';
  const StepIcon = step === 0 ? Search : currentQuestion?.icon || User;

  return (
    <section className="relative py-16 md:py-24 bg-outback-charcoal overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red" />

      <div className="relative max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-8"
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">
            <Search className="w-4 h-4" /> Container Finder
          </span>
          <h2 className="font-heading font-black text-3xl md:text-5xl uppercase text-white mt-3 leading-tight">
            Find Your Perfect Container
          </h2>
          <p className="text-white/50 text-sm md:text-base mt-4 max-w-xl mx-auto">
            Get a personalized consultation in under 2 minutes. Tell us what you need and we'll match you with the right product — or build a custom quote.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
          className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 md:p-10 relative overflow-hidden"
        >
          {phase !== 'intro' && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-outback-red to-[#FFD500]"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* === INTRO === */}
            {phase === 'intro' && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="text-center pt-6"
              >
                <div className="w-16 h-16 mx-auto mb-5 bg-outback-red flex items-center justify-center">
                  <Search className="w-7 h-7 text-white" strokeWidth={1.5} />
                </div>
                <h3 className="font-heading font-black text-xl md:text-2xl uppercase text-white mb-3">Smart Container Consultation</h3>
                <p className="text-white/50 text-sm max-w-md mx-auto mb-6">
                  Tell us what you need and we'll instantly match you with the best containers from our inventory — or connect you with our team for a custom quote.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
                  {[{ icon: Zap, label: '2 Min' }, { icon: Sparkles, label: 'Smart Matching' }, { icon: Check, label: 'Free' }].map(b => (
                    <span key={b.label} className="flex items-center gap-1.5 text-xs text-white/50 font-medium">
                      <b.icon className="w-3.5 h-3.5 text-[#FFD500]" /> {b.label}
                    </span>
                  ))}
                </div>
                <button onClick={() => setPhase('quiz')} className="shine press inline-flex items-center gap-2 h-12 px-8 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
                  Start Consultation <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {/* === QUIZ === */}
            {phase === 'quiz' && (
              <motion.div
                key={`step-${step}`}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="pt-6"
              >
                {/* Step header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-outback-red/20 flex items-center justify-center shrink-0">
                      <StepIcon className="w-5 h-5 text-[#FFD500]" strokeWidth={1.5} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs text-white/30 font-mono">Step {step + 1} of {totalSteps}</span>
                      <h3 className="font-heading font-bold text-base md:text-lg text-white truncate">{stepHeading}</h3>
                    </div>
                  </div>
                  <button onClick={goBack} className="press flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors shrink-0 ml-2">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                </div>

                {/* Category selection */}
                {step === 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat.value}
                        onClick={() => selectCategory(cat.value)}
                        className="press group flex items-start gap-4 p-5 border-2 border-white/10 hover:border-outback-red bg-white/5 hover:bg-outback-red/10 transition-all text-left"
                      >
                        <div className="w-12 h-12 bg-outback-red/20 group-hover:bg-outback-red flex items-center justify-center shrink-0 transition-colors">
                          <cat.icon className="w-6 h-6 text-[#FFD500] group-hover:text-white transition-colors" strokeWidth={1.5} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-heading font-bold text-sm text-white mb-1">{cat.label}</div>
                          <div className="text-xs text-white/40 leading-relaxed">{cat.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Single select */}
                {currentQuestion?.type === 'single' && (
                  <div className={`grid gap-3 ${currentQuestion.options.length > 3 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-3'}`}>
                    {currentQuestion.options.map(opt => {
                      const isSelected = answers[currentQuestion.key] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => handleSingleSelect(currentQuestion.key, opt.value)}
                          className={`press group flex items-center gap-3 p-4 border-2 transition-all text-left ${isSelected ? 'border-outback-red bg-outback-red/10' : 'border-white/10 hover:border-white/25 bg-white/5'}`}
                        >
                          {opt.icon && <opt.icon className={`w-5 h-5 shrink-0 ${isSelected ? 'text-[#FFD500]' : 'text-white/40 group-hover:text-white/60'} transition-colors`} strokeWidth={1.5} />}
                          <span className={`text-sm font-medium ${isSelected ? 'text-white' : 'text-white/60 group-hover:text-white'} transition-colors`}>{opt.label}</span>
                          {isSelected && <Check className="w-4 h-4 text-outback-red ml-auto shrink-0" strokeWidth={2.5} />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Multi select */}
                {currentQuestion?.type === 'multi' && (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                      {currentQuestion.options.map(opt => {
                        const isSelected = multiSelected.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            onClick={() => handleMultiToggle(opt.value)}
                            className={`press group flex items-center gap-3 p-4 border-2 transition-all text-left ${isSelected ? 'border-outback-red bg-outback-red/10' : 'border-white/10 hover:border-white/25 bg-white/5'}`}
                          >
                            {opt.icon && <opt.icon className={`w-5 h-5 shrink-0 ${isSelected ? 'text-[#FFD500]' : 'text-white/40 group-hover:text-white/60'} transition-colors`} strokeWidth={1.5} />}
                            <span className={`text-sm font-medium ${isSelected ? 'text-white' : 'text-white/60 group-hover:text-white'} transition-colors`}>{opt.label}</span>
                            {isSelected && <Check className="w-4 h-4 text-outback-red ml-auto shrink-0" strokeWidth={2.5} />}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/30 font-mono">{multiSelected.length} selected</span>
                      <button onClick={() => handleMultiContinue(currentQuestion.key)} className="press shine inline-flex items-center gap-2 h-11 px-6 bg-outback-red hover:bg-red-700 text-white font-heading font-bold text-xs uppercase tracking-wider transition-colors">
                        Continue <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}

                {/* Text input */}
                {currentQuestion?.type === 'text' && (
                  <>
                    <input
                      type="text"
                      value={textValue}
                      onChange={e => setTextValue(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && textValue.trim()) handleTextContinue(currentQuestion.key); }}
                      placeholder={currentQuestion.placeholder || 'Enter value...'}
                      className="w-full h-14 px-4 bg-white/5 border-2 border-white/10 focus:border-outback-red text-white text-base font-medium placeholder-white/30 outline-none transition-colors"
                    />
                    <div className="flex items-center justify-end mt-4">
                      <button
                        onClick={() => handleTextContinue(currentQuestion.key)}
                        disabled={!textValue.trim()}
                        className="press shine inline-flex items-center gap-2 h-11 px-6 bg-outback-red hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-heading font-bold text-xs uppercase tracking-wider transition-colors"
                      >
                        Continue <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}

                {/* Contact info */}
                {step === totalSteps - 1 && (
                  <>
                    <p className="text-white/50 text-sm mb-6">Almost there! Enter your details so we can send your recommendations and follow up with a quote if needed.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="text-xs text-white/40 font-mono uppercase tracking-wider mb-2 block">Name</label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                          <input type="text" value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} placeholder="Your name" className="w-full h-12 pl-10 pr-4 bg-white/5 border-2 border-white/10 focus:border-outback-red text-white text-sm placeholder-white/30 outline-none transition-colors" />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-white/40 font-mono uppercase tracking-wider mb-2 block">Email</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                          <input type="email" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} placeholder="you@email.com" className="w-full h-12 pl-10 pr-4 bg-white/5 border-2 border-white/10 focus:border-outback-red text-white text-sm placeholder-white/30 outline-none transition-colors" />
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs text-white/40 font-mono uppercase tracking-wider mb-2 block">Phone <span className="text-white/20 normal-case">(optional)</span></label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                          <input type="tel" value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} placeholder="(555) 123-4567" className="w-full h-12 pl-10 pr-4 bg-white/5 border-2 border-white/10 focus:border-outback-red text-white text-sm placeholder-white/30 outline-none transition-colors" />
                        </div>
                      </div>
                    </div>
                    <button onClick={handleContactSubmit} className="press shine w-full h-14 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors flex items-center justify-center gap-2">
                      See My Results <ArrowRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </motion.div>
            )}

            {/* === LOADING === */}
            {phase === 'loading' && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-16"
              >
                <Loader2 className="w-10 h-10 mx-auto text-outback-red animate-spin mb-4" />
                <p className="text-white/60 text-sm">Analyzing your answers and matching products...</p>
              </motion.div>
            )}

            {/* === RESULTS === */}
            {phase === 'results' && results !== null && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="pt-6"
              >
                <FinderResults
                  results={results}
                  answers={answers}
                  category={category}
                  contact={contact}
                  onRestart={restart}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}