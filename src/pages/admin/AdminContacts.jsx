import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Mail, Phone, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const { toast } = useToast();

  const load = () => { setLoading(true); base44.entities.ContactSubmission.filter({}, '-created_date', 100).then(setContacts).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const markStatus = async (id, status) => {
    try { await base44.entities.ContactSubmission.update(id, { status }); toast({ title: 'Updated' }); load(); if (viewing?.id === id) setViewing({ ...viewing, status }); }
    catch { toast({ title: 'Error', variant: 'destructive' }); }
  };

  const columns = [
    { key: 'name', label: 'Name', render: c => <span className="font-medium text-sm text-outback-charcoal">{c.name}</span> },
    { key: 'email', label: 'Email', render: c => <span className="text-xs">{c.email}</span> },
    { key: 'subject', label: 'Subject', render: c => <span className="text-xs line-clamp-1 max-w-xs">{c.subject || '—'}</span> },
    { key: 'created_date', label: 'Date', render: c => <span className="text-xs">{new Date(c.created_date).toLocaleDateString()}</span> },
    { key: 'status', label: 'Status', render: c => <AdminStatusBadge status={c.status} /> },
  ];

  return (
    <div>
      <AdminPageHeader title="Contact Submissions" subtitle={`${contacts.length} submissions`} />

      <AdminTable columns={columns} data={contacts} loading={loading} emptyMessage="No contact submissions yet." actions={c => (
        <button onClick={() => { setViewing(c); if (c.status === 'new') markStatus(c.id, 'read'); }} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center"><Mail className="w-4 h-4" /></button>
      )} />

      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setViewing(null)}>
          <div className="bg-white rounded-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg uppercase">Message</h2>
              <button onClick={() => setViewing(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-xs text-muted-foreground">Name</span><div className="font-medium">{viewing.name}</div></div>
                <div><span className="text-xs text-muted-foreground">Date</span><div>{new Date(viewing.created_date).toLocaleString()}</div></div>
                <div><span className="text-xs text-muted-foreground">Email</span><a href={`mailto:${viewing.email}`} className="text-outback-red hover:underline">{viewing.email}</a></div>
                <div><span className="text-xs text-muted-foreground">Phone</span><div>{viewing.phone || '—'}</div></div>
              </div>
              {viewing.subject && <div><span className="text-xs text-muted-foreground">Subject</span><div className="font-medium">{viewing.subject}</div></div>}
              <div><span className="text-xs text-muted-foreground">Message</span><div className="mt-1 p-4 bg-outback-concrete rounded-lg whitespace-pre-wrap">{viewing.message}</div></div>
              <div className="flex gap-2 pt-2">
                <a href={`mailto:${viewing.email}?subject=Re: ${viewing.subject || 'Your inquiry'}`} className="h-10 px-4 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-xs rounded-lg flex items-center gap-2"><Mail className="w-4 h-4" /> Reply</a>
                <button onClick={() => markStatus(viewing.id, 'replied')} className="h-10 px-4 border-2 border-outback-charcoal/10 rounded-lg text-xs font-medium">Mark Replied</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}