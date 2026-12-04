import React, { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Monitor,
  Palette,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Smartphone,
  Type,
  Upload,
} from 'lucide-react';
import type { SiteSettings } from '../utils/sectionVisibilitySync';
import type { AdBannerItem } from './AdManagerSection';
import type { AutoNewsItem } from './AutoNewsSection';
import { compressImageFileToJpeg } from '../utils/imageCompression';
import {
  type MasterSectionKey,
  type StorefrontMasterCms,
  DEFAULT_SECTION_ORDER,
  DEFAULT_MASTER_THEME,
  STOREFRONT_BLOCK_CATALOG,
  applyMasterCmsToSiteSettings,
  createDefaultMasterCms,
  normalizeMasterCms,
} from '../utils/storefrontMasterCms';
import {
  CustomerLiveWebsitePreviewModal,
  type ShowroomLegacyStats,
} from './CustomerLiveWebsitePreviewModal';

interface LiveWebsiteStudioSectionProps {
  supabase: SupabaseClient;
  masterCms: StorefrontMasterCms;
  settings: SiteSettings;
  bikes: any[];
  branches: any[];
  adBanners: AdBannerItem[];
  autoNews: AutoNewsItem[];
  legacyStats: ShowroomLegacyStats;
  isSaving?: boolean;
  onPublishMasterCms: (nextCms: StorefrontMasterCms) => Promise<void>;
  onOpenFullPreview?: () => void;
  onTrackAdClick?: (id: string) => void;
  showToast: (msg: string) => void;
}

type StudioTab = 'sections' | 'content' | 'theme';

type AccordionKey =
  | 'headerTicker'
  | 'heroSlides'
  | 'budgetCards'
  | 'homeAndQuiz'
  | 'sellAndAmv'
  | 'loansAndEmi'
  | 'serviceAndWorkshop'
  | 'partsAndShipping'
  | 'myGarage'
  | 'showroomAndPhones'
  | 'footer';

const BLOCK_META_BY_KEY = new Map(STOREFRONT_BLOCK_CATALOG.map((item) => [item.key, item]));

const ACCORDION_GROUPS: Array<{ key: AccordionKey; title: string; subtitle: string }> = [
  { key: 'headerTicker', title: '1. Header & Top Ticker', subtitle: 'Dealership title, tagline, ticker badge, promo message & CTA' },
  { key: 'heroSlides', title: '2. Hero Slides (All 4 Slides)', subtitle: 'Headlines, badges, subtitles, button labels & compressed banners' },
  { key: 'budgetCards', title: '3. Budget Cards', subtitle: '4 clickable price bracket cards & labels' },
  { key: 'homeAndQuiz', title: '4. Home Sections & Quiz', subtitle: 'Showcase headings, bike finder quiz, curated rails & VIP stories' },
  { key: 'sellAndAmv', title: '5. Sell & AMV Valuation', subtitle: 'Trade-in headings, AMV estimator copy & recent valuation ticker' },
  { key: 'loansAndEmi', title: '6. Loans & EMI', subtitle: 'Interest rate, max tenure, processing note & finance CTA' },
  { key: 'serviceAndWorkshop', title: '7. Service & Workshop', subtitle: 'Workshop heading + 3 editable service package prices & notes' },
  { key: 'partsAndShipping', title: '8. Spare Parts & Shipping Fees', subtitle: 'Store headings, standard/express shipping fees & free-shipping rules' },
  { key: 'myGarage', title: '9. My Garage', subtitle: 'Buyer RC lookup copy, placeholder text & RTO support note' },
  { key: 'showroomAndPhones', title: '10. Showroom Address & Phones', subtitle: 'Main showroom address, timings, WhatsApp & all 13 desk helplines' },
  { key: 'footer', title: '11. Footer', subtitle: 'Footer bio, quick jump links, copyright & disclaimer' },
];

const PRIMARY_SWATCHES = ['#DC2626', '#E11D48', '#EA580C', '#0F172A', '#1D4ED8', '#7C3AED'];
const ACCENT_SWATCHES = ['#0D9488', '#059669', '#0284C7', '#D97706', '#4F46E5', '#BE123C'];

export const LiveWebsiteStudioSection: React.FC<LiveWebsiteStudioSectionProps> = ({
  supabase,
  masterCms,
  settings,
  bikes,
  branches,
  adBanners,
  autoNews,
  legacyStats,
  isSaving = false,
  onPublishMasterCms,
  onOpenFullPreview,
  onTrackAdClick,
  showToast,
}) => {
  const [draftCms, setDraftCms] = useState<StorefrontMasterCms>(() =>
    normalizeMasterCms(masterCms, settings)
  );
  const [studioTab, setStudioTab] = useState<StudioTab>('sections');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [sectionSearch, setSectionSearch] = useState('');
  const [openAccordion, setOpenAccordion] = useState<AccordionKey | null>('headerTicker');
  const [activeSlideEdit, setActiveSlideEdit] = useState<number>(0);

  // Sync incoming published snapshot when external state updates and user hasn't modified draft
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (!isDirty) {
      setDraftCms(normalizeMasterCms(masterCms, settings));
    }
  }, [masterCms, settings, isDirty]);

  const updateDraft = (updater: (prev: StorefrontMasterCms) => StorefrontMasterCms) => {
    setDraftCms((prev) => updater(prev));
    setIsDirty(true);
  };

  const livePreviewSettings = useMemo(
    () => applyMasterCmsToSiteSettings(draftCms, settings),
    [draftCms, settings]
  );

  const enabledSectionsCount = useMemo(
    () =>
      draftCms.sectionOrder.filter((key) => Boolean(draftCms.sectionVisibility[key])).length,
    [draftCms]
  );

  const filteredOrder = useMemo(() => {
    const q = sectionSearch.trim().toLowerCase();
    if (!q) return draftCms.sectionOrder;
    return draftCms.sectionOrder.filter((key) => {
      const meta = BLOCK_META_BY_KEY.get(key);
      if (!meta) return key.toLowerCase().includes(q);
      return (
        meta.label.toLowerCase().includes(q) ||
        meta.group.toLowerCase().includes(q) ||
        meta.description.toLowerCase().includes(q) ||
        key.toLowerCase().includes(q)
      );
    });
  }, [draftCms.sectionOrder, sectionSearch]);

  const handleToggleSection = (key: MasterSectionKey) => {
    updateDraft((prev) => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        [key]: !prev.sectionVisibility[key],
      },
    }));
  };

  const handleMoveSection = (key: MasterSectionKey, direction: 'up' | 'down') => {
    updateDraft((prev) => {
      const idx = prev.sectionOrder.indexOf(key);
      if (idx < 0) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.sectionOrder.length) return prev;
      const nextOrder = [...prev.sectionOrder];
      const [moved] = nextOrder.splice(idx, 1);
      nextOrder.splice(targetIdx, 0, moved);
      return { ...prev, sectionOrder: nextOrder };
    });
  };

  const handleBulkVisibility = (nextState: boolean) => {
    updateDraft((prev) => {
      const nextVis = { ...prev.sectionVisibility };
      for (const key of DEFAULT_SECTION_ORDER) {
        nextVis[key] = nextState;
      }
      return { ...prev, sectionVisibility: nextVis };
    });
    showToast(
      nextState
        ? 'All 23 storefront sections turned ON in preview — click Publish Live to Website to push.'
        : 'All 23 storefront sections turned OFF in preview.'
    );
  };

  const handleHeroSlideImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    slideIdx: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFileToJpeg(file, { maxWidth: 1000, quality: 0.78 });
      if (compressed) {
        updateDraft((prev) => ({
          ...prev,
          copy: {
            ...prev.copy,
            heroSlides: prev.copy.heroSlides.map((slide, idx) =>
              idx === slideIdx ? { ...slide, image: compressed } : slide
            ),
          },
        }));
        showToast(`Slide #${slideIdx + 1} banner compressed & updated in live preview!`);
      }
    } catch {
      showToast('Could not read uploaded banner image.');
    } finally {
      e.target.value = '';
    }
  };

  const handlePublish = async () => {
    await onPublishMasterCms(draftCms);
    setIsDirty(false);
  };

  const handleDiscard = () => {
    setDraftCms(normalizeMasterCms(masterCms, settings));
    setIsDirty(false);
    showToast('Reverted unsaved Studio edits to last published version.');
  };

  const handleResetFactory = () => {
    const fresh = createDefaultMasterCms(settings);
    setDraftCms(fresh);
    setIsDirty(true);
    showToast('Loaded Studio factory defaults in preview — click Publish Live to apply.');
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Studio Top Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Globe className="w-5 h-5 text-red-600 shrink-0" />
                <span>Live Website Studio (A-to-Z Editor)</span>
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 tabular-nums">
                {enabledSectionsCount} / {DEFAULT_SECTION_ORDER.length} Blocks Active
              </span>
              {isDirty ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  Unsaved Draft Changes
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Check className="w-3.5 h-3.5" />
                  Synced with Supabase
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Toggle and reorder all 23 storefront sections, edit every word, price, shipping fee &amp; phone number, and tune design theme with instant split-screen preview.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  previewDevice === 'desktop'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  previewDevice === 'mobile'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>

            {onOpenFullPreview && (
              <button
                type="button"
                onClick={onOpenFullPreview}
                className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-sky-600" />
                <span>Full Screen</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetFactory}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {isDirty && (
              <button
                type="button"
                onClick={handleDiscard}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                Discard
              </button>
            )}

            <button
              type="button"
              onClick={handlePublish}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Publish Live to Website</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Split-Screen Studio Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT: Studio Controls (5 cols on XL) */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {/* 3 Primary Editor Mode Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 p-1.5 gap-1">
            <button
              type="button"
              onClick={() => setStudioTab('sections')}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                studioTab === 'sections'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <span className="truncate">Sections (23)</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioTab('content')}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                studioTab === 'content'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Type className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span className="truncate">Text &amp; Phones</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioTab('theme')}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                studioTab === 'theme'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span className="truncate">Design &amp; Theme</span>
            </button>
          </div>

          <div className="p-4 max-h-[calc(100vh-14rem)] overflow-y-auto space-y-3">
            {/* TAB 1: ALL 23 SECTIONS ON/OFF + REORDER */}
            {studioTab === 'sections' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={sectionSearch}
                      onChange={(e) => setSectionSearch(e.target.value)}
                      placeholder="Filter 23 storefront sections..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBulkVisibility(true)}
                    className="px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold cursor-pointer"
                  >
                    All ON
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkVisibility(false)}
                    className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    All OFF
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((prev) => ({
                        ...prev,
                        sectionOrder: [...DEFAULT_SECTION_ORDER],
                      }))
                    }
                    className="px-2.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                    title="Restore default section sequence"
                  >
                    Reset Order
                  </button>
                </div>

                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                  {filteredOrder.map((key) => {
                    const meta = BLOCK_META_BY_KEY.get(key);
                    const fullIndex = draftCms.sectionOrder.indexOf(key);
                    const isOn = Boolean(draftCms.sectionVisibility[key]);
                    return (
                      <div
                        key={key}
                        className={`p-3 flex items-center justify-between gap-2 transition ${
                          isOn ? 'bg-white' : 'bg-slate-50/90'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span className="mt-0.5 text-[11px] font-mono font-bold text-slate-500 tabular-nums w-6 shrink-0">
                            {String(fullIndex + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                {meta?.label || key}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                {key}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">
                              {meta?.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={fullIndex === 0 || Boolean(sectionSearch.trim())}
                            onClick={() => handleMoveSection(key, 'up')}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 text-slate-700 cursor-pointer"
                            title="Move section up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={
                              fullIndex === draftCms.sectionOrder.length - 1 ||
                              Boolean(sectionSearch.trim())
                            }
                            onClick={() => handleMoveSection(key, 'down')}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 text-slate-700 cursor-pointer"
                            title="Move section down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleSection(key)}
                            className={`ml-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1 cursor-pointer transition ${
                              isOn
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
                            }`}
                          >
                            {isOn ? (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>ON</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>OFF</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: 11 ORGANIZED ACCORDION GROUPS */}
            {studioTab === 'content' && (
              <div className="space-y-2">
                {ACCORDION_GROUPS.map((grp) => {
                  const isOpen = openAccordion === grp.key;
                  return (
                    <div
                      key={grp.key}
                      className="border border-slate-200 rounded-xl overflow-hidden bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenAccordion(isOpen ? null : grp.key)}
                        className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left bg-slate-50 hover:bg-slate-100/80 transition cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                            {grp.title}
                          </div>
                          <div className="text-[11px] text-slate-600 truncate">{grp.subtitle}</div>
                        </div>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-600 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="p-3.5 space-y-3 border-t border-slate-200 text-xs">
                          {/* 1. HEADER & TOP TICKER */}
                          {grp.key === 'headerTicker' && (
                            <>
                              <FieldInput
                                label="Dealership Brand Name"
                                value={draftCms.copy.headerTicker.dealershipName}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      headerTicker: { ...p.copy.headerTicker, dealershipName: val },
                                    },
                                  }))
                                }
                              />
                              <FieldInput
                                label="Navbar Tagline"
                                value={draftCms.copy.headerTicker.tagline}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      headerTicker: { ...p.copy.headerTicker, tagline: val },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2.5">
                                <FieldInput
                                  label="Ticker Offer Badge"
                                  value={draftCms.copy.headerTicker.tickerBadge}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        headerTicker: { ...p.copy.headerTicker, tickerBadge: val },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Ticker Button Text"
                                  value={draftCms.copy.headerTicker.tickerCtaText}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        headerTicker: { ...p.copy.headerTicker, tickerCtaText: val },
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <FieldInput
                                label="Top Ticker Promo Announcement"
                                value={draftCms.copy.headerTicker.tickerText}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      headerTicker: { ...p.copy.headerTicker, tickerText: val },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2.5">
                                <FieldInput
                                  label="Ticker Target Link (#superbikes)"
                                  value={draftCms.copy.headerTicker.tickerCtaLink}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        headerTicker: { ...p.copy.headerTicker, tickerCtaLink: val },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="OTP Login Button Label"
                                  value={draftCms.copy.headerTicker.otpLoginLabel}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        headerTicker: { ...p.copy.headerTicker, otpLoginLabel: val },
                                      },
                                    }))
                                  }
                                />
                              </div>
                            </>
                          )}

                          {/* 2. HERO SLIDES (ALL 4 SLIDES) */}
                          {grp.key === 'heroSlides' && (
                            <div className="space-y-3">
                              <div className="grid grid-cols-4 gap-1.5">
                                {draftCms.copy.heroSlides.map((s, idx) => (
                                  <button
                                    key={s.id || idx}
                                    type="button"
                                    onClick={() => setActiveSlideEdit(idx)}
                                    className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                      activeSlideEdit === idx
                                        ? 'bg-red-600 text-white border-red-600'
                                        : 'bg-slate-50 text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    Slide {idx + 1}
                                  </button>
                                ))}
                              </div>

                              {draftCms.copy.heroSlides[activeSlideEdit] && (
                                <div className="space-y-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-slate-800">
                                      Editing Hero Slide #{activeSlideEdit + 1}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            heroSlides: p.copy.heroSlides.map((sl, i) =>
                                              i === activeSlideEdit
                                                ? { ...sl, isActive: !sl.isActive }
                                                : sl
                                            ),
                                          },
                                        }))
                                      }
                                      className={`px-2 py-1 rounded-md text-[11px] font-bold border cursor-pointer ${
                                        draftCms.copy.heroSlides[activeSlideEdit].isActive
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                          : 'bg-slate-200 text-slate-600 border-slate-300'
                                      }`}
                                    >
                                      {draftCms.copy.heroSlides[activeSlideEdit].isActive
                                        ? 'Active'
                                        : 'Hidden'}
                                    </button>
                                  </div>

                                  <FieldInput
                                    label="Slide Badge"
                                    value={draftCms.copy.heroSlides[activeSlideEdit].badge}
                                    onChange={(val) =>
                                      updateDraft((p) => ({
                                        ...p,
                                        copy: {
                                          ...p.copy,
                                          heroSlides: p.copy.heroSlides.map((sl, i) =>
                                            i === activeSlideEdit ? { ...sl, badge: val } : sl
                                          ),
                                        },
                                      }))
                                    }
                                  />
                                  <FieldInput
                                    label="Slide Main Headline"
                                    value={draftCms.copy.heroSlides[activeSlideEdit].title}
                                    onChange={(val) =>
                                      updateDraft((p) => ({
                                        ...p,
                                        copy: {
                                          ...p.copy,
                                          heroSlides: p.copy.heroSlides.map((sl, i) =>
                                            i === activeSlideEdit ? { ...sl, title: val } : sl
                                          ),
                                        },
                                      }))
                                    }
                                  />
                                  <FieldTextarea
                                    label="Slide Subtitle"
                                    value={draftCms.copy.heroSlides[activeSlideEdit].subtitle}
                                    onChange={(val) =>
                                      updateDraft((p) => ({
                                        ...p,
                                        copy: {
                                          ...p.copy,
                                          heroSlides: p.copy.heroSlides.map((sl, i) =>
                                            i === activeSlideEdit ? { ...sl, subtitle: val } : sl
                                          ),
                                        },
                                      }))
                                    }
                                  />
                                  <div className="grid grid-cols-2 gap-2">
                                    <FieldInput
                                      label="Primary Button Text"
                                      value={draftCms.copy.heroSlides[activeSlideEdit].ctaText}
                                      onChange={(val) =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            heroSlides: p.copy.heroSlides.map((sl, i) =>
                                              i === activeSlideEdit ? { ...sl, ctaText: val } : sl
                                            ),
                                          },
                                        }))
                                      }
                                    />
                                    <FieldInput
                                      label="Button Target (#superbikes)"
                                      value={draftCms.copy.heroSlides[activeSlideEdit].buttonTarget}
                                      onChange={(val) =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            heroSlides: p.copy.heroSlides.map((sl, i) =>
                                              i === activeSlideEdit
                                                ? { ...sl, buttonTarget: val }
                                                : sl
                                            ),
                                          },
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <div className="flex items-center justify-between mb-1">
                                      <label className="font-bold text-slate-700 uppercase text-[11px]">
                                        Banner Image URL
                                      </label>
                                      <label className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 cursor-pointer hover:underline">
                                        <Upload className="w-3 h-3" />
                                        <span>Upload &amp; Compress</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={(e) =>
                                            handleHeroSlideImageUpload(e, activeSlideEdit)
                                          }
                                          className="hidden"
                                        />
                                      </label>
                                    </div>
                                    <input
                                      type="text"
                                      value={draftCms.copy.heroSlides[activeSlideEdit].image}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            heroSlides: p.copy.heroSlides.map((sl, i) =>
                                              i === activeSlideEdit ? { ...sl, image: val } : sl
                                            ),
                                          },
                                        }));
                                      }}
                                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* 3. BUDGET CARDS */}
                          {grp.key === 'budgetCards' && (
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Section Badge"
                                  value={draftCms.copy.budgetCards.sectionBadge}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        budgetCards: { ...p.copy.budgetCards, sectionBadge: val },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Section Heading"
                                  value={draftCms.copy.budgetCards.sectionHeading}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        budgetCards: { ...p.copy.budgetCards, sectionHeading: val },
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <FieldInput
                                label="Section Subheading"
                                value={draftCms.copy.budgetCards.sectionSubheading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      budgetCards: {
                                        ...p.copy.budgetCards,
                                        sectionSubheading: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <div className="space-y-2">
                                {draftCms.copy.budgetCards.cards.map((card, cIdx) => (
                                  <div
                                    key={card.id}
                                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2"
                                  >
                                    <FieldInput
                                      label={`Card #${cIdx + 1} Price Label`}
                                      value={card.label}
                                      onChange={(val) =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            budgetCards: {
                                              ...p.copy.budgetCards,
                                              cards: p.copy.budgetCards.cards.map((c, idx) =>
                                                idx === cIdx ? { ...c, label: val } : c
                                              ),
                                            },
                                          },
                                        }))
                                      }
                                    />
                                    <FieldInput
                                      label="Badge"
                                      value={card.badge}
                                      onChange={(val) =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            budgetCards: {
                                              ...p.copy.budgetCards,
                                              cards: p.copy.budgetCards.cards.map((c, idx) =>
                                                idx === cIdx ? { ...c, badge: val } : c
                                              ),
                                            },
                                          },
                                        }))
                                      }
                                    />
                                    <FieldInput
                                      label="Sublabel"
                                      value={card.sublabel}
                                      onChange={(val) =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            budgetCards: {
                                              ...p.copy.budgetCards,
                                              cards: p.copy.budgetCards.cards.map((c, idx) =>
                                                idx === cIdx ? { ...c, sublabel: val } : c
                                              ),
                                            },
                                          },
                                        }))
                                      }
                                    />
                                    <FieldInput
                                      label="Button Text"
                                      value={card.ctaText}
                                      onChange={(val) =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            budgetCards: {
                                              ...p.copy.budgetCards,
                                              cards: p.copy.budgetCards.cards.map((c, idx) =>
                                                idx === cIdx ? { ...c, ctaText: val } : c
                                              ),
                                            },
                                          },
                                        }))
                                      }
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* 4. HOME SECTIONS & QUIZ */}
                          {grp.key === 'homeAndQuiz' && (
                            <div className="space-y-2.5">
                              <FieldInput
                                label="Superbikes Showcase Heading"
                                value={draftCms.copy.homeAndQuiz.modelShowcaseHeading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      homeAndQuiz: {
                                        ...p.copy.homeAndQuiz,
                                        modelShowcaseHeading: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <FieldInput
                                label="Budget Bikes Showcase Heading"
                                value={draftCms.copy.homeAndQuiz.budgetShowcaseHeading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      homeAndQuiz: {
                                        ...p.copy.homeAndQuiz,
                                        budgetShowcaseHeading: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Quiz Heading"
                                  value={draftCms.copy.homeAndQuiz.quizHeading}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        homeAndQuiz: { ...p.copy.homeAndQuiz, quizHeading: val },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Quiz Button"
                                  value={draftCms.copy.homeAndQuiz.quizCtaText}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        homeAndQuiz: { ...p.copy.homeAndQuiz, quizCtaText: val },
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <FieldInput
                                label="Curated Collections Heading"
                                value={draftCms.copy.homeAndQuiz.curatedHeading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      homeAndQuiz: { ...p.copy.homeAndQuiz, curatedHeading: val },
                                    },
                                  }))
                                }
                              />
                              <FieldInput
                                label="Assured Benefits Heading"
                                value={draftCms.copy.homeAndQuiz.assuredHeading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      homeAndQuiz: { ...p.copy.homeAndQuiz, assuredHeading: val },
                                    },
                                  }))
                                }
                              />
                              <FieldTextarea
                                label="Assured Points (separate with |)"
                                value={draftCms.copy.homeAndQuiz.assuredPoints}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      homeAndQuiz: { ...p.copy.homeAndQuiz, assuredPoints: val },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Test Ride Banner Title"
                                  value={draftCms.copy.homeAndQuiz.storeBannerTitle}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        homeAndQuiz: {
                                          ...p.copy.homeAndQuiz,
                                          storeBannerTitle: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Brand Grid Heading"
                                  value={draftCms.copy.homeAndQuiz.brandGridHeading}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        homeAndQuiz: {
                                          ...p.copy.homeAndQuiz,
                                          brandGridHeading: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Rider Stories Heading"
                                  value={draftCms.copy.homeAndQuiz.riderStoriesHeading}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        homeAndQuiz: {
                                          ...p.copy.homeAndQuiz,
                                          riderStoriesHeading: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Rider Club CTA"
                                  value={draftCms.copy.homeAndQuiz.riderStoriesCta}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        homeAndQuiz: {
                                          ...p.copy.homeAndQuiz,
                                          riderStoriesCta: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                              </div>
                            </div>
                          )}

                          {/* 5. SELL & AMV VALUATION */}
                          {grp.key === 'sellAndAmv' && (
                            <div className="space-y-2.5">
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Sell Section Heading"
                                  value={draftCms.copy.sellAndAmv.sellHeading}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        sellAndAmv: { ...p.copy.sellAndAmv, sellHeading: val },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Sell Button Text"
                                  value={draftCms.copy.sellAndAmv.sellCtaText}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        sellAndAmv: { ...p.copy.sellAndAmv, sellCtaText: val },
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <FieldTextarea
                                label="Sell Subheading"
                                value={draftCms.copy.sellAndAmv.sellSubheading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      sellAndAmv: { ...p.copy.sellAndAmv, sellSubheading: val },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="AMV Calculator Heading"
                                  value={draftCms.copy.sellAndAmv.obvHeading}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        sellAndAmv: { ...p.copy.sellAndAmv, obvHeading: val },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="AMV CTA Label"
                                  value={draftCms.copy.sellAndAmv.obvCtaText}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        sellAndAmv: { ...p.copy.sellAndAmv, obvCtaText: val },
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <FieldInput
                                label="Recent Valuations Heading"
                                value={draftCms.copy.sellAndAmv.recentChecksHeading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      sellAndAmv: {
                                        ...p.copy.sellAndAmv,
                                        recentChecksHeading: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <FieldTextarea
                                label="Recent Valuations Items (separate with |)"
                                value={draftCms.copy.sellAndAmv.recentChecksItems}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      sellAndAmv: { ...p.copy.sellAndAmv, recentChecksItems: val },
                                    },
                                  }))
                                }
                              />
                            </div>
                          )}

                          {/* 6. LOANS & EMI */}
                          {grp.key === 'loansAndEmi' && (
                            <div className="space-y-2.5">
                              <FieldInput
                                label="Loan & EMI Heading"
                                value={draftCms.copy.loansAndEmi.heading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      loansAndEmi: { ...p.copy.loansAndEmi, heading: val },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Default Interest Rate (%)"
                                  type="number"
                                  value={String(draftCms.copy.loansAndEmi.defaultInterestRate)}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        loansAndEmi: {
                                          ...p.copy.loansAndEmi,
                                          defaultInterestRate: Number(val) || 8.5,
                                        },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Max Tenure (Months)"
                                  type="number"
                                  value={String(draftCms.copy.loansAndEmi.maxTenureMonths)}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        loansAndEmi: {
                                          ...p.copy.loansAndEmi,
                                          maxTenureMonths: Number(val) || 60,
                                        },
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <FieldInput
                                label="Processing Fee & Eligibility Note"
                                value={draftCms.copy.loansAndEmi.processingFeeText}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      loansAndEmi: {
                                        ...p.copy.loansAndEmi,
                                        processingFeeText: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <FieldInput
                                label="Loan Apply Button Text"
                                value={draftCms.copy.loansAndEmi.ctaText}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      loansAndEmi: { ...p.copy.loansAndEmi, ctaText: val },
                                    },
                                  }))
                                }
                              />
                            </div>
                          )}

                          {/* 7. SERVICE & WORKSHOP */}
                          {grp.key === 'serviceAndWorkshop' && (
                            <div className="space-y-2.5">
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Workshop Heading"
                                  value={draftCms.copy.serviceAndWorkshop.heading}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        serviceAndWorkshop: {
                                          ...p.copy.serviceAndWorkshop,
                                          heading: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Button Label"
                                  value={draftCms.copy.serviceAndWorkshop.ctaText}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        serviceAndWorkshop: {
                                          ...p.copy.serviceAndWorkshop,
                                          ctaText: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <FieldTextarea
                                label="Workshop Description"
                                value={draftCms.copy.serviceAndWorkshop.subheading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      serviceAndWorkshop: {
                                        ...p.copy.serviceAndWorkshop,
                                        subheading: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              {draftCms.copy.serviceAndWorkshop.packages.map((pkg, pIdx) => (
                                <div
                                  key={pkg.id}
                                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                                >
                                  <div className="grid grid-cols-2 gap-2">
                                    <FieldInput
                                      label={`Package #${pIdx + 1} Title`}
                                      value={pkg.name}
                                      onChange={(val) =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            serviceAndWorkshop: {
                                              ...p.copy.serviceAndWorkshop,
                                              packages: p.copy.serviceAndWorkshop.packages.map(
                                                (x, i) => (i === pIdx ? { ...x, name: val } : x)
                                              ),
                                            },
                                          },
                                        }))
                                      }
                                    />
                                    <FieldInput
                                      label="Package Price"
                                      value={pkg.priceText}
                                      onChange={(val) =>
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            serviceAndWorkshop: {
                                              ...p.copy.serviceAndWorkshop,
                                              packages: p.copy.serviceAndWorkshop.packages.map(
                                                (x, i) =>
                                                  i === pIdx ? { ...x, priceText: val } : x
                                              ),
                                            },
                                          },
                                        }))
                                      }
                                    />
                                  </div>
                                  <FieldInput
                                    label="Included Service Items"
                                    value={pkg.summary}
                                    onChange={(val) =>
                                      updateDraft((p) => ({
                                        ...p,
                                        copy: {
                                          ...p.copy,
                                          serviceAndWorkshop: {
                                            ...p.copy.serviceAndWorkshop,
                                            packages: p.copy.serviceAndWorkshop.packages.map(
                                              (x, i) => (i === pIdx ? { ...x, summary: val } : x)
                                            ),
                                          },
                                        },
                                      }))
                                    }
                                  />
                                </div>
                              ))}
                            </div>
                          )}

                          {/* 8. SPARE PARTS & SHIPPING FEES */}
                          {grp.key === 'partsAndShipping' && (
                            <div className="space-y-2.5">
                              <FieldInput
                                label="Parts & Accessories Heading"
                                value={draftCms.copy.partsAndShipping.heading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      partsAndShipping: {
                                        ...p.copy.partsAndShipping,
                                        heading: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <FieldInput
                                label="Parts Subheading"
                                value={draftCms.copy.partsAndShipping.subheading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      partsAndShipping: {
                                        ...p.copy.partsAndShipping,
                                        subheading: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Standard Shipping Fee"
                                  value={draftCms.copy.partsAndShipping.standardShippingFee}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        partsAndShipping: {
                                          ...p.copy.partsAndShipping,
                                          standardShippingFee: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Free Shipping Rule"
                                  value={draftCms.copy.partsAndShipping.freeShippingThreshold}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        partsAndShipping: {
                                          ...p.copy.partsAndShipping,
                                          freeShippingThreshold: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Express Same-Day Fee"
                                  value={draftCms.copy.partsAndShipping.expressDispatchFee}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        partsAndShipping: {
                                          ...p.copy.partsAndShipping,
                                          expressDispatchFee: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Workshop Fitment Fee"
                                  value={draftCms.copy.partsAndShipping.workshopFitmentFee}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        partsAndShipping: {
                                          ...p.copy.partsAndShipping,
                                          workshopFitmentFee: val,
                                        },
                                      },
                                    }))
                                  }
                                />
                              </div>
                            </div>
                          )}

                          {/* 9. MY GARAGE */}
                          {grp.key === 'myGarage' && (
                            <div className="space-y-2.5">
                              <FieldInput
                                label="My Garage Heading"
                                value={draftCms.copy.myGarage.heading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      myGarage: { ...p.copy.myGarage, heading: val },
                                    },
                                  }))
                                }
                              />
                              <FieldTextarea
                                label="My Garage Subheading"
                                value={draftCms.copy.myGarage.subheading}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      myGarage: { ...p.copy.myGarage, subheading: val },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <FieldInput
                                  label="Lookup Placeholder"
                                  value={draftCms.copy.myGarage.lookupPlaceholder}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        myGarage: { ...p.copy.myGarage, lookupPlaceholder: val },
                                      },
                                    }))
                                  }
                                />
                                <FieldInput
                                  label="Action Button Text"
                                  value={draftCms.copy.myGarage.ctaText}
                                  onChange={(val) =>
                                    updateDraft((p) => ({
                                      ...p,
                                      copy: {
                                        ...p.copy,
                                        myGarage: { ...p.copy.myGarage, ctaText: val },
                                      },
                                    }))
                                  }
                                />
                              </div>
                            </div>
                          )}

                          {/* 10. SHOWROOM ADDRESS & PHONES */}
                          {grp.key === 'showroomAndPhones' && (
                            <div className="space-y-2.5">
                              <FieldTextarea
                                label="Showroom Address"
                                value={draftCms.copy.showroomAndPhones.mainAddress}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      showroomAndPhones: {
                                        ...p.copy.showroomAndPhones,
                                        mainAddress: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <FieldInput
                                label="Working Hours"
                                value={draftCms.copy.showroomAndPhones.workingHours}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      showroomAndPhones: {
                                        ...p.copy.showroomAndPhones,
                                        workingHours: val,
                                      },
                                    },
                                  }))
                                }
                              />
                              <div className="grid grid-cols-2 gap-2 pt-1">
                                {(
                                  [
                                    ['salesPhone', 'Main Sales Phone'],
                                    ['whatsapp', 'Primary WhatsApp'],
                                    ['superbikesPhone', 'Superbikes Desk'],
                                    ['budgetBikesPhone', 'Budget Bikes Desk'],
                                    ['accessoriesPhone', 'Accessories Desk'],
                                    ['servicePhone', 'Service & Workshop'],
                                    ['tradeInPhone', 'Sell / Exchange Desk'],
                                    ['testRidePhone', 'Test Ride Desk'],
                                    ['financePhone', 'Loans & EMI Desk'],
                                    ['billingPhone', 'RTO & Billing Desk'],
                                    ['branchesPhone', 'Locations Desk'],
                                    ['communityPhone', 'Riders Club'],
                                    ['rsaPhone', '24x7 RSA Helpline'],
                                    ['ownerPhone', 'VIP Owner Escalation'],
                                  ] as Array<
                                    [
                                      keyof StorefrontMasterCms['copy']['showroomAndPhones'],
                                      string,
                                    ]
                                  >
                                ).map(([field, label]) => (
                                  <div key={field}>
                                    <label className="block font-bold text-slate-700 uppercase text-[10px] mb-1 flex items-center gap-1">
                                      <Phone className="w-2.5 h-2.5 text-emerald-600" />
                                      <span>{label}</span>
                                    </label>
                                    <input
                                      type="text"
                                      value={draftCms.copy.showroomAndPhones[field]}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        updateDraft((p) => ({
                                          ...p,
                                          copy: {
                                            ...p.copy,
                                            showroomAndPhones: {
                                              ...p.copy.showroomAndPhones,
                                              [field]: val,
                                            },
                                          },
                                        }));
                                      }}
                                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-slate-900 focus:outline-none focus:border-red-500"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* 11. FOOTER */}
                          {grp.key === 'footer' && (
                            <div className="space-y-2.5">
                              <FieldTextarea
                                label="Company Footer Summary"
                                value={draftCms.copy.footer.companySubtitle}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      footer: { ...p.copy.footer, companySubtitle: val },
                                    },
                                  }))
                                }
                              />
                              <FieldInput
                                label="Helplines Directory Heading"
                                value={draftCms.copy.footer.helplinesTitle}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      footer: { ...p.copy.footer, helplinesTitle: val },
                                    },
                                  }))
                                }
                              />
                              <FieldInput
                                label="Copyright Notice"
                                value={draftCms.copy.footer.copyrightText}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      footer: { ...p.copy.footer, copyrightText: val },
                                    },
                                  }))
                                }
                              />
                              <FieldTextarea
                                label="Inspection Disclaimer"
                                value={draftCms.copy.footer.disclaimerText}
                                onChange={(val) =>
                                  updateDraft((p) => ({
                                    ...p,
                                    copy: {
                                      ...p.copy,
                                      footer: { ...p.copy.footer, disclaimerText: val },
                                    },
                                  }))
                                }
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 3: DESIGN, SIZING & COLOR THEME CONTROLS */}
            {studioTab === 'theme' && (
              <div className="space-y-4">
                {/* Primary Brand Color */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                      Primary Brand Color
                    </label>
                    <span className="text-xs font-mono text-slate-600">
                      {draftCms.theme.primaryColor}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="color"
                      value={draftCms.theme.primaryColor}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((p) => ({
                          ...p,
                          theme: { ...p.theme, primaryColor: val },
                        }));
                      }}
                      className="w-10 h-9 rounded-lg border border-slate-300 cursor-pointer bg-white p-0.5"
                    />
                    {PRIMARY_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            theme: { ...p.theme, primaryColor: hex },
                          }))
                        }
                        className={`w-7 h-7 rounded-lg border transition cursor-pointer ${
                          draftCms.theme.primaryColor.toUpperCase() === hex
                            ? 'ring-2 ring-slate-900 ring-offset-1 border-white'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>

                {/* Accent Color */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                      Secondary Accent Color
                    </label>
                    <span className="text-xs font-mono text-slate-600">
                      {draftCms.theme.accentColor}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="color"
                      value={draftCms.theme.accentColor}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((p) => ({
                          ...p,
                          theme: { ...p.theme, accentColor: val },
                        }));
                      }}
                      className="w-10 h-9 rounded-lg border border-slate-300 cursor-pointer bg-white p-0.5"
                    />
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            theme: { ...p.theme, accentColor: hex },
                          }))
                        }
                        className={`w-7 h-7 rounded-lg border transition cursor-pointer ${
                          draftCms.theme.accentColor.toUpperCase() === hex
                            ? 'ring-2 ring-slate-900 ring-offset-1 border-white'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>

                {/* Heading Font Size Scale */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Heading Font Size Scale
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(['Compact', 'Standard', 'Large', 'Extra Large'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            theme: { ...p.theme, headingScale: opt },
                          }))
                        }
                        className={`py-2 px-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          draftCms.theme.headingScale === opt
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Card Corner Radius */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Card Corner Radius
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Sharp', 'Rounded', 'Pill'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            theme: { ...p.theme, cardRadius: opt },
                          }))
                        }
                        className={`py-2 px-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          draftCms.theme.cardRadius === opt
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section Spacing Density */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Section Spacing Density
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Compact', 'Normal', 'Spacious'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            theme: { ...p.theme, spacingDensity: opt },
                          }))
                        }
                        className={`py-2 px-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          draftCms.theme.spacingDensity === opt
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      theme: { ...DEFAULT_MASTER_THEME },
                    }))
                  }
                  className="w-full py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Restore Default Brand Theme (#DC2626 / #0D9488)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Live Split-Screen Storefront Preview (7 cols on XL) */}
        <div className="xl:col-span-7 xl:sticky xl:top-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Live Interactive Preview ({previewDevice === 'desktop' ? 'Desktop' : 'Mobile 390px'})</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              Updates instantly as you type
            </span>
          </div>

          <div className="bg-slate-100 p-2 sm:p-3 overflow-y-auto max-h-[calc(100vh-11rem)]">
            <div
              className={`mx-auto bg-white border border-slate-200 rounded-xl overflow-hidden transition-all ${
                previewDevice === 'mobile' ? 'max-w-[390px]' : 'w-full'
              }`}
            >
              <CustomerLiveWebsitePreviewModal
                isOpen={true}
                embeddedPreview={true}
                onClose={() => {}}
                customerSiteUrl={settings.customerSiteUrl}
                showToast={showToast}
                supabase={supabase}
                adminSettings={livePreviewSettings}
                adminBikes={bikes}
                adminBranches={branches}
                adminAdBanners={adBanners}
                adminAutoNews={autoNews}
                adminLegacyStats={legacyStats}
                masterCms={draftCms}
                onTrackAdClick={onTrackAdClick}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface FieldInputProps {
  label: string;
  value: string;
  type?: string;
  onChange: (val: string) => void;
}

const FieldInput: React.FC<FieldInputProps> = ({ label, value, type = 'text', onChange }) => (
  <div>
    <label className="block font-bold text-slate-700 uppercase text-[10px] mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-red-500"
    />
  </div>
);

interface FieldTextareaProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
}

const FieldTextarea: React.FC<FieldTextareaProps> = ({ label, value, onChange }) => (
  <div>
    <label className="block font-bold text-slate-700 uppercase text-[10px] mb-1">{label}</label>
    <textarea
      rows={2}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-red-500 resize-y"
    />
  </div>
);

export default LiveWebsiteStudioSection;
