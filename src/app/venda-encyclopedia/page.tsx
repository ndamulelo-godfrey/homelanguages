'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Compass,
  PlusCircle,
  Crown,
  X,
  Share2,
  BookOpen,
  Quote,
  Trees,
  Sparkles,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import { supabase, Entry, Category, normalizeVenda } from '@/lib/supabase';
import { Lang, uiText } from '@/lib/dictionary';

export default function VendaEncyclopediaPage() {
  const [lang, setLang] = useState<Lang>('ven');
  const t = uiText[lang];

  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | Category>('all');
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);

  // Modals
  const [showContribute, setShowContribute] = useState(false);
  const [showPremium, setShowPremium] = useState(false);

  // Contribution form state
  const [formCategory, setFormCategory] = useState<Category>('word');
  const [formTitle, setFormTitle] = useState('');
  const [formDef, setFormDef] = useState('');
  const [formExample, setFormExample] = useState('');
  const [formTitleEn, setFormTitleEn] = useState('');
  const [formDefEn, setFormDefEn] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formContributor, setFormContributor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitDone, setSubmitDone] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadEntries() {
      setLoading(true);
      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('encyclopedia', 'venda-encyclopedia')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setEntries(data as Entry[]);
      }
      setLoading(false);
    }
    loadEntries();
  }, []);

  const filteredEntries = useMemo(() => {
    const cleanQuery = normalizeVenda(query);
    return entries.filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!cleanQuery) return true;

      const haystack = normalizeVenda(
        [item.title, item.title_plain, item.definition_local, item.title_en || '', item.definition_en || ''].join(' ')
      );
      return haystack.includes(cleanQuery);
    });
  }, [entries, query, selectedCategory]);

  const proverbOfDay = useMemo(() => {
    const proverbs = entries.filter((e) => e.category === 'proverb');
    return proverbs[0] || null;
  }, [entries]);

  function scrollToExplore(cat: 'all' | Category = 'all') {
    setSelectedCategory(cat);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleContributeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim() || !formDef.trim()) return;
    setSubmitting(true);

    const { error } = await supabase.from('entries').insert([
      {
        encyclopedia: 'venda-encyclopedia',
        category: formCategory,
        title: formTitle.trim(),
        title_plain: normalizeVenda(formTitle),
        definition_local: formDef.trim(),
        example_local: formExample.trim() || null,
        title_en: formTitleEn.trim() || null,
        definition_en: formDefEn.trim() || null,
        image_url: formImage.trim() || null,
        contributor_name: formContributor.trim() || null,
        status: 'pending',
      },
    ]);

    setSubmitting(false);
    if (!error) {
      setSubmitDone(true);
      setFormTitle('');
      setFormDef('');
      setFormExample('');
      setFormTitleEn('');
      setFormDefEn('');
      setFormImage('');
      setFormContributor('');
    }
  }

  function categoryBadge(cat: Category) {
    switch (cat) {
      case 'word':
        return t.catWordShort;
      case 'proverb':
        return t.catProverbShort;
      case 'animal':
        return t.catAnimalShort;
      case 'plant':
        return t.catPlantShort;
    }
  }

  function shareWhatsApp(item: Entry) {
    const text = `*${item.title}* (${categoryBadge(item.category)})\n${item.definition_local}\n\n— Venda Encyclopedia (HomeLanguages)`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#F8F5EE]/95 backdrop-blur border-b border-[#E6DFD3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              title={t.allLanguages}
              className="w-9 h-9 rounded-lg bg-[#1F4E3D] text-white flex items-center justify-center font-bold text-sm shrink-0 hover:bg-[#163A2D] transition"
            >
              VE
            </Link>
            <div className="truncate">
              <div className="font-bold text-base sm:text-lg text-[#1C1917] leading-none truncate">
                Venda Encyclopedia
              </div>
              <div className="text-[11px] text-[#6B645B] mt-0.5 truncate">{t.siteSubtitle}</div>
            </div>
          </div>

          {/* Nav Actions */}
          <nav className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => scrollToExplore('all')}
              className="hidden md:inline-flex items-center gap-1.5 text-sm font-medium text-[#44403C] hover:text-[#1F4E3D] transition cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{t.navExplore}</span>
            </button>

            <button
              onClick={() => {
                setSubmitDone(false);
                setShowContribute(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#D6CEC0] text-xs sm:text-sm font-medium text-[#1C1917] hover:border-[#1F4E3D] hover:text-[#1F4E3D] transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#1F4E3D]" />
              <span>{t.navContribute}</span>
            </button>

            <button
              onClick={() => setShowPremium(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100/80 border border-amber-300 text-xs sm:text-sm font-medium text-amber-900 hover:bg-amber-200/70 transition cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-amber-700" />
              <span>{t.navPremium}</span>
            </button>

            {/* ENG <-> Chinese Symbol Toggle */}
            <button
              onClick={() => setLang((prev) => (prev === 'ven' ? 'en' : 'ven'))}
              title={lang === 'ven' ? 'Switch site interface to English' : 'Humisani kha Tshivenḓa'}
              className="inline-flex items-center justify-center min-w-[3.25rem] h-9 px-3 rounded-full bg-[#1F4E3D] text-white text-xs sm:text-sm font-bold tracking-wide hover:bg-[#163A2D] transition shadow-sm cursor-pointer"
            >
              {lang === 'ven' ? 'ENG' : '文'}
            </button>
          </nav>
        </div>
      </header>

      {/* Search Hero */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-8 sm:pt-16 sm:pb-12 text-center w-full">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1917] leading-tight">
          {t.heroTitle}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#57534E] max-w-xl mx-auto">
          {t.heroSubtitle}
        </p>

        {/* Search Input */}
        <div className="mt-7 max-w-2xl mx-auto">
          <div className="relative flex items-center bg-white rounded-full border border-[#D6CEC0] shadow-sm focus-within:border-[#1F4E3D] focus-within:ring-2 focus-within:ring-[#1F4E3D]/20 transition">
            <Search className="w-5 h-5 text-[#78716C] ml-4 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') scrollToExplore(selectedCategory);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full py-3.5 px-3 bg-transparent text-sm sm:text-base text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="p-2 mr-1 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search & Explore Buttons */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              onClick={() => scrollToExplore(selectedCategory)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1F4E3D] text-white text-sm font-semibold hover:bg-[#163A2D] transition shadow-sm cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{t.btnSearch}</span>
            </button>
            <button
              onClick={() => {
                setQuery('');
                scrollToExplore('all');
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-[#D6CEC0] text-[#1C1917] text-sm font-semibold hover:border-[#1F4E3D] hover:text-[#1F4E3D] transition cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#1F4E3D]" />
              <span>{t.btnExplore}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Featured Category Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-8 w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm sm:text-base font-bold text-[#1C1917]">{t.featuredHeading}</h2>
          <Link href="/" className="text-xs text-[#6B645B] hover:text-[#1F4E3D] inline-flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" />
            <span>HomeLanguages</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <button
            onClick={() => scrollToExplore('word')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:border-[#1F4E3D] hover:shadow-sm transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F3EFE6] text-[#1F4E3D] flex items-center justify-center font-bold text-sm mb-3">
              A–Z
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catWord}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Maipfi</div>
          </button>

          <button
            onClick={() => scrollToExplore('proverb')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:border-[#1F4E3D] hover:shadow-sm transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F3EFE6] text-[#1F4E3D] flex items-center justify-center mb-3">
              <Quote className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catProverb}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Mirero</div>
          </button>

          <button
            onClick={() => scrollToExplore('animal')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:border-[#1F4E3D] hover:shadow-sm transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F3EFE6] text-[#1F4E3D] flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catAnimal}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Zwipuka</div>
          </button>

          <button
            onClick={() => scrollToExplore('plant')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:border-[#1F4E3D] hover:shadow-sm transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F3EFE6] text-[#1F4E3D] flex items-center justify-center mb-3">
              <Trees className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catPlant}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Mirhi</div>
          </button>

          <button
            onClick={() => setShowPremium(true)}
            className="col-span-2 sm:col-span-1 text-left rounded-2xl bg-amber-50/80 border border-amber-200 p-4 hover:border-amber-400 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[10px] font-bold">
                <Crown className="w-3 h-3" />
                {t.catFolkloreSub}
              </span>
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catFolklore}</div>
            <div className="text-xs text-amber-800 mt-0.5">Dzingano</div>
          </button>
        </div>

        {/* Proverb of the Day Banner */}
        {proverbOfDay && (
          <div className="mt-5 rounded-2xl bg-[#EFECE4] border border-[#E2DACB] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-[#1F4E3D] mr-2">{t.proverbOfDay}:</span>
              <span className="font-semibold text-[#1C1917]">&ldquo;{proverbOfDay.title}&rdquo;</span>
              <span className="text-[#57534E] ml-2">— {proverbOfDay.definition_local}</span>
            </div>
            <button
              onClick={() => setSelectedEntry(proverbOfDay)}
              className="text-xs font-semibold text-[#1F4E3D] hover:underline shrink-0 text-left cursor-pointer"
            >
              {t.btnExplore} →
            </button>
          </div>
        )}
      </section>

      {/* Live Encyclopedia Results Grid */}
      <main ref={resultsRef} className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-16 flex-1 w-full">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-[#1C1917]">
            {t.resultsHeading} ({filteredEntries.length})
          </h2>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'word', 'proverb', 'animal', 'plant'] as const).map((cat) => {
              const label =
                cat === 'all'
                  ? t.catAll
                  : cat === 'word'
                  ? t.catWordShort
                  : cat === 'proverb'
                  ? t.catProverbShort
                  : cat === 'animal'
                  ? t.catAnimalShort
                  : t.catPlantShort;

              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#1F4E3D] text-white'
                      : 'bg-white border border-[#E6DFD3] text-[#57534E] hover:border-[#1F4E3D]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 rounded-2xl bg-white/70 border border-[#E6DFD3] animate-pulse" />
            ))}
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E6DFD3] p-10 text-center">
            <p className="text-sm sm:text-base text-[#57534E]">{t.noResults}</p>
            <button
              onClick={() => {
                setSubmitDone(false);
                setShowContribute(true);
              }}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1F4E3D] text-white text-sm font-semibold hover:bg-[#163A2D] transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.navContribute}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredEntries.map((item) => (
              <article
                key={item.id}
                onClick={() => setSelectedEntry(item)}
                className="group rounded-2xl bg-white border border-[#E6DFD3] overflow-hidden hover:border-[#1F4E3D] hover:shadow-md transition flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {item.image_url && (
                    <div className="h-44 w-full bg-[#EFECE4] overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3EFE6] text-[#1F4E3D]">
                        {categoryBadge(item.category)}
                      </span>
                      {lang === 'en' && item.title_en && (
                        <span className="text-xs font-medium text-[#78716C]">{item.title_en}</span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#1C1917] group-hover:text-[#1F4E3D] transition">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm text-[#44403C] leading-relaxed line-clamp-3">
                      {item.definition_local}
                    </p>

                    {lang === 'en' && (
                      <p className="mt-2 pt-2 border-t border-[#F3EFE6] text-xs text-[#6B645B] italic">
                        {item.definition_en || t.noEnglishYet}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#FAF8F3] border-t border-[#F0EAE0] flex items-center justify-between">
                  <span className="text-[11px] text-[#78716C]">
                    {item.contributor_name ? `By ${item.contributor_name}` : 'Venda Encyclopedia'}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      shareWhatsApp(item);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F4E3D] hover:underline cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Entry Detail Modal */}
      {selectedEntry && (
        <div
          onClick={() => setSelectedEntry(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl border border-[#E6DFD3]"
          >
            {selectedEntry.image_url && (
              <img
                src={selectedEntry.image_url}
                alt={selectedEntry.title}
                className="w-full h-56 object-cover"
              />
            )}
            <div className="p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F3EFE6] text-[#1F4E3D]">
                  {categoryBadge(selectedEntry.category)}
                </span>
                <button
                  onClick={() => setSelectedEntry(null)}
                  className="p-1.5 rounded-full hover:bg-[#F3EFE6] text-[#57534E] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3 className="mt-3 text-2xl font-bold text-[#1C1917]">{selectedEntry.title}</h3>
              {selectedEntry.title_en && (
                <p className="text-sm font-medium text-[#78716C] mt-0.5">{selectedEntry.title_en}</p>
              )}

              <p className="mt-4 text-base text-[#292524] leading-relaxed">
                {selectedEntry.definition_local}
              </p>

              {selectedEntry.example_local && (
                <div className="mt-4 p-3.5 rounded-xl bg-[#F8F5EE] border border-[#E6DFD3] text-sm">
                  <span className="font-bold text-[#1F4E3D] mr-1.5">{t.exampleLabel}</span>
                  <span className="italic text-[#44403C]">{selectedEntry.example_local}</span>
                </div>
              )}

              {selectedEntry.definition_en && (
                <div className="mt-4 pt-4 border-t border-[#E6DFD3]">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#78716C] mb-1">
                    English
                  </div>
                  <p className="text-sm text-[#57534E] leading-relaxed">{selectedEntry.definition_en}</p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  onClick={() => shareWhatsApp(selectedEntry)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1F4E3D] text-white text-xs sm:text-sm font-semibold hover:bg-[#163A2D] transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.shareWhatsapp}</span>
                </button>
                <button
                  onClick={() => setSelectedEntry(null)}
                  className="px-4 py-2 rounded-full border border-[#D6CEC0] text-xs sm:text-sm font-medium text-[#44403C] cursor-pointer"
                >
                  {t.premiumClose}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contribute Modal (Shela Mulenzhe) */}
      {showContribute && (
        <div
          onClick={() => setShowContribute(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl border border-[#E6DFD3]"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-bold text-[#1C1917]">{t.contributeTitle}</h3>
              <button
                onClick={() => setShowContribute(false)}
                className="p-1.5 rounded-full hover:bg-[#F3EFE6] text-[#57534E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#57534E] mb-5">{t.contributeDesc}</p>

            {submitDone ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#1F4E3D] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1C1917]">{t.submitSuccess}</p>
                <button
                  onClick={() => setShowContribute(false)}
                  className="mt-4 px-5 py-2 rounded-full bg-[#1F4E3D] text-white text-xs font-semibold cursor-pointer"
                >
                  {t.premiumClose}
                </button>
              </div>
            ) : (
              <form onSubmit={handleContributeSubmit} className="space-y-3.5 text-sm">
                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldCategory}</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as Category)}
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 bg-white focus:outline-none focus:border-[#1F4E3D]"
                  >
                    <option value="word">{t.catWordShort}</option>
                    <option value="proverb">{t.catProverbShort}</option>
                    <option value="animal">{t.catAnimalShort}</option>
                    <option value="plant">{t.catPlantShort}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldTitle} *</label>
                  <input
                    required
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Ndou / Mukwa"
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldDef} *</label>
                  <textarea
                    required
                    rows={3}
                    value={formDef}
                    onChange={(e) => setFormDef(e.target.value)}
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldExample}</label>
                  <input
                    type="text"
                    value={formExample}
                    onChange={(e) => setFormExample(e.target.value)}
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldTitleEn}</label>
                    <input
                      type="text"
                      value={formTitleEn}
                      onChange={(e) => setFormTitleEn(e.target.value)}
                      className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none focus:border-[#1F4E3D]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldName}</label>
                    <input
                      type="text"
                      value={formContributor}
                      onChange={(e) => setFormContributor(e.target.value)}
                      className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none focus:border-[#1F4E3D]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldDefEn}</label>
                  <input
                    type="text"
                    value={formDefEn}
                    onChange={(e) => setFormDefEn(e.target.value)}
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldImage}</label>
                  <input
                    type="url"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-full bg-[#1F4E3D] text-white font-semibold hover:bg-[#163A2D] transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? '...' : t.btnSubmit}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Premium Preview Modal */}
      {showPremium && (
        <div
          onClick={() => setShowPremium(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-amber-200 text-center"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-3">
              <Crown className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#1C1917]">{t.premiumTitle}</h3>
            <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{t.premiumDesc}</p>
            <button
              onClick={() => setShowPremium(false)}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#1F4E3D] text-white text-sm font-semibold cursor-pointer"
            >
              {t.premiumClose}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
