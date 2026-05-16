'use client';

import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { User, MapPin, ShoppingBag, Heart, Bell } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '../store/auth.store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const MENU = [
  { icon: ShoppingBag, label: 'My Orders', href: '/orders', desc: 'View and track your orders' },
  { icon: Heart, label: 'Wishlist', href: '/wishlist', desc: 'Items you saved' },
  { icon: MapPin, label: 'Addresses', href: '/profile/addresses', desc: 'Manage delivery addresses' },
  { icon: Bell, label: 'Notifications', href: '/profile/notifications', desc: 'Order and promo alerts' },
];

export default function ProfilePage() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) return null;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-ivory">
        <div className="container-luxury py-16 max-w-2xl">
          <div className="bg-white border border-stone-100 p-8 mb-6 flex items-center gap-5">
            <div className="w-16 h-16 bg-charcoal rounded-full flex items-center justify-center text-ivory font-serif text-2xl">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="font-serif text-2xl text-charcoal">{user.name}</h1>
              <p className="font-sans text-sm text-mink">{user.email || user.phone}</p>
            </div>
          </div>

          <div className="space-y-2">
            {MENU.map(item => (
              <Link key={item.href} href={item.href} className="flex items-center gap-4 bg-white border border-stone-100 p-5 hover:border-stone-300 transition-colors group">
                <div className="p-2.5 bg-cream-50 group-hover:bg-cream-100 transition-colors">
                  <item.icon size={18} className="text-charcoal" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="font-sans font-medium text-sm text-charcoal">{item.label}</p>
                  <p className="font-sans text-xs text-mink">{item.desc}</p>
                </div>
              </Link>
            ))}

            <button
              onClick={() => { logout(); router.push('/'); }}
              className="w-full flex items-center gap-4 bg-white border border-stone-100 p-5 hover:border-red-200 transition-colors group text-left"
            >
              <div className="p-2.5 bg-red-50 group-hover:bg-red-100 transition-colors">
                <User size={18} className="text-red-500" strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-sans font-medium text-sm text-red-500">Sign Out</p>
                <p className="font-sans text-xs text-mink">Sign out of your account</p>
              </div>
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
