'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ShoppingBag, Heart, Search, User, Menu, X, ChevronDown, MapPin, Phone } from 'lucide-react';
import { useCartStore } from '../../store/cart.store';
import { useAuthStore } from '../../store/auth.store';
import { CartDrawer } from '../shop/CartDrawer';
import { SearchModal } from '../shop/SearchModal';
import useSWR from 'swr';


// Fetch categories dynamically from backend
function useCategories() {
  const { data } = useSWR('/v1/categories');
  return data || [];
}

const NAV_LINKS = [
  { label: 'New Arrivals', href: '/products?sort=createdAt&order=desc' },
  { label: 'Categories', href: '/categories' },
  { label: 'Our Stores', href: '/stores' },
  { label: 'About', href: '/about' },
];

const STORE_LINKS = [
  { name: 'SKT Bhinder', href: '/stores/skt-bhinder' },
  { name: 'SKT Udaipur', href: '/stores/skt-udaipur' },
  { name: 'SKT Commerce', href: '/stores/skt-commerce' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const totalItems = useCartStore(s => s.totalItems());
  const openCart = useCartStore(s => s.openCart);
  const { isAuthenticated, user } = useAuthStore();
  const fetchedCategories = useCategories();
  const mappedCategories = fetchedCategories.map((category: any) => ({ label: category.name, href: `/categories/${category.slug}` }));

  // Scroll detection
  useMotionValueEvent(scrollY, 'change', (val) => {
    setScrolled(val > 20);
  });

  // Close mobile on route change
  useEffect(() => {
    setMobileOpen(false);
    setActiveMenu(null);
  }, [pathname]);

  // Lock body scroll when mobile open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <>
      {/* Top Bar */}
      <div className="bg-charcoal text-ivory/80 py-2 text-center">
        <div className="container-luxury flex items-center justify-between">
          <div className="hidden md:flex items-center gap-4 text-[11px] tracking-widest uppercase">
            {STORE_LINKS.map(s => (
              <Link key={s.name} href={s.href} className="hover:text-gold-400 transition-colors flex items-center gap-1">
                <MapPin size={10} />
                {s.name}
              </Link>
            ))}
          </div>
          <p className="text-[11px] tracking-[0.15em] uppercase mx-auto md:mx-0">
            Free shipping on orders above ₹999
          </p>
          <div className="hidden md:flex items-center gap-1 text-[11px] tracking-widest">
            <Phone size={10} />
            <span>+91 98765 43210</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <motion.header
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-ivory/95 backdrop-blur-luxury shadow-luxury border-b border-stone-100'
            : 'bg-ivory'
        }`}
        initial={false}
      >
        <div className="container-luxury">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="flex flex-col items-start"
              >
                <span className="font-serif font-light text-[10px] tracking-[0.4em] uppercase text-mink mb-0.5">
                  Premium Fashion
                </span>
                <span className="font-display font-bold text-2xl tracking-[0.05em] text-charcoal leading-none">
                  SKT KAPDEWALA
                </span>
              </motion.div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => link.label === 'Categories' && setActiveMenu(link.label)}
                  onMouseLeave={() => setActiveMenu(null)}
                >
                  <Link
                    href={link.href}
                    className={`nav-link flex items-center gap-1 py-6 ${
                      pathname === link.href ? 'text-gold-600' : ''
                    }`}
                  >
                    {link.label}
                    {link.label === 'Categories' && (
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          activeMenu === link.label ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </Link>

                  {/* Mega Menu */}
                  <AnimatePresence>
                    {link.label === 'Categories' && activeMenu === link.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-1/2 -translate-x-1/2 mt-0 w-[560px] bg-ivory border border-stone-100 shadow-luxury-lg p-8 grid grid-cols-4 gap-2"
                      >
                        <div className="col-span-4 mb-4 pb-4 border-b border-stone-150">
                          <span className="label-caps text-mink tracking-widest text-[10px]">Men's Fashion</span>
                        </div>
                        {mappedCategories.slice(0, 8).map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="group flex flex-col p-3 hover:bg-cream-50 transition-all duration-200 rounded-sm"
                          >
                            <span className="font-sans text-xs text-charcoal group-hover:text-gold-600 transition-colors font-medium">
                              {item.label}
                            </span>
                          </Link>
                        ))}
                        <div className="col-span-4 mt-3 pt-4 border-t border-stone-150">
                          <Link href="/categories" className="label-caps text-gold-600 hover:text-gold-700 transition-colors flex items-center gap-1 text-xs">
                            View All Categories →
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSearchOpen(true)}
                className="p-2.5 text-charcoal hover:text-gold-600 transition-colors"
                aria-label="Search"
              >
                <Search size={20} strokeWidth={1.5} />
              </motion.button>

              {isAuthenticated ? (
                <Link href="/profile">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2.5 text-charcoal hover:text-gold-600 transition-colors"
                  >
                    <User size={20} strokeWidth={1.5} />
                  </motion.div>
                </Link>
              ) : (
                <Link href="/auth/login">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="p-2.5 text-charcoal hover:text-gold-600 transition-colors"
                  >
                    <User size={20} strokeWidth={1.5} />
                  </motion.div>
                </Link>
              )}

              <Link href="/wishlist">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2.5 text-charcoal hover:text-gold-600 transition-colors"
                >
                  <Heart size={20} strokeWidth={1.5} />
                </motion.div>
              </Link>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={openCart}
                className="relative p-2.5 text-charcoal hover:text-gold-600 transition-colors ml-1"
                aria-label="Cart"
              >
                <ShoppingBag size={20} strokeWidth={1.5} />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      key="badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-charcoal text-ivory text-[9px] font-sans font-bold rounded-full flex items-center justify-center"
                    >
                      {totalItems > 9 ? '9+' : totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2.5 ml-1 text-charcoal"
                aria-label="Menu"
              >
                <motion.div
                  animate={{ rotate: mobileOpen ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {mobileOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
                </motion.div>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              className="lg:hidden overflow-hidden bg-ivory border-t border-stone-100"
            >
              <div className="container-luxury py-6 space-y-0.5 pb-8">
                {/* New Arrivals & Our Stores */}
                {NAV_LINKS.filter(l => l.label !== 'Categories').map((link, i) => (
                  <motion.div
                    key={link.label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link
                      href={link.href}
                      className="block py-3 font-sans text-sm font-medium text-charcoal border-b border-stone-50 hover:text-gold-600 hover:pl-1 transition-all duration-200"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                {/* Categories Section */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="pt-2"
                >
                  <div className="py-4">
                    <h3 className="font-sans text-[10px] tracking-widest uppercase font-semibold text-charcoal mb-3 pl-0.5">
                      Categories — Men's Fashion
                    </h3>
                      <div className="grid grid-cols-2 gap-1">
                      {mappedCategories.map((cat, idx) => (
                        <motion.div
                          key={cat.label}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.12 + idx * 0.02 }}
                        >
                          <Link
                            href={cat.href}
                            onClick={() => setMobileOpen(false)}
                            className="block py-2.5 px-3 text-xs font-sans text-charcoal bg-cream-50 hover:bg-charcoal hover:text-ivory transition-all duration-200 rounded-sm hover:pl-4"
                          >
                            {cat.label}
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Auth Section */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="pt-4 border-t border-stone-100 mt-4 flex flex-col gap-2"
                >
                  {isAuthenticated ? (
                    <Link href="/profile" className="btn-secondary text-center text-sm" onClick={() => setMobileOpen(false)}>
                      My Account
                    </Link>
                  ) : (
                    <Link href="/auth/login" className="btn-primary text-center text-sm" onClick={() => setMobileOpen(false)}>
                      Sign In
                    </Link>
                  )}
                  <Link href="/wishlist" className="btn-tertiary text-center text-sm" onClick={() => setMobileOpen(false)}>
                    Wishlist
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <CartDrawer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
