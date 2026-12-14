'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Trash2,
  LogOut,
  ShieldCheck,
  Plus,
  ArrowLeft,
  Pencil,
  X,
  ShoppingBag,
} from 'lucide-react';
import { supabase, Entry, AdItem, Category, normalizeVenda } from '@/lib/supabase';

export default function AdminPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const [entries, setEntries] = useState<Entry[]>([]);
  const [ads, setAds] = useState<AdItem[]>([]);
  const [tab, setTab] = useState<'pending' | 'add' | 'approved' | 'ads'>('approved');

  // Add new entry state
  const [category, setCategory] = useState<Category>('word');
  const [title, setTitle] = useState('');
  const [definitionLocal, setDefinitionLocal] = useState('');
  const [exampleLocal, setExampleLocal] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [definitionEn, setDefinitionEn] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit existing entry state
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [editCategory, setEditCategory] = useState<Category>('word');
  const [editTitle, setEditTitle] = useState('');
  const [editDefinitionLocal, setEditDefinitionLocal] = useState('');
  const [editExampleLocal, setEditExampleLocal] = useState('');
  const [editTitleEn, setEditTitleEn] = useState('');
  const [editDefinitionEn, setEditDefinitionEn] = useState('');
  const [editYoutubeUrl, setEditYoutubeUrl] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [updating, setUpdating] = useState(false);

  // Product Ad box state
  const [adTitle, setAdTitle] = useState('');
  const [adSubtitle, setAdSubtitle] = useState('');
  const [adSource, setAdSource] = useState('');
  const [adImageUrl, setAdImageUrl] = useState('');
  const [adTargetUrl, setAdTargetUrl] = useState('');
  const [adPlacement, setAdPlacement] = useState<'banner' | 'grid'>('banner');
  const [savingAd, setSavingAd] = useState(false);

  async function fetchAllData() {
    const [entriesRes, adsRes] = await Promise.all([
      supabase.from('entries').select('*').order('created_at', { ascending: false }),
      supabase.from('ads').select('*').order('created_at', { ascending: false }),
    ]);

    if (entriesRes.error) {
      setActionError(`Load failed: ${entriesRes.error.message}`);
    } else if (entriesRes.data) {
      setEntries(entriesRes.data as Entry[]);
    }

    if (!adsRes.error && adsRes.data) {
      setAds(adsRes.data as AdItem[]);
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const currentUser = data.session?.user?.email || null;
      setUserEmail(currentUser);
      setLoading(false);
      if (currentUser) fetchAllData();
    });
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
    } else if (data.user) {
      setUserEmail(data.user.email || null);
      fetchAllData();
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUserEmail(null);
    setEntries([]);
    setAds([]);
  }

  function startEditing(item: Entry) {
    setActionError('');
    setActionSuccess('');
    setEditingEntry(item);
    setEditCategory(item.category);
    setEditTitle(item.title);
    setEditDefinitionLocal(item.definition_local);
    setEditExampleLocal(item.example_local || '');
    setEditTitleEn(item.title_en || '');
    setEditDefinitionEn(item.definition_en || '');
    setEditYoutubeUrl(item.youtube_url || '');
    setEditImageUrl(item.image_url || '');
  }

  async function handleUpdateEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!editingEntry || !editTitle.trim() || !editDefinitionLocal.trim()) return;
    setUpdating(true);
    setActionError('');
    setActionSuccess('');

    const { error } = await supabase
      .from('entries')
      .update({
        category: editCategory,
        title: editTitle.trim(),
        title_plain: normalizeVenda(editTitle),
        definition_local: editDefinitionLocal.trim(),
        example_local: editCategory === 'lyrics' ? null : editExampleLocal.trim() || null,
        title_en: editTitleEn.trim() || null,
        definition_en: editDefinitionEn.trim() || null,
        youtube_url: editCategory === 'lyrics' ? editYoutubeUrl.trim() || null : null,
        image_url: editCategory === 'lyrics' ? null : editImageUrl.trim() || null,
      })
      .eq('id', editingEntry.id);

    setUpdating(false);

    if (error) {
      setActionError(`Update failed: ${error.message}`);
      return;
    }

    setEditingEntry(null);
    setActionSuccess('Entry updated successfully.');
    fetchAllData();
  }

  async function approveEntry(id: string) {
    setActionError('');
    setActionSuccess('');
    const { error } = await supabase.from('entries').update({ status: 'approved' }).eq('id', id);
    if (error) {
      setActionError(`Approve failed: ${error.message}`);
      return;
    }
    setActionSuccess('Entry approved and published.');
    fetchAllData();
  }

  async function deleteEntry(id: string) {
    setActionError('');
    setActionSuccess('');
    const { error } = await supabase.from('entries').delete().eq('id', id);
    if (error) {
      setActionError(`Delete failed: ${error.message}`);
      return;
    }
    fetchAllData();
  }

  async function handleDirectAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !definitionLocal.trim()) return;
    setSaving(true);
    setActionError('');
    setActionSuccess('');

    const { error } = await supabase.from('entries').insert([
      {
        encyclopedia: 'venda-encyclopedia',
        category,
        title: title.trim(),
        title_plain: normalizeVenda(title),
        definition_local: definitionLocal.trim(),
        example_local: category === 'lyrics' ? null : exampleLocal.trim() || null,
        title_en: titleEn.trim() || null,
        definition_en: definitionEn.trim() || null,
        youtube_url: category === 'lyrics' ? youtubeUrl.trim() || null : null,
        image_url: category === 'lyrics' ? null : imageUrl.trim() || null,
        status: 'approved',
      },
    ]);

    setSaving(false);

    if (error) {
      const extra = [error.details, error.hint].filter(Boolean).join(' — ');
      setActionError(`Save failed: ${error.message}${extra ? ` (${extra})` : ''}`);
      return;
    }

    setTitle('');
    setDefinitionLocal('');
    setExampleLocal('');
    setTitleEn('');
    setDefinitionEn('');
    setYoutubeUrl('');
    setImageUrl('');
    setActionSuccess('Saved and published to Venda Encyclopedia!');
    setTab('approved');
    fetchAllData();
  }

  async function handleAddAd(e: React.FormEvent) {
    e.preventDefault();
    if (!adTitle.trim() || !adImageUrl.trim() || !adTargetUrl.trim()) return;
    setSavingAd(true);
    setActionError('');
    setActionSuccess('');

    const { error } = await supabase.from('ads').insert([
      {
        encyclopedia: 'all',
        title: adTitle.trim(),
        subtitle: adSubtitle.trim() || null,
        source_name: adSource.trim() || null,
        image_url: adImageUrl.trim(),
        target_url: adTargetUrl.trim(),
        placement: adPlacement,
        is_active: true,
      },
    ]);

    setSavingAd(false);

    if (error) {
      setActionError(`Could not save product box: ${error.message}`);
      return;
    }

    setAdTitle('');
    setAdSubtitle('');
    setAdSource('');
    setAdImageUrl('');
    setAdTargetUrl('');
    setActionSuccess('Product showcase box added!');
    fetchAllData();
  }

  async function toggleAdActive(ad: AdItem) {
    const { error } = await supabase
      .from('ads')
      .update({ is_active: !ad.is_active })
      .eq('id', ad.id);
    if (!error) fetchAllData();
  }

  async function deleteAd(id: string) {
    const { error } = await supabase.from('ads').delete().eq('id', id);
    if (!error) fetchAllData();
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm">Loading...</div>;
  }

  if (!userEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-white rounded-2xl border border-[#E6DFD3] p-6 sm:p-8 max-w-sm w-full shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 text-[#1F4E3D] font-bold text-lg">
            <ShieldCheck className="w-6 h-6" />
            <span>HomeLanguages Admin</span>
          </div>
          <p className="text-xs text-[#6B645B]">Sign in with your Supabase Admin email and password.</p>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#1F4E3D] text-white text-sm font-semibold hover:bg-[#163A2D] transition cursor-pointer"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  const pendingList = entries.filter((e) => e.status === 'pending');
  const approvedList = entries.filter((e) => e.status === 'approved');

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-[#E6DFD3] px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/venda-encyclopedia" className="text-[#57534E] hover:text-[#1C1917]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <span className="font-bold text-base">Admin Dashboard</span>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-red-600 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {actionSuccess && (
          <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 font-medium">
            {actionSuccess}
          </div>
        )}

        {actionError && (
          <div className="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium">
            {actionError}
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setTab('approved')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
              tab === 'approved' ? 'bg-[#1F4E3D] text-white' : 'bg-white border border-[#E6DFD3]'
            }`}
          >
            Published ({approvedList.length})
          </button>
          <button
            onClick={() => setTab('add')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
              tab === 'add' ? 'bg-[#1F4E3D] text-white' : 'bg-white border border-[#E6DFD3]'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Add New Entry</span>
          </button>
          <button
            onClick={() => setTab('pending')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
              tab === 'pending' ? 'bg-[#1F4E3D] text-white' : 'bg-white border border-[#E6DFD3]'
            }`}
          >
            Pending Review ({pendingList.length})
          </button>
          <button
            onClick={() => setTab('ads')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
              tab === 'ads' ? 'bg-[#1F4E3D] text-white' : 'bg-white border border-[#E6DFD3]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Product Ads ({ads.length})</span>
          </button>
        </div>

        {tab === 'pending' && (
          <div className="space-y-4">
            {pendingList.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E6DFD3] p-8 text-center text-sm text-[#78716C]">
                No pending contributions to review right now.
              </div>
            ) : (
              pendingList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#E6DFD3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#6B645B] mb-1">
                      <span className="uppercase font-bold text-[#1F4E3D]">{item.category}</span>
                      {item.contributor_name && <span>• Submitted by {item.contributor_name}</span>}
                    </div>
                    <h3 className="font-bold text-lg text-[#1C1917]">{item.title}</h3>
                    <p className="text-sm text-[#44403C] mt-1 line-clamp-2">{item.definition_local}</p>
                    {item.youtube_url && (
                      <a
                        href={item.youtube_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-[#1F4E3D] underline mt-1 inline-block mr-3"
                      >
                        Preview YouTube video
                      </a>
                    )}
                    {item.image_url && (
                      <a
                        href={item.image_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-[#1F4E3D] underline mt-1 inline-block"
                      >
                        Preview attached image
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => startEditing(item)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#F3EFE6] text-[#1C1917] text-xs font-semibold hover:bg-[#E6DFD3] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => approveEntry(item.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1F4E3D] text-white text-xs font-semibold hover:bg-[#163A2D] cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => deleteEntry(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'add' && (
          <form
            onSubmit={handleDirectAdd}
            className="rounded-2xl bg-white border border-[#E6DFD3] p-6 space-y-4 text-sm"
          >
            <h2 className="text-lg font-bold">Publish Directly to Venda Encyclopedia</h2>

            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 bg-white"
              >
                <option value="word">Word (Ipfi)</option>
                <option value="proverb">Proverb / Idiom (Murero)</option>
                <option value="lyrics">Song Lyrics (Nyimbo)</option>
                <option value="animal">Animal (Tshipuka)</option>
                <option value="plant">Plant / Tree (Muri)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">
                {category === 'lyrics' ? 'Song Title & Artist (Tshivenda) *' : 'Tshivenda Title / Word / Name *'}
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={category === 'lyrics' ? 'e.g. Ndi a ni funa — Artist Name' : ''}
                className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
              />
            </div>

            {category === 'lyrics' && (
              <div>
                <label className="block font-semibold mb-1">YouTube Video URL</label>
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                />
              </div>
            )}

            <div>
              <label className="block font-semibold mb-1">
                {category === 'lyrics' ? 'Song Lyrics (Tshivenda) *' : 'Tshivenda Definition *'}
              </label>
              <textarea
                required
                rows={category === 'lyrics' ? 6 : 3}
                value={definitionLocal}
                onChange={(e) => setDefinitionLocal(e.target.value)}
                className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
              />
            </div>

            {category !== 'lyrics' && (
              <div>
                <label className="block font-semibold mb-1">Tshivenda Example Sentence</label>
                <input
                  type="text"
                  value={exampleLocal}
                  onChange={(e) => setExampleLocal(e.target.value)}
                  className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">English Title (optional)</label>
                <input
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                />
              </div>
              {category !== 'lyrics' && (
                <div>
                  <label className="block font-semibold mb-1">Unsplash Image URL (optional)</label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold mb-1">
                {category === 'lyrics' ? 'English Lyrics Translation (optional)' : 'English Definition (optional)'}
              </label>
              {category === 'lyrics' && (
                <p className="text-xs text-[#6B645B] mb-1">
                  Put each English line on the same line number so it pairs directly underneath each Tshivenda line.
                </p>
              )}
              <textarea
                rows={category === 'lyrics' ? 6 : 2}
                value={definitionEn}
                onChange={(e) => setDefinitionEn(e.target.value)}
                className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-[#1F4E3D] text-white font-semibold hover:bg-[#163A2D] cursor-pointer"
            >
              {saving ? 'Publishing...' : 'Publish Now'}
            </button>
          </form>
        )}

        {tab === 'approved' && (
          <div className="space-y-3">
            {approvedList.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-[#E6DFD3] p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <span className="text-[11px] uppercase font-bold text-[#1F4E3D]">{item.category}</span>
                  <h3 className="font-bold text-base truncate">{item.title}</h3>
                  <p className="text-xs text-[#57534E] line-clamp-1">{item.definition_local}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => startEditing(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F3EFE6] text-[#1C1917] text-xs font-semibold hover:bg-[#E6DFD3] cursor-pointer"
                    title="Edit entry"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => deleteEntry(item.id)}
                    className="p-2 rounded-full text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'ads' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddAd}
              className="rounded-2xl bg-white border border-[#E6DFD3] p-6 space-y-4 text-sm"
            >
              <div>
                <h2 className="text-lg font-bold">Add Reserved Product Picture Box</h2>
                <p className="text-xs text-[#6B645B] mt-0.5">
                  Non-intrusive static product cards placed gently on the page—no pop-ups or overlays.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={adTitle}
                    onChange={(e) => setAdTitle(e.target.value)}
                    placeholder="e.g. Tshivenda Dictionary & Grammar Guide"
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Source / Store Name</label>
                  <input
                    type="text"
                    value={adSource}
                    onChange={(e) => setAdSource(e.target.value)}
                    placeholder="e.g. Takealot / Local Venda Craft"
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Short Description</label>
                <input
                  type="text"
                  value={adSubtitle}
                  onChange={(e) => setAdSubtitle(e.target.value)}
                  placeholder="Optional one-line note about the product"
                  className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Product Picture URL *</label>
                  <input
                    required
                    type="url"
                    value={adImageUrl}
                    onChange={(e) => setAdImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Product Link URL *</label>
                  <input
                    required
                    type="url"
                    value={adTargetUrl}
                    onChange={(e) => setAdTargetUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Box Placement</label>
                <select
                  value={adPlacement}
                  onChange={(e) => setAdPlacement(e.target.value as 'banner' | 'grid')}
                  className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 bg-white"
                >
                  <option value="banner">Top Horizontal Strip (below categories)</option>
                  <option value="grid">Bottom Product Showcase Grid (3-column boxes)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={savingAd}
                className="px-6 py-2.5 rounded-full bg-[#1F4E3D] text-white font-semibold hover:bg-[#163A2D] cursor-pointer"
              >
                {savingAd ? 'Saving...' : 'Add Product Box'}
              </button>
            </form>

            {ads.length > 0 && (
              <div className="space-y-3">
                {ads.map((ad) => (
                  <div
                    key={ad.id}
                    className="rounded-2xl bg-white border border-[#E6DFD3] p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={ad.image_url}
                        alt={ad.title}
                        className="w-12 h-12 rounded-xl object-cover bg-[#F3EFE6] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] uppercase font-bold text-[#1F4E3D]">
                          {ad.placement} {ad.source_name ? `• ${ad.source_name}` : ''}
                        </div>
                        <h4 className="font-bold text-sm truncate">{ad.title}</h4>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => toggleAdActive(ad)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          ad.is_active
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-[#F3EFE6] text-[#6B645B]'
                        }`}
                      >
                        {ad.is_active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        onClick={() => deleteAd(ad.id)}
                        className="p-2 rounded-full text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete product box"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Edit Entry Modal */}
      {editingEntry && (
        <div
          onClick={() => setEditingEntry(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleUpdateEntry}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl border border-[#E6DFD3] space-y-4 text-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1C1917]">Edit Entry</h3>
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-[#F3EFE6] text-[#57534E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value as Category)}
                className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5 bg-white"
              >
                <option value="word">Word (Ipfi)</option>
                <option value="proverb">Proverb / Idiom (Murero)</option>
                <option value="lyrics">Song Lyrics (Nyimbo)</option>
                <option value="animal">Animal (Tshipuka)</option>
                <option value="plant">Plant / Tree (Muri)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">
                {editCategory === 'lyrics' ? 'Song Title & Artist (Tshivenda) *' : 'Tshivenda Title / Word / Name *'}
              </label>
              <input
                required
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
              />
            </div>

            {editCategory === 'lyrics' && (
              <div>
                <label className="block font-semibold mb-1">YouTube Video URL</label>
                <input
                  type="url"
                  value={editYoutubeUrl}
                  onChange={(e) => setEditYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                />
              </div>
            )}

            <div>
              <label className="block font-semibold mb-1">
                {editCategory === 'lyrics' ? 'Song Lyrics (Tshivenda) *' : 'Tshivenda Definition *'}
              </label>
              <textarea
                required
                rows={editCategory === 'lyrics' ? 6 : 3}
                value={editDefinitionLocal}
                onChange={(e) => setEditDefinitionLocal(e.target.value)}
                className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
              />
            </div>

            {editCategory !== 'lyrics' && (
              <div>
                <label className="block font-semibold mb-1">Tshivenda Example Sentence</label>
                <input
                  type="text"
                  value={editExampleLocal}
                  onChange={(e) => setEditExampleLocal(e.target.value)}
                  className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">English Title</label>
                <input
                  type="text"
                  value={editTitleEn}
                  onChange={(e) => setEditTitleEn(e.target.value)}
                  className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                />
              </div>
              {editCategory !== 'lyrics' && (
                <div>
                  <label className="block font-semibold mb-1">Image URL</label>
                  <input
                    type="url"
                    value={editImageUrl}
                    onChange={(e) => setEditImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold mb-1">
                {editCategory === 'lyrics' ? 'English Lyrics Translation' : 'English Definition'}
              </label>
              {editCategory === 'lyrics' && (
                <p className="text-xs text-[#6B645B] mb-1">
                  Match each English line to the same line number as the Tshivenda lyrics above.
                </p>
              )}
              <textarea
                rows={editCategory === 'lyrics' ? 6 : 2}
                value={editDefinitionEn}
                onChange={(e) => setEditDefinitionEn(e.target.value)}
                className="w-full rounded-xl border border-[#D6CEC0] px-3 py-2.5"
              />
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                disabled={updating}
                className="px-6 py-2 rounded-full bg-[#1F4E3D] text-white text-xs font-semibold hover:bg-[#163A2D] cursor-pointer"
              >
                {updating ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
