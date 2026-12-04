import React, { useMemo, useState } from 'react';
import {
  Bot,
  Gift,
  Plus,
  Send,
  Copy,
  Check,
  Trash2,
  Pencil,
  X,
  Save,
  MessageCircle,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { SiteSettings } from '../App';
import type { LeadRecord } from './LeadsCrmSection';
import { buildWhatsAppUrl } from '../utils/sectionVisibilitySync';
import {
  BOTPRESS_DISPATCH_CLEARED_KEY,
  DEMO_BOTPRESS_DISPATCH_LOGS,
} from '../utils/demoSeeds';

export interface BotpressOfferCampaign {
  id: string;
  festivalName: string;
  headline: string;
  promoCode: string;
  discountBadge: string;
  messageTemplate: string;
  targetSegment: 'All Vehicles' | 'Superbikes' | 'Budget Bikes' | 'Accessories';
  validUntil?: string;
  isActive: boolean;
  autoSendOnLogin: boolean;
  autoSendOnChat: boolean;
}

export interface BotpressDispatchLog {
  id: string;
  timestamp: string;
  trigger: 'customer_login' | 'botpress_chat' | 'manual_test';
  customerPhone?: string;
  offerTitle: string;
  status: 'Dispatched' | 'Ready (No Webhook URL)' | 'Failed';
  detail: string;
}

export const DEFAULT_BOTPRESS_OFFERS: BotpressOfferCampaign[] = [
  {
    id: 'bp_offer_festive_1',
    festivalName: 'Festive Superbike Carnival',
    headline: '0% Loan Processing Fee + Free 1-Year RSA & Helmet',
    promoCode: 'ADARSHFEST',
    discountBadge: 'Save up to ₹25,000',
    messageTemplate:
      'Welcome to Adarsh Motors, {{customer_name}}! Enjoy our Festive Superbike Carnival: 0% Loan Processing Fee + Free 1-Year Roadside Assistance on certified bikes. Use code {{promo_code}} in showroom or Botpress chat!',
    targetSegment: 'All Vehicles',
    validUntil: '2026-12-31',
    isActive: true,
    autoSendOnLogin: true,
    autoSendOnChat: true,
  },
  {
    id: 'bp_offer_exchange_2',
    festivalName: 'Weekend Upgrade & Exchange Bonus',
    headline: 'Extra ₹15,000 Exchange Bonus on Superbike Upgrades',
    promoCode: 'UPGRADE15K',
    discountBadge: '+₹15,000 Exchange Bonus',
    messageTemplate:
      'Hi {{customer_name}}, upgrade your ride this weekend! Get an extra ₹15,000 valuation bonus when you trade in your current motorcycle at Adarsh Motors. Quote code {{promo_code}}.',
    targetSegment: 'Superbikes',
    validUntil: '2026-12-31',
    isActive: true,
    autoSendOnLogin: true,
    autoSendOnChat: true,
  },
];

interface BotpressOffersPanelProps {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  leads: LeadRecord[];
  currentUserName: string;
  onSaveSettings: () => Promise<void> | void;
  isSaving: boolean;
  showToast: (msg: string) => void;
  onLogAuditAction: (
    action_type: any,
    module: any,
    description: string,
    target_id?: any,
    target_name?: string,
    details?: any
  ) => void;
}

export default function BotpressOffersPanel({
  settings,
  setSettings,
  leads,
  currentUserName,
  onSaveSettings,
  isSaving,
  showToast,
  onLogAuditAction,
}: BotpressOffersPanelProps) {
  const offers = useMemo<BotpressOfferCampaign[]>(
    () =>
      Array.isArray(settings.botpressOffers) && settings.botpressOffers.length > 0
        ? settings.botpressOffers
        : DEFAULT_BOTPRESS_OFFERS,
    [settings.botpressOffers]
  );

  const [showOfferModal, setShowOfferModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState<BotpressOfferCampaign | null>(null);
  const [festivalName, setFestivalName] = useState('');
  const [headline, setHeadline] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [discountBadge, setDiscountBadge] = useState('');
  const [messageTemplate, setMessageTemplate] = useState('');
  const [targetSegment, setTargetSegment] =
    useState<BotpressOfferCampaign['targetSegment']>('All Vehicles');
  const [validUntil, setValidUntil] = useState('');
  const [autoSendOnLogin, setAutoSendOnLogin] = useState(true);
  const [autoSendOnChat, setAutoSendOnChat] = useState(true);
  const [isActiveOffer, setIsActiveOffer] = useState(true);

  const [copiedPayload, setCopiedPayload] = useState(false);
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [dispatchLogs, setDispatchLogs] = useState<BotpressDispatchLog[]>(() => {
    try {
      const raw = localStorage.getItem('adarsh_botpress_dispatch_logs');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      if (localStorage.getItem(BOTPRESS_DISPATCH_CLEARED_KEY) === 'true') {
        return [];
      }
      return DEMO_BOTPRESS_DISPATCH_LOGS;
    } catch {
      return DEMO_BOTPRESS_DISPATCH_LOGS;
    }
  });

  const activeOffers = useMemo(() => offers.filter((o) => o.isActive), [offers]);

  const botpressPayload = useMemo(
    () => ({
      source: 'adarsh_motors_portal',
      dealership: settings.dealershipName || 'ADARSH MOTORS DEALERSHIP PVT LTD',
      botpressBotId: settings.botpressBotId || '',
      autoSendOnCustomerLogin: settings.botpressAutoSendOnLogin !== false,
      autoSendOnChatStart: settings.botpressAutoSendOnChatStart !== false,
      activeOffers: activeOffers.map((o) => ({
        id: o.id,
        festivalName: o.festivalName,
        headline: o.headline,
        promoCode: o.promoCode,
        discountBadge: o.discountBadge,
        targetSegment: o.targetSegment,
        validUntil: o.validUntil || null,
        autoSendOnLogin: o.autoSendOnLogin,
        autoSendOnChat: o.autoSendOnChat,
        messageTemplate: o.messageTemplate,
      })),
    }),
    [settings, activeOffers]
  );

  const openAddOfferModal = () => {
    setEditingOffer(null);
    setFestivalName('');
    setHeadline('');
    setPromoCode('ADARSHVIP');
    setDiscountBadge('Special Festive Offer');
    setMessageTemplate(
      'Hello {{customer_name}}! Check out our latest festival offer at Adarsh Motors. Use code {{promo_code}} during your showroom visit or Botpress chat.'
    );
    setTargetSegment('All Vehicles');
    setValidUntil('2026-12-31');
    setAutoSendOnLogin(true);
    setAutoSendOnChat(true);
    setIsActiveOffer(true);
    setShowOfferModal(true);
  };

  const openEditOfferModal = (offer: BotpressOfferCampaign) => {
    setEditingOffer(offer);
    setFestivalName(offer.festivalName);
    setHeadline(offer.headline);
    setPromoCode(offer.promoCode);
    setDiscountBadge(offer.discountBadge);
    setMessageTemplate(offer.messageTemplate);
    setTargetSegment(offer.targetSegment);
    setValidUntil(offer.validUntil || '');
    setAutoSendOnLogin(offer.autoSendOnLogin);
    setAutoSendOnChat(offer.autoSendOnChat);
    setIsActiveOffer(offer.isActive);
    setShowOfferModal(true);
  };

  const handleSaveOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!festivalName.trim() || !headline.trim() || !messageTemplate.trim()) return;

    const nextOffer: BotpressOfferCampaign = {
      id: editingOffer ? editingOffer.id : `bp_offer_${Date.now()}`,
      festivalName: festivalName.trim(),
      headline: headline.trim(),
      promoCode: promoCode.trim().toUpperCase(),
      discountBadge: discountBadge.trim() || 'Festive Offer',
      messageTemplate: messageTemplate.trim(),
      targetSegment,
      validUntil: validUntil || undefined,
      isActive: isActiveOffer,
      autoSendOnLogin,
      autoSendOnChat,
    };

    const nextList = editingOffer
      ? offers.map((o) => (o.id === editingOffer.id ? nextOffer : o))
      : [nextOffer, ...offers];

    setSettings((prev) => ({
      ...prev,
      botpressOffers: nextList,
    }));

    onLogAuditAction(
      'settings_edit',
      'Botpress Offers',
      `${currentUserName} ${editingOffer ? 'updated' : 'created'} Botpress auto-offer "${nextOffer.festivalName}" (${nextOffer.promoCode})`,
      nextOffer.id,
      nextOffer.festivalName,
      { notes: `Auto-Login: ${nextOffer.autoSendOnLogin ? 'ON' : 'OFF'}, Auto-Chat: ${nextOffer.autoSendOnChat ? 'ON' : 'OFF'}` }
    );
    setShowOfferModal(false);
    showToast(`Saved offer "${nextOffer.festivalName}". Click Save & Sync Live to push to Customer Portal.`);
  };

  const toggleOfferActive = (id: string) => {
    const nextList = offers.map((o) =>
      o.id === id ? { ...o, isActive: !o.isActive } : o
    );
    setSettings((prev) => ({ ...prev, botpressOffers: nextList }));
  };

  const deleteOffer = (id: string) => {
    const target = offers.find((o) => o.id === id);
    const nextList = offers.filter((o) => o.id !== id);
    setSettings((prev) => ({ ...prev, botpressOffers: nextList }));
    if (target) {
      onLogAuditAction(
        'settings_edit',
        'Botpress Offers',
        `${currentUserName} deleted Botpress offer "${target.festivalName}"`,
        id,
        target.festivalName
      );
    }
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(botpressPayload, null, 2));
    setCopiedPayload(true);
    showToast('Copied Botpress JSON payload to clipboard!');
    window.setTimeout(() => setCopiedPayload(false), 2000);
  };

  const appendDispatchLog = (entry: BotpressDispatchLog) => {
    setDispatchLogs((prev) => {
      const next = [entry, ...prev].slice(0, 20);
      try {
        localStorage.removeItem(BOTPRESS_DISPATCH_CLEARED_KEY);
        localStorage.setItem('adarsh_botpress_dispatch_logs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleTestWebhook = async () => {
    const url = String(settings.botpressWebhookUrl || '').trim();
    const offerTitle =
      activeOffers[0]?.festivalName || 'All Active Showroom Offers';
    if (!url) {
      appendDispatchLog({
        id: `bp_log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        trigger: 'manual_test',
        offerTitle,
        status: 'Ready (No Webhook URL)',
        detail:
          'Customer Portal auto-offer banner works locally; add a Botpress Webhook URL to push to Botpress cloud.',
      });
      showToast('Enter your Botpress Webhook URL first to dispatch a live POST event.');
      return;
    }

    setIsTestingWebhook(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'adarsh_motors_auto_offers_sync',
          triggeredBy: currentUserName,
          timestamp: new Date().toISOString(),
          ...botpressPayload,
        }),
      });
      if (res.ok) {
        appendDispatchLog({
          id: `bp_log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          trigger: 'manual_test',
          offerTitle,
          status: 'Dispatched',
          detail: `HTTP ${res.status} — Sent ${activeOffers.length} active offer(s) to Botpress webhook`,
        });
        onLogAuditAction(
          'settings_edit',
          'Botpress Offers',
          `${currentUserName} tested Botpress webhook dispatch (${activeOffers.length} active offers)`,
          undefined,
          'Botpress Webhook'
        );
        showToast(`Sent ${activeOffers.length} active offers to Botpress Webhook (HTTP ${res.status})!`);
      } else {
        appendDispatchLog({
          id: `bp_log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          trigger: 'manual_test',
          offerTitle,
          status: 'Failed',
          detail: `Webhook responded HTTP ${res.status}`,
        });
        showToast(`Botpress webhook returned HTTP ${res.status}`);
      }
    } catch (err: any) {
      appendDispatchLog({
        id: `bp_log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        trigger: 'manual_test',
        offerTitle,
        status: 'Failed',
        detail: err?.message || 'CORS / Network blocked by endpoint',
      });
      showToast(`Webhook request error: ${err?.message || 'Check Botpress webhook URL & CORS'}`);
    } finally {
      setIsTestingWebhook(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 inline-flex items-center gap-1">
              <Bot className="w-3.5 h-3.5" />
              Botpress Automated Offers &amp; Festival Broadcast
            </span>
            <span className="text-xs font-mono text-slate-500">
              {activeOffers.length} Active Offer{activeOffers.length === 1 ? '' : 's'}
            </span>
          </div>
          <h3 className="text-base sm:text-xl font-black text-slate-900">
            Automated Customer Offers for Botpress AI &amp; Portal Login
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 max-w-2xl">
            Configure festival offers and promo codes that automatically greet customers when they sign into the Customer Portal or start chatting on your Botpress AI bot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openAddOfferModal}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Offer Campaign</span>
          </button>
          <button
            type="button"
            onClick={() => onSaveSettings()}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Syncing...' : 'Save & Sync Live'}</span>
          </button>
        </div>
      </div>

      {/* Botpress Integration Settings + Payload Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Bot className="w-4 h-4 text-indigo-600" />
              <span>Botpress Bot Connection &amp; Auto-Send Triggers</span>
            </h4>
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={settings.botpressEnabled !== false}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    botpressEnabled: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded text-red-600"
              />
              <span className="text-slate-800">Auto-Offers Enabled</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Botpress Bot ID
              </label>
              <input
                type="text"
                value={settings.botpressBotId || ''}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, botpressBotId: e.target.value }))
                }
                placeholder="e.g. adarsh-motors-assistant-v1"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Botpress Shareable Chat URL
              </label>
              <input
                type="url"
                value={settings.botpressWebchatUrl || ''}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    botpressWebchatUrl: e.target.value,
                  }))
                }
                placeholder="https://cdn.botpress.cloud/webchat/v2/shareable.html?..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-bold text-slate-700 uppercase mb-1">
              Botpress Incoming Webhook URL (Receives Offers on Login / Updates)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={settings.botpressWebhookUrl || ''}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    botpressWebhookUrl: e.target.value,
                  }))
                }
                placeholder="https://webhook.botpress.cloud/your-bot-webhook-id"
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-red-500"
              />
              <button
                type="button"
                onClick={handleTestWebhook}
                disabled={isTestingWebhook}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isTestingWebhook ? 'Sending...' : 'Test Webhook'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
            <label className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 cursor-pointer">
              <span className="font-semibold text-slate-800">
                Auto-Send Offers on Customer OTP Login
              </span>
              <input
                type="checkbox"
                checked={settings.botpressAutoSendOnLogin !== false}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    botpressAutoSendOnLogin: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded text-red-600"
              />
            </label>

            <label className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 cursor-pointer">
              <span className="font-semibold text-slate-800">
                Push Active Offers to Botpress Chat Start
              </span>
              <input
                type="checkbox"
                checked={settings.botpressAutoSendOnChatStart !== false}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    botpressAutoSendOnChatStart: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded text-red-600"
              />
            </label>
          </div>
        </div>

        {/* Live JSON Payload Preview for Botpress */}
        <div className="lg:col-span-5 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-extrabold text-slate-900">
                Botpress Sync Payload (JSON)
              </h4>
              <p className="text-[11px] text-slate-500">
                Delivered automatically when customer logs in or Botpress calls webhook
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyPayload}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              {copiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPayload ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>

          <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-48">
            {JSON.stringify(botpressPayload, null, 2)}
          </pre>

          {settings.botpressWebchatUrl && (
            <a
              href={settings.botpressWebchatUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-indigo-700 hover:underline inline-flex items-center gap-1"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Configured Botpress Webchat URL</span>
            </a>
          )}
        </div>
      </div>

      {/* Festival & Automated Offer Campaigns List */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Gift className="w-4 h-4 text-red-600" />
              <span>Festival &amp; Automated Customer Offer Campaigns ({offers.length})</span>
            </h4>
            <p className="text-xs text-slate-600">
              Customers logged into the portal or starting Botpress chat automatically receive all active festival deals.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {offers.map((offer) => {
            const firstLead = leads[0];
            const waText = offer.messageTemplate
              .replace(/\{\{customer_name\}\}/g, firstLead?.customer_name || 'Rider')
              .replace(/\{\{promo_code\}\}/g, offer.promoCode || 'ADARSHVIP');

            return (
              <div
                key={offer.id}
                className={`p-4 rounded-2xl border space-y-2.5 transition ${
                  offer.isActive
                    ? 'bg-white border-emerald-200 shadow-sm'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[10px] font-black uppercase">
                        {offer.festivalName}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold font-mono">
                        {offer.promoCode}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                        {offer.targetSegment}
                      </span>
                    </div>
                    <h5 className="text-sm font-extrabold text-slate-900 mt-1.5">
                      {offer.headline}
                    </h5>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleOfferActive(offer.id)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold shrink-0 cursor-pointer ${
                      offer.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {offer.isActive ? 'ON · Live' : 'OFF'}
                  </button>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  {offer.messageTemplate}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-600">
                    <span className={offer.autoSendOnLogin ? 'text-emerald-700' : 'text-slate-400'}>
                      • Portal Login: {offer.autoSendOnLogin ? 'Auto-Send' : 'Off'}
                    </span>
                    <span className={offer.autoSendOnChat ? 'text-indigo-700' : 'text-slate-400'}>
                      • Botpress Chat: {offer.autoSendOnChat ? 'Auto-Send' : 'Off'}
                    </span>
                    {offer.validUntil && (
                      <span className="font-mono text-slate-500">Valid: {offer.validUntil}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {firstLead?.phone && (
                      <a
                        href={buildWhatsAppUrl(firstLead.phone, waText)}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                        title={`Send via WhatsApp to ${firstLead.customer_name}`}
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>Send WA</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditOfferModal(offer)}
                      className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteOffer(offer.id)}
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Botpress Webhook Dispatch History */}
      {dispatchLogs.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Recent Botpress Offer Dispatches ({dispatchLogs.length})</span>
            </h4>
            <button
              type="button"
              onClick={() => {
                setDispatchLogs([]);
                try {
                  localStorage.removeItem('adarsh_botpress_dispatch_logs');
                  localStorage.setItem(BOTPRESS_DISPATCH_CLEARED_KEY, 'true');
                } catch {}
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Clear Log
            </button>
          </div>
          <div className="divide-y divide-slate-200">
            {dispatchLogs.slice(0, 6).map((d) => (
              <div key={d.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  {d.status === 'Dispatched' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">
                      {d.offerTitle}{' '}
                      <span className="font-normal text-slate-500">({d.trigger})</span>
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">{d.detail}</div>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-slate-500 shrink-0 tabular-nums">
                  {new Date(d.timestamp).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD / EDIT OFFER MODAL */}
      {showOfferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
          <form
            onSubmit={handleSaveOffer}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-lg my-auto overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingOffer ? 'Edit Botpress Auto-Offer' : 'Create Botpress Festival Offer'}
              </h3>
              <button
                type="button"
                onClick={() => setShowOfferModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase text-slate-700 mb-1">
                    Festival / Event Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={festivalName}
                    onChange={(e) => setFestivalName(e.target.value)}
                    placeholder="e.g. Diwali Superbike Fest"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase text-slate-700 mb-1">
                    Promo Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="e.g. DIWALI25K"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono uppercase text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">
                  Offer Headline *
                </label>
                <input
                  type="text"
                  required
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Free Riding Jacket + ₹20,000 Cashback on Ducati & BMW"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold uppercase text-slate-700 mb-1">
                    Discount Badge
                  </label>
                  <input
                    type="text"
                    value={discountBadge}
                    onChange={(e) => setDiscountBadge(e.target.value)}
                    placeholder="Save ₹20,000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase text-slate-700 mb-1">
                    Segment
                  </label>
                  <select
                    value={targetSegment}
                    onChange={(e) =>
                      setTargetSegment(e.target.value as BotpressOfferCampaign['targetSegment'])
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900"
                  >
                    <option value="All Vehicles">All Vehicles</option>
                    <option value="Superbikes">Superbikes</option>
                    <option value="Budget Bikes">Budget Bikes</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold uppercase text-slate-700 mb-1">
                    Valid Until
                  </label>
                  <input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">
                  Auto-Sent Message Template *
                </label>
                <textarea
                  rows={3}
                  required
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  placeholder="Supports {{customer_name}} and {{promo_code}} placeholders"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <label className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActiveOffer}
                    onChange={(e) => setIsActiveOffer(e.target.checked)}
                    className="rounded text-red-600"
                  />
                  <span className="font-bold text-slate-800">Offer Active</span>
                </label>
                <label className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSendOnLogin}
                    onChange={(e) => setAutoSendOnLogin(e.target.checked)}
                    className="rounded text-red-600"
                  />
                  <span className="font-bold text-slate-800">On Customer Login</span>
                </label>
                <label className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSendOnChat}
                    onChange={(e) => setAutoSendOnChat(e.target.checked)}
                    className="rounded text-red-600"
                  />
                  <span className="font-bold text-slate-800">On Botpress Chat</span>
                </label>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowOfferModal(false)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Save Offer Campaign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
