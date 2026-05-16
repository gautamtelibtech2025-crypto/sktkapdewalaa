'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Phone, Mail, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Header } from '../../components/layout/Header';
import { Footer } from '../../components/layout/Footer';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length !== 10) {
      toast.error('Enter a valid 10-digit phone number');
      return;
    }
    setLoading(true);
    toast.success('OTP sent! (Firebase integration required)');
    setLoading(false);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-cream-50 flex items-center justify-center py-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-10">
            <span className="label-caps text-gold-600 block mb-3">Welcome Back</span>
            <h1 className="font-serif text-4xl text-charcoal">Sign In</h1>
            <p className="font-sans text-sm text-mink mt-2">
              Access your orders, wishlist and more
            </p>
          </div>

          <div className="bg-white border border-stone-100 p-8 shadow-luxury">
            {/* Toggle */}
            <div className="flex border border-stone-200 mb-6">
              <button
                onClick={() => setMode('phone')}
                className={`flex-1 py-2.5 text-xs font-sans font-medium tracking-widest uppercase transition-colors ${
                  mode === 'phone' ? 'bg-charcoal text-ivory' : 'text-stone-500 hover:text-charcoal'
                }`}
              >
                <Phone size={12} className="inline mr-1.5" />
                Phone OTP
              </button>
              <button
                onClick={() => setMode('email')}
                className={`flex-1 py-2.5 text-xs font-sans font-medium tracking-widest uppercase transition-colors ${
                  mode === 'email' ? 'bg-charcoal text-ivory' : 'text-stone-500 hover:text-charcoal'
                }`}
              >
                <Mail size={12} className="inline mr-1.5" />
                Email
              </button>
            </div>

            {mode === 'phone' ? (
              <form onSubmit={handlePhoneLogin} className="space-y-4">
                <div>
                  <label className="label-luxury">Phone Number</label>
                  <div className="flex">
                    <span className="flex items-center px-3 bg-stone-50 border border-stone-200 border-r-0 text-sm text-mink font-sans">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile number"
                      className="input-luxury flex-1"
                      required
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                  Send OTP
                </button>
              </form>
            ) : (
              <form className="space-y-4">
                <div>
                  <label className="label-luxury">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="input-luxury"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                  <ArrowRight size={16} />
                  Continue with Email
                </button>
              </form>
            )}

            <div className="mt-6 pt-6 border-t border-stone-100 text-center">
              <p className="font-sans text-xs text-mink">
                New to SKT KAPDEWALA?{' '}
                <Link href="/auth/register" className="text-charcoal font-medium hover:text-gold-600 transition-colors">
                  Create account
                </Link>
              </p>
            </div>
          </div>

          <p className="font-sans text-xs text-center text-mink mt-6">
            By signing in, you agree to our{' '}
            <Link href="/policies/terms" className="underline">Terms</Link> and{' '}
            <Link href="/policies/privacy" className="underline">Privacy Policy</Link>
          </p>
        </motion.div>
      </main>
      <Footer />
    </>
  );
}
