import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Check, X, Star } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { toast } = useToast();

  const load = () => {
    setLoading(true);
    base44.entities.Review.filter({}, '-created_date', 100).then(setReviews).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await base44.entities.Review.update(id, { status });
      // Recalculate the product's aggregate rating from approved reviews
      const review = reviews.find(r => r.id === id);
      if (review?.product_id) {
        const approved = await base44.entities.Review.filter({ product_id: review.product_id, status: 'approved' }, '-created_date', 200);
        const avg = approved.length > 0 ? approved.reduce((s, r) => s + (r.rating || 0), 0) / approved.length : 0;
        await base44.entities.Product.update(review.product_id, { rating: Math.round(avg * 10) / 10, review_count: approved.length });
      }
      toast({ title: `Review ${status}` });
      load();
    } catch {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const filtered = filter === 'all' ? reviews : reviews.filter(r => r.status === filter);

  const columns = [
    { key: 'customer_name', label: 'Customer', render: r => <div><div className="font-medium text-sm text-outback-charcoal">{r.customer_name}</div><div className="text-xs">{r.location || ''}</div></div> },
    { key: 'product_name', label: 'Product', render: r => <span className="text-xs">{r.product_name}</span> },
    { key: 'rating', label: 'Rating', render: r => <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < r.rating ? 'text-[#FFD500] fill-[#FFD500]' : 'text-gray-200'}`} />)}</div> },
    { key: 'content', label: 'Review', render: r => <span className="text-xs line-clamp-2 max-w-xs">{r.content}</span> },
    { key: 'status', label: 'Status', render: r => <AdminStatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <AdminPageHeader title="Reviews" subtitle={`${reviews.length} total reviews`} />

      <div className="flex gap-2 mb-4">
        {['all', 'pending', 'approved', 'rejected'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 text-xs font-heading font-bold uppercase rounded-lg transition-colors ${filter === f ? 'bg-outback-charcoal text-white' : 'bg-white hover:bg-outback-concrete'}`}>{f}</button>
        ))}
      </div>

      <AdminTable
        columns={columns}
        data={filtered}
        loading={loading}
        emptyMessage="No reviews found."
        actions={r => (
          <div className="flex items-center justify-end gap-2">
            {r.status !== 'approved' && <button onClick={() => updateStatus(r.id, 'approved')} className="w-8 h-8 rounded-lg hover:bg-green-50 hover:text-green-600 flex items-center justify-center" title="Approve"><Check className="w-4 h-4" /></button>}
            {r.status !== 'rejected' && <button onClick={() => updateStatus(r.id, 'rejected')} className="w-8 h-8 rounded-lg hover:bg-red-50 hover:text-red-600 flex items-center justify-center" title="Reject"><X className="w-4 h-4" /></button>}
          </div>
        )}
      />
    </div>
  );
}