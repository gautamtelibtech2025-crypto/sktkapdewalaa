import { Header } from './layout/Header';
import { Footer } from './layout/Footer';

interface PlaceholderPageProps {
  title: string;
  description?: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-ivory">
        <div className="container-luxury py-16">
          <span className="label-caps text-gold-600 block mb-3">SKT Kapdewala</span>
          <h1 className="font-serif text-4xl md:text-5xl text-charcoal">{title}</h1>
          <p className="font-sans text-sm text-mink mt-4 max-w-xl">
            {description || 'Explore SKT KAPDEWALA premium menswear, crafted for fit, fabric, and everyday polish.'}
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
