import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, X, Mail, Phone, User, Package, Check } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';
import { CATEGORIES, QUESTION_SETS } from '@/components/home/finderData';

const CATEGORY_LABELS = CATEGORIES.reduce((acc, c) => { acc[c.value] = c.label; return acc; }, {});

function formatAnswers(category, answers) {
  const questions = QUESTION_SETS[category] || [];
  return questions.map(q => {
    const val = answers[q.key];
    if (!val) return null;
    if (Array.isArray(val)) {
      const labels = val.map(v => q.options.find(o => o.value === v)?.label || v);
      return { question: q.question, answer: labels.join(', ') };
    }
    const label = q.options?.find(o => o.value === val)?.label || val;
    return { question: q.question, answer: label };
  }).filter(Boolean);
}

export default function AdminFinderSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const { toast } = useToast();

  const load = () => {
    setLoading(true);
    base44.entities.ContainerFinderSubmission.filter({}, '-created_date', 100)
      .then(setSubmissions)
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const markStatus = async (id, status) => {
    try {
      await base44.entities.ContainerFinderSubmission.update(id, { status });
      toast({ title: 'Status updated' });
      load();
      if (viewing?.id === id) setViewing({ ...viewing, status });
    } catch {
      toast({ title: 'Error updating', variant: 'destructive' });
    }
  };

  const columns = [
    { key: 'customer_name', label: 'Customer', render: s => (
      <div>
        <span className="font-medium text-sm text-outback-charcoal">{s.customer_name || 'Anonymous'}</span>
        {s.customer_email && <div className="text-xs text-muted-foreground">{s.customer_email}</div>}
      </div>
    )},
    { key: 'category', label: 'Category', render: s => (
      <span className="text-xs font-medium">{CATEGORY_LABELS[s.category] || s.category}</span>
    )},
    { key: 'has_match', label: 'Match', render: s => (
      <span className={`text-xs font-bold uppercase ${s.has_match ? 'text-green-600' : 'text-outback-red'}`}>
        {s.has_match ? `${s.matched_product_names?.length || 0} Products` : 'No Match'}
      </span>
    )},
    { key: 'created_date', label: 'Date', render: s => (
      <span className="text-xs">{new Date(s.created_date).toLocaleDateString()}</span>
    )},
    { key: 'status', label: 'Status', render: s => <AdminStatusBadge status={s.status} /> },
  ];

  const formattedSpecs = viewing ? formatAnswers(viewing.category, viewing.answers || {}) : [];

  return (
    <div>
      <AdminPageHeader title="Container Finder Leads" subtitle={`${submissions.length} submissions`} />

      <AdminTable
        columns={columns}
        data={submissions}
        loading={loading}
        emptyMessage="No container finder submissions yet."
        actions={s => (
          <button onClick={() => { setViewing(s); if (s.status === 'new') markStatus(s.id, 'reviewed'); }} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center">
            <Search className="w-4 h-4" />
          </button>
        )}
      />

      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setViewing(null)}>
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="font-heading font-bold text-lg uppercase">Finder Submission</h2>
              <button onClick={() => setViewing(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-5 text-sm">
              {/* Customer info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-muted-foreground">Name</span>
                  <div className="font-medium flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-muted-foreground" /> {viewing.customer_name || '—'}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Date</span>
                  <div>{new Date(viewing.created_date).toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Email</span>
                  {viewing.customer_email ? (
                    <a href={`mailto:${viewing.customer_email}`} className="text-outback-red hover:underline flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> {viewing.customer_email}
                    </a>
                  ) : <div>—</div>}
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Phone</span>
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-muted-foreground" /> {viewing.customer_phone || '—'}
                  </div>
                </div>
              </div>

              {/* Category */}
              <div className="p-4 bg-outback-concrete rounded-lg">
                <span className="text-xs text-muted-foreground">Product Category</span>
                <div className="font-heading font-bold text-base flex items-center gap-2">
                  <Package className="w-4 h-4 text-outback-red" /> {CATEGORY_LABELS[viewing.category] || viewing.category}
                </div>
              </div>

              {/* Specifications */}
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Selected Specifications</span>
                <div className="mt-2 space-y-2">
                  {formattedSpecs.length > 0 ? formattedSpecs.map((spec, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 bg-outback-concrete/50 rounded-lg">
                      <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs text-muted-foreground">{spec.question}</span>
                        <div className="font-medium text-sm">{spec.answer}</div>
                      </div>
                    </div>
                  )) : <div className="text-muted-foreground text-xs">No specifications recorded.</div>}
                </div>
              </div>

              {/* Matched products */}
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Match Result</span>
                <div className="mt-2">
                  {viewing.has_match ? (
                    <div className="space-y-1.5">
                      {viewing.matched_product_names?.map((name, i) => (
                        <div key={i} className="flex items-center gap-2 p-2.5 bg-green-50 border border-green-200 rounded-lg">
                          <Check className="w-4 h-4 text-green-600 shrink-0" />
                          <span className="text-sm font-medium">{name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 bg-outback-red/5 border border-outback-red/20 rounded-lg text-sm text-outback-red font-medium">
                      No matching products — customer directed to custom quote request.
                    </div>
                  )}
                </div>
              </div>

              {/* Status actions */}
              <div className="flex flex-wrap gap-2 pt-2 border-t-2 border-outback-charcoal/10">
                <button onClick={() => markStatus(viewing.id, 'reviewed')} className="h-10 px-4 border-2 border-outback-charcoal/10 rounded-lg text-xs font-medium hover:bg-outback-concrete">Mark Reviewed</button>
                <button onClick={() => markStatus(viewing.id, 'quoted')} className="h-10 px-4 border-2 border-outback-charcoal/10 rounded-lg text-xs font-medium hover:bg-outback-concrete">Mark Quoted</button>
                <button onClick={() => markStatus(viewing.id, 'closed')} className="h-10 px-4 border-2 border-outback-charcoal/10 rounded-lg text-xs font-medium hover:bg-outback-concrete">Close</button>
                {viewing.customer_email && (
                  <a href={`mailto:${viewing.customer_email}?subject=Your Container Finder Results`} className="h-10 px-4 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-xs rounded-lg flex items-center gap-2 ml-auto">
                    <Mail className="w-4 h-4" /> Reply
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}