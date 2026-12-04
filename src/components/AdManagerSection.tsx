import React, { useState } from 'react';
import {
  Megaphone,
  Plus,
  Trash2,
  ExternalLink,
  MousePointerClick,
  Eye,
  EyeOff,
  Upload,
  CheckCircle2,
  PauseCircle,
  LayoutTemplate,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { compressImageFileToJpeg } from '../utils/imageCompression';

export type AdBannerPlacement = 'hero' | 'between_listings' | 'detail_page';

export interface AdBannerItem {
  id: string;
  title: string;
  image_url: string;
  target_url: string;
  placement: AdBannerPlacement;
  is_active: boolean;
  clicks: number;
  created_at?: string;
}

interface AdManagerSectionProps {
  banners: AdBannerItem[];
  canAdd?: boolean;
  canEdit?: boolean;
  canToggle?: boolean;
  canDelete?: boolean;
  isBusy?: boolean;
  onAddBanner: (payload: Omit<AdBannerItem, 'id' | 'clicks' | 'created_at'>) => Promise<void> | void;
  onToggleBanner: (banner: AdBannerItem) => Promise<void> | void;
  onDeleteBanner: (id: string) => Promise<void> | void;
  onSimulateOrTrackClick?: (id: string) => Promise<void> | void;
}

const PLACEMENT_META: Record<
  AdBannerPlacement,
  { label: string; description: string; badgeClass: string }
> = {
  hero: {
    label: 'Hero Showcase',
    description: 'Appears right below the primary Hero slider on the public site.',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
  },
  between_listings: {
    label: 'Between Listings',
    description: 'Displayed between the Superbikes & Budget Bikes inventory grids.',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  detail_page: {
    label: 'Detail Page / Partner Strip',
    description: 'Shown inside vehicle detail modal & partner sponsor section.',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
};

const PARTNER_PRESETS: Array<{
  label: string;
  title: string;
  placement: AdBannerPlacement;
  image_url: string;
  target_url: string;
}> = [
  {
    label: 'BMW Motorrad Finance',
    title: 'BMW Motorrad Easy Ride — Zero Down Payment Offer',
    placement: 'hero',
    image_url:
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1400&q=80',
    target_url: 'https://www.bmw-motorrad.in',
  },
  {
    label: 'Kawasaki Track Days',
    title: 'Kawasaki Racing Academy & Genuine Accessories Camp',
    placement: 'between_listings',
    image_url:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1400&q=80',
    target_url: 'https://www.kawasaki-india.com',
  },
  {
    label: 'Zero-Dep Superbike Insurance',
    title: 'Instant Zero-Depreciation Superbike & Luxury Car Insurance',
    placement: 'detail_page',
    image_url:
      'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=1400&q=80',
    target_url: '#finance-calculator',
  },
];

export const AdManagerSection: React.FC<AdManagerSectionProps> = ({
  banners,
  canAdd = true,
  canEdit = true,
  canToggle = true,
  canDelete = true,
  isBusy = false,
  onAddBanner,
  onToggleBanner,
  onDeleteBanner,
}) => {
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [placement, setPlacement] = useState<AdBannerPlacement>('between_listings');
  const [isActive, setIsActive] = useState(true);
  const [placementFilter, setPlacementFilter] = useState<'all' | AdBannerPlacement>('all');
  const [submitting, setSubmitting] = useState(false);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const totalClicks = banners.reduce((sum, b) => sum + (Number(b.clicks) || 0), 0);
  const activeCount = banners.filter((b) => b.is_active).length;

  const filteredBanners =
    placementFilter === 'all' ? banners : banners.filter((b) => b.placement === placementFilter);

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setFormNotice('Please upload an image under 15 MB or paste an image URL.');
      return;
    }
    try {
      const compressed = await compressImageFileToJpeg(file, { maxWidth: 1000, quality: 0.78 });
      if (compressed) {
        setImageUrl(compressed);
        setFormNotice('Image compressed cleanly for fast Supabase sync.');
      }
    } catch {
      setFormNotice('Could not read selected image file.');
    } finally {
      e.target.value = '';
    }
  };

  const applyPreset = (preset: (typeof PARTNER_PRESETS)[number]) => {
    setTitle(preset.title);
    setPlacement(preset.placement);
    setImageUrl(preset.image_url);
    setTargetUrl(preset.target_url);
    setIsActive(true);
    setFormNotice(`Loaded "${preset.label}" template — customize or publish directly.`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdd) return;
    const cleanTitle = title.trim();
    const cleanImage = imageUrl.trim();
    if (!cleanTitle || !cleanImage) {
      setFormNotice('Banner Title and Image URL are required.');
      return;
    }
    setSubmitting(true);
    setFormNotice(null);
    try {
      await onAddBanner({
        title: cleanTitle,
        image_url: cleanImage,
        target_url: targetUrl.trim() || '#contact-section',
        placement,
        is_active: isActive,
      });
      setTitle('');
      setImageUrl('');
      setTargetUrl('');
      setIsActive(true);
      setFormNotice('Sponsor banner published to Adarsh Motors website.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header & KPI Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
              <Megaphone className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                  Brand Ad Monetization Manager
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Live Sponsor Slots
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Manage paid partner banners for BMW, Kawasaki, insurance, and finance campaigns across
                Hero, Between Listings, and Vehicle Detail placements.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Ads</p>
              <p className="text-xl font-extrabold text-slate-900 mt-0.5">{banners.length}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Active</p>
              <p className="text-xl font-extrabold text-emerald-800 mt-0.5">{activeCount}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Clicks</p>
              <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                {totalClicks.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Create New Sponsor Banner Card */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-red-600" />
              Add Sponsor Banner
            </h3>
            <span className="text-xs font-medium text-slate-500">Syncs to Supabase</span>
          </div>

          {/* Quick Partner Presets */}
          <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-red-600" />
              Quick Sponsor Templates
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PARTNER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-700 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Campaign / Sponsor Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Kawasaki Ninja ZX-10R Finance 7.99% APR"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Placement Zone *
              </label>
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value as AdBannerPlacement)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              >
                <option value="hero">Hero Showcase (Top Banner)</option>
                <option value="between_listings">Between Listings (Mid-Page Feed)</option>
                <option value="detail_page">Detail Page &amp; Partner Strip</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">{PLACEMENT_META[placement].description}</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Banner Image URL *
                </label>
                <label className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or upload banner creative"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                required
              />
              {imageUrl && (
                <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-28 relative">
                  <img
                    src={imageUrl}
                    alt="Banner preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Target Destination URL
              </label>
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://partner-site.com or #finance-calculator"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="text-sm font-semibold text-slate-900">Publish Immediately</p>
                <p className="text-xs text-slate-500">Show on live customer storefront right away</p>
              </div>
              <button
                type="button"
                onClick={() => setIsActive((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {isActive ? 'Active' : 'Paused'}
              </button>
            </div>

            {formNotice && (
              <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                {formNotice}
              </div>
            )}

            <button
              type="submit"
              disabled={!canAdd || submitting || isBusy}
              className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {submitting ? 'Publishing Banner...' : 'Publish Sponsor Banner'}
            </button>
          </form>
        </div>

        {/* Active & Scheduled Banners List */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <LayoutTemplate className="w-4 h-4 text-red-600" />
              Monetization Placements ({filteredBanners.length})
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Zones' },
                  { id: 'hero', label: 'Hero' },
                  { id: 'between_listings', label: 'Between Listings' },
                  { id: 'detail_page', label: 'Detail Page' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPlacementFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    placementFilter === tab.id
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredBanners.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300">
              <ImageIcon className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-800">No sponsor banners in this placement</p>
              <p className="text-xs text-slate-500 mt-1">
                Use the form or a quick template on the left to launch a partner campaign.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBanners.map((banner) => {
                const meta = PLACEMENT_META[banner.placement] || PLACEMENT_META.between_listings;
                return (
                  <div
                    key={banner.id}
                    className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors"
                  >
                    <div className="w-full sm:w-44 h-28 rounded-xl overflow-hidden bg-slate-200 border border-slate-200 shrink-0 relative">
                      <img
                        src={banner.image_url}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                          banner.is_active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-300'
                        }`}
                      >
                        {banner.is_active ? 'Active' : 'Paused'}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            {banner.title}
                          </h4>
                          <span
                            className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 flex-wrap">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <MousePointerClick className="w-3.5 h-3.5 text-red-600" />
                            {(Number(banner.clicks) || 0).toLocaleString('en-IN')} clicks
                          </span>
                          {banner.target_url && (
                            <span className="inline-flex items-center gap-1 truncate max-w-[240px]">
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              {banner.target_url}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                        <div className="flex items-center gap-2">
                          {(canToggle || canEdit) && (
                            <button
                              type="button"
                              onClick={() => onToggleBanner(banner)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                banner.is_active
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {banner.is_active ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Active (Click to Pause)
                                </>
                              ) : (
                                <>
                                  <PauseCircle className="w-3.5 h-3.5" />
                                  Paused (Click to Activate)
                                </>
                              )}
                            </button>
                          )}
                          {banner.is_active ? (
                            <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                              <Eye className="w-3.5 h-3.5" /> Visible on Storefront
                            </span>
                          ) : (
                            <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                              <EyeOff className="w-3.5 h-3.5" /> Hidden from Storefront
                            </span>
                          )}
                        </div>

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDeleteBanner(banner.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
