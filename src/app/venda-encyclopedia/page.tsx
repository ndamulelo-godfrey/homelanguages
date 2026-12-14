'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Compass,
  PlusCircle,
  Crown,
  X,
  BookOpen,
  Quote,
  Music,
  Play,
  Trees,
  Sparkles,
  CheckCircle2,
  Globe,
  ExternalLink,
  ShoppingBag,
} from 'lucide-react';
import {
  supabase,
  Entry,
  AdItem,
  Category,
  normalizeVenda,
  getYouTubeId,
  pairLyricsLines,
} from '@/lib/supabase';
import { Lang, uiText } from '@/lib/dictionary';
import { getLanguageTheme } from '@/lib/themes';

export default function VendaEncyclopediaPage() {
  const theme = getLanguageTheme('venda-encyclopedia');
  const [lang, setLang] = useState<Lang>('ven');
  const t = uiText[lang];

  const [entries, setEntries] = useState<Entry[]>([]);
  const [ads, setAds] = useState<AdItem[]>([]);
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
  const [formYoutube, setFormYoutube] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formContributor, setFormContributor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitDone, setSubmitDone] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [entriesRes, adsRes] = await Promise.all([
        supabase
          .from('entries')
          .select('*')
          .eq('encyclopedia', 'venda-encyclopedia')
          .eq('status', 'approved')
          .order('created_at', { ascending: false }),
        supabase
          .from('ads')
          .select('*')
          .eq('is_active', true)
          .in('encyclopedia', ['all', 'venda-encyclopedia'])
          .order('created_at', { ascending: false }),
      ]);

      if (!entriesRes.error && entriesRes.data) {
        setEntries(entriesRes.data as Entry[]);
      }
      if (!adsRes.error && adsRes.data) {
        setAds(adsRes.data as AdItem[]);
      }
      setLoading(false);
    }
    loadData();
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

  const bannerAd = useMemo(() => ads.find((a) => a.placement === 'banner') || null, [ads]);
  const gridAds = useMemo(() => ads.filter((a) => a.placement === 'grid'), [ads]);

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
        example_local: formCategory === 'lyrics' ? null : formExample.trim() || null,
        title_en: formTitleEn.trim() || null,
        definition_en: formDefEn.trim() || null,
        youtube_url: formCategory === 'lyrics' ? formYoutube.trim() || null : null,
        image_url: formCategory === 'lyrics' ? null : formImage.trim() || null,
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
      setFormYoutube('');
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
      case 'lyrics':
        return t.catLyricsShort;
      case 'animal':
        return t.catAnimalShort;
      case 'plant':
        return t.catPlantShort;
    }
  }

  const selectedYouTubeId = selectedEntry ? getYouTubeId(selectedEntry.youtube_url) : null;
  const pairedLines =
    selectedEntry && selectedEntry.category === 'lyrics'
      ? pairLyricsLines(selectedEntry.definition_local, selectedEntry.definition_en)
      : [];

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
              style={{ backgroundColor: theme.primary }}
              className="w-9 h-9 rounded-lg text-white flex items-center justify-center font-bold text-sm shrink-0 hover:opacity-90 transition"
            >
              {theme.badge}
            </Link>
            <div className="truncate">
              <div className="font-bold text-base sm:text-lg text-[#1C1917] leading-none truncate">
                {theme.name}
              </div>
              <div className="text-[11px] text-[#6B645B] mt-0.5 truncate">{t.siteSubtitle}</div>
            </div>
          </div>

          {/* Nav Actions */}
          <nav className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => scrollToExplore('all')}
              className="hidden md:inline-flex items-center gap-1.5 text-sm font-medium text-[#44403C] hover:opacity-80 transition cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{t.navExplore}</span>
            </button>

            <button
              onClick={() => {
                setSubmitDone(false);
                setShowContribute(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#D6CEC0] text-xs sm:text-sm font-medium text-[#1C1917] hover:border-[#1F4E3D] transition cursor-pointer"
            >
              <PlusCircle style={{ color: theme.primary }} className="w-4 h-4" />
              <span>{t.navContribute}</span>
            </button>

            <button
              onClick={() => setShowPremium(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100/80 border border-amber-300 text-xs sm:text-sm font-medium text-amber-900 hover:bg-amber-200/70 transition cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-amber-700" />
              <span>{t.navPremium}</span>
            </button>

            {/* ENG <-> VEN Toggle */}
            <button
              onClick={() => setLang((prev) => (prev === 'ven' ? 'en' : 'ven'))}
              title={lang === 'ven' ? 'Switch site interface to English' : 'Humisani kha Tshivenḓa'}
              style={{ backgroundColor: theme.primary }}
              className="inline-flex items-center justify-center min-w-[3.25rem] h-9 px-3 rounded-full text-white text-xs sm:text-sm font-bold tracking-wide hover:opacity-90 transition shadow-sm cursor-pointer"
            >
              {lang === 'ven' ? 'ENG' : 'VEN'}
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
              style={{ backgroundColor: theme.primary }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-white text-sm font-semibold hover:opacity-90 transition shadow-sm cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{t.btnSearch}</span>
            </button>
            <button
              onClick={() => {
                setQuery('');
                scrollToExplore('all');
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-[#D6CEC0] text-[#1C1917] text-sm font-semibold hover:border-[#1F4E3D] transition cursor-pointer"
            >
              <Compass style={{ color: theme.primary }} className="w-4 h-4" />
              <span>{t.btnExplore}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Featured Category Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-6 w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm sm:text-base font-bold text-[#1C1917]">{t.featuredHeading}</h2>
          <Link href="/" className="text-xs text-[#6B645B] hover:text-[#1C1917] inline-flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" />
            <span>HomeLanguages</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <button
            onClick={() => scrollToExplore('word')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:shadow-sm transition cursor-pointer"
          >
            <div
              style={{ backgroundColor: theme.softBg, color: theme.primary }}
              className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm mb-3"
            >
              A–Z
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catWord}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Maipfi</div>
          </button>

          <button
            onClick={() => scrollToExplore('proverb')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:shadow-sm transition cursor-pointer"
          >
            <div
              style={{ backgroundColor: theme.softBg, color: theme.primary }}
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
            >
              <Quote className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catProverb}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Mirero</div>
          </button>

          <button
            onClick={() => scrollToExplore('lyrics')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:shadow-sm transition cursor-pointer"
          >
            <div
              style={{ backgroundColor: theme.softBg, color: theme.primary }}
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
            >
              <Music className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catLyrics}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Nyimbo</div>
          </button>

          <button
            onClick={() => scrollToExplore('animal')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:shadow-sm transition cursor-pointer"
          >
            <div
              style={{ backgroundColor: theme.softBg, color: theme.primary }}
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catAnimal}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Zwipuka</div>
          </button>

          <button
            onClick={() => scrollToExplore('plant')}
            className="text-left rounded-2xl bg-white border border-[#E6DFD3] p-4 hover:shadow-sm transition cursor-pointer"
          >
            <div
              style={{ backgroundColor: theme.softBg, color: theme.primary }}
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
            >
              <Trees className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-[#1C1917]">{t.catPlant}</div>
            <div className="text-xs text-[#78716C] mt-0.5">Mirhi</div>
          </button>

          <button
            onClick={() => setShowPremium(true)}
            className="text-left rounded-2xl bg-amber-50/80 border border-amber-200 p-4 hover:border-amber-400 transition cursor-pointer"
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
              <span style={{ color: theme.primary }} className="font-bold mr-2">
                {t.proverbOfDay}:
              </span>
              <span className="font-semibold text-[#1C1917]">&ldquo;{proverbOfDay.title}&rdquo;</span>
              <span className="text-[#57534E] ml-2">— {proverbOfDay.definition_local}</span>
            </div>
            <button
              onClick={() => setSelectedEntry(proverbOfDay)}
              style={{ color: theme.primary }}
              className="text-xs font-semibold hover:underline shrink-0 text-left cursor-pointer"
            >
              {t.btnExplore} →
            </button>
          </div>
        )}

        {/* Reserved Product Showcase Strip (Non-Intrusive Banner Box) */}
        <div className="mt-5">
          {bannerAd ? (
            <a
              href={bannerAd.target_url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="group rounded-2xl bg-white border border-[#E6DFD3] p-3.5 sm:p-4 flex items-center gap-4 hover:shadow-sm transition"
            >
              <img
                src={bannerAd.image_url}
                alt={bannerAd.title}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover bg-[#F3EFE6] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-[#F3EFE6] text-[#6B645B]">
                    {bannerAd.source_name ? `Featured • ${bannerAd.source_name}` : 'Featured Product'}
                  </span>
                </div>
                <h3 className="font-bold text-sm sm:text-base text-[#1C1917] mt-1 truncate">
                  {bannerAd.title}
                </h3>
                {bannerAd.subtitle && (
                  <p className="text-xs sm:text-sm text-[#57534E] line-clamp-2 mt-0.5">
                    {bannerAd.subtitle}
                  </p>
                )}
              </div>
              <span
                style={{ color: theme.primary }}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold shrink-0"
              >
                <span>View</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          ) : (
            <div className="rounded-2xl bg-white/60 border border-dashed border-[#D6CEC0] px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#F3EFE6] text-[#78716C] flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#78716C]">
                    Product Showcase Space
                  </div>
                  <p className="text-xs text-[#57534E] truncate">
                    Reserved picture box for cultural books, crafts, and partner products (managed in Admin).
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Live Encyclopedia Results Grid */}
      <main ref={resultsRef} className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-16 flex-1 w-full">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-[#1C1917]">
            {t.resultsHeading} ({filteredEntries.length})
          </h2>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'word', 'proverb', 'lyrics', 'animal', 'plant'] as const).map((cat) => {
              const label =
                cat === 'all'
                  ? t.catAll
                  : cat === 'word'
                  ? t.catWordShort
                  : cat === 'proverb'
                  ? t.catProverbShort
                  : cat === 'lyrics'
                  ? t.catLyricsShort
                  : cat === 'animal'
                  ? t.catAnimalShort
                  : t.catPlantShort;

              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={active ? { backgroundColor: theme.primary } : undefined}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'text-white'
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
              style={{ backgroundColor: theme.primary }}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-sm font-semibold hover:opacity-90 transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.navContribute}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredEntries.map((item) => {
              const ytId = item.category === 'lyrics' ? getYouTubeId(item.youtube_url) : null;
              const thumbUrl =
                item.image_url || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null);

              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedEntry(item)}
                  className="group rounded-2xl bg-white border border-[#E6DFD3] overflow-hidden hover:shadow-md transition flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    {thumbUrl && (
                      <div className="relative h-44 w-full bg-[#EFECE4] overflow-hidden">
                        <img
                          src={thumbUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {ytId && (
                          <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                            <div
                              style={{ backgroundColor: theme.primary }}
                              className="w-11 h-11 rounded-full text-white flex items-center justify-center shadow-md"
                            >
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          style={{ backgroundColor: theme.softBg, color: theme.primary }}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                        >
                          {categoryBadge(item.category)}
                        </span>
                        {lang === 'en' && item.title_en && (
                          <span className="text-xs font-medium text-[#78716C]">{item.title_en}</span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-[#1C1917] transition">{item.title}</h3>

                      <p className="mt-2 text-sm text-[#44403C] leading-relaxed line-clamp-3 whitespace-pre-line">
                        {item.definition_local}
                      </p>

                      {lang === 'en' && (
                        <p className="mt-2 pt-2 border-t border-[#F3EFE6] text-xs text-[#6B645B] italic line-clamp-2">
                          {item.definition_en || t.noEnglishYet}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-[#FAF8F3] border-t border-[#F0EAE0] flex items-center justify-between">
                    <span className="text-[11px] text-[#78716C]">
                      {item.contributor_name ? `By ${item.contributor_name}` : theme.name}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Reserved Product Showcase Grid Boxes at Bottom of Page */}
        <section className="mt-12 pt-8 border-t border-[#E6DFD3]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs uppercase tracking-wider font-bold text-[#78716C]">
              Featured Products &amp; Books
            </h3>
            <span className="text-[11px] text-[#A8A29E]">Partner Showcase</span>
          </div>

          {gridAds.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gridAds.map((ad) => (
                <a
                  key={ad.id}
                  href={ad.target_url}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="group rounded-2xl bg-white border border-[#E6DFD3] overflow-hidden hover:shadow-md transition flex flex-col"
                >
                  <div className="h-40 w-full bg-[#F3EFE6] overflow-hidden">
                    <img
                      src={ad.image_url}
                      alt={ad.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[#78716C]">
                        {ad.source_name || 'Partner Product'}
                      </span>
                      <h4 className="font-bold text-sm text-[#1C1917] mt-1">{ad.title}</h4>
                      {ad.subtitle && (
                        <p className="text-xs text-[#57534E] mt-1 line-clamp-2">{ad.subtitle}</p>
                      )}
                    </div>
                    <div
                      style={{ color: theme.primary }}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold"
                    >
                      <span>View Product</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="rounded-2xl bg-white/50 border border-dashed border-[#D6CEC0] p-5 flex flex-col items-center justify-center text-center min-h-[150px]"
                >
                  <ShoppingBag className="w-6 h-6 text-[#A8A29E] mb-2" />
                  <div className="text-xs font-semibold text-[#78716C]">Reserved Product Box #{slot}</div>
                  <p className="text-[11px] text-[#A8A29E] mt-1">
                    Add a product picture &amp; link in Admin → Product Ads
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Entry Detail Modal (Single X Close Button) */}
      {selectedEntry && (
        <div
          onClick={() => setSelectedEntry(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl border border-[#E6DFD3]"
          >
            {/* Header bar with single X close button */}
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur px-6 py-4 border-b border-[#F0EAE0] flex items-center justify-between gap-2">
              <span
                style={{ backgroundColor: theme.softBg, color: theme.primary }}
                className="px-3 py-1 rounded-full text-xs font-semibold"
              >
                {categoryBadge(selectedEntry.category)}
              </span>
              <button
                onClick={() => setSelectedEntry(null)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-[#F3EFE6] text-[#57534E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* YouTube Video Player for Song Lyrics */}
            {selectedEntry.category === 'lyrics' && selectedYouTubeId && (
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${selectedYouTubeId}`}
                  title={selectedEntry.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            )}

            {/* Image for Non-Song Entries */}
            {selectedEntry.category !== 'lyrics' && selectedEntry.image_url && (
              <img
                src={selectedEntry.image_url}
                alt={selectedEntry.title}
                className="w-full h-56 object-cover"
              />
            )}

            <div className="p-6">
              <h3 className="text-2xl font-bold text-[#1C1917]">{selectedEntry.title}</h3>
              {selectedEntry.title_en && (
                <p className="text-sm font-medium text-[#78716C] mt-0.5">{selectedEntry.title_en}</p>
              )}

              {selectedEntry.category === 'lyrics' ? (
                <div className="mt-5">
                  <div
                    style={{ color: theme.primary }}
                    className="text-xs font-bold uppercase tracking-wider mb-3"
                  >
                    {t.lyricsHeading}
                  </div>
                  <div className="space-y-2.5 divide-y divide-[#F3EFE6]">
                    {pairedLines.map((pair, idx) =>
                      pair.local.trim() === '' ? (
                        <div key={idx} className="h-3 border-none" />
                      ) : (
                        <div key={idx} className="pt-2.5 first:pt-0">
                          <p className="text-base font-semibold text-[#1C1917] leading-snug">
                            {pair.local}
                          </p>
                          {pair.en && (
                            <p className="text-sm text-[#6B645B] italic leading-snug mt-0.5">
                              {pair.en}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                  {!selectedEntry.definition_en && (
                    <p className="mt-4 pt-3 border-t border-[#E6DFD3] text-xs text-[#78716C] italic">
                      {t.noEnglishYet}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <p className="mt-4 text-base text-[#292524] leading-relaxed whitespace-pre-line">
                    {selectedEntry.definition_local}
                  </p>

                  {selectedEntry.example_local && (
                    <div className="mt-4 p-3.5 rounded-xl bg-[#F8F5EE] border border-[#E6DFD3] text-sm">
                      <span style={{ color: theme.primary }} className="font-bold mr-1.5">
                        {t.exampleLabel}
                      </span>
                      <span className="italic text-[#44403C]">{selectedEntry.example_local}</span>
                    </div>
                  )}

                  {selectedEntry.definition_en && (
                    <div className="mt-5 pt-4 border-t border-[#E6DFD3]">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#78716C] mb-1">
                        English
                      </div>
                      <p className="text-sm text-[#57534E] leading-relaxed whitespace-pre-line">
                        {selectedEntry.definition_en}
                      </p>
                    </div>
                  )}
                </>
              )}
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
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-[#F3EFE6] text-[#57534E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#57534E] mb-5">{t.contributeDesc}</p>

            {submitDone ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center">
                <CheckCircle2 style={{ color: theme.primary }} className="w-10 h-10 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1C1917]">{t.submitSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleContributeSubmit} className="space-y-3.5 text-sm">
                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldCategory}</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as Category)}
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 bg-white focus:outline-none"
                  >
                    <option value="word">{t.catWordShort}</option>
                    <option value="proverb">{t.catProverbShort}</option>
                    <option value="lyrics">{t.catLyricsShort}</option>
                    <option value="animal">{t.catAnimalShort}</option>
                    <option value="plant">{t.catPlantShort}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">
                    {formCategory === 'lyrics' ? t.fieldSongTitle : t.fieldTitle} *
                  </label>
                  <input
                    required
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder={formCategory === 'lyrics' ? 'e.g. Ndi a ni funa — Makhadzi' : 'e.g. Ndou / Mukwa'}
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none"
                  />
                </div>

                {formCategory === 'lyrics' && (
                  <div>
                    <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldYoutube}</label>
                    <input
                      type="url"
                      value={formYoutube}
                      onChange={(e) => setFormYoutube(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">
                    {formCategory === 'lyrics' ? t.fieldLyrics : t.fieldDef} *
                  </label>
                  <textarea
                    required
                    rows={formCategory === 'lyrics' ? 5 : 3}
                    value={formDef}
                    onChange={(e) => setFormDef(e.target.value)}
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none"
                  />
                </div>

                {formCategory !== 'lyrics' && (
                  <div>
                    <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldExample}</label>
                    <input
                      type="text"
                      value={formExample}
                      onChange={(e) => setFormExample(e.target.value)}
                      className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldTitleEn}</label>
                    <input
                      type="text"
                      value={formTitleEn}
                      onChange={(e) => setFormTitleEn(e.target.value)}
                      className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldName}</label>
                    <input
                      type="text"
                      value={formContributor}
                      onChange={(e) => setFormContributor(e.target.value)}
                      className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#1C1917] mb-1">
                    {formCategory === 'lyrics' ? t.fieldLyricsEn : t.fieldDefEn}
                  </label>
                  {formCategory === 'lyrics' && (
                    <p className="text-xs text-[#6B645B] mb-1">
                      Put each English line on the same line number so it appears directly under each Tshivenda line.
                    </p>
                  )}
                  <textarea
                    rows={formCategory === 'lyrics' ? 5 : 2}
                    value={formDefEn}
                    onChange={(e) => setFormDefEn(e.target.value)}
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none"
                  />
                </div>

                {formCategory !== 'lyrics' && (
                  <div>
                    <label className="block font-semibold text-[#1C1917] mb-1">{t.fieldImage}</label>
                    <input
                      type="url"
                      value={formImage}
                      onChange={(e) => setFormImage(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: theme.primary }}
                  className="w-full py-3 rounded-full text-white font-semibold hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? '...' : t.btnSubmit}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Premium Preview Modal (Single X Close Button) */}
      {showPremium && (
        <div
          onClick={() => setShowPremium(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-amber-200 text-center relative"
          >
            <button
              onClick={() => setShowPremium(false)}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#F3EFE6] text-[#57534E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-3">
              <Crown className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#1C1917]">{t.premiumTitle}</h3>
            <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{t.premiumDesc}</p>
          </div>
        </div>
      )}
    </div>
  );
}
