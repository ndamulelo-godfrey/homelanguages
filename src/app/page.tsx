import Link from 'next/link';
import { ArrowRight, BookOpen, Globe, ShieldCheck, Sparkles } from 'lucide-react';

const encyclopedias = [
  {
    slug: '/venda-encyclopedia',
    name: 'Venda Encyclopedia',
    localName: 'Ensaiklopidia ya Tshivenḓa',
    description: 'Maipfi, mirero, zwipuka, mirhi na mvelele ya Vhavenḓa.',
    status: 'live',
  },
  {
    slug: '#',
    name: 'Zulu Encyclopedia',
    localName: 'IsiZulu',
    description: 'Amagama, izaga, izilwane nezitshalo zesiZulu.',
    status: 'soon',
  },
  {
    slug: '#',
    name: 'Tsonga Encyclopedia',
    localName: 'Xitsonga',
    description: 'Marito, swivuriso, swiharhi na swimilana swa Xitsonga.',
    status: 'soon',
  },
  {
    slug: '#',
    name: 'Sepedi Encyclopedia',
    localName: 'Sesotho sa Leboa',
    description: 'Mantšu, diema, diphoofolo le dimela tša Sepedi.',
    status: 'soon',
  },
];

export default function UmbrellaHome() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[#E6DFD3] bg-[#F8F5EE]/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1F4E3D] text-white flex items-center justify-center font-bold text-lg shadow-sm">
              HL
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-[#1C1917]">HomeLanguages</span>
              <span className="hidden sm:inline-block ml-2 text-xs text-[#6B645B]">.co.za</span>
            </div>
          </div>

          <Link
            href="/venda-encyclopedia"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1F4E3D] text-white text-sm font-medium hover:bg-[#163A2D] transition"
          >
            <span>Venda Encyclopedia</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 w-full">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9E2D4] text-[#1F4E3D] text-xs font-semibold mb-5">
            <Globe className="w-3.5 h-3.5" />
            <span>South African Indigenous Knowledge Hub</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1917] leading-tight">
            Every home language deserves its own encyclopedia.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#57534E] leading-relaxed">
            Discover words, proverbs, idioms, native animals, medicinal plants, and folklore written in South Africa&apos;s own languages first.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {encyclopedias.map((item) =>
            item.status === 'live' ? (
              <Link
                key={item.name}
                href={item.slug}
                className="group rounded-2xl bg-white border-2 border-[#1F4E3D] p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1F4E3D] text-white">
                      LIVE
                    </span>
                    <BookOpen className="w-5 h-5 text-[#1F4E3D]" />
                  </div>
                  <h2 className="text-xl font-bold text-[#1C1917] group-hover:text-[#1F4E3D] transition">
                    {item.name}
                  </h2>
                  <p className="text-xs font-medium text-[#1F4E3D] mt-0.5">{item.localName}</p>
                  <p className="mt-3 text-sm text-[#57534E] leading-relaxed">{item.description}</p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F4E3D]">
                  <span>Open Encyclopedia</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ) : (
              <div
                key={item.name}
                className="rounded-2xl bg-white/60 border border-[#E6DFD3] p-6 flex flex-col justify-between opacity-80"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFECE6] text-[#78716C]">
                      Coming Soon
                    </span>
                    <Sparkles className="w-4 h-4 text-[#A8A29E]" />
                  </div>
                  <h2 className="text-lg font-bold text-[#44403C]">{item.name}</h2>
                  <p className="text-xs font-medium text-[#78716C] mt-0.5">{item.localName}</p>
                  <p className="mt-3 text-sm text-[#78716C] leading-relaxed">{item.description}</p>
                </div>
              </div>
            )
          )}
        </div>
      </main>

      <footer className="border-t border-[#E6DFD3] py-6 px-4 sm:px-6 text-xs text-[#78716C]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} HomeLanguages. Preserving South African heritage.</p>
          <Link href="/admin" className="inline-flex items-center gap-1 hover:text-[#1C1917] transition">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
