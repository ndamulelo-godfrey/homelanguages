import Link from 'next/link';
import { Globe, ArrowRight, BookOpen } from 'lucide-react';
import { languageThemes } from '@/lib/themes';

const encyclopedias = [
  {
    slug: 'venda-encyclopedia',
    name: 'Venda Encyclopedia',
    localName: 'Ensaiklopidia ya Tshivenḓa',
    description: 'Maipfi, mirero, nyimbo, zwipuka, mirhi na dzingano dza Tshivenḓa.',
    active: true,
    href: '/venda-encyclopedia',
  },
  {
    slug: 'zulu-encyclopedia',
    name: 'Zulu Encyclopedia',
    localName: 'IsiZulu (Hu si kale)',
    description: 'Amagama, izaga, izilwane nezihlahla zesiZulu.',
    active: false,
    href: '#',
  },
  {
    slug: 'tsonga-encyclopedia',
    name: 'Tsonga Encyclopedia',
    localName: 'Xitsonga (Hu si kale)',
    description: 'Marito, swivuriso, swiharhi na mirhi ya Xitsonga.',
    active: false,
    href: '#',
  },
  {
    slug: 'sepedi-encyclopedia',
    name: 'Sepedi Encyclopedia',
    localName: 'Sesotho sa Leboa (Hu si kale)',
    description: 'Mantšu, diema, diphoofolo le mehlare ya Sepedi.',
    active: false,
    href: '#',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#E6DFD3] bg-[#F8F5EE]/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1F4E3D] text-white flex items-center justify-center font-bold text-sm">
              HL
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-[#1C1917]">HomeLanguages</span>
              <span className="hidden sm:inline text-xs text-[#6B645B] ml-2">South Africa</span>
            </div>
          </div>

          <Link
            href="/admin"
            className="text-xs font-medium text-[#6B645B] hover:text-[#1F4E3D] transition-colors"
          >
            Admin
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 w-full">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFECE4] text-[#1F4E3D] text-xs font-semibold mb-5">
            <Globe className="w-3.5 h-3.5" />
            <span>South African Indigenous Encyclopedias</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1917] leading-tight">
            Preserving our languages, proverbs, songs, and heritage.
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#57534E] leading-relaxed">
            Explore living encyclopedias written in South Africa&apos;s home languages—complete with
            definitions, proverbs, song lyrics, native animals, plants, and folklore.
          </p>
        </div>

        {/* Language Cards Grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {encyclopedias.map((item) => {
            const theme = languageThemes[item.slug];
            return item.active ? (
              <Link
                key={item.slug}
                href={item.href}
                className="group rounded-2xl bg-white border border-[#E6DFD3] p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      style={{ backgroundColor: theme.primary }}
                      className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-sm"
                    >
                      {theme.badge}
                    </span>
                    <span
                      style={{ backgroundColor: theme.softBg, color: theme.accentText }}
                      className="text-xs font-semibold px-2.5 py-1 rounded-full"
                    >
                      Live
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-[#1C1917]">
                    {item.name}
                  </h2>
                  <p style={{ color: theme.accentText }} className="text-xs font-medium mt-0.5">
                    {item.localName}
                  </p>
                  <p className="mt-3 text-sm text-[#57534E] leading-relaxed">{item.description}</p>
                </div>

                <div
                  style={{ color: theme.accentText }}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold"
                >
                  <span>Open Encyclopedia</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ) : (
              <div
                key={item.slug}
                className="rounded-2xl bg-[#F3EFE6]/70 border border-[#E6DFD3] p-6 flex flex-col justify-between opacity-85"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      style={{ backgroundColor: theme.softBg, color: theme.accentText }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                    >
                      {theme.badge}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#E6DFD3] text-[#6B645B]">
                      Coming Soon
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-[#44403C]">{item.name}</h2>
                  <p className="text-xs font-medium text-[#78716C] mt-0.5">{item.localName}</p>
                  <p className="mt-3 text-sm text-[#78716C] leading-relaxed">{item.description}</p>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#78716C]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>In preparation</span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E6DFD3] py-6 text-center text-xs text-[#78716C]">
        © 2026 HomeLanguages • Built for South African Indigenous Languages
      </footer>
    </div>
  );
}
