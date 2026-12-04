import React, { useState } from 'react';
import {
  Newspaper,
  Plus,
  Trash2,
  Upload,
  Calendar,
  BookOpen,
  Sparkles,
  Tag,
} from 'lucide-react';
import { compressImageFileToJpeg } from '../utils/imageCompression';

export interface AutoNewsItem {
  id: string;
  title: string;
  category: string;
  image_url: string;
  summary: string;
  created_at: string;
}

interface AutoNewsSectionProps {
  articles: AutoNewsItem[];
  canAdd?: boolean;
  canDelete?: boolean;
  isBusy?: boolean;
  onPublishArticle: (payload: Omit<AutoNewsItem, 'id' | 'created_at'>) => Promise<void> | void;
  onDeleteArticle: (id: string) => Promise<void> | void;
}

const NEWS_CATEGORIES = [
  'Bike Launch',
  'Supercar Review',
  'Track Day Review',
  'Ownership Guide',
  'EV & Commuter',
  'RTO & Finance Update',
];

const ARTICLE_TEMPLATES: Array<Omit<AutoNewsItem, 'id' | 'created_at'>> = [
  {
    title: '2026 Kawasaki Z900 & ZX-6R Buyer Checklist for Pre-Owned Superbikes',
    category: 'Ownership Guide',
    image_url:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1400&q=80',
    summary:
      'From inline-four valve clearance intervals to brake rotor wear and verified Hyderabad RTO transfer records, here is how Adarsh Motors inspects every pre-owned Kawasaki before showroom delivery.',
  },
  {
    title: 'BMW S1000RR vs Ducati Panigale V4: Real-World Highway & Track Verdict',
    category: 'Track Day Review',
    image_url:
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1400&q=80',
    summary:
      'Comparing ShiftCam mid-range torque, Desmosedici Stradale top-end rush, electronic suspension comfort, and maintenance costs for Indian superbike enthusiasts.',
  },
];

export const AutoNewsSection: React.FC<AutoNewsSectionProps> = ({
  articles,
  canAdd = true,
  canDelete = true,
  isBusy = false,
  onPublishArticle,
  onDeleteArticle,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(NEWS_CATEGORIES[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('All');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredArticles =
    activeCategoryFilter === 'All'
      ? articles
      : articles.filter((a) => a.category.toLowerCase() === activeCategoryFilter.toLowerCase());

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setNotice('Please select an image smaller than 15 MB or paste a web URL.');
      return;
    }
    try {
      const compressed = await compressImageFileToJpeg(file, { maxWidth: 1000, quality: 0.78 });
      if (compressed) {
        setImageUrl(compressed);
        setNotice('Cover image compressed cleanly for Supabase sync.');
      }
    } catch {
      setNotice('Could not read selected image file.');
    } finally {
      e.target.value = '';
    }
  };

  const applyTemplate = (tpl: Omit<AutoNewsItem, 'id' | 'created_at'>) => {
    setTitle(tpl.title);
    setCategory(tpl.category);
    setImageUrl(tpl.image_url);
    setSummary(tpl.summary);
    setNotice('Loaded editorial draft — edit and click Publish to go live.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdd) return;
    if (!title.trim() || !summary.trim() || !imageUrl.trim()) {
      setNotice('Title, Cover Image URL, and Editorial Summary are all required.');
      return;
    }
    setSubmitting(true);
    setNotice(null);
    try {
      await onPublishArticle({
        title: title.trim(),
        category: category.trim() || 'Bike Launch',
        image_url: imageUrl.trim(),
        summary: summary.trim(),
      });
      setTitle('');
      setImageUrl('');
      setSummary('');
      setNotice('Article published to the public website Auto News & Reviews feed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
              <Newspaper className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                  Auto News &amp; Reviews Publisher
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Synced with Public Site
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Publish bike &amp; car launches, showroom reviews, and ownership guides directly to
                the Adarsh Motors public magazine section.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 text-center shrink-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Published Stories
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{articles.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Publish Form */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Plus className="w-4 h-4 text-red-600" />
            Publish New Story or Review
          </h3>

          <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-red-600" />
              Editorial Starter Drafts
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ARTICLE_TEMPLATES.map((tpl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-700 transition-colors text-left"
                >
                  {tpl.category}: {tpl.title.slice(0, 26)}...
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Headline Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., 2026 Ducati Panigale V4 India Launch & Spec Breakdown"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              >
                {NEWS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Cover Image URL *
                </label>
                <label className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Cover
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or upload cover photo"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                required
              />
              {imageUrl && (
                <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-28">
                  <img
                    src={imageUrl}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Article Summary / Review Notes *
              </label>
              <textarea
                rows={4}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Write key performance highlights, pricing outlook, and showroom verdict..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 resize-y"
                required
              />
            </div>

            {notice && (
              <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                {notice}
              </div>
            )}

            <button
              type="submit"
              disabled={!canAdd || submitting || isBusy}
              className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {submitting ? 'Publishing...' : 'Publish to Public Website'}
            </button>
          </form>
        </div>

        {/* Published Stories Feed */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-red-600" />
              Published News &amp; Reviews ({filteredArticles.length})
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {['All', ...NEWS_CATEGORIES.slice(0, 4)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    activeCategoryFilter === cat
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300">
              <Newspaper className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-800">No stories in this category yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Publish a bike launch or review using the editor on the left.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredArticles.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors"
                >
                  <div className="w-full sm:w-44 h-32 rounded-xl overflow-hidden bg-slate-200 border border-slate-200 shrink-0">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">
                          <Tag className="w-3 h-3" />
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="w-3.5 h-3.5" />
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'Published'}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-2 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-3">
                        {item.summary}
                      </p>
                    </div>

                    {canDelete && (
                      <div className="flex justify-end pt-2 border-t border-slate-200/80">
                        <button
                          type="button"
                          onClick={() => onDeleteArticle(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Article
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
