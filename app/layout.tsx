import type { Metadata } from 'next';
import './globals.css';
import { RealtimeProvider } from '@/components/RealtimeProvider';
import Navbar from '@/components/Navbar';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title:
    'Apex World Foreign Employment Agencies (Pvt) Ltd | Global Recruitment & Talent Platform',
  description:
    'Connecting Talent with Global Opportunities. SLBFE Licensed International Recruitment Platform & Real-Time Talent Pool for Job Seekers and Foreign Employers.',
  icons: {
    icon: '/logo.jpg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-apex-navy antialiased">
        <RealtimeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingWhatsApp />
        </RealtimeProvider>
      </body>
    </html>
  );
}
