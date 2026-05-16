'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Instagram, Facebook, Twitter, Youtube, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const FOOTER_LINKS = {
  'Shop': [
    { label: 'New Arrivals', href: '/products?sort=createdAt' },
    { label: 'Shirts', href: '/categories/shirts' },
    { label: 'Kurtas', href: '/categories/kurtas' },
    { label: 'Sherwanis', href: '/categories/sherwanis' },
    { label: 'Blazers', href: '/categories/blazers' },
    { label: 'Footwear', href: '/categories/footwear' },
    { label: 'Accessories', href: '/categories/accessories' },
  ],
  'Customer': [
    { label: 'Track Your Order', href: '/orders' },
    { label: 'Returns & Exchanges', href: '/returns' },
    { label: 'Shipping Policy', href: '/policies/shipping' },
    { label: 'Size Guide', href: '/size-guide' },
    { label: 'Care Guide', href: '/care-guide' },
    { label: 'Gift Cards', href: '/gift-cards' },
  ],
  'Company': [
    { label: 'About SKT', href: '/about' },
    { label: 'Our Stores', href: '/stores' },
    { label: 'Careers', href: '/careers' },
    { label: 'Press', href: '/press' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'Privacy Policy', href: '/policies/privacy' },
  ],
};

const STORES = [
  { name: 'SKT Bhinder', address: 'Main Bazaar, Bhinder, Rajasthan', phone: '+91 98765 43210' },
  { name: 'SKT Udaipur', address: 'Hiran Magri, Udaipur, Rajasthan', phone: '+91 98765 43211' },
  { name: 'SKT Commerce', address: 'Online Store — Ships Pan India', phone: '+91 98765 43212' },
];

const SOCIALS = [
  { icon: Instagram, href: 'https://instagram.com/sktkapdewala', label: 'Instagram' },
  { icon: Facebook, href: 'https://facebook.com/sktkapdewala', label: 'Facebook' },
  { icon: Twitter, href: 'https://twitter.com/sktkapdewala', label: 'Twitter' },
  { icon: Youtube, href: 'https://youtube.com/@sktkapdewala', label: 'YouTube' },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 800));
    toast.success('You\'re subscribed! Welcome to the SKT family.');
    setEmail('');
    setSubmitting(false);
  };

  return (
    <footer className="bg-charcoal text-ivory/80 relative overflow-hidden">
      {/* Grain texture */}
      <div className="absolute inset-0 opacity-5 pointer-events-none grain-overlay" />

      {/* Newsletter */}
      <div className="border-b border-ivory/10">
        <div className="container-luxury py-14">
          <div className="max-w-2xl mx-auto text-center">
            <span className="label-caps text-gold-400 block mb-4">Join The Circle</span>
            <h3 className="font-serif font-light text-3xl text-ivory mb-2">
              Exclusive Arrivals, <em>First</em>
            </h3>
            <p className="font-sans text-sm text-ivory/50 mb-8">
              Be the first to discover new collections, behind-the-scenes stories, and private sale access.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex gap-0 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 px-4 py-3.5 bg-ivory/10 border border-ivory/20 text-ivory placeholder:text-ivory/40 font-sans text-sm focus:outline-none focus:border-gold-400 transition-colors"
                required
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={submitting}
                className="px-6 bg-gold-500 text-charcoal font-sans font-medium text-sm tracking-widest uppercase hover:bg-gold-400 transition-colors disabled:opacity-70 flex items-center gap-2"
              >
                {submitting ? (
                  <span className="w-4 h-4 border-2 border-charcoal/30 border-t-charcoal rounded-full animate-spin" />
                ) : (
                  <ArrowRight size={16} />
                )}
              </motion.button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container-luxury py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-6">
              <div className="flex flex-col">
                <span className="font-sans text-[9px] tracking-[0.4em] uppercase text-gold-400 mb-1">
                  Premium Menswear
                </span>
                <span className="font-display font-bold text-xl tracking-[0.05em] text-ivory">
                  SKT KAPDEWALA
                </span>
              </div>
            </Link>
            <p className="font-sans text-sm text-ivory/50 leading-relaxed mb-6 max-w-xs">
              Rooted in Rajasthan's rich textile heritage, SKT KAPDEWALA brings premium menswear that blends tailored polish with contemporary ease.
            </p>

            {/* Stores */}
            <div className="space-y-4">
              {STORES.map(store => (
                <div key={store.name} className="flex gap-3">
                  <MapPin size={14} className="text-gold-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-sans text-xs font-medium text-ivory/80 tracking-wide">
                      {store.name}
                    </p>
                    <p className="font-sans text-xs text-ivory/40">{store.address}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Socials */}
            <div className="flex gap-3 mt-6">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={label}
                  className="w-9 h-9 border border-ivory/20 flex items-center justify-center text-ivory/60 hover:border-gold-400 hover:text-gold-400 transition-colors"
                >
                  <Icon size={15} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-sans font-medium text-[10px] tracking-[0.2em] uppercase text-gold-400 mb-5">
                {category}
              </h4>
              <ul className="space-y-3">
                {links.map(link => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="font-sans text-sm text-ivory/50 hover:text-ivory transition-colors hover:translate-x-0.5 inline-block"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-ivory/10">
        <div className="container-luxury py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-sans text-xs text-ivory/30 tracking-wide">
            © {new Date().getFullYear()} SKT KAPDEWALA. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <img src="/payment-icons.svg" alt="Payment methods" className="h-5 opacity-40" />
            <div className="flex gap-4 text-xs text-ivory/30">
              <Link href="/policies/terms" className="hover:text-ivory/60 transition-colors">Terms</Link>
              <Link href="/policies/privacy" className="hover:text-ivory/60 transition-colors">Privacy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
