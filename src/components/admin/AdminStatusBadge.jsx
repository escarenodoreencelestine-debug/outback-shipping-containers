import React from 'react';

const STATUS_COLORS = {
  active: 'bg-green-100 text-green-700',
  approved: 'bg-green-100 text-green-700',
  paid: 'bg-green-100 text-green-700',
  delivered: 'bg-green-100 text-green-700',
  published: 'bg-green-100 text-green-700',
  pending: 'bg-[#FFD500]/20 text-outback-charcoal',
  processing: 'bg-blue-100 text-blue-700',
  new: 'bg-blue-100 text-blue-700',
  shipped: 'bg-blue-100 text-blue-700',
  draft: 'bg-gray-100 text-gray-600',
  sold_out: 'bg-red-100 text-red-700',
  cancelled: 'bg-red-100 text-red-700',
  failed: 'bg-red-100 text-red-700',
  rejected: 'bg-red-100 text-red-700',
  refunded: 'bg-purple-100 text-purple-700',
  read: 'bg-gray-100 text-gray-600',
  replied: 'bg-green-100 text-green-700',
};

export default function AdminStatusBadge({ status }) {
  const color = STATUS_COLORS[status] || 'bg-gray-100 text-gray-600';
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${color}`}>
      {status}
    </span>
  );
}