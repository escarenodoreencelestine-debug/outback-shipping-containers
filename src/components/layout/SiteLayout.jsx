import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CertificationsTrustBar from '@/components/shared/CertificationsTrustBar';
import CartAddedPopup from '@/components/checkout/CartAddedPopup';

export default function SiteLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <CertificationsTrustBar />
      <Footer />
      <CartAddedPopup />
    </div>
  );
}