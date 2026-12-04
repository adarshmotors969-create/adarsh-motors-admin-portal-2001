import React, { useState, useMemo } from 'react';
import {
  Crown,
  UserCheck,
  Eye,
  Clock,
  Layers,
  ArrowRight,
  FileText,
  Sliders,
  LayoutList,
  Table as TableIcon,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Search,
  Calendar,
  Download,
  Phone,
  MessageCircle,
  UserPlus,
  RotateCcw,
  X,
} from 'lucide-react';
import type { AuditLogItem } from '../App';

const FIELD_LABEL_MAP: Record<string, string> = {
  status: 'Status',
  lead_status: 'Lead Status',
  kyc_status: 'KYC Status',
  rto_office: 'RTO Office',
  payment_mode: 'Payment Mode',
  price: 'Display Price',
  price_raw: 'Selling Price (INR)',
  purchase_cost: 'Purchase Cost',
  repair_cost: 'Repair Cost',
  advance_amount: 'Advance Paid',
  balance_due: 'Balance Due',
  receipt_number: 'Receipt No',
  stock_count: 'Remaining Stock',
  sold_count: 'Sold Out Qty',
  initial_stock: 'Total Stocked',
  is_visible_on_portal: 'Website Visibility',
  enableAccessoriesSection: 'Accessories Section',
  enableSuperbikesSection: 'Superbikes Section',
  enableBudgetBikesSection: 'Budget Bikes Section',
  enableEmiCalculator: 'EMI Calculator',
  enableWorkshopBooking: 'Workshop Booking',
  enableTradeInSection: 'Sell / Trade-In Section',
  name: 'Name',
  title: 'Title',
  brand: 'Brand',
  category: 'Category',
  year: 'Model Year',
  km: 'Stock / Kilometers',
  location: 'Showroom Branch / Location',
  phone: 'Phone Number',
  customer_phone: 'Customer Phone',
  handled_by: 'Handled By',
  channel: 'Channel',
  permissions: 'Staff Permissions',
  bannerText: 'Website Banner Text',
  bannerCtaText: 'Banner Button Text',
  bannerCtaLink: 'Banner Button Link',
  specifications: 'Technical Specifications',
  accessory_edit: 'Accessory Details Updated',
  accessory_create: 'New Accessory Created',
  bike_edit: 'Vehicle Details Updated',
  bike_create: 'New Vehicle Added',
  under_5_whatsapp_alert: 'Under-5 WhatsApp Alert',
  warranty_badge: 'Warranty Badge',
  sku: 'SKU Code',
  description: 'Description',
  compatibility_models: 'Compatible Models',
  gallery_urls: 'Carousel Photos',
  image_url: 'Cover Photo',
  notes: 'Notes',
};

const IGNORED_DIFF_KEYS = new Set(['id', 'created_at', 'updated_at']);

export function formatFieldLabel(rawKey: string): string {
  if (!rawKey) return 'Details';
  if (FIELD_LABEL_MAP[rawKey]) return FIELD_LABEL_MAP[rawKey];
  return rawKey
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatReadableAuditValue(key: string, val: any): string {
  if (val === null || val === undefined || val === '') return 'Empty';
  if (typeof val === 'boolean') {
    if (key.toLowerCase().includes('visible') || key.toLowerCase().includes('enable')) {
      return val ? 'Visible (ON)' : 'Hidden (OFF)';
    }
    return val ? 'Yes' : 'No';
  }
  if (typeof val === 'number') {
    if (/price|cost|amount|advance|balance|total|fee/i.test(key)) {
      return `₹${val.toLocaleString('en-IN')}`;
    }
    return String(val);
  }
  if (typeof val === 'string') {
    if (val.startsWith('data:image/') || val.length > 160) {
      if (val.startsWith('data:image/')) return 'Uploaded Image';
      return `${val.slice(0, 120)}...`;
    }
    return val;
  }
  if (Array.isArray(val)) {
    if (key === 'gallery_urls' || key.includes('image')) {
      return `${val.length} photo${val.length === 1 ? '' : 's'}`;
    }
    if (val.length === 0) return 'None';
    if (val.every((x) => typeof x === 'string' || typeof x === 'number')) {
      return val.slice(0, 6).join(', ') + (val.length > 6 ? ` (+${val.length - 6} more)` : '');
    }
    return `${val.length} item${val.length === 1 ? '' : 's'}`;
  }
  if (typeof val === 'object') {
    if (val.label && val.phone) return `${val.label} (${val.phone})`;
    const keys = Object.keys(val).filter((k) => !IGNORED_DIFF_KEYS.has(k));
    if (keys.length === 0) return 'Updated';
    return keys
      .slice(0, 3)
      .map((k) => `${formatFieldLabel(k)}: ${formatReadableAuditValue(k, val[k])}`)
      .join(' · ');
  }
  return String(val);
}

export interface ReadableAuditChange {
  label: string;
  before: string;
  after: string;
}

export interface ReadableAuditExtraction {
  fieldLabel: string;
  changes: ReadableAuditChange[];
  createdSummary: Array<{ label: string; value: string }>;
  notes?: string;
}

export function extractReadableAuditChanges(log: AuditLogItem): ReadableAuditExtraction {
  const details = log.details as Record<string, any> | undefined;
  if (!details) {
    return { fieldLabel: '', changes: [], createdSummary: [] };
  }

  const fieldLabel = details.field ? formatFieldLabel(details.field) : '';
  const changes: ReadableAuditChange[] = [];
  const createdSummary: Array<{ label: string; value: string }> = [];

  const before = details.before;
  const after = details.after;

  if (before !== undefined && after !== undefined) {
    const bothPlainObjects =
      typeof before === 'object' &&
      before !== null &&
      !Array.isArray(before) &&
      typeof after === 'object' &&
      after !== null &&
      !Array.isArray(after);

    if (bothPlainObjects) {
      const allKeys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)])).filter(
        (k) => !IGNORED_DIFF_KEYS.has(k)
      );
      for (const k of allKeys) {
        const bVal = before[k];
        const aVal = after[k];
        if (JSON.stringify(bVal) !== JSON.stringify(aVal)) {
          changes.push({
            label: formatFieldLabel(k),
            before: formatReadableAuditValue(k, bVal),
            after: formatReadableAuditValue(k, aVal),
          });
        }
      }
      if (changes.length === 0) {
        changes.push({
          label: fieldLabel || 'Record',
          before: formatReadableAuditValue(details.field || '', before),
          after: formatReadableAuditValue(details.field || '', after),
        });
      }
    } else {
      changes.push({
        label: fieldLabel || 'Value',
        before: formatReadableAuditValue(details.field || '', before),
        after: formatReadableAuditValue(details.field || '', after),
      });
    }
  } else if (after !== undefined && typeof after === 'object' && after !== null && !Array.isArray(after)) {
    const priorityKeys = [
      'title',
      'name',
      'brand',
      'category',
      'price',
      'price_raw',
      'stock_count',
      'sold_count',
      'status',
      'is_visible_on_portal',
      'permissions',
      'location',
    ];
    const allKeys = [
      ...priorityKeys.filter((k) => after[k] !== undefined),
      ...Object.keys(after).filter(
        (k) => !priorityKeys.includes(k) && !IGNORED_DIFF_KEYS.has(k) && k !== 'gallery_urls' && k !== 'image_url'
      ),
    ];
    for (const k of allKeys.slice(0, 6)) {
      createdSummary.push({
        label: formatFieldLabel(k),
        value: formatReadableAuditValue(k, after[k]),
      });
    }
  }

  const extraKeys = Object.keys(details).filter(
    (k) => !['field', 'before', 'after', 'notes'].includes(k)
  );
  if (changes.length === 0 && createdSummary.length === 0 && extraKeys.length > 0) {
    for (const k of extraKeys) {
      createdSummary.push({
        label: formatFieldLabel(k),
        value: formatReadableAuditValue(k, details[k]),
      });
    }
  }

  return {
    fieldLabel,
    changes,
    createdSummary,
    notes: details.notes ? String(details.notes) : undefined,
  };
}

export function formatRelativeTimeShort(iso: string): string {
  const ts = new Date(iso).getTime();
  if (isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export function formatActionBadge(actionType: string): { label: string; cls: string } {
  switch (actionType) {
    case 'login':
      return { label: 'Login Session', cls: 'bg-purple-50 text-purple-700 border-purple-200' };
    case 'lead_call':
      return { label: 'Call Initiated', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
    case 'lead_whatsapp':
      return { label: 'WhatsApp Sent', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'lead_create':
      return { label: 'Lead Captured', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
    case 'lead_status':
      return { label: 'Lead Status Changed', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    case 'lead_view':
      return { label: 'Lead Viewed', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    case 'inventory_add':
      return { label: 'Item Added', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'inventory_edit':
      return { label: 'Item Edited', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
    case 'inventory_delete':
      return { label: 'Item Deleted', cls: 'bg-red-50 text-red-700 border-red-200' };
    case 'billing_create':
      return { label: 'Receipt / Invoice Created', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'settings_edit':
      return { label: 'Settings / Offers Edited', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    case 'staff_edit':
      return { label: 'Staff Access Changed', cls: 'bg-pink-50 text-pink-700 border-pink-200' };
    case 'branch_edit':
      return { label: 'Branch Updated', cls: 'bg-teal-50 text-teal-700 border-teal-200' };
    default:
      return { label: actionType.replace(/_/g, ' '), cls: 'bg-slate-50 text-slate-700 border-slate-200' };
  }
}

function getActionMiniIcon(actionType: string, isOwner: boolean) {
  if (actionType === 'lead_call') return <Phone className="w-3.5 h-3.5" />;
  if (actionType === 'lead_whatsapp') return <MessageCircle className="w-3.5 h-3.5" />;
  if (actionType === 'lead_create') return <UserPlus className="w-3.5 h-3.5" />;
  return isOwner ? <Crown className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />;
}

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface FeedProps {
  logs: AuditLogItem[];
  allLogsCount: number;
  roleFilter: 'ALL' | 'staff' | 'owner';
  onChangeRoleFilter: (role: 'ALL' | 'staff' | 'owner') => void;
  workerCount: number;
  ownerCount: number;
  onInspectLog: (log: AuditLogItem) => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  staffFilter?: string;
  onStaffFilterChange?: (val: string) => void;
  staffOptions?: Array<{ value: string; label: string }>;
  moduleFilter?: string;
  onModuleFilterChange?: (val: string) => void;
  dateFrom?: string;
  onDateFromChange?: (val: string) => void;
  dateTo?: string;
  onDateToChange?: (val: string) => void;
  timeFrom?: string;
  onTimeFromChange?: (val: string) => void;
  timeTo?: string;
  onTimeToChange?: (val: string) => void;
  onClearFilters?: () => void;
  onExportCsv?: () => void;
}

export function AuditActivityFeed({
  logs,
  allLogsCount,
  roleFilter,
  onChangeRoleFilter,
  workerCount,
  ownerCount,
  onInspectLog,
  searchQuery = '',
  onSearchChange,
  staffFilter = 'ALL',
  onStaffFilterChange,
  staffOptions = [],
  moduleFilter = 'ALL',
  onModuleFilterChange,
  dateFrom = '',
  onDateFromChange,
  dateTo = '',
  onDateToChange,
  timeFrom = '',
  onTimeFromChange,
  timeTo = '',
  onTimeToChange,
  onClearFilters,
  onExportCsv,
}: FeedProps) {
  const [layoutMode, setLayoutMode] = useState<'compact' | 'table'>('compact');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applyQuickPreset = (preset: 'today' | 'yesterday' | '7days' | 'all') => {
    const now = new Date();
    const today = toLocalDateStr(now);
    if (preset === 'today') {
      onDateFromChange?.(today);
      onDateToChange?.(today);
    } else if (preset === 'yesterday') {
      const yest = new Date(now);
      yest.setDate(now.getDate() - 1);
      const yStr = toLocalDateStr(yest);
      onDateFromChange?.(yStr);
      onDateToChange?.(yStr);
    } else if (preset === '7days') {
      const prev = new Date(now);
      prev.setDate(now.getDate() - 6);
      onDateFromChange?.(toLocalDateStr(prev));
      onDateToChange?.(today);
    } else {
      onDateFromChange?.('');
      onDateToChange?.('');
      onTimeFromChange?.('');
      onTimeToChange?.('');
    }
  };

  const fullscreenStats = useMemo(() => {
    let callsWhatsApp = 0;
    let leadActions = 0;
    let inventoryBilling = 0;
    let workerEdits = 0;
    for (const l of logs) {
      if (l.action_type === 'lead_call' || l.action_type === 'lead_whatsapp') callsWhatsApp++;
      if (String(l.action_type).startsWith('lead_')) leadActions++;
      if (l.module === 'Inventory' || l.module === 'Billing' || l.module === 'Booked Payments') inventoryBilling++;
      if (l.role !== 'owner') workerEdits++;
    }
    return { callsWhatsApp, leadActions, inventoryBilling, workerEdits };
  }, [logs]);

  return (
    <div className="space-y-3">
      {/* Compact Role Tabs + Layout Switcher + Full Screen View CTA */}
      <div className="bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeRoleFilter('ALL')}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 border ${
              roleFilter === 'ALL'
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:text-slate-900 border-slate-200'
            }`}
          >
            <span className="truncate">All</span>
            <span
              className={`px-1.5 py-0.5 rounded font-mono text-[10px] tabular-nums ${
                roleFilter === 'ALL' ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
              }`}
            >
              {allLogsCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeRoleFilter('staff')}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 border ${
              roleFilter === 'staff'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'bg-slate-50 text-sky-700 hover:text-slate-900 border-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0 hidden xs:inline" />
            <span>Workers</span>
            <span
              className={`px-1.5 py-0.5 rounded font-mono text-[10px] tabular-nums ${
                roleFilter === 'staff' ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
              }`}
            >
              {workerCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeRoleFilter('owner')}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 border ${
              roleFilter === 'owner'
                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                : 'bg-slate-50 text-amber-800 hover:text-slate-900 border-slate-200'
            }`}
          >
            <Crown className="w-3.5 h-3.5 shrink-0 hidden xs:inline" />
            <span>Owner</span>
            <span
              className={`px-1.5 py-0.5 rounded font-mono text-[10px] tabular-nums ${
                roleFilter === 'owner' ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
              }`}
            >
              {ownerCount}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <div className="hidden md:flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setLayoutMode('compact')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                layoutMode === 'compact' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Compact Rows</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('table')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                layoutMode === 'table' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreenOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            title="Expand full-screen timeline with worker, date & exact time window filters"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Full Screen View</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {logs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-2">
          <FileText className="w-9 h-9 text-slate-400 mx-auto" />
          <div className="text-sm font-bold text-slate-900">No activity found for this filter</div>
          <p className="text-xs text-slate-600">
            Try switching All / Workers / Owner, clearing search, or widening the selected Date &amp; Time window.
          </p>
        </div>
      ) : layoutMode === 'compact' ? (
        /* COMPACT, HIGH-DENSITY ROW LIST BY DEFAULT */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-200 overflow-hidden">
          {logs.map((log) => {
            const isOwner = log.role === 'owner';
            const badge = formatActionBadge(log.action_type);
            const extracted = extractReadableAuditChanges(log);
            const isExpanded = Boolean(expandedIds[log.id]);
            const firstChange = extracted.changes[0];

            const timeStr = new Date(log.timestamp).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            });
            const dateStr = new Date(log.timestamp).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
            });
            const relStr = formatRelativeTimeShort(log.timestamp);

            return (
              <div key={log.id} className="px-3.5 py-2.5 hover:bg-slate-50/90 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  {/* Compact Left Cluster: Actor + Action + Concise Summary */}
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border mt-0.5 sm:mt-0 ${
                        isOwner
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-sky-50 text-sky-700 border-sky-200'
                      }`}
                    >
                      {getActionMiniIcon(log.action_type, isOwner)}
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-extrabold text-slate-900 truncate max-w-[150px]">
                          {log.staff_name}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase border ${
                            isOwner
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-sky-50 text-sky-700 border-sky-200'
                          }`}
                        >
                          {isOwner ? 'Owner' : 'Worker'}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700">
                          {log.module}
                        </span>
                        {log.target_name && (
                          <span className="px-1.5 py-0.5 rounded bg-red-50 border border-red-200 text-[10px] font-bold text-red-700 truncate max-w-[180px]">
                            {log.target_name}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-700">
                        <span className="font-medium text-slate-900 line-clamp-1">{log.description}</span>
                        {firstChange && (
                          <span className="inline-flex items-center gap-1 text-[11px] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                            <span className="font-semibold text-slate-600">{firstChange.label}:</span>
                            <span className="text-red-700 line-through truncate max-w-[80px]">{firstChange.before}</span>
                            <ArrowRight className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                            <span className="text-emerald-700 font-bold truncate max-w-[100px]">{firstChange.after}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Compact Right Cluster: Date/Time + Quick Diff Toggle + Full View */}
                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pl-9 sm:pl-0">
                    <div className="text-[11px] font-mono tabular-nums text-slate-600 flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-slate-400 hidden sm:inline" />
                      <span>{dateStr}</span>
                      <span className="font-bold text-slate-900">{timeStr}</span>
                      {relStr && (
                        <span className="hidden xl:inline px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px]">
                          {relStr}
                        </span>
                      )}
                    </div>

                    {(extracted.changes.length > 0 || extracted.createdSummary.length > 0 || extracted.notes) && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(log.id)}
                        className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer transition"
                        title={isExpanded ? 'Collapse quick preview' : 'Expand field changes'}
                      >
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onInspectLog(log)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-slate-900 border border-slate-200 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                    >
                      <Eye className="w-3 h-3 text-sky-600" />
                      <span>Full View</span>
                    </button>
                  </div>
                </div>

                {/* Inline Expanded Quick Diff Drawer (only if user clicks expand chevron) */}
                {isExpanded && (
                  <div className="mt-2.5 ml-0 sm:ml-9 p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    {extracted.changes.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                          <Sliders className="w-3 h-3 text-amber-700" />
                          <span>Before ➔ After Changes</span>
                        </div>
                        {extracted.changes.map((ch, idx) => (
                          <div key={idx} className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-sky-700 min-w-[110px]">{ch.label}:</span>
                            <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-red-700">
                              {ch.before}
                            </span>
                            <ArrowRight className="w-3 h-3 text-slate-400" />
                            <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                              {ch.after}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {extracted.createdSummary.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {extracted.createdSummary.map((entry, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px]"
                          >
                            <span className="text-slate-500 font-semibold">{entry.label}: </span>
                            <span className="font-bold text-slate-900">{entry.value}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {extracted.notes && (
                      <div className="text-xs text-slate-700">
                        <span className="font-bold text-amber-800">Note: </span>
                        {extracted.notes}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* COMPACT TABLE VIEW */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="text-slate-600 bg-slate-50 border-b border-slate-200 font-bold uppercase text-[11px]">
                  <th className="py-2.5 px-3.5">Date &amp; Time</th>
                  <th className="py-2.5 px-3.5">Worker / Owner</th>
                  <th className="py-2.5 px-3.5">Section &amp; Action</th>
                  <th className="py-2.5 px-3.5">Activity &amp; Diff</th>
                  <th className="py-2.5 px-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {logs.map((log) => {
                  const isOwner = log.role === 'owner';
                  const badge = formatActionBadge(log.action_type);
                  const extracted = extractReadableAuditChanges(log);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition align-top">
                      <td className="py-2.5 px-3.5 whitespace-nowrap font-mono tabular-nums text-xs">
                        <div className="font-bold text-slate-900">
                          {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: true,
                          })}
                        </div>
                        <div className="text-slate-600 text-[11px]">
                          {new Date(log.timestamp).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                      </td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                          {isOwner ? (
                            <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          ) : (
                            <UserCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          )}
                          <span>{log.staff_name}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 font-mono">+91 {log.staff_phone}</div>
                      </td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <div className="font-bold text-slate-900 text-xs">{log.module}</div>
                        <span className={`inline-block mt-0.5 px-2 py-0.5 rounded border text-[10px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 min-w-[260px] space-y-1">
                        <div className="text-slate-900 text-xs font-semibold leading-snug">{log.description}</div>
                        {extracted.changes.slice(0, 2).map((ch, idx) => (
                          <div key={idx} className="text-[11px] flex flex-wrap items-center gap-1">
                            <span className="font-bold text-sky-700">{ch.label}:</span>
                            <span className="px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">{ch.before}</span>
                            <span className="text-slate-400">➔</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">{ch.after}</span>
                          </div>
                        ))}
                      </td>
                      <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onInspectLog(log)}
                          className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-sky-700 border border-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Full View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FULL-SCREEN AUDIT TIMELINE & WORKER DATE/TIME INSPECTOR MODAL */}
      {isFullscreenOpen && (
        <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col overflow-hidden">
          {/* Fullscreen Sticky Header */}
          <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-sm">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Layers className="w-5 h-5 text-red-600 shrink-0" />
                <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Full-Screen Staff Activity &amp; Forensic Audit Timeline
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-xs font-mono font-bold tabular-nums text-slate-700">
                  {logs.length} / {allLogsCount} events
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Inspect every worker action, lead call, WhatsApp outreach, and edit across exact date and time windows.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onExportCsv && (
                <button
                  type="button"
                  onClick={onExportCsv}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-sky-600" />
                  <span>Export CSV</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit Full Screen</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close Full Screen"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Fullscreen Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Complete Worker, Search, Date & Time Window Filter Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3.5 sm:p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                {/* Search */}
                <div className="md:col-span-4 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange?.(e.target.value)}
                    placeholder="Search worker, customer phone, vehicle, notes..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>

                {/* Specific Worker / Owner Selector */}
                <div className="md:col-span-3">
                  <select
                    value={staffFilter}
                    onChange={(e) => onStaffFilterChange?.(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-red-500"
                  >
                    <option value="ALL">All Workers &amp; Owners</option>
                    {staffOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Section / Module Filter */}
                <div className="md:col-span-3">
                  <select
                    value={moduleFilter}
                    onChange={(e) => onModuleFilterChange?.(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-red-500"
                  >
                    <option value="ALL">All Sections</option>
                    <option value="Auth">Auth &amp; Logins</option>
                    <option value="Inventory">Inventory &amp; Accessories</option>
                    <option value="Leads CRM">Leads CRM (Calls / WhatsApp)</option>
                    <option value="Billing">Digital Billing</option>
                    <option value="Booked Payments">Booked Payments</option>
                    <option value="Staff Access">Staff Access</option>
                    <option value="CMS Settings">CMS &amp; Botpress Offers</option>
                    <option value="Branches">Branches</option>
                  </select>
                </div>

                {/* Role Tabs */}
                <div className="md:col-span-2 grid grid-cols-3 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                  {(['ALL', 'staff', 'owner'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onChangeRoleFilter(r)}
                      className={`py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                        roleFilter === r
                          ? 'bg-red-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {r === 'ALL' ? 'All' : r === 'staff' ? 'Worker' : 'Owner'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exact Date & Time Window Filter Row */}
              <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-end gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5 mr-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mr-1">
                    <Calendar className="w-3.5 h-3.5 text-red-600" />
                    <span>Quick Date:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => applyQuickPreset('today')}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => applyQuickPreset('yesterday')}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Yesterday
                  </button>
                  <button
                    type="button"
                    onClick={() => applyQuickPreset('7days')}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Last 7 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => applyQuickPreset('all')}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    All Dates
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Date From</label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => onDateFromChange?.(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Date To</label>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => onDateToChange?.(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Time From</label>
                  <input
                    type="time"
                    value={timeFrom}
                    onChange={(e) => onTimeFromChange?.(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Time To</label>
                  <input
                    type="time"
                    value={timeTo}
                    onChange={(e) => onTimeToChange?.(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900"
                  />
                </div>

                {onClearFilters && (
                  <button
                    type="button"
                    onClick={onClearFilters}
                    className="ml-auto px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset All</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filtered Summary KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
                <div className="text-[11px] font-bold uppercase text-slate-500">Matching Events</div>
                <div className="text-xl font-black text-slate-900 font-mono tabular-nums mt-0.5">{logs.length}</div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
                <div className="text-[11px] font-bold uppercase text-sky-700">Worker Actions</div>
                <div className="text-xl font-black text-sky-700 font-mono tabular-nums mt-0.5">
                  {fullscreenStats.workerEdits}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
                <div className="text-[11px] font-bold uppercase text-emerald-700">Calls &amp; WhatsApp Outreach</div>
                <div className="text-xl font-black text-emerald-700 font-mono tabular-nums mt-0.5">
                  {fullscreenStats.callsWhatsApp}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
                <div className="text-[11px] font-bold uppercase text-amber-800">Inventory, Payments &amp; Billing</div>
                <div className="text-xl font-black text-amber-800 font-mono tabular-nums mt-0.5">
                  {fullscreenStats.inventoryBilling}
                </div>
              </div>
            </div>

            {/* Full-Detail Multi-Column Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                      <th className="py-3 px-4">Exact Date &amp; Time</th>
                      <th className="py-3 px-4">Worker / Owner &amp; Phone</th>
                      <th className="py-3 px-4">Section &amp; Action</th>
                      <th className="py-3 px-4">Full Activity &amp; Before ➔ After Changes</th>
                      <th className="py-3 px-4 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-500 text-sm">
                          No matching records for the selected worker, date, and time window.
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => {
                        const isOwner = log.role === 'owner';
                        const badge = formatActionBadge(log.action_type);
                        const extracted = extractReadableAuditChanges(log);
                        return (
                          <tr key={log.id} className="hover:bg-slate-50 transition align-top">
                            <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums text-xs">
                              <div className="font-bold text-slate-900">
                                {new Date(log.timestamp).toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </div>
                              <div className="text-slate-600">
                                {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit',
                                  hour12: true,
                                })}
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                {isOwner ? (
                                  <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                ) : (
                                  <UserCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                                )}
                                <span>{log.staff_name}</span>
                              </div>
                              <div className="text-xs text-slate-600 font-mono">+91 {log.staff_phone}</div>
                              <span
                                className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                                  isOwner
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-sky-50 text-sky-700 border-sky-200'
                                }`}
                              >
                                {isOwner ? 'Owner' : 'Worker'}
                              </span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-bold text-slate-900 text-xs">{log.module}</div>
                              <span className={`inline-block mt-1 px-2 py-0.5 rounded border text-[11px] font-bold ${badge.cls}`}>
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 min-w-[320px] space-y-1.5">
                              <div className="text-sm font-semibold text-slate-900">{log.description}</div>
                              {log.target_name && (
                                <div className="text-xs font-bold text-red-700">
                                  Target: <span className="text-slate-900">{log.target_name}</span>
                                </div>
                              )}
                              {extracted.changes.map((ch, idx) => (
                                <div key={idx} className="text-xs flex flex-wrap items-center gap-1.5">
                                  <span className="font-bold text-sky-700">{ch.label}:</span>
                                  <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                                    Old: {ch.before}
                                  </span>
                                  <ArrowRight className="w-3 h-3 text-slate-400" />
                                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                                    New: {ch.after}
                                  </span>
                                </div>
                              ))}
                              {extracted.createdSummary.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {extracted.createdSummary.map((item, idx) => (
                                    <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700">
                                      <strong>{item.label}:</strong> {item.value}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {extracted.notes && (
                                <div className="text-xs text-slate-600">
                                  <strong className="text-amber-800">Note:</strong> {extracted.notes}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onInspectLog(log)}
                                className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-slate-900 border border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-sky-600" />
                                <span>Inspect</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
