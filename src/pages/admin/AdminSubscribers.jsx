import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Download, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';

export default function AdminSubscribers() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const load = () => { setLoading(true); base44.entities.NewsletterSubscriber.filter({}, '-created_date', 200).then(setSubs).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const toggle = async (sub) => {
    try { await base44.entities.NewsletterSubscriber.update(sub.id, { subscribed: !sub.subscribed }); load(); }
    catch { toast({ title: 'Error', variant: 'destructive' }); }
  };

  const remove = async (id) => { if (!confirm('Remove this subscriber?')) return; try { await base44.entities.NewsletterSubscriber.delete(id); toast({ title: 'Removed' }); load(); } catch { toast({ title: 'Error', variant: 'destructive' }); } };

  const exportCSV = () => {
    const csv = 'email,subscribed,date\n' + subs.map(s => `${s.email},${s.subscribed},${new Date(s.created_date).toISOString()}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'subscribers.csv'; a.click();
  };

  const columns = [
    { key: 'email', label: 'Email', render: s => <span className="font-medium text-sm text-outback-charcoal">{s.email}</span> },
    { key: 'subscribed', label: 'Status', render: s => <AdminStatusBadge status={s.subscribed ? 'active' : 'cancelled'} /> },
    { key: 'created_date', label: 'Subscribed On', render: s => <span className="text-xs">{new Date(s.created_date).toLocaleDateString()}</span> },
  ];

  return (
    <div>
      <AdminPageHeader title="Newsletter Subscribers" subtitle={`${subs.length} subscribers`} action={<button onClick={exportCSV} className="h-10 px-4 bg-outback-charcoal hover:bg-charcoal text-white font-heading font-bold uppercase text-sm rounded-lg flex items-center gap-2"><Download className="w-4 h-4" /> Export CSV</button>} />

      <AdminTable columns={columns} data={subs} loading={loading} emptyMessage="No subscribers yet." actions={s => (
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => toggle(s)} className="text-xs px-3 h-8 border-2 border-outback-charcoal/10 rounded-lg hover:bg-outback-concrete">{s.subscribed ? 'Unsubscribe' : 'Subscribe'}</button>
          <button onClick={() => remove(s.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 hover:text-red-600 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
        </div>
      )} />
    </div>
  );
}