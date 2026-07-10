import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingCart, Search, Phone, Mail, MapPin, ChevronDown, Clock } from 'lucide-react';
import { useCart } from '@/lib/cartStore';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '@/components/Logo';
import SmartSearchModal from '@/components/layout/SmartSearchModal';
import SocialIcons from '@/components/layout/SocialIcons';

const SHOP_CATEGORIES = [
  { label: 'Shipping Containers', slug: 'shipping-containers' },
  { label: 'Container Homes', slug: 'container-homes' },
  { label: 'Container Offices', slug: 'container-offices' },
  { label: 'Container Pools', slug: 'container-pools' },
  { label: 'Refrigerated Containers', slug: 'refrigerated-containers' },
  { label: 'Open Side Containers', slug: 'open-side-containers' },
  { label: 'Double Door Containers', slug: 'double-door-containers' },
  { label: 'High Cube Containers', slug: 'high-cube-containers' },
  { label: 'Flat Rack Containers', slug: 'flat-rack-containers' },
  { label: 'Open Top Containers', slug: 'open-top-containers' },
  { label: 'Custom Containers', slug: 'custom-containers' },
];

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Shop', path: '/shop' },
  { label: 'About', path: '/about' },
  { label: 'Financing', path: '/financing' },
  { label: "Buyer's Guide & FAQ", path: '/faq' },
  { label: 'Blog', path: '/blog' },
  { label: 'Contact', path: '/contact' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [mobileShopExpanded, setMobileShopExpanded] = useState(false);
  const location = useLocation();
  const { count: cartCount } = useCart();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  return (
    <>
      {/* Top bar */}
      <div className="bg-outback-charcoal text-white text-xs md:text-sm">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
          {/* Left: Address + Email */}
          <div className="hidden md:flex items-center gap-5 min-w-0">
            <span className="flex items-center gap-1.5 text-white/70">
              <MapPin className="w-3.5 h-3.5 text-[#FFD500] shrink-0" />
              <span className="font-technical truncate">Capital Heights Blvd, Houston, TX 77983</span>
            </span>
            <a href="mailto:sales@outbackshippingcontainers.com" className="flex items-center gap-1.5 text-white/70 hover:text-[#FFD500] transition-colors min-w-0">
              <Mail className="w-3.5 h-3.5 text-[#FFD500] shrink-0" />
              <span className="font-technical truncate">sales@outbackshippingcontainers.com</span>
            </a>
          </div>

          {/* Right: Phone + Email (mobile, stacked) / Phone + Socials (desktop) */}
          <div className="flex flex-col items-start gap-1 md:flex-row md:items-center md:gap-5 w-full md:w-auto md:justify-end">
            <a href="tel:+18001234567" className="flex items-center gap-1.5 hover:text-outback-red transition-colors shrink-0">
              <Phone className="w-3.5 h-3.5" />
              <span className="font-technical text-[11px] md:text-sm">1-800-123-4567</span>
            </a>
            <a href="mailto:sales@outbackshippingcontainers.com" className="flex items-center gap-1.5 text-white/70 hover:text-[#FFD500] transition-colors md:hidden">
              <Mail className="w-3 h-3 text-[#FFD500] shrink-0" />
              <span className="font-technical text-[10px]">sales@outbackshippingcontainers.com</span>
            </a>
            <div className="hidden md:block">
              <SocialIcons size="sm" />
            </div>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-white'} border-b-2 border-outback-charcoal`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Logo variant="light" size="md" />

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map(link => {
                if (link.label === 'Shop') {
                  return (
                    <div
                      key={link.label}
                      className="relative"
                      onMouseEnter={() => setShopDropdownOpen(true)}
                      onMouseLeave={() => setShopDropdownOpen(false)}
                    >
                      <Link
                        to={link.path}
                        className={`nav-underline flex items-center gap-1 px-3 py-2 text-sm font-medium uppercase tracking-wide transition-colors hover:text-outback-red ${
                          location.pathname === link.path ? 'text-outback-red' : 'text-outback-charcoal'
                        }`}
                      >
                        {link.label}
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${shopDropdownOpen ? 'rotate-180' : ''}`} />
                      </Link>
                      <AnimatePresence>
                        {shopDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className="absolute top-full left-0 pt-2 z-50"
                          >
                            <div className="bg-white border-2 border-outback-charcoal shadow-xl min-w-[240px] py-2">
                              {SHOP_CATEGORIES.map(cat => (
                                <Link
                                  key={cat.slug}
                                  to={`/shop?category=${cat.slug}`}
                                  className="block px-4 py-2.5 text-xs font-heading font-bold uppercase tracking-wider text-outback-charcoal hover:bg-outback-red hover:text-white transition-colors"
                                >
                                  {cat.label}
                                </Link>
                              ))}
                              <div className="border-t-2 border-outback-charcoal/10 mt-1 pt-1">
                                <Link
                                  to="/shop"
                                  className="block px-4 py-2.5 text-xs font-heading font-bold uppercase tracking-wider text-outback-red hover:bg-outback-concrete transition-colors"
                                >
                                  View All Products →
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }
                return (
                  <Link
                    key={link.label}
                    to={link.path}
                    className={`nav-underline px-3 py-2 text-sm font-medium uppercase tracking-wide transition-colors hover:text-outback-red ${
                      location.pathname === link.path ? 'text-outback-red' : 'text-outback-charcoal'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 md:gap-3">
              <button onClick={() => setSearchOpen(true)} className="p-2 hover:bg-outback-concrete rounded-none transition-colors" aria-label="Search">
                <Search className="w-5 h-5" />
              </button>
              <Link to="/cart" className="p-2 hover:bg-outback-concrete rounded-none transition-colors relative" aria-label="Cart">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-outback-red text-white text-[10px] font-bold rounded-full flex items-center justify-center">{cartCount}</span>
                )}
              </Link>
              <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2" aria-label="Menu">
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t-2 border-outback-charcoal overflow-hidden bg-white"
            >
              <div className="max-h-[calc(100vh-5rem)] overflow-y-auto overscroll-contain">
              <nav className="px-4 py-4 space-y-1">
                {NAV_LINKS.map(link => {
                  if (link.label === 'Shop') {
                    return (
                      <div key={link.label}>
                        <div className="flex items-center">
                          <Link
                            to={link.path}
                            className={`flex-1 px-4 py-3 text-sm font-medium uppercase tracking-wide rounded-none transition-colors ${
                              location.pathname === link.path ? 'bg-outback-red text-white' : 'hover:bg-outback-concrete'
                            }`}
                          >
                            {link.label}
                          </Link>
                          <button
                            onClick={() => setMobileShopExpanded(!mobileShopExpanded)}
                            className="px-4 py-3 hover:bg-outback-concrete rounded-none transition-colors"
                            aria-label="Toggle categories"
                          >
                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileShopExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                        <AnimatePresence>
                          {mobileShopExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="pl-4 pt-1 pb-2 space-y-0.5">
                                {SHOP_CATEGORIES.map(cat => (
                                  <Link
                                    key={cat.slug}
                                    to={`/shop?category=${cat.slug}`}
                                    className="block px-4 py-2.5 text-xs font-heading font-bold uppercase tracking-wider text-outback-charcoal hover:bg-outback-concrete rounded-none transition-colors"
                                  >
                                    {cat.label}
                                  </Link>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={link.label}
                      to={link.path}
                      className={`block px-4 py-3 text-sm font-medium uppercase tracking-wide rounded-none transition-colors ${
                        location.pathname === link.path ? 'bg-outback-red text-white' : 'hover:bg-outback-concrete'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Contact info card */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="px-4 pb-6"
              >
                <div className="bg-outback-charcoal p-5 border-t-4 border-outback-red">
                  <h3 className="font-heading font-black text-sm uppercase tracking-wider text-[#FFD500] mb-4">Contact Us</h3>
                  <div className="space-y-3">
                    <a href="tel:+18001234567" className="flex items-center gap-3 group">
                      <div className="w-9 h-9 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0 group-hover:bg-outback-red group-active:bg-outback-red transition-colors">
                        <Phone className="w-4 h-4 text-[#FFD500] group-hover:text-white transition-colors" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-wider text-white/40">Phone</div>
                        <div className="text-sm text-white font-technical">1-800-123-4567</div>
                      </div>
                    </a>
                    <a href="mailto:sales@outbackshippingcontainers.com" className="flex items-center gap-3 group">
                      <div className="w-9 h-9 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0 group-hover:bg-outback-red group-active:bg-outback-red transition-colors">
                        <Mail className="w-4 h-4 text-[#FFD500] group-hover:text-white transition-colors" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-wider text-white/40">Email</div>
                        <div className="text-sm text-white font-technical truncate">sales@outbackshippingcontainers.com</div>
                      </div>
                    </a>
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4 text-[#FFD500]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-wider text-white/40">Address</div>
                        <div className="text-sm text-white leading-snug">Capital Heights Blvd, Houston, TX 77983</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 text-[#FFD500]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-wider text-white/40">Business Hours</div>
                        <div className="text-sm text-white">Mon – Fri: 10:00 AM – 6:00 PM</div>
                        <div className="text-xs text-white/50">Sat – Sun: Closed</div>
                      </div>
                    </div>
                  </div>

                  {/* Follow Us */}
                  <div className="mt-5 pt-5 border-t border-white/10">
                    <h3 className="font-heading font-black text-sm uppercase tracking-wider text-[#FFD500] mb-3">Follow Us</h3>
                    <SocialIcons size="md" />
                  </div>
                </div>
              </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Smart Search Modal */}
      <SmartSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}