import type { Metadata, Viewport } from 'next';
import './globals.css';
import { RealtimeProvider } from '@/components/RealtimeProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import Navbar from '@/components/Navbar';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import ApexChatbot from '@/components/ApexChatbot';
import Footer from '@/components/Footer';
import LoadingScreen from '@/components/LoadingScreen';

export const metadata: Metadata = {
  title:
    'Apex World Foreign Employment Agencies (Pvt) Ltd | Global Recruitment & Talent Platform',
  description:
    'Connecting Talent with Global Opportunities. SLBFE Licensed International Recruitment Platform & Real-Time Talent Pool for Job Seekers and Foreign Employers.',
  icons: {
    icon: '/logo.jpg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#06142e',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-white text-apex-navy dark:bg-slate-950 dark:text-slate-100 antialiased transition-colors duration-300">
        <ThemeProvider>
          <RealtimeProvider>
            <LoadingScreen />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <ApexChatbot />
            <FloatingWhatsApp />
          </RealtimeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
