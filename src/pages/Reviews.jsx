import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Star, Quote } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const [form, setForm] = useState({ customer_name: '', product_name: '', rating: 5, title: '', content: '', location: '' });
  const update = (f, v) => setForm(p => ({ ...p, [f]: v }));

  useEffect(() => {
    base44.entities.Review.filter({ status: 'approved' }, '-created_date', 50)
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await base44.entities.Review.create(form);
      toast({ title: 'Review submitted!', description: 'Your review will appear after moderation.' });
      setShowForm(false);
      setForm({ customer_name: '', product_name: '', rating: 5, title: '', content: '', location: '' });
    } catch {
      toast({ title: 'Error', description: 'Could not submit review.', variant: 'destructive' });
    }
    setSubmitting(false);
  };

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '5.0';

  return (
    <div className="bg-outback-concrete min-h-screen">
      <div className="bg-outback-charcoal py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Customer Feedback</span>
          <h1 className="font-heading font-black text-4xl md:text-6xl uppercase text-white mt-4">Reviews</h1>
          <div className="flex items-center justify-center gap-3 mt-4">
            <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-6 h-6 text-[#FFD500] fill-[#FFD500]" />)}</div>
            <span className="text-white font-heading font-bold text-2xl">{avgRating}</span>
            <span className="text-white/60">({reviews.length} reviews)</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12 md:py-16">
        <div className="flex justify-end mb-8">
          <button onClick={() => setShowForm(!showForm)} className="h-11 px-6 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none transition-colors">
            Write a Review
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-none border-2 border-outback-charcoal/10 p-6 md:p-8 mb-8">
            <h2 className="font-heading font-bold text-lg uppercase text-outback-charcoal mb-6">Leave a Review</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Your Name *</label><input value={form.customer_name} onChange={e => update('customer_name', e.target.value)} className="w-full h-12 px-4 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red" required /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Product Purchased *</label><input value={form.product_name} onChange={e => update('product_name', e.target.value)} className="w-full h-12 px-4 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red" required /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Location</label><input value={form.location} onChange={e => update('location', e.target.value)} className="w-full h-12 px-4 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red" placeholder="City, State" /></div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Rating *</label>
                <div className="flex gap-1 mt-2">{[1,2,3,4,5].map(s => (
                  <button key={s} type="button" onClick={() => update('rating', s)}>
                    <Star className={`w-6 h-6 ${s <= form.rating ? 'text-[#FFD500] fill-[#FFD500]' : 'text-gray-200'}`} />
                  </button>
                ))}</div>
              </div>
              <div className="md:col-span-2"><label className="text-xs font-medium text-muted-foreground mb-1 block">Title</label><input value={form.title} onChange={e => update('title', e.target.value)} className="w-full h-12 px-4 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red" /></div>
              <div className="md:col-span-2"><label className="text-xs font-medium text-muted-foreground mb-1 block">Review *</label><textarea value={form.content} onChange={e => update('content', e.target.value)} rows={4} className="w-full px-4 py-3 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red resize-none" required /></div>
            </div>
            <button type="submit" disabled={submitting} className="h-12 px-8 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none mt-6 transition-colors">
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {loading ? (
          <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-none h-32 animate-pulse" />)}</div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-16"><p className="text-muted-foreground">No reviews yet. Be the first to leave a review!</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((review, i) => (
              <motion.div key={review.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-none border-2 border-outback-charcoal/10 p-6 relative"
              >
                <Quote className="absolute top-4 right-4 w-6 h-6 text-outback-red/10" />
                <div className="flex gap-1 mb-3">{[...Array(5)].map((_, j) => <Star key={j} className={`w-4 h-4 ${j < review.rating ? 'text-[#FFD500] fill-[#FFD500]' : 'text-gray-200'}`} />)}</div>
                {review.title && <h3 className="font-heading font-bold text-sm text-outback-charcoal mb-2">{review.title}</h3>}
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{review.content}"</p>
                <div className="text-xs text-muted-foreground">
                  <span className="font-heading font-bold text-outback-charcoal">{review.customer_name}</span>
                  {review.location && <span> — {review.location}</span>}
                  {review.product_name && <span className="block mt-0.5">Purchased: {review.product_name}</span>}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}