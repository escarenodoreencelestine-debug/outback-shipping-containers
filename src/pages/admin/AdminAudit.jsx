import React, { useState, useMemo } from 'react';
import { ShieldCheck, Play, Wrench, RefreshCw, Search, CheckCircle2, AlertCircle, AlertTriangle, Info, Clock, Download } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AuditProductRow from '@/components/admin/AuditProductRow';
import { useToast } from '@/components/ui/use-toast';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'needs_review', label: 'Needs Review' },
  { key: 'missing_information', label: 'Missing Info' },
  { key: 'incomplete', label: 'Incomplete' },
  { key: 'verified', label: 'Verified' },
  { key: 'corrected', label: 'Corrected' },
];

export default function AdminAudit() {
  const { toast } = useToast();
  const [auditData, setAuditData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoFix, setAutoFix] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const runAudit = async () => {
    setLoading(true);
    try {
      const res = await base44.functions.invoke('runProductAudit', { auto_fix: autoFix });
      const data = res.data || res;
      if (data.success) {
        setAuditData(data);
        const summary = data.summary || {};
        const corrections = data.corrections || [];
        toast({
          title: autoFix ? 'Audit Complete with Auto-Fixes' : 'Audit Complete',
          description: `${summary.total_products ?? 0} products scanned · ${summary.total_issues ?? 0} issues found${corrections.length ? ' · ' + corrections.length + ' auto-corrections applied' : ''}`,
        });
      } else {
        toast({ title: 'Audit Failed', description: data.error || 'Unknown error', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Audit Failed', description: err.message, variant: 'destructive' });
    }
    setLoading(false);
  };

  const filteredProducts = useMemo(() => {
    if (!auditData) return [];
    return auditData.products.filter(p => {
      if (statusFilter !== 'all' && p.audit_status !== statusFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (p.product_name || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      }
      return true;
    });
  }, [auditData, statusFilter, searchQuery]);

  const summary = auditData?.summary;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Website Audit"
        subtitle="Comprehensive accuracy and consistency check across all products, documents, and data"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoFix}
              onChange={(e) => setAutoFix(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-outback-red focus:ring-outback-red"
            />
            <Wrench className="w-4 h-4" />
            Auto-Fix
          </label>
          <button
            onClick={runAudit}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-outback-red text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {loading ? 'Auditing...' : 'Run Audit'}
          </button>
        </div>
      </AdminPageHeader>

      {/* Info banner */}
      {!auditData && !loading && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <ShieldCheck className="w-12 h-12 text-outback-red mx-auto mb-4" />
          <h3 className="text-lg font-heading font-bold text-gray-900 mb-2">Ready to Audit</h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto mb-4">
            Click "Run Audit" to scan all products for missing data, broken references, duplicate SKUs,
            incomplete specifications, missing images, and inconsistent information. Enable Auto-Fix to
            automatically correct safe issues like missing slugs and short descriptions.
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Critical issues flagged</span>
            <span className="flex items-center gap-1"><Wrench className="w-3 h-3" /> Safe auto-corrections</span>
            <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Per-product status</span>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <RefreshCw className="w-8 h-8 text-outback-red mx-auto mb-3 animate-spin" />
          <p className="text-sm text-gray-500">Scanning all products and cross-checking data...</p>
        </div>
      )}

      {/* Audit Results */}
      {auditData && summary && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-2xl font-heading font-black text-gray-900">{summary.total_products}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wide font-medium">Total Products</div>
            </div>
            <div className="bg-white rounded-xl border border-green-200 p-4">
              <div className="text-2xl font-heading font-black text-green-600 flex items-center gap-1">
                {summary.verified}
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="text-xs text-green-600 uppercase tracking-wide font-medium">Verified</div>
            </div>
            <div className="bg-white rounded-xl border border-blue-200 p-4">
              <div className="text-2xl font-heading font-black text-blue-600 flex items-center gap-1">
                {summary.corrected}
                <Wrench className="w-4 h-4" />
              </div>
              <div className="text-xs text-blue-600 uppercase tracking-wide font-medium">Corrected</div>
            </div>
            <div className="bg-white rounded-xl border border-red-200 p-4">
              <div className="text-2xl font-heading font-black text-red-600 flex items-center gap-1">
                {summary.needs_review}
                <AlertCircle className="w-4 h-4" />
              </div>
              <div className="text-xs text-red-600 uppercase tracking-wide font-medium">Needs Review</div>
            </div>
            <div className="bg-white rounded-xl border border-orange-200 p-4">
              <div className="text-2xl font-heading font-black text-orange-600 flex items-center gap-1">
                {summary.missing_information}
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="text-xs text-orange-600 uppercase tracking-wide font-medium">Missing Info</div>
            </div>
            <div className="bg-white rounded-xl border border-yellow-200 p-4">
              <div className="text-2xl font-heading font-black text-yellow-600 flex items-center gap-1">
                {summary.incomplete}
                <Info className="w-4 h-4" />
              </div>
              <div className="text-xs text-yellow-600 uppercase tracking-wide font-medium">Incomplete</div>
            </div>
          </div>

          {/* Issue breakdown + audit date */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-4 flex-wrap text-sm">
              <span className="font-medium text-gray-700">Issues Found:</span>
              <span className="flex items-center gap-1 text-red-600"><AlertCircle className="w-3.5 h-3.5" /> {summary.critical_issues} critical</span>
              <span className="flex items-center gap-1 text-orange-600"><AlertTriangle className="w-3.5 h-3.5" /> {summary.high_issues} high</span>
              <span className="flex items-center gap-1 text-yellow-600"><Info className="w-3.5 h-3.5" /> {summary.medium_issues} medium</span>
              <span className="flex items-center gap-1 text-blue-600"><Info className="w-3.5 h-3.5" /> {summary.low_issues} low</span>
              {summary.auto_corrections_applied > 0 && (
                <span className="flex items-center gap-1 text-blue-600 font-medium"><Wrench className="w-3.5 h-3.5" /> {summary.auto_corrections_applied} auto-fixed</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Clock className="w-3.5 h-3.5" />
              Last audit: {new Date(summary.audit_date).toLocaleString()}
            </div>
          </div>

          {/* Search + Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by product name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-outback-red/30 focus:border-outback-red"
              />
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              {STATUS_FILTERS.map(f => {
                const count = f.key === 'all' ? summary.total_products : auditData.products.filter(p => p.audit_status === f.key).length;
                return (
                  <button
                    key={f.key}
                    onClick={() => setStatusFilter(f.key)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      statusFilter === f.key
                        ? 'bg-outback-charcoal text-white'
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {f.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Table */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="py-3 px-4 w-8"></th>
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase text-gray-500 tracking-wide">Product</th>
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase text-gray-500 tracking-wide hidden md:table-cell">Category</th>
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase text-gray-500 tracking-wide hidden sm:table-cell">Price</th>
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase text-gray-500 tracking-wide hidden lg:table-cell">Media</th>
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase text-gray-500 tracking-wide">Status</th>
                    <th className="py-3 px-4 text-center text-xs font-bold uppercase text-gray-500 tracking-wide">Issues</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-sm text-gray-400">
                        No products match the current filter
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map(result => (
                      <AuditProductRow key={result.product_id} result={result} />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action bar */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm text-gray-500">
              Showing {filteredProducts.length} of {summary.total_products} products
            </p>
            <button
              onClick={runAudit}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Re-Run Audit
            </button>
          </div>
        </>
      )}
    </div>
  );
}