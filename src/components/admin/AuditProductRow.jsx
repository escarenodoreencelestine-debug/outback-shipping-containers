import React, { useState } from 'react';
import { ChevronDown, ChevronRight, AlertTriangle, AlertCircle, Info, CheckCircle2, Wrench, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const SEVERITY_CONFIG = {
  critical: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', label: 'Critical' },
  high: { icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', label: 'High' },
  medium: { icon: Info, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', label: 'Medium' },
  low: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', label: 'Low' },
};

const STATUS_CONFIG = {
  verified: { label: 'Verified', className: 'bg-green-100 text-green-700 border-green-200' },
  corrected: { label: 'Corrected', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  needs_review: { label: 'Needs Review', className: 'bg-red-100 text-red-700 border-red-200' },
  missing_information: { label: 'Missing Info', className: 'bg-orange-100 text-orange-700 border-orange-200' },
  incomplete: { label: 'Incomplete', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
};

export default function AuditProductRow({ result }) {
  const [expanded, setExpanded] = useState(false);
  const statusCfg = STATUS_CONFIG[result.audit_status] || STATUS_CONFIG.incomplete;

  return (
    <>
      <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
        <td className="py-3 px-4">
          <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-2">
            {expanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
          </button>
        </td>
        <td className="py-3 px-4">
          <div className="font-medium text-sm text-gray-900 truncate max-w-[200px] sm:max-w-xs">{result.product_name}</div>
          <div className="text-xs text-gray-500 font-mono">{result.sku || 'No SKU'}</div>
        </td>
        <td className="py-3 px-4 hidden md:table-cell">
          <span className="text-sm text-gray-600">{result.category || '—'}</span>
        </td>
        <td className="py-3 px-4 hidden sm:table-cell">
          <span className="text-sm font-medium text-gray-900">${(result.price || 0).toLocaleString()}</span>
        </td>
        <td className="py-3 px-4 hidden lg:table-cell">
          <span className="text-sm text-gray-600">{result.image_count} img{result.has_documents ? ' · docs' : ''}</span>
        </td>
        <td className="py-3 px-4">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${statusCfg.className}`}>
            {statusCfg.label}
          </span>
        </td>
        <td className="py-3 px-4 text-center">
          {result.issue_count > 0 ? (
            <span className="text-sm font-bold text-gray-700">{result.issue_count}</span>
          ) : (
            <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" />
          )}
        </td>
      </tr>
      {expanded && (
        <tr className="bg-gray-50">
          <td colSpan={7} className="py-4 px-4">
            <div className="space-y-3">
              {/* Issues */}
              {result.issues.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase text-gray-500 mb-2">Issues Found ({result.issues.length})</h4>
                  <div className="space-y-2">
                    {result.issues.map((issue, i) => {
                      const cfg = SEVERITY_CONFIG[issue.severity] || SEVERITY_CONFIG.medium;
                      const Icon = cfg.icon;
                      return (
                        <div key={i} className={`flex items-start gap-2 p-2.5 rounded-md border ${cfg.bg} ${cfg.border}`}>
                          <Icon className={`w-4 h-4 ${cfg.color} shrink-0 mt-0.5`} />
                          <div className="flex-1">
                            <span className={`text-xs font-bold uppercase ${cfg.color}`}>{cfg.label}</span>
                            <span className="text-xs text-gray-500 ml-1">· {issue.field}</span>
                            <p className="text-sm text-gray-700 mt-0.5">{issue.message}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Auto-corrections */}
              {result.auto_corrected.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase text-gray-500 mb-2 flex items-center gap-1">
                    <Wrench className="w-3 h-3" /> Auto-Corrections Applied
                  </h4>
                  <div className="space-y-1.5">
                    {result.auto_corrected.map((ac, i) => (
                      <div key={i} className="flex items-start gap-2 p-2.5 rounded-md bg-blue-50 border border-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-xs font-bold uppercase text-blue-600">{ac.field}</span>
                          <p className="text-sm text-gray-700">{ac.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Link
                  to="/admin/products"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-outback-charcoal text-white text-xs font-medium hover:bg-gray-800 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" /> Edit Product
                </Link>
                <Link
                  to={`/product/${result.product_id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 text-xs font-medium hover:bg-gray-100 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" /> View on Site
                </Link>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}