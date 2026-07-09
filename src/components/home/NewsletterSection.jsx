import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mail, CheckCircle, ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

export default function NewsletterSection() {
  const reduceMotion = useReducedMotion();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await base44.entities.NewsletterSubscriber.create({ email });
      setSuccess(true);
      toast({ title: 'Welcome aboard!', description: 'Your 10% off code is on its way to your inbox.' });
      setEmail('');
    } catch (err) {
      toast({ title: 'Something went wrong', description: 'Please try again or contact us.', variant: 'destructive' });
    }
    setLoading(false);
  };

  return (
    <section className="relative py-16 md:py-20 bg-outback-charcoal overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red" />
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(255,213,0,0.02) 40px, rgba(255,213,0,0.02) 41px)' }} />

      <div className="relative max-w-3xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <div className="w-14 h-14 bg-[#FFD500] flex items-center justify-center mx-auto mb-5">
            <Mail className="w-6 h-6 text-outback-charcoal" strokeWidth={2} />
          </div>
          <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">Exclusive Offer</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-white mt-3 leading-tight">
            Subscribe & Save <span className="text-[#FFD500]">10%</span> on Your First Order
          </h2>
          <p className="text-white/60 mt-4 text-sm md:text-base max-w-xl mx-auto">
            Join our newsletter for exclusive deals, container buying guides, and industry tips — plus an instant 10% discount code for your first purchase.
          </p>

          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-8 inline-flex items-center gap-2 bg-[#FFD500]/10 border-2 border-[#FFD500]/30 px-6 py-4"
            >
              <CheckCircle className="w-5 h-5 text-[#FFD500]" />
              <span className="text-white font-heading font-bold text-sm">You're subscribed! Check your inbox for your 10% off code.</span>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 h-12 px-4 bg-white/10 border-2 border-white/20 focus:border-[#FFD500] text-white text-sm placeholder:text-white/40 outline-none rounded-none transition-colors"
              />
              <button
                type="submit"
                disabled={loading}
                className="shine press inline-flex items-center justify-center gap-2 h-12 px-6 bg-[#FFD500] hover:bg-yellow-400 text-outback-charcoal font-heading font-bold text-xs uppercase tracking-wider rounded-none transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                {loading ? 'Subscribing...' : 'Get 10% Off'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
          <p className="text-white/30 text-xs mt-4">No spam. Unsubscribe anytime. We respect your privacy.</p>
        </motion.div>
      </div>
    </section>
  );
}