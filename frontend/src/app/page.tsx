import type { Metadata } from 'next';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/shop/HeroSection';
import { MarqueeSection } from './components/shop/MarqueeSection';
import { FeaturedProducts } from './components/shop/FeaturedProducts';
import { CategoryGrid } from './components/shop/CategoryGrid';
import { StoreSection } from './components/shop/StoreSection';
import { TestimonialsSection } from './components/shop/TestimonialsSection';
import { InstagramFeed } from './components/shop/InstagramFeed';

export const metadata: Metadata = {
  title: 'SKT KAPDEWALA - Premium Menswear | Rajasthan',
  description:
    'Discover premium menswear at SKT KAPDEWALA. Shirts, denim, formal wear, ethnic wear, accessories, and footwear from Rajasthan to your wardrobe.',
};

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <MarqueeSection />
        <FeaturedProducts />
        <CategoryGrid />
        <StoreSection />
        <TestimonialsSection />
        <InstagramFeed />
      </main>
      <Footer />
    </>
  );
}
