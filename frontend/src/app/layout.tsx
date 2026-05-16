import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'SKT KAPDEWALA — Premium Fashion Brand',
    template: '%s | SKT KAPDEWALA',
  },
  description:
    'Discover premium clothing at SKT KAPDEWALA. Authentic Rajasthani fashion, luxury fabrics, and timeless elegance.',
  keywords: ['SKT KAPDEWALA', 'premium clothing', 'Rajasthan fashion', 'ethnic wear'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans bg-ivory text-charcoal antialiased">
        <Providers>
          {children}
          <Toaster
            position="bottom-center"
            toastOptions={{
              style: {
                fontFamily: 'var(--font-jost)',
                background: '#FEFCF8',
                color: '#1A1A1A',
                border: '1px solid #E8E8E0',
                borderRadius: '2px',
                fontSize: '0.875rem',
              },
              success: {
                iconTheme: { primary: '#C08900', secondary: '#FEFCF8' },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
