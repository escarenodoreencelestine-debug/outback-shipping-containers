import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingCart, Star, Mail, TrendingUp, DollarSign, Users, Eye } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, orders: 0, reviews: 0, contacts: 0, revenue: 0, pendingOrders: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.Product.filter({}, '-created_date', 200),
      base44.entities.Order.filter({}, '-created_date', 10),
      base44.entities.Review.filter({}, '-created_date', 200),
      base44.entities.ContactSubmission.filter({}, '-created_date', 200),
    ]).then(([products, orders, reviews, contacts]) => {
      const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
      setStats({
        products: products.length,
        orders: orders.length,
        reviews: reviews.length,
        contacts: contacts.length,
        revenue,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
      });
      setRecentOrders(orders.slice(0, 5));
    }).catch((err) => {
      console.error('Admin dashboard failed to load stats:', err);
    }).finally(() => setLoading(false));
  }, []);

  const STAT_CARDS = [
    { label: 'Total Products', value: stats.products, icon: Package, link: '/admin/products', color: 'text-blue-600' },
    { label: 'Total Orders', value: stats.orders, icon: ShoppingCart, link: '/admin/orders', color: 'text-outback-red' },
    { label: 'Revenue', value: `$${stats.revenue.toLocaleString()}`, icon: DollarSign, link: '/admin/orders', color: 'text-green-600' },
    { label: 'Reviews', value: stats.reviews, icon: Star, link: '/admin/reviews', color: 'text-[#FFD500]' },
    { label: 'Contacts', value: stats.contacts, icon: Mail, link: '/admin/contacts', color: 'text-purple-600' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: TrendingUp, link: '/admin/orders', color: 'text-orange-600' },
  ];

  return (
    <div>
      <AdminPageHeader title="Dashboard" subtitle="Overview of your store performance" />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {STAT_CARDS.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Link to={stat.link} className="block bg-white rounded-xl border-2 border-outback-charcoal/10 p-5 hover:border-outback-red/30 transition-colors">
              <div className={`w-10 h-10 rounded-lg bg-outback-concrete flex items-center justify-center mb-3`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div className="font-heading font-black text-2xl text-outback-charcoal">{loading ? '—' : stat.value}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 overflow-hidden">
        <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between">
          <h2 className="font-heading font-bold text-base uppercase text-outback-charcoal">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-medium text-outback-red hover:underline">View All</Link>
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>
        ) : recentOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No orders yet.</div>
        ) : (
          <div className="divide-y divide-outback-charcoal/5">
            {recentOrders.map(order => (
              <div key={order.id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-mono text-sm font-semibold text-outback-charcoal">{order.order_number || '—'}</div>
                  <div className="text-xs text-muted-foreground truncate">{order.customer_name} • {order.customer_email}</div>
                </div>
                <div className="text-sm font-semibold text-outback-charcoal font-mono">${(order.total || 0).toLocaleString()}</div>
                <AdminStatusBadge status={order.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}