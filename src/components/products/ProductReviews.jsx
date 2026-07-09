import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Star, Camera, X, Check, Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';

function StarRating({ rating, setRating, readOnly = false, size = 'w-5 h-5' }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => !readOnly && setRating(n)}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => !readOnly && setHover(0)}
          className={`${readOnly ? 'cursor-default' : 'cursor-pointer'} transition-transform ${!readOnly && 'hover:scale-110'}`}
        >
          <Star className={`${size} ${(hover || rating) >= n ? 'text-[#FFD500] fill-[#FFD500]' : 'text-gray-200 fill-gray-200'}`} />
        </button>
      ))}
    </div>
  );
}

const inputClass = "w-full h-11 px-4 bg-white border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red transition-colors";

export default function ProductReviews({ productId, productName }) {
  const { toast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ rating: 0, customer_name: '', title: '', content: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const fetchReviews = () => {
    if (!productId) return;
    setLoading(true);
    base44.entities.Review.filter({ product_id: productId, status: 'approved' }, '-created_date', 50)
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReviews(); }, [productId]);

  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length : 0;

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const clearPhoto = () => { setPhotoFile(null); setPhotoPreview(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.rating === 0) {
      toast({ title: 'Rating required', description: 'Please select a star rating.', variant: 'destructive' });
      return;
    }
    if (!form.customer_name.trim() || !form.content.trim()) {
      toast({ title: 'Missing fields', description: 'Please fill in your name and review.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      let photos = [];
      if (photoFile) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file: photoFile });
        photos = [file_url];
      }
      await base44.entities.Review.create({
        product_id: productId,
        product_name: productName,
        customer_name: form.customer_name.trim(),
        rating: form.rating,
        title: form.title.trim(),
        content: form.content.trim(),
        photos,
        status: 'pending',
      });
      toast({ title: 'Review submitted!', description: 'Your review is pending approval and will appear once approved.' });
      setForm({ rating: 0, customer_name: '', title: '', content: '' });
      clearPhoto();
      setShowForm(false);
    } catch {
      toast({ title: 'Error', description: 'Could not submit review. Please try again.', variant: 'destructive' });
    }
    setSubmitting(false);
  };

  return (
    <div>
      {/* Summary */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        {reviews.length > 0 ? (
          <div>
            <div className="flex items-center gap-2">
              <StarRating rating={Math.round(avgRating)} readOnly size="w-6 h-6" />
              <span className="font-heading font-black text-2xl text-outback-charcoal">{avgRating.toFixed(1)}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2">
              <StarRating rating={0} readOnly size="w-5 h-5" />
              <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">No Reviews Yet</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Be the first to share your experience</p>
          </div>
        )}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="ml-auto h-10 px-5 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-xs tracking-wider rounded-none transition-colors flex items-center gap-2"
          >
            <MessageSquare className="w-3.5 h-3.5" /> Write a Review
          </button>
        )}
      </div>

      {/* Review Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="bg-outback-concrete border-2 border-outback-charcoal/10 p-5 mb-6 space-y-4 overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-heading font-bold uppercase text-sm text-outback-charcoal">Write a Review</h4>
              <button type="button" onClick={() => setShowForm(false)} className="p-1 hover:bg-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Your Rating *</label>
              <StarRating rating={form.rating} setRating={(r) => setForm(p => ({ ...p, rating: r }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Your Name *</label>
              <input value={form.customer_name} onChange={(e) => setForm(p => ({ ...p, customer_name: e.target.value }))} className={inputClass} required />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Review Title</label>
              <input value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Your Review *</label>
              <textarea value={form.content} onChange={(e) => setForm(p => ({ ...p, content: e.target.value }))} rows={4} className="w-full px-4 py-3 bg-white border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red transition-colors resize-none" required />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Add a Photo (optional)</label>
              {photoPreview ? (
                <div className="relative inline-block">
                  <img src={photoPreview} alt="Preview" className="w-24 h-24 object-cover border-2 border-outback-charcoal/10" />
                  <button type="button" onClick={clearPhoto} className="absolute -top-2 -right-2 w-6 h-6 bg-outback-red text-white rounded-full flex items-center justify-center">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center gap-2 cursor-pointer border-2 border-dashed border-outback-charcoal/20 px-4 py-3 hover:border-outback-red transition-colors">
                  <Camera className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Upload a photo</span>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </label>
              )}
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="h-11 px-6 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-xs tracking-wider rounded-none transition-colors flex items-center gap-2">
                {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : 'Submit Review'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="h-11 px-6 border-2 border-outback-charcoal/15 text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider rounded-none transition-colors hover:bg-white">
                Cancel
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Reviews list */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-outback-concrete p-4 h-32 animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 bg-outback-concrete border-2 border-outback-charcoal/10">
          <Star className="w-8 h-8 text-outback-charcoal/20 mx-auto mb-3" />
          <p className="font-heading font-bold text-sm uppercase text-outback-charcoal">No reviews yet. Be the first to review this product.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <div key={review.id} className="bg-outback-concrete border-2 border-outback-charcoal/10 p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-heading font-bold text-sm text-outback-charcoal">{review.customer_name}</span>
                    {review.verified_purchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-[#FFD500] text-black px-2 py-0.5">
                        <Check className="w-3 h-3" /> Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <StarRating rating={review.rating} readOnly size="w-3.5 h-3.5" />
                    {review.location && <span className="text-xs text-muted-foreground">{review.location}</span>}
                  </div>
                </div>
              </div>
              {review.title && <h5 className="font-heading font-bold text-sm text-outback-charcoal mt-2">{review.title}</h5>}
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{review.content}</p>
              {review.photos?.length > 0 && (
                <div className="flex gap-2 mt-3">
                  {review.photos.map((photo, i) => (
                    <img key={i} src={photo} alt="" className="w-20 h-20 object-cover border border-outback-charcoal/10" />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}