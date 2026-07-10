import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Star, FileText, HelpCircle, Ticket, FolderTree, Mail, Users, Menu, X, ArrowLeft, LogOut, Search, Landmark, Receipt, Building2, BookOpen, FileSignature, Boxes, ShieldCheck, Bot } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const NAV = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'AI Assistant', path: '/admin/assistant', icon: Bot },
  { label: 'Site Audit', path: '/admin/audit', icon: ShieldCheck },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Inventory', path: '/admin/inventory', icon: Boxes },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { label: 'Payment Settings', path: '/admin/payment-settings', icon: Landmark },
  { label: 'Reviews', path: '/admin/reviews', icon: Star },
  { label: 'Blog Posts', path: '/admin/blog', icon: FileText },
  { label: 'FAQs', path: '/admin/faqs', icon: HelpCircle },
  { label: 'Coupons', path: '/admin/coupons', icon: Ticket },
  { label: 'Categories', path: '/admin/categories', icon: FolderTree },
  { label: 'Contacts', path: '/admin/contacts', icon: Mail },
  { label: 'Subscribers', path: '/admin/subscribers', icon: Users },
  { label: 'Finder Leads', path: '/admin/finder-leads', icon: Search },
  { label: 'Quote Generator', path: '/admin/quotes', icon: Receipt },
  { label: 'Proposal Generator', path: '/admin/proposals', icon: FileSignature },
  { label: 'Brochure Generator', path: '/admin/brochures', icon: BookOpen },
  { label: 'Invoice Generator', path: '/admin/invoices', icon: Receipt },
  { label: 'Company Profiles', path: '/admin/company-profiles', icon: Building2 },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const isActive = (path, exact) => exact ? location.pathname === path : location.pathname.startsWith(path);

  const handleLogout = async () => {
    await base44.auth.logout('/');
  };

  return (
    <div className="min-h-screen bg-outback-concrete flex">
      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-outback-charcoal text-white flex flex-col transition-transform ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-white/10">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-outback-red rounded-sm flex items-center justify-center">
              <span className="font-heading font-black text-lg tracking-tighter">OC</span>
            </div>
            <div>
              <div className="font-heading font-black text-sm uppercase tracking-tight leading-none">Admin</div>
              <div className="font-heading font-medium text-[10px] uppercase tracking-widest leading-none mt-0.5 text-white/50">Dashboard</div>
            </div>
          </Link>
        </div>
        <nav className="p-3 space-y-1 overflow-y-auto flex-1 min-h-0">
          {NAV.map(item => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive(item.path, item.exact) ? 'bg-outback-red text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Site
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-colors">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="flex-1 min-w-0">
        {/* Mobile top bar */}
        <div className="lg:hidden sticky top-0 z-20 bg-white border-b-2 border-outback-charcoal/10 flex items-center justify-between px-4 h-14">
          <button onClick={() => setOpen(!open)} className="p-2">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-heading font-bold text-sm uppercase">Admin</span>
          <div className="w-9" />
        </div>

        <div className="p-4 md:p-8 pb-24 md:pb-16">
          <Outlet />
        </div>
      </div>
    </div>
  );
}