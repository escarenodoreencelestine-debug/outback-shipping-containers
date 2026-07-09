import React from 'react';

export default function AdminTable({ columns, data, loading, emptyMessage, actions }) {
  if (loading) {
    return <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-8 text-center text-sm text-muted-foreground">Loading...</div>;
  }
  if (!data || data.length === 0) {
    return <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-8 text-center text-sm text-muted-foreground">{emptyMessage || 'No records found.'}</div>;
  }
  return (
    <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 overflow-hidden overflow-x-auto">
      <table className="w-full min-w-[640px]">
        <thead>
          <tr className="bg-outback-concrete border-b-2 border-outback-charcoal/10">
            {columns.map(col => (
              <th key={col.key} className="text-left px-4 py-3 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal whitespace-nowrap">{col.label}</th>
            ))}
            {actions && <th className="text-right px-4 py-3 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-outback-charcoal/5">
          {data.map((row, i) => (
            <tr key={row.id || i} className="hover:bg-outback-concrete/50 transition-colors">
              {columns.map(col => (
                <td key={col.key} className="px-4 py-3 text-sm text-muted-foreground">
                  {col.render ? col.render(row) : (typeof row[col.key] === 'object' ? JSON.stringify(row[col.key]) : row[col.key])}
                </td>
              ))}
              {actions && <td className="px-4 py-3 text-right whitespace-nowrap">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}