import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { VoyageStayProvider } from '@/components/VoyageStayProvider';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-plus-jakarta',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-source-code-pro',
});

export const metadata: Metadata = {
  title: 'VoyageStay — Search Hotels & Resorts',
  description:
    'Search, compare, and book verified hotels and resorts with transparent pricing, instant room selection, and trip management.',
  openGraph: {
    title: 'VoyageStay — Search Hotels & Resorts',
    description:
      'Search, compare, and book verified hotels and resorts with transparent pricing, instant room selection, and trip management.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VoyageStay — Search Hotels & Resorts',
    description:
      'Search, compare, and book verified hotels and resorts with transparent pricing, instant room selection, and trip management.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${dmSans.variable} ${sourceCodePro.variable}`}
    >
      <body suppressHydrationWarning className="bg-light-surface text-light-on-surface font-body antialiased">
        <VoyageStayProvider>{children}</VoyageStayProvider>
      </body>
    </html>
  );
}
