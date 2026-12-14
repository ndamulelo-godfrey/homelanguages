import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
const noto = Noto_Sans({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600', '700'], variable: '--font-noto' });

export const metadata: Metadata = {
  title: 'HomeLanguages — South African Indigenous Encyclopedias',
  description: 'Explore words, proverbs, animals, plants, and cultural heritage in Tshivenda and South African home languages.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ve" className={`${jakarta.variable} ${noto.variable}`}>
      <body className="bg-[#F8F5EE] text-[#1C1917] font-sans antialiased selection:bg-[#1F4E3D] selection:text-white">
        {children}
      </body>
    </html>
  );
}
