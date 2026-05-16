import { Metadata } from 'next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { StoreSection } from '../components/shop/StoreSection';

export const metadata: Metadata = {
  title: 'Our Stores — SKT KAPDEWALA',
  description: 'Visit SKT KAPDEWALA stores in Bhinder and Udaipur, or shop online.',
};

export default function StoresPage() {
  return (
    <>
      <Header />
      <main>
        <div className="bg-cream-50 border-b border-stone-100">
          <div className="container-luxury py-12">
            <span className="label-caps text-gold-600 block mb-2">Find Us</span>
            <h1 className="font-serif text-5xl text-charcoal">Our Stores</h1>
          </div>
        </div>
        <StoreSection />
      </main>
      <Footer />
    </>
  );
}
