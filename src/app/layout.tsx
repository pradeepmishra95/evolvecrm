import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gym CRM',
  description: 'Evolve MMA & Calisthenics CRM',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          richColors
          position="top-right"
          toastOptions={{
            style: {
              background: '#111827',
              border: '1px solid #1F2937',
              color: '#F8FAFC',
            },
          }}
        />
      </body>
    </html>
  );
}
