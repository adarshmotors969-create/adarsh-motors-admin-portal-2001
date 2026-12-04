import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  CheckCircle2,
  TrendingUp,
  Users,
  Bike,
  IndianRupee,
  Percent,
  AlertTriangle,
  Search,
  BarChart3,
  PieChart as PieChartIcon,
  Phone,
  MessageCircle,
  X,
  Plus,
  Ban,
  Eye,
  Lock,
  ArrowUpRight,
} from 'lucide-react';
import type { BikeItem, AuditLogItem, InvoiceItem } from '../App';
import type { LeadRecord } from './LeadsCrmSection';
import { formatCompactINR, buildWhatsAppUrl } from '../utils/sectionVisibilitySync';

export type CustomerInterestTier = 'High Interest' | 'Medium Interest' | 'Low Interest' | 'Rejected';

interface OverviewAnalyticsPanelProps {
  bikes: BikeItem[];
  leads: LeadRecord[];
  invoices: InvoiceItem[];
  auditLogs: AuditLogItem[];
  isOwner: boolean;
  pnlTotals: {
    netRealizedProfit: number;
    netRealizedMarginPct: string;
    targetProfit: number;
    averageMarginRoi: string;
    realizedRevenue: number;
    pipelineProfit: number;
  };
  formatINR: (n: number) => string;
  onOpenBikeLeads: (bike: BikeItem) => void;
  onUpdateLeadStatus: (leadId: number | string, newStatus: string) => void;
  onRecordBookingCancellation: (payload: {
    bike?: BikeItem;
    bikeName: string;
    customerName: string;
    phone: string;
    reason: string;
    revertBikeToAvailable: boolean;
  }) => Promise<void>;
  onNavigateTab: (tab: any) => void;
  currentUserName?: string;
  onLogAuditAction?: (
    action_type: AuditLogItem['action_type'],
    module: AuditLogItem['module'],
    description: string,
    target_id?: string | number,
    target_name?: string,
    details?: AuditLogItem['details']
  ) => void;
  featureFlags?: {
    analytics?: boolean;
    vehicle_leads?: boolean;
    cancellations?: boolean;
  };
}

const INTEREST_COLORS: Record<CustomerInterestTier, { hex: string; badge: string; bar: string; text: string }> = {
  'High Interest': {
    hex: '#16A34A',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'bg-emerald-600',
    text: 'text-emerald-700',
  },
  'Medium Interest': {
    hex: '#D97706',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    bar: 'bg-amber-500',
    text: 'text-amber-800',
  },
  'Low Interest': {
    hex: '#0284C7',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    bar: 'bg-sky-600',
    text: 'text-sky-700',
  },
  Rejected: {
    hex: '#DC2626',
    badge: 'bg-red-50 text-red-700 border-red-200',
    bar: 'bg-red-600',
    text: 'text-red-700',
  },
};

export function classifyLeadInterest(lead: LeadRecord): CustomerInterestTier {
  const status = String(lead.status || '').toLowerCase().trim();
  const service = String(lead.service_type || lead.type || '').toLowerCase();
  const msg = String(lead.message || lead.notes || '').toLowerCase();
  const combined = `${status} ${service} ${msg}`;

  if (
    status.includes('reject') ||
    status.includes('cancel') ||
    status.includes('not interested') ||
    status.includes('lost') ||
    msg.includes('booking cancelled') ||
    msg.includes('booking canceled')
  ) {
    return 'Rejected';
  }

  if (
    status.includes('high') ||
    status === 'closed' ||
    service.includes('purchase booking') ||
    msg.includes('token') ||
    msg.includes('cash deal') ||
    msg.includes('immediate delivery') ||
    msg.includes('ready for immediate')
  ) {
    return 'High Interest';
  }

  if (
    status.includes('low') ||
    (status === 'new' && !service.includes('booking') && !service.includes('finance') && !service.includes('exchange'))
  ) {
    return 'Low Interest';
  }

  return 'Medium Interest';
}

function getLocalDateKey(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso).slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function matchLeadToBikeName(leadBikeRaw: string, bike: BikeItem): boolean {
  const lBike = String(leadBikeRaw || '').toLowerCase().trim();
  const bName = String(bike.name || '').toLowerCase().trim();
  if (!lBike || !bName) return false;
  if (lBike.includes(bName) || bName.includes(lBike)) return true;
  const keywords = bName
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['motor', 'bike', 'edition', 'premium', 'with', 'gear', 'suit'].includes(w));
  return keywords.some((kw) => lBike.includes(kw));
}

export default function OverviewAnalyticsPanel({
  bikes,
  leads,
  invoices,
  auditLogs,
  isOwner,
  pnlTotals,
  formatINR,
  onOpenBikeLeads,
  onUpdateLeadStatus,
  onRecordBookingCancellation,
  onNavigateTab,
  currentUserName = 'Staff',
  onLogAuditAction,
  featureFlags,
}: OverviewAnalyticsPanelProps) {
  const canViewAnalytics = featureFlags?.analytics !== false;
  const canOpenVehicleLeads = featureFlags?.vehicle_leads !== false;
  const canManageCancellations = featureFlags?.cancellations !== false;
  const [trendRange, setTrendRange] = useState<7 | 15 | 30>(15);
  const [chartTab, setChartTab] = useState<'velocity' | 'vehicle_demand' | 'owner_profit'>('velocity');
  const [interestFilter, setInterestFilter] = useState<'ALL' | CustomerInterestTier>('ALL');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [vehicleStatusFilter, setVehicleStatusFilter] = useState<'ALL' | 'Available' | 'Booked' | 'Sold' | 'WithInterest'>('ALL');
  const [selectedVehicleFilter, setSelectedVehicleFilter] = useState<string>('ALL');

  // Booking Cancellation Modal State
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelBikeId, setCancelBikeId] = useState<string>('');
  const [cancelBikeName, setCancelBikeName] = useState<string>('');
  const [cancelCustomerName, setCancelCustomerName] = useState<string>('');
  const [cancelPhone, setCancelPhone] = useState<string>('');
  const [cancelReason, setCancelReason] = useState<string>('Loan / Finance Rejected');
  const [cancelCustomReason, setCancelCustomReason] = useState<string>('');
  const [revertBikeToAvailable, setRevertBikeToAvailable] = useState<boolean>(true);
  const [isSubmittingCancel, setIsSubmittingCancel] = useState<boolean>(false);

  const todayKey = useMemo(() => getLocalDateKey(new Date().toISOString()), []);

  // Core Operations & Sales Metrics
  const metrics = useMemo(() => {
    const totalVehicles = bikes.length;
    const availableCount = bikes.filter((b) => b.status === 'Available').length;
    const bookedCount = bikes.filter((b) => b.status === 'Booked').length;
    const soldBikesCount = bikes.filter((b) => b.status === 'Sold').length;
    const completedSalesCount = Math.max(soldBikesCount, invoices.length);
    const soldOutPct = totalVehicles > 0 ? Number(((soldBikesCount / totalVehicles) * 100).toFixed(1)) : 0;

    const todayLeads = leads.filter((l) => getLocalDateKey(l.created_at) === todayKey);
    const todayInvoices = invoices.filter((inv) => getLocalDateKey(inv.created_at) === todayKey);
    const todaySoldBikes = bikes.filter(
      (b) => (b.status === 'Sold' || b.status === 'Booked') && getLocalDateKey(b.created_at) === todayKey
    );
    const todaySalesCount = Math.max(todayInvoices.length, todaySoldBikes.length);

    // Percentage of today's vehicle demand / stock bought today
    const todayDenominator = todayLeads.length > 0 ? todayLeads.length : Math.max(1, availableCount + bookedCount + soldBikesCount);
    const todayBoughtPct = Number(Math.min(100, (todaySalesCount / todayDenominator) * 100).toFixed(1));
    const overallConversionPct =
      leads.length > 0 ? Number(Math.min(100, (completedSalesCount / leads.length) * 100).toFixed(1)) : 0;

    let highCount = 0;
    let mediumCount = 0;
    let lowCount = 0;
    let rejectedCount = 0;

    leads.forEach((l) => {
      const tier = classifyLeadInterest(l);
      if (tier === 'High Interest') highCount++;
      else if (tier === 'Medium Interest') mediumCount++;
      else if (tier === 'Low Interest') lowCount++;
      else rejectedCount++;
    });

    const totalLeadsCount = leads.length;
    const pct = (c: number) => (totalLeadsCount > 0 ? Number(((c / totalLeadsCount) * 100).toFixed(1)) : 0);

    return {
      totalVehicles,
      availableCount,
      bookedCount,
      soldBikesCount,
      completedSalesCount,
      invoicesCount: invoices.length,
      soldOutPct,
      todayLeadsCount: todayLeads.length,
      todaySalesCount,
      todayBoughtPct,
      overallConversionPct,
      totalLeadsCount,
      highCount,
      mediumCount,
      lowCount,
      rejectedCount,
      highPct: pct(highCount),
      mediumPct: pct(mediumCount),
      lowPct: pct(lowCount),
      rejectedPct: pct(rejectedCount),
    };
  }, [bikes, leads, invoices, todayKey]);

  // Canceled Bookings extracted from Leads + Audit Logs
  const canceledBookings = useMemo(() => {
    const items: Array<{
      id: string;
      bikeName: string;
      customerName: string;
      phone: string;
      reason: string;
      timestamp: string;
      source: 'CRM Lead' | 'Booking Log';
    }> = [];

    leads.forEach((l) => {
      const st = String(l.status || '').toLowerCase();
      const msg = String(l.message || l.notes || '');
      const msgLower = msg.toLowerCase();
      if (st.includes('cancel') || st.includes('reject') || msgLower.includes('cancel')) {
        const cleanedReason =
          msg
            .replace(/^booking cancelled\s*[—:-]?\s*/i, '')
            .replace(/^reason:\s*/i, '')
            .trim() || (st.includes('reject') ? 'Customer declined / rejected offer' : 'Booking cancelled');
        items.push({
          id: `lead-${l.id}`,
          bikeName: l.bike_interested || l.bike_model || 'Showroom Vehicle',
          customerName: l.customer_name || l.name || 'Customer',
          phone: l.phone || '',
          reason: cleanedReason,
          timestamp: l.created_at || '',
          source: 'CRM Lead',
        });
      }
    });

    auditLogs.forEach((log) => {
      const before = String(log.details?.before || '').toLowerCase();
      const after = String(log.details?.after || '').toLowerCase();
      const descLower = String(log.description || '').toLowerCase();
      const notesLower = String(log.details?.notes || '').toLowerCase();
      if (
        (before === 'booked' && (after === 'available' || after.includes('cancel'))) ||
        descLower.includes('booking cancel') ||
        notesLower.includes('booking cancel')
      ) {
        items.push({
          id: `audit-${log.id}`,
          bikeName: log.target_name || 'Booked Vehicle',
          customerName: log.staff_name || 'Showroom Staff',
          phone: '',
          reason: log.details?.notes || log.description || 'Booked vehicle returned to Available',
          timestamp: log.timestamp || '',
          source: 'Booking Log',
        });
      }
    });

    return items.sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
  }, [leads, auditLogs]);

  const bookedBikes = useMemo(() => bikes.filter((b) => b.status === 'Booked'), [bikes]);

  // Vehicle-Specific Demand, Interest Breakdown & Profit Matrix
  const vehicleInterestRows = useMemo(() => {
    const totalLeadsSafe = Math.max(1, leads.length);

    const rows = bikes.map((bike) => {
      const matchedLeads = leads.filter((l) => matchLeadToBikeName(l.bike_interested || l.bike_model || '', bike));
      let high = 0;
      let medium = 0;
      let low = 0;
      let rejected = 0;

      matchedLeads.forEach((l) => {
        const tier = classifyLeadInterest(l);
        if (tier === 'High Interest') high++;
        else if (tier === 'Medium Interest') medium++;
        else if (tier === 'Low Interest') low++;
        else rejected++;
      });

      const cancellationsForBike = canceledBookings.filter(
        (c) => c.bikeName.toLowerCase().includes(bike.name.toLowerCase()) || bike.name.toLowerCase().includes(c.bikeName.toLowerCase())
      ).length;

      const purchase = Number(bike.purchase_cost ?? Math.round((Number(bike.price) || 100000) * 0.81));
      const repair = Number(bike.repair_cost ?? 30000);
      const landed = purchase + repair;
      const asking = Number(bike.price || 0);
      const profit = asking - landed;
      const profitPct = landed > 0 ? Number(((profit / landed) * 100).toFixed(1)) : 0;

      return {
        bike,
        bikeName: bike.name,
        brand: bike.brand,
        category: bike.category,
        status: bike.status,
        totalLeads: matchedLeads.length,
        sharePct: Number(((matchedLeads.length / totalLeadsSafe) * 100).toFixed(1)),
        high,
        medium,
        low,
        rejected,
        cancellationsCount: cancellationsForBike,
        asking,
        landed,
        profit,
        profitPct,
      };
    });

    return rows.sort((a, b) => b.totalLeads - a.totalLeads || b.asking - a.asking);
  }, [bikes, leads, canceledBookings]);

  const filteredVehicleRows = useMemo(() => {
    const q = vehicleSearch.toLowerCase().trim();
    return vehicleInterestRows.filter((row) => {
      if (q && !row.bikeName.toLowerCase().includes(q) && !row.brand.toLowerCase().includes(q)) return false;
      if (selectedVehicleFilter !== 'ALL' && row.bikeName !== selectedVehicleFilter) return false;
      if (vehicleStatusFilter === 'WithInterest' && row.totalLeads === 0) return false;
      if (vehicleStatusFilter === 'Available' && row.status !== 'Available') return false;
      if (vehicleStatusFilter === 'Booked' && row.status !== 'Booked') return false;
      if (vehicleStatusFilter === 'Sold' && row.status !== 'Sold') return false;
      if (interestFilter === 'High Interest' && row.high === 0) return false;
      if (interestFilter === 'Medium Interest' && row.medium === 0) return false;
      if (interestFilter === 'Low Interest' && row.low === 0) return false;
      if (interestFilter === 'Rejected' && row.rejected === 0) return false;
      return true;
    });
  }, [vehicleInterestRows, vehicleSearch, selectedVehicleFilter, vehicleStatusFilter, interestFilter]);

  // Daily Velocity Chart Data (7D / 15D / 30D) computed from real leads + invoices + bikes
  const dailyTrendData = useMemo(() => {
    const days: Array<{ dateKey: string; label: string; leads: number; sales: number; bookings: number }> = [];
    const now = new Date();
    for (let i = trendRange - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getLocalDateKey(d.toISOString());
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      const dayLeads = leads.filter((l) => getLocalDateKey(l.created_at) === key).length;
      const dayInvoices = invoices.filter((inv) => getLocalDateKey(inv.created_at) === key).length;
      const daySold = bikes.filter((b) => b.status === 'Sold' && getLocalDateKey(b.created_at) === key).length;
      const dayBooked = bikes.filter((b) => b.status === 'Booked' && getLocalDateKey(b.created_at) === key).length;

      days.push({
        dateKey: key,
        label,
        leads: dayLeads,
        sales: Math.max(dayInvoices, daySold),
        bookings: dayBooked,
      });
    }
    return days;
  }, [trendRange, leads, invoices, bikes]);

  // Top Vehicles Demand BarChart Data
  const vehicleDemandChartData = useMemo(() => {
    return vehicleInterestRows.slice(0, 8).map((r) => ({
      name: r.bikeName.length > 15 ? r.bikeName.slice(0, 14) + '…' : r.bikeName,
      fullName: r.bikeName,
      High: r.high,
      Medium: r.medium,
      Low: r.low,
      Rejected: r.rejected,
      asking: r.asking,
      landed: r.landed,
      profit: r.profit,
      profitPct: r.profitPct,
    }));
  }, [vehicleInterestRows]);

  // Donut Pie Data for Customer Interest Breakdown
  const interestPieData = useMemo(
    () => [
      { name: 'High Interest', value: metrics.highCount, pct: metrics.highPct, color: INTEREST_COLORS['High Interest'].hex },
      { name: 'Medium Interest', value: metrics.mediumCount, pct: metrics.mediumPct, color: INTEREST_COLORS['Medium Interest'].hex },
      { name: 'Low Interest', value: metrics.lowCount, pct: metrics.lowPct, color: INTEREST_COLORS['Low Interest'].hex },
      { name: 'Rejected / Canceled', value: metrics.rejectedCount, pct: metrics.rejectedPct, color: INTEREST_COLORS['Rejected'].hex },
    ],
    [metrics]
  );

  // Filtered Customer Interest List
  const filteredCustomerLeads = useMemo(() => {
    return leads
      .filter((l) => {
        if (interestFilter !== 'ALL' && classifyLeadInterest(l) !== interestFilter) return false;
        if (selectedVehicleFilter !== 'ALL') {
          const b = bikes.find((x) => x.name === selectedVehicleFilter);
          if (b && !matchLeadToBikeName(l.bike_interested || l.bike_model || '', b)) return false;
        }
        return true;
      })
      .slice(0, 8);
  }, [leads, interestFilter, selectedVehicleFilter, bikes]);

  const openCancelBookingModal = (bike?: BikeItem) => {
    setCancelBikeId(bike ? String(bike.id) : '');
    setCancelBikeName(bike ? bike.name : bikes[0]?.name || '');
    setCancelCustomerName('');
    setCancelPhone('');
    setCancelReason('Loan / Finance Rejected');
    setCancelCustomReason('');
    setRevertBikeToAvailable(Boolean(bike && bike.status === 'Booked'));
    setShowCancelModal(true);
  };

  const handleSubmitCancellation = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = cancelReason === 'Other' ? cancelCustomReason.trim() : cancelReason;
    if (!cancelBikeName.trim() || !finalReason) return;

    const matchedBike = bikes.find((b) => String(b.id) === cancelBikeId || b.name === cancelBikeName);
    setIsSubmittingCancel(true);
    try {
      await onRecordBookingCancellation({
        bike: matchedBike,
        bikeName: cancelBikeName.trim(),
        customerName: cancelCustomerName.trim() || 'Walk-in / Booked Customer',
        phone: cancelPhone.trim(),
        reason: finalReason,
        revertBikeToAvailable,
      });
      setShowCancelModal(false);
    } finally {
      setIsSubmittingCancel(false);
    }
  };

  const effectiveChartTab = !isOwner && chartTab === 'owner_profit' ? 'velocity' : chartTab;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. MANAGEMENT & OWNER KPI STRIP */}
      <div className={`grid grid-cols-2 ${isOwner ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-2.5 sm:gap-3.5`}>
        {/* Sales Completed */}
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2 text-slate-600 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider truncate">Sales Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono tabular-nums">
            {metrics.completedSalesCount}
          </div>
          <div className="mt-1 text-[11px] text-slate-600 font-medium truncate tabular-nums">
            {metrics.invoicesCount} Bills · {metrics.soldBikesCount} Bikes Sold
          </div>
        </div>

        {/* Vehicles Sold Out */}
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2 text-slate-600 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider truncate">Vehicles Sold Out</span>
            <Bike className="w-4 h-4 text-red-600 shrink-0" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono tabular-nums">
              {metrics.soldBikesCount}
            </span>
            <span className="text-xs font-bold text-slate-500 font-mono tabular-nums">
              / {metrics.totalVehicles} ({metrics.soldOutPct}%)
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-600 font-medium truncate tabular-nums">
            {metrics.bookedCount} Booked · {metrics.availableCount} Available
          </div>
        </div>

        {/* Today's Buy / Sales Percentage */}
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2 text-slate-600 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider truncate">Today&apos;s Sales %</span>
            <Percent className="w-4 h-4 text-sky-600 shrink-0" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-sky-700 font-mono tabular-nums">
              {metrics.todayBoughtPct}%
            </span>
            <span className="text-xs font-semibold text-slate-500 font-mono tabular-nums">
              ({metrics.todaySalesCount} today)
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-600 font-medium truncate tabular-nums">
            Overall conv: {metrics.overallConversionPct}%
          </div>
        </div>

        {/* Total Leads & Cancellations */}
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2 text-slate-600 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider truncate">Total Leads Came</span>
            <Users className="w-4 h-4 text-amber-600 shrink-0" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono tabular-nums">
              {metrics.totalLeadsCount}
            </span>
            <span className="text-xs font-bold text-emerald-700 font-mono tabular-nums">
              +{metrics.todayLeadsCount} today
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-600 font-medium truncate tabular-nums">
            {metrics.highCount} High · {canceledBookings.length} Canceled
          </div>
        </div>

        {/* OWNER-ONLY PROFIT CARD (Strictly hidden from Staff / Workers) */}
        {isOwner && (
          <div className="col-span-2 lg:col-span-1 bg-white rounded-2xl p-3.5 sm:p-4 border border-emerald-200 shadow-sm min-w-0">
            <div className="flex items-center justify-between gap-2 text-emerald-800 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider truncate flex items-center gap-1">
                <Lock className="w-3 h-3 shrink-0" />
                Owner Net Profit
              </span>
              <IndianRupee className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-emerald-700 font-mono tabular-nums truncate">
                <span className="sm:hidden">{formatCompactINR(pnlTotals.netRealizedProfit)}</span>
                <span className="hidden sm:inline">{formatINR(pnlTotals.netRealizedProfit)}</span>
              </span>
              <span className="text-xs font-bold text-emerald-700 font-mono tabular-nums shrink-0">
                ({pnlTotals.netRealizedMarginPct}%)
              </span>
            </div>
            <div className="mt-1 text-[11px] text-slate-600 font-medium truncate tabular-nums">
              Pipeline ROI: {pnlTotals.averageMarginRoi}% ({formatCompactINR(pnlTotals.pipelineProfit)})
            </div>
          </div>
        )}
      </div>

      {/* 2. INTERACTIVE RECHARTS GRAPH SYSTEM */}
      {canViewAnalytics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Main Interactive Multi-Mode Graph */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-red-600 shrink-0" />
                <span>
                  {effectiveChartTab === 'velocity'
                    ? 'Sales, Bookings & Leads Velocity'
                    : effectiveChartTab === 'vehicle_demand'
                    ? 'Vehicle-Wise Customer Interest Graph'
                    : 'Owner Revenue, Cost & Net Profit Graph'}
                </span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {effectiveChartTab === 'velocity'
                  ? 'Daily customer inquiries, completed sales & bookings tracked live'
                  : effectiveChartTab === 'vehicle_demand'
                  ? 'High, Medium, Low & Rejected customer interest per bike'
                  : 'Owner-only vehicle asking value vs landed cost & net profit'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Chart View Switcher */}
              <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setChartTab('velocity')}
                  className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition cursor-pointer ${
                    effectiveChartTab === 'velocity' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sales &amp; Leads
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab('vehicle_demand')}
                  className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition cursor-pointer ${
                    effectiveChartTab === 'vehicle_demand' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bike Interest
                </button>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => setChartTab('owner_profit')}
                    className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1 ${
                      effectiveChartTab === 'owner_profit' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <TrendingUp className="w-3 h-3" />
                    <span>Profit %</span>
                  </button>
                )}
              </div>

              {/* Date Range Selector for Velocity */}
              {effectiveChartTab === 'velocity' && (
                <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
                  {([7, 15, 30] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTrendRange(r)}
                      className={`px-2 py-1 rounded-lg font-mono font-bold transition cursor-pointer ${
                        trendRange === r ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {r}D
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="w-full h-64 sm:h-72">
            {effectiveChartTab === 'velocity' ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dailyTrendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="overviewLeadsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#DC2626" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#DC2626" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Area type="monotone" dataKey="leads" name="Leads Came" stroke="#DC2626" strokeWidth={2.5} fill="url(#overviewLeadsGrad)" />
                  <Bar dataKey="sales" name="Sales Completed" fill="#16A34A" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  <Line type="monotone" dataKey="bookings" name="Booked Units" stroke="#D97706" strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            ) : effectiveChartTab === 'vehicle_demand' ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vehicleDemandChartData} margin={{ top: 8, right: 12, left: -16, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} interval={0} angle={-15} textAnchor="end" height={45} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="High" stackId="a" fill="#16A34A" name="High Interest" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Medium" stackId="a" fill="#D97706" name="Medium Interest" />
                  <Bar dataKey="Low" stackId="a" fill="#0284C7" name="Low Interest" />
                  <Bar dataKey="Rejected" stackId="a" fill="#DC2626" name="Rejected / Canceled" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vehicleDemandChartData} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} interval={0} angle={-15} textAnchor="end" height={45} />
                  <YAxis
                    tickFormatter={(v) => formatCompactINR(Number(v))}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RechartsTooltip
                    formatter={(val: any, name: any) => [formatINR(Number(val) || 0), String(name)]}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="landed" name="Landed Cost" fill="#64748B" radius={[4, 4, 0, 0]} maxBarSize={22} />
                  <Bar dataKey="asking" name="Asking / Sale Value" fill="#0284C7" radius={[4, 4, 0, 0]} maxBarSize={22} />
                  <Bar dataKey="profit" name="Net Profit (₹)" fill="#16A34A" radius={[4, 4, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right: Customer Interest Tier Donut & Breakdown */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-red-600 shrink-0" />
                <span>Customer Interest Split</span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">Click any tier to filter vehicles &amp; leads</p>
            </div>
            {interestFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setInterestFilter('ALL')}
                className="text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="w-full h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={interestPieData.filter((d) => d.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={68}
                  paddingAngle={3}
                >
                  {interestPieData
                    .filter((d) => d.value > 0)
                    .map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                </Pie>
                <RechartsTooltip
                  formatter={(val: any, name: any, item: any) => [`${val} leads (${item?.payload?.pct || 0}%)`, String(name)]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-1">
            {(
              [
                { tier: 'High Interest' as const, count: metrics.highCount, pct: metrics.highPct },
                { tier: 'Medium Interest' as const, count: metrics.mediumCount, pct: metrics.mediumPct },
                { tier: 'Low Interest' as const, count: metrics.lowCount, pct: metrics.lowPct },
                { tier: 'Rejected' as const, count: metrics.rejectedCount, pct: metrics.rejectedPct },
              ]
            ).map((row) => {
              const active = interestFilter === row.tier;
              const palette = INTEREST_COLORS[row.tier];
              return (
                <button
                  key={row.tier}
                  type="button"
                  onClick={() => setInterestFilter(active ? 'ALL' : row.tier)}
                  className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                    active ? 'bg-slate-100 border-slate-400' : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${palette.bar}`} />
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {row.tier === 'Rejected' ? 'Rejected / Canceled' : row.tier}
                    </span>
                  </div>
                  <div className="text-xs font-mono tabular-nums font-bold text-slate-900 shrink-0">
                    {row.count} <span className="text-slate-500">({row.pct}%)</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        </div>
      )}

      {/* 3. VEHICLE-SPECIFIC CUSTOMER INTEREST & OWNER PROFIT MATRIX */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              Vehicle-Specific Customer Interest &amp; Demand
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Interested customers per vehicle, High / Medium / Low / Rejected split
              {isOwner ? ' · Owner Profit & Margin %' : ' · Showroom Management View'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={vehicleSearch}
                onChange={(e) => setVehicleSearch(e.target.value)}
                placeholder="Search vehicle or brand..."
                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500"
              />
            </div>

            <select
              value={selectedVehicleFilter}
              onChange={(e) => setSelectedVehicleFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 max-w-[210px]"
            >
              <option value="ALL">All Vehicles ({bikes.length})</option>
              {vehicleInterestRows.map((r) => (
                <option key={r.bike.id} value={r.bikeName}>
                  {r.bikeName} ({r.totalLeads})
                </option>
              ))}
            </select>

            <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'WithInterest', label: 'Active Leads' },
                  { id: 'Booked', label: 'Booked' },
                  { id: 'Sold', label: 'Sold' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVehicleStatusFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition cursor-pointer ${
                    vehicleStatusFilter === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-600 bg-slate-50 border-y border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">Vehicle &amp; Status</th>
                <th className="py-3 px-3">Interested Customers</th>
                <th className="py-3 px-3 min-w-[220px]">Customer Interest Breakdown</th>
                <th className="py-3 px-3">Bookings / Cancels</th>
                {isOwner && (
                  <>
                    <th className="py-3 px-3 text-right">Asking Price</th>
                    <th className="py-3 px-3 text-right">Owner Profit (₹ / %)</th>
                  </>
                )}
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredVehicleRows.slice(0, 12).map((row) => {
                const denom = Math.max(1, row.totalLeads);
                const hPct = Math.round((row.high / denom) * 100);
                const mPct = Math.round((row.medium / denom) * 100);
                const lPct = Math.round((row.low / denom) * 100);
                const rPct = Math.max(0, 100 - hPct - mPct - lPct);

                return (
                  <tr key={row.bike.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{row.bikeName}</div>
                      <div className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-1.5">
                        <span>{row.brand}</span>
                        <span>·</span>
                        <span
                          className={`font-bold ${
                            row.status === 'Available'
                              ? 'text-emerald-700'
                              : row.status === 'Booked'
                              ? 'text-amber-800'
                              : 'text-red-700'
                          }`}
                        >
                          {row.status}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono tabular-nums">
                      <span className="font-black text-slate-900 text-sm">{row.totalLeads}</span>
                      <span className="text-slate-500 ml-1.5">({row.sharePct}% of leads)</span>
                    </td>

                    <td className="py-3 px-3">
                      {row.totalLeads > 0 ? (
                        <div className="space-y-1.5">
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex">
                            {row.high > 0 && <div className="bg-emerald-600 h-full" style={{ width: `${hPct}%` }} title={`High: ${row.high}`} />}
                            {row.medium > 0 && <div className="bg-amber-500 h-full" style={{ width: `${mPct}%` }} title={`Medium: ${row.medium}`} />}
                            {row.low > 0 && <div className="bg-sky-600 h-full" style={{ width: `${lPct}%` }} title={`Low: ${row.low}`} />}
                            {row.rejected > 0 && <div className="bg-red-600 h-full" style={{ width: `${rPct}%` }} title={`Rejected: ${row.rejected}`} />}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono tabular-nums">
                            <span className="text-emerald-700 font-bold">High: {row.high}</span>
                            <span className="text-amber-800 font-bold">Med: {row.medium}</span>
                            <span className="text-sky-700 font-bold">Low: {row.low}</span>
                            {row.rejected > 0 && <span className="text-red-700 font-bold">Rej: {row.rejected}</span>}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">No leads yet</span>
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono tabular-nums">
                      {row.status === 'Booked' ? (
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                          Booked
                        </span>
                      ) : row.cancellationsCount > 0 ? (
                        <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 font-bold">
                          {row.cancellationsCount} Canceled
                        </span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>

                    {isOwner && (
                      <>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                          {formatCompactINR(row.asking)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums">
                          <div className={`font-extrabold ${row.profit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                            {row.profit >= 0 ? '+' : ''}
                            {formatCompactINR(row.profit)}
                          </div>
                          <div className="text-[11px] text-slate-600">{row.profitPct}% ROI</div>
                        </td>
                      </>
                    )}

                    <td className="py-3 px-3 text-right">
                      {canOpenVehicleLeads ? (
                        <button
                          type="button"
                          onClick={() => onOpenBikeLeads(row.bike)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 inline-flex items-center gap-1 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-red-600" />
                          <span>View</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Restricted</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredVehicleRows.length === 0 && (
                <tr>
                  <td colSpan={isOwner ? 7 : 5} className="py-8 text-center text-slate-500">
                    No vehicles match the active filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Vehicle Interest Cards */}
        <div className="md:hidden space-y-2.5">
          {filteredVehicleRows.slice(0, 8).map((row) => (
            <div key={row.bike.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">{row.bikeName}</div>
                  <div className="text-xs text-slate-600">
                    {row.brand} · <span className="font-bold">{row.status}</span>
                  </div>
                </div>
                {canOpenVehicleLeads && (
                  <button
                    type="button"
                    onClick={() => onOpenBikeLeads(row.bike)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-900 shrink-0"
                  >
                    {row.totalLeads} Leads
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono tabular-nums">
                <span className="text-emerald-700 font-bold">High: {row.high}</span>
                <span className="text-amber-800 font-bold">Med: {row.medium}</span>
                <span className="text-sky-700 font-bold">Low: {row.low}</span>
                <span className="text-red-700 font-bold">Rej: {row.rejected}</span>
                {isOwner && (
                  <span className="ml-auto text-emerald-700 font-extrabold">
                    Profit: {formatCompactINR(row.profit)} ({row.profitPct}%)
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. CUSTOMER INTEREST CONTROL & BOOKED / CANCELED BIKES TRACKER */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* Left: Specific Customer Interest Level Tracker */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                Customer Interest Levels
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Classify any customer as High, Medium, Low Interest, or Rejected
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('leads')}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 flex items-center gap-1 cursor-pointer"
            >
              <span>All Leads</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {filteredCustomerLeads.map((l) => {
              const tier = classifyLeadInterest(l);
              const badge = INTEREST_COLORS[tier].badge;
              return (
                <div
                  key={l.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">{l.customer_name}</span>
                      <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${badge}`}>
                        {tier}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 truncate mt-0.5">
                      {l.bike_interested || 'Showroom Enquiry'} · <span className="font-mono">{l.phone}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={l.status}
                      onChange={(e) => onUpdateLeadStatus(l.id, e.target.value)}
                      className="px-2 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-900 focus:outline-none focus:border-red-500"
                      title="Set Customer Interest / Outcome"
                    >
                      <option value={l.status}>{l.status}</option>
                      {!['High Interest', 'Medium Interest', 'Low Interest', 'Rejected', 'Booking Cancelled', 'Closed', 'Follow-up', 'Contacted', 'New'].includes(l.status) ? null : null}
                      {['High Interest', 'Medium Interest', 'Low Interest', 'Follow-up', 'Contacted', 'Closed', 'Rejected', 'Booking Cancelled']
                        .filter((opt) => opt !== l.status)
                        .map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                    </select>
                    <a
                      href={`tel:${l.phone}`}
                      onClick={() =>
                        onLogAuditAction?.(
                          'lead_call',
                          'Leads CRM',
                          `${currentUserName} called ${l.customer_name} (+91 ${l.phone}) from Overview Dashboard`,
                          l.id,
                          l.customer_name,
                          {
                            channel: 'Phone Call',
                            handled_by: currentUserName,
                            customer_phone: l.phone,
                            notes: `Quick call from Overview Interest Feed (${l.bike_interested || 'Enquiry'})`,
                          } as any
                        )
                      }
                      className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700"
                      title="Call Customer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={buildWhatsAppUrl(
                        l.phone,
                        `Hello ${l.customer_name}, following up from Adarsh Motors regarding ${l.bike_interested || 'your bike enquiry'}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() =>
                        onLogAuditAction?.(
                          'lead_whatsapp',
                          'Leads CRM',
                          `${currentUserName} opened WhatsApp chat with ${l.customer_name} (+91 ${l.phone}) from Overview Dashboard`,
                          l.id,
                          l.customer_name,
                          {
                            channel: 'WhatsApp',
                            handled_by: currentUserName,
                            customer_phone: l.phone,
                            notes: `Quick WhatsApp from Overview Interest Feed (${l.bike_interested || 'Enquiry'})`,
                          } as any
                        )
                      }
                      className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700"
                      title="WhatsApp Customer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
            {filteredCustomerLeads.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                No customer leads match this interest filter.
              </div>
            )}
          </div>
        </div>

        {/* Right: Booked & Canceled Bikes (With Cancellation Reasons) */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Ban className="w-4 h-4 text-red-600 shrink-0" />
                <span>Booked &amp; Canceled Vehicles</span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Active bookings &amp; canceled deals with exact cancellation reasons
              </p>
            </div>
            {canManageCancellations && (
              <button
                type="button"
                onClick={() => openCancelBookingModal(bookedBikes[0])}
                className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Cancellation</span>
              </button>
            )}
          </div>

          {/* Active Booked Vehicles */}
          {bookedBikes.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Currently Booked ({bookedBikes.length})
              </div>
              {bookedBikes.map((b) => (
                <div
                  key={b.id}
                  className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{b.name}</div>
                    <div className="text-[11px] text-amber-800 font-mono tabular-nums">
                      {formatINR(b.price)} · Booked
                    </div>
                  </div>
                  {canManageCancellations && (
                    <button
                      type="button"
                      onClick={() => openCancelBookingModal(b)}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-red-50 border border-amber-200 hover:border-red-200 text-[11px] font-bold text-red-700 shrink-0 cursor-pointer"
                    >
                      Mark Canceled
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Canceled Bookings Log */}
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Canceled Bookings &amp; Reasons ({canceledBookings.length})
            </div>
            {canceledBookings.length > 0 ? (
              canceledBookings.map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 truncate">{item.bikeName}</span>
                    <span className="text-[10px] font-bold text-red-700 uppercase shrink-0">{item.source}</span>
                  </div>
                  <div className="text-xs text-slate-700 font-medium">
                    <span className="font-bold text-slate-900">Reason:</span> {item.reason}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-600 font-mono">
                    <span>
                      {item.customerName}
                      {item.phone ? ` · ${item.phone}` : ''}
                    </span>
                    {item.timestamp && (
                      <span>{new Date(item.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-5 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-600 space-y-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 mx-auto" />
                <div>No canceled bike bookings recorded yet.</div>
                <div className="text-[11px] text-slate-500">
                  If a booked customer cancels, click &ldquo;Log Cancellation&rdquo; to track the bike and reason here.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* LOG BOOKING CANCELLATION MODAL */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitCancellation}
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-lg space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Record Booking Cancellation</h3>
                <p className="text-xs text-slate-600 mt-0.5">Save customer cancellation &amp; exact reason to Supabase</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Booked Bike / Vehicle *</label>
                <select
                  value={cancelBikeName}
                  onChange={(e) => {
                    const name = e.target.value;
                    setCancelBikeName(name);
                    const b = bikes.find((x) => x.name === name);
                    setCancelBikeId(b ? String(b.id) : '');
                    setRevertBikeToAvailable(Boolean(b && b.status === 'Booked'));
                  }}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-red-500"
                >
                  {bikes.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name} ({b.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Customer Name</label>
                  <input
                    type="text"
                    value={cancelCustomerName}
                    onChange={(e) => setCancelCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Customer Phone</label>
                  <input
                    type="tel"
                    value={cancelPhone}
                    onChange={(e) => setCancelPhone(e.target.value)}
                    placeholder="e.g. 9848012345"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Cancellation Reason *</label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-red-500"
                >
                  <option value="Loan / Finance Rejected">Loan / Finance Rejected</option>
                  <option value="Price / Budget Mismatch">Price / Budget Mismatch</option>
                  <option value="Customer Chose Another Bike">Customer Chose Another Bike</option>
                  <option value="Family / Personal Reason">Family / Personal Reason</option>
                  <option value="Delivery Timeline Delay">Delivery Timeline Delay</option>
                  <option value="Other">Other (Enter Custom Reason)</option>
                </select>
              </div>

              {cancelReason === 'Other' && (
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Exact Reason *</label>
                  <input
                    type="text"
                    required
                    value={cancelCustomReason}
                    onChange={(e) => setCancelCustomReason(e.target.value)}
                    placeholder="Enter specific reason for cancellation..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={revertBikeToAvailable}
                  onChange={(e) => setRevertBikeToAvailable(e.target.checked)}
                  className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                />
                <span className="text-xs font-semibold text-slate-800">
                  Set vehicle status back to &ldquo;Available&rdquo; in inventory
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingCancel}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                {isSubmittingCancel ? 'Saving...' : 'Save Cancellation'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
