'use client';

import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Heart } from 'lucide-react';
import Link from 'next/link';

export default function WishlistPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-ivory">
        <div className="container-luxury py-16">
          <h1 className="font-serif text-4xl text-charcoal mb-8">My Wishlist</h1>
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Heart size={48} className="text-stone-200 mb-4" strokeWidth={1} />
            <p className="font-serif text-2xl text-charcoal mb-2">Your wishlist is empty</p>
            <p className="font-sans text-sm text-mink mb-8">Save items you love to buy them later</p>
            <Link href="/products" className="btn-primary">Browse Collection</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
