import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Admin — SKT KAPDEWALA', template: '%s | SKT Admin' },
  description: 'Admin Dashboard for SKT KAPDEWALA',
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
