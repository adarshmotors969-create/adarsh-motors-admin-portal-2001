import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  Printer,
  Download,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  IndianRupee,
  CheckCircle2,
  Clock,
  Receipt,
  Phone,
  MessageCircle,
  Bike,
  Upload,
} from 'lucide-react';
import type { BikeItem, SiteSettings } from '../App';
import {
  BookingPaymentRecord,
  BookingPaymentStatus,
  BookingPhotoDoc,
  BookingReceiptSheet,
  formatBookingDate,
  generateBookingReceiptHtml,
} from './BookingReceiptInvoice';
import { buildWhatsAppUrl, formatTelHref } from '../utils/sectionVisibilitySync';

interface BookedPaymentsSectionProps {
  records: BookingPaymentRecord[];
  bikes: BikeItem[];
  settings: SiteSettings;
  currentUserName: string;
  formatINR: (n: number) => string;
  showToast: (msg: string) => void;
  onSaveRecord: (record: BookingPaymentRecord, isNew: boolean) => Promise<void> | void;
  onUpdateStatus: (record: BookingPaymentRecord, nextStatus: BookingPaymentStatus) => Promise<void> | void;
  onDeleteRecord: (record: BookingPaymentRecord) => Promise<void> | void;
  onLogAuditAction: (
    action_type: any,
    module: any,
    description: string,
    target_id?: any,
    target_name?: string,
    details?: any
  ) => void;
  featureFlags?: {
    add?: boolean;
    edit?: boolean;
    print?: boolean;
    download?: boolean;
    status?: boolean;
    delete?: boolean;
  };
}

const STATUS_BADGE_MAP: Record<BookingPaymentStatus, string> = {
  'Advance Paid': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Balance Pending': 'bg-amber-50 text-amber-800 border-amber-200',
  'Converted to Delivery': 'bg-sky-50 text-sky-700 border-sky-200',
  'Cancelled / Refunded': 'bg-red-50 text-red-700 border-red-200',
};

const PAYMENT_MODES = ['UPI', 'Cash', 'IMPS / Bank Transfer', 'Card', 'Cheque'];

async function compressProofImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const raw = String(ev.target?.result || '');
      if (!raw || raw.length < 120000 || file.type === 'image/svg+xml') {
        resolve(raw);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxW = 1000;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(raw);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.78);
          resolve(compressed.length < raw.length ? compressed : raw);
        } catch {
          resolve(raw);
        }
      };
      img.onerror = () => resolve(raw);
      img.src = raw;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export default function BookedPaymentsSection({
  records,
  bikes,
  settings,
  currentUserName,
  formatINR,
  showToast,
  onSaveRecord,
  onUpdateStatus,
  onDeleteRecord,
  onLogAuditAction,
  featureFlags,
}: BookedPaymentsSectionProps) {
  const canAdd = featureFlags?.add !== false;
  const canEdit = featureFlags?.edit !== false;
  const canPrint = featureFlags?.print !== false;
  const canDownload = featureFlags?.download !== false;
  const canChangeStatus = featureFlags?.status !== false;
  const canDelete = featureFlags?.delete !== false;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingPaymentStatus>('ALL');
  const [layoutMode, setLayoutMode] = useState<'cards' | 'table'>('cards');

  // Add / Edit Modal
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<BookingPaymentRecord | null>(null);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [vehicleName, setVehicleName] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [totalPrice, setTotalPrice] = useState<string>('');
  const [advanceAmount, setAdvanceAmount] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [transactionRef, setTransactionRef] = useState('');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
  const [bookingStatus, setBookingStatus] = useState<BookingPaymentStatus>('Advance Paid');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<BookingPhotoDoc[]>([]);
  const [photoLabelInput, setPhotoLabelInput] = useState('UPI / Payment Slip');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Print Preview & Delete Confirmation
  const [previewRecord, setPreviewRecord] = useState<BookingPaymentRecord | null>(null);
  const [includePhotosInPrint, setIncludePhotosInPrint] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<BookingPaymentRecord | null>(null);

  const stats = useMemo(() => {
    let totalAdvance = 0;
    let totalBalance = 0;
    let activeBookings = 0;
    let convertedCount = 0;

    for (const r of records) {
      if (r.status !== 'Cancelled / Refunded') {
        totalAdvance += Number(r.advance_amount || 0);
        const bal = Math.max(0, Number(r.total_price || 0) - Number(r.advance_amount || 0));
        if (r.status !== 'Converted to Delivery') {
          totalBalance += bal;
          activeBookings++;
        } else {
          convertedCount++;
        }
      }
    }
    return {
      totalCount: records.length,
      totalAdvance,
      totalBalance,
      activeBookings,
      convertedCount,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(r.receipt_number || '').toLowerCase().includes(q) ||
        String(r.customer_name || '').toLowerCase().includes(q) ||
        String(r.mobile || '').toLowerCase().includes(q) ||
        String(r.vehicle_name || '').toLowerCase().includes(q) ||
        String(r.reg_number || '').toLowerCase().includes(q) ||
        String(r.transaction_ref || '').toLowerCase().includes(q)
      );
    });
  }, [records, search, statusFilter]);

  const openAddModal = () => {
    const nextNum = `AM-BKG-${new Date().getFullYear()}-${String(records.length + 101)}`;
    setEditingRecord(null);
    setReceiptNumber(nextNum);
    setCustomerName('');
    setMobile('');
    setCity('');
    setVehicleName('');
    setRegNumber('');
    setTotalPrice('');
    setAdvanceAmount('');
    setPaymentMode('UPI');
    setTransactionRef('');
    setExpectedDeliveryDate('');
    setBookingStatus('Advance Paid');
    setNotes('');
    setPhotos([]);
    setPhotoUrlInput('');
    setShowFormModal(true);
  };

  const openEditModal = (r: BookingPaymentRecord) => {
    setEditingRecord(r);
    setReceiptNumber(r.receipt_number);
    setCustomerName(r.customer_name);
    setMobile(r.mobile);
    setCity(r.city || '');
    setVehicleName(r.vehicle_name);
    setRegNumber(r.reg_number || '');
    setTotalPrice(String(r.total_price || ''));
    setAdvanceAmount(String(r.advance_amount || ''));
    setPaymentMode(r.payment_mode || 'UPI');
    setTransactionRef(r.transaction_ref || '');
    setExpectedDeliveryDate(r.expected_delivery_date || '');
    setBookingStatus(r.status || 'Advance Paid');
    setNotes(r.notes || '');
    setPhotos(Array.isArray(r.photos) ? r.photos : []);
    setPhotoUrlInput('');
    setShowFormModal(true);
  };

  const handleSelectBikeFromInventory = (bikeId: string) => {
    const found = bikes.find((b) => String(b.id) === bikeId);
    if (!found) return;
    setVehicleName(found.name);
    if (found.registration_number) setRegNumber(found.registration_number);
    if (found.price) setTotalPrice(String(found.price));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    for (const file of Array.from(files)) {
      const url = await compressProofImage(file);
      if (url) {
        setPhotos((prev) => [
          ...prev,
          {
            id: `bp_img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            url,
            label: photoLabelInput || 'Payment / Booking Photo',
          },
        ]);
      }
    }
    showToast('Photo(s) attached to booking receipt.');
    e.target.value = '';
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) return;
    setPhotos((prev) => [
      ...prev,
      {
        id: `bp_url_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: photoLabelInput || 'Attached Image',
        url: trimmed,
        label: photoLabelInput || 'Booking Photo',
      },
    ]);
    setPhotoUrlInput('');
  };

  const numericTotal = Number(totalPrice) || 0;
  const numericAdvance = Number(advanceAmount) || 0;
  const computedBalance = Math.max(0, numericTotal - numericAdvance);

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !mobile.trim() || !vehicleName.trim() || numericAdvance <= 0) {
      showToast('Please fill Customer Name, Mobile, Vehicle, and Booking Advance Amount.');
      return;
    }

    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      const record: BookingPaymentRecord = {
        id: editingRecord ? editingRecord.id : `bp_${Date.now()}`,
        receipt_number: receiptNumber.trim() || `AM-BKG-${Date.now().toString().slice(-4)}`,
        customer_name: customerName.trim(),
        mobile: mobile.trim(),
        city: city.trim(),
        vehicle_name: vehicleName.trim(),
        reg_number: regNumber.trim().toUpperCase(),
        total_price: numericTotal,
        advance_amount: numericAdvance,
        balance_amount: computedBalance,
        payment_mode: paymentMode,
        transaction_ref: transactionRef.trim(),
        expected_delivery_date: expectedDeliveryDate,
        status: bookingStatus,
        notes: notes.trim(),
        photos,
        created_by: editingRecord?.created_by || currentUserName,
        created_at: editingRecord?.created_at || now,
        updated_at: now,
      };
      await onSaveRecord(record, !editingRecord);
      setShowFormModal(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadReceipt = (rec: BookingPaymentRecord) => {
    const html = generateBookingReceiptHtml(rec, settings, formatINR, includePhotosInPrint);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Booking_Receipt_${rec.receipt_number}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onLogAuditAction(
      'billing_create',
      'Booked Payments',
      `${currentUserName} downloaded booking receipt ${rec.receipt_number} for ${rec.customer_name}`,
      rec.id,
      rec.receipt_number,
      { notes: `Advance: ${formatINR(rec.advance_amount)} | Vehicle: ${rec.vehicle_name}` }
    );
    showToast(`Downloaded ${rec.receipt_number} receipt file!`);
  };

  const handlePrintReceipt = (rec: BookingPaymentRecord) => {
    onLogAuditAction(
      'billing_create',
      'Booked Payments',
      `${currentUserName} printed advance booking receipt ${rec.receipt_number}`,
      rec.id,
      rec.receipt_number,
      { notes: `Customer: ${rec.customer_name} | Advance: ${formatINR(rec.advance_amount)}` }
    );
    window.print();
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-6">
      {/* Header */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 inline-flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5" />
              Advance Token &amp; Booking Receipts
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Separate from Final Delivery Note Billing
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 shrink-0" />
            <span>Booked Payments &amp; Advance Receipts</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 max-w-2xl">
            Record customer booking deposits, attach payment screenshots or vehicle photos, track remaining balance, and print official showroom booking receipts.
          </p>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddModal}
            className="min-h-[42px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Booking Payment</span>
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <span>Total Bookings</span>
            <Receipt className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono tabular-nums mt-1">
            {stats.totalCount}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">
            {stats.activeBookings} active · {stats.convertedCount} delivered
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-emerald-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            <span>Advance Collected</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-700 font-mono tabular-nums mt-1">
            {formatINR(stats.totalAdvance)}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">Verified token receipts</div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-amber-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-800">
            <span>Balance Receivable</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-800 font-mono tabular-nums mt-1">
            {formatINR(stats.totalBalance)}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">Pending before delivery</div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-sky-700">
            <span>Converted to Delivery</span>
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-sky-700 font-mono tabular-nums mt-1">
            {stats.convertedCount}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">Handover completed</div>
        </div>
      </div>

      {/* Filter & Layout Toolbar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search receipt #, customer, mobile, bike, UTR..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
          >
            <option value="ALL">All Statuses ({records.length})</option>
            <option value="Advance Paid">Advance Paid</option>
            <option value="Balance Pending">Balance Pending</option>
            <option value="Converted to Delivery">Converted to Delivery</option>
            <option value="Cancelled / Refunded">Cancelled / Refunded</option>
          </select>

          <div className="hidden sm:flex items-center p-1 bg-slate-50 border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => setLayoutMode('cards')}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                layoutMode === 'cards' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('table')}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                layoutMode === 'table' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      {/* Empty State or Records */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-sm space-y-3">
          <CreditCard className="w-10 h-10 text-slate-400 mx-auto" />
          <div className="text-base font-bold text-slate-900">
            No Advance Booking Payments Found
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            Click &ldquo;Add Booking Payment&rdquo; to issue an official advance deposit receipt, upload UPI/payment photos, and track pending balance.
          </p>
          {canAdd && (
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record First Booking Payment</span>
            </button>
          )}
        </div>
      ) : layoutMode === 'cards' ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
          {filteredRecords.map((r) => {
            const balance = Math.max(0, Number(r.total_price || 0) - Number(r.advance_amount || 0));
            const photosList = Array.isArray(r.photos) ? r.photos : [];
            const waMsg = `Hello ${r.customer_name}, thank you for booking ${r.vehicle_name} at Adarsh Motors. Receipt ${r.receipt_number}: Advance Paid ${formatINR(r.advance_amount)}, Balance Payable ${formatINR(balance)}.`;
            return (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3.5 hover:border-slate-300 transition"
              >
                <div className="space-y-3">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-black text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                          {r.receipt_number}
                        </span>
                        <span className="text-xs text-slate-500 font-mono tabular-nums">
                          {formatBookingDate(r.created_at)}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900 mt-1.5 truncate">
                        {r.customer_name}
                      </h3>
                      <div className="text-xs text-slate-600 font-mono">
                        +91 {r.mobile}
                        {r.city ? ` · ${r.city}` : ''}
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold shrink-0 ${
                        STATUS_BADGE_MAP[r.status] || STATUS_BADGE_MAP['Advance Paid']
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>

                  {/* Vehicle & Reg */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Bike className="w-4 h-4 text-red-600 shrink-0" />
                      <span className="font-bold text-slate-900 truncate">{r.vehicle_name}</span>
                    </div>
                    {r.reg_number && (
                      <span className="font-mono font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded shrink-0">
                        {r.reg_number}
                      </span>
                    )}
                  </div>

                  {/* Financial Row */}
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[10px] font-sans font-bold uppercase text-slate-500">
                        Deal Total
                      </div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {formatINR(r.total_price)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="text-[10px] font-sans font-bold uppercase text-emerald-700">
                        Advance Paid
                      </div>
                      <div className="font-black text-emerald-700 mt-0.5">
                        {formatINR(r.advance_amount)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="text-[10px] font-sans font-bold uppercase text-amber-800">
                        Balance Due
                      </div>
                      <div className="font-black text-amber-800 mt-0.5">
                        {formatINR(balance)}
                      </div>
                    </div>
                  </div>

                  {/* Mode / UTR / Photos Thumbnail Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <div>
                      <span className="font-semibold text-slate-900">{r.payment_mode}</span>
                      {r.transaction_ref ? ` · UTR: ${r.transaction_ref}` : ''}
                    </div>
                    {r.expected_delivery_date && (
                      <div className="font-mono text-[11px] text-slate-600">
                        Delivery: {formatBookingDate(r.expected_delivery_date)}
                      </div>
                    )}
                  </div>

                  {photosList.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {photosList.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPreviewRecord(r)}
                          className="w-12 h-12 rounded-lg border border-slate-200 overflow-hidden shrink-0 cursor-pointer hover:border-red-400"
                          title={p.label || p.name}
                        >
                          <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                        </button>
                      ))}
                      <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                        {photosList.length} photo{photosList.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {canPrint && (
                      <button
                        type="button"
                        onClick={() => setPreviewRecord(r)}
                        className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>View / Print Receipt</span>
                      </button>
                    )}
                    {canDownload && (
                      <button
                        type="button"
                        onClick={() => handleDownloadReceipt(r)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        title="Download Receipt HTML"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>HTML</span>
                      </button>
                    )}
                    <a
                      href={formatTelHref(r.mobile)}
                      onClick={() =>
                        onLogAuditAction(
                          'lead_call',
                          'Booked Payments',
                          `${currentUserName} called booking customer ${r.customer_name} (+91 ${r.mobile})`,
                          r.id,
                          r.receipt_number,
                          { notes: `Vehicle: ${r.vehicle_name}` }
                        )
                      }
                      className="p-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700"
                      title="Call Customer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={buildWhatsAppUrl(r.mobile, waMsg)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() =>
                        onLogAuditAction(
                          'lead_whatsapp',
                          'Booked Payments',
                          `${currentUserName} sent booking receipt WhatsApp update to ${r.customer_name}`,
                          r.id,
                          r.receipt_number,
                          { notes: `Advance: ${formatINR(r.advance_amount)}` }
                        )
                      }
                      className="p-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700"
                      title="WhatsApp Customer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {canChangeStatus && (
                      <select
                        value={r.status}
                        onChange={(e) =>
                          onUpdateStatus(r, e.target.value as BookingPaymentStatus)
                        }
                        className="px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-900 focus:outline-none"
                      >
                        <option value="Advance Paid">Advance Paid</option>
                        <option value="Balance Pending">Balance Pending</option>
                        <option value="Converted to Delivery">Converted to Delivery</option>
                        <option value="Cancelled / Refunded">Cancelled / Refunded</option>
                      </select>
                    )}
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => openEditModal(r)}
                        className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer"
                        title="Edit Booking"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 cursor-pointer"
                        title="Delete Booking"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <th className="py-3 px-4">Receipt &amp; Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Vehicle</th>
                <th className="py-3 px-4 text-right">Advance Paid</th>
                <th className="py-3 px-4 text-right">Balance Due</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRecords.map((r) => {
                const balance = Math.max(0, Number(r.total_price || 0) - Number(r.advance_amount || 0));
                return (
                  <tr key={r.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                      <div className="font-black text-red-700">{r.receipt_number}</div>
                      <div className="text-slate-500">{formatBookingDate(r.created_at)}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{r.customer_name}</div>
                      <div className="text-xs font-mono text-slate-600">+91 {r.mobile}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{r.vehicle_name}</div>
                      <div className="text-xs text-slate-500 font-mono">
                        {r.payment_mode}
                        {r.transaction_ref ? ` · ${r.transaction_ref}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-extrabold text-emerald-700 whitespace-nowrap">
                      {formatINR(r.advance_amount)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-amber-800 whitespace-nowrap">
                      {formatINR(balance)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                          STATUS_BADGE_MAP[r.status] || STATUS_BADGE_MAP['Advance Paid']
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {canPrint && (
                          <button
                            type="button"
                            onClick={() => setPreviewRecord(r)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </button>
                        )}
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEditModal(r)}
                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(r)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD / EDIT BOOKING PAYMENT MODAL */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
          <form
            onSubmit={handleSubmitForm}
            className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-lg my-auto max-h-[92vh] overflow-y-auto"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {editingRecord ? 'Edit Booking Payment Receipt' : 'Record Advance Booking Payment'}
                </h3>
                <p className="text-xs text-slate-600">
                  Capture advance payment, attach proof/vehicle photos &amp; generate receipt
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs sm:text-sm">
              {/* Quick Pick from Showroom Inventory */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Quick Fill From Showroom Inventory (Optional)
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => handleSelectBikeFromInventory(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500"
                >
                  <option value="">-- Choose a Superbike / Budget Bike to auto-fill price &amp; model --</option>
                  {bikes.map((b) => (
                    <option key={b.id} value={String(b.id)}>
                      {b.name} · {formatINR(b.price)} ({b.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Receipt Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={receiptNumber}
                    onChange={(e) => setReceiptNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Booking Status
                  </label>
                  <select
                    value={bookingStatus}
                    onChange={(e) => setBookingStatus(e.target.value as BookingPaymentStatus)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-red-500"
                  >
                    <option value="Advance Paid">Advance Paid</option>
                    <option value="Balance Pending">Balance Pending</option>
                    <option value="Converted to Delivery">Converted to Delivery</option>
                    <option value="Cancelled / Refunded">Cancelled / Refunded</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Customer Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Arjun Verma"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit phone"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    City / Address
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Jubilee Hills, Hyd"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Booked Vehicle Model *
                  </label>
                  <input
                    type="text"
                    required
                    value={vehicleName}
                    onChange={(e) => setVehicleName(e.target.value)}
                    placeholder="e.g. Kawasaki Ninja ZX-10R"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Reg / Plate No.
                  </label>
                  <input
                    type="text"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value.toUpperCase())}
                    placeholder="TS 09 EX 9000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono uppercase text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* Financial Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Total Deal Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={totalPrice}
                    onChange={(e) => setTotalPrice(e.target.value)}
                    placeholder="e.g. 1450000"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-emerald-700 mb-1">
                    Booking / Advance Paid (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(e.target.value)}
                    placeholder="e.g. 50000"
                    className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl font-mono font-bold text-emerald-700 focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-amber-800 mb-1">
                    Auto Balance Payable (₹)
                  </label>
                  <div className="w-full px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl font-mono font-black text-amber-800 tabular-nums">
                    {formatINR(computedBalance)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Payment Mode *
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-red-500"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Transaction / UTR Ref
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="UTR / UPI Ref #"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Expected Delivery Date
                  </label>
                  <input
                    type="date"
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                  Booking Remarks / Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Loan approval timeline, accessories included, token conditions..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-red-500"
                />
              </div>

              {/* Multi-Image Upload for Payment Proof & Vehicle Photos */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <ImagePlus className="w-4 h-4 text-red-600" />
                      <span>Upload Payment Slip / Vehicle Photos ({photos.length})</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Attach UPI screenshots, cash receipt photos, or booked vehicle pictures
                    </p>
                  </div>
                  <select
                    value={photoLabelInput}
                    onChange={(e) => setPhotoLabelInput(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-800"
                  >
                    <option value="UPI / Payment Slip">UPI / Payment Slip</option>
                    <option value="Vehicle Booking Photo">Vehicle Booking Photo</option>
                    <option value="Customer ID / Signed Slip">Customer ID / Signed Slip</option>
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-900 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-red-600" />
                    <span>Upload Photo Files</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <div className="flex-1 flex gap-1.5">
                    <input
                      type="url"
                      value={photoUrlInput}
                      onChange={(e) => setPhotoUrlInput(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={handleAddPhotoUrl}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {photos.map((p) => (
                      <div
                        key={p.id}
                        className="relative rounded-xl border border-slate-200 bg-white overflow-hidden"
                      >
                        <img src={p.url} alt={p.name} className="w-full h-20 object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) => prev.filter((item) => item.id !== p.id))
                          }
                          className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white shadow cursor-pointer"
                          title="Remove photo"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <div className="px-2 py-1 text-[10px] font-semibold text-slate-700 truncate">
                          {p.label || p.name}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 sticky bottom-0">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
              >
                {isSaving
                  ? 'Saving...'
                  : editingRecord
                  ? 'Save Changes'
                  : 'Create Booking Receipt'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRINT & PREVIEW BOOKING RECEIPT MODAL */}
      {previewRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/50 backdrop-blur-sm overflow-y-auto print:bg-white print:p-0">
          <div className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-xl my-auto max-h-[94vh] overflow-y-auto print:border-0 print:shadow-none print:max-h-none">
            <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50 sticky top-0 z-10 print:hidden">
              <div className="flex items-center gap-3">
                <span className="font-extrabold text-sm text-slate-900">
                  Booking Receipt Preview · {previewRecord.receipt_number}
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includePhotosInPrint}
                    onChange={(e) => setIncludePhotosInPrint(e.target.checked)}
                    className="rounded border-slate-300 text-red-600"
                  />
                  <span>Include Photos</span>
                </label>
              </div>
              <div className="flex items-center gap-2">
                {canDownload && (
                  <button
                    type="button"
                    onClick={() => handleDownloadReceipt(previewRecord)}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download HTML</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handlePrintReceipt(previewRecord)}
                  className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewRecord(null)}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 print:p-0">
              <BookingReceiptSheet
                record={previewRecord}
                settings={settings}
                formatINR={formatINR}
                includePhotos={includePhotosInPrint}
              />
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-5 shadow-lg space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              Delete Booking Receipt {deleteTarget.receipt_number}?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Remove advance booking record for <strong>{deleteTarget.customer_name}</strong> ({deleteTarget.vehicle_name} · {formatINR(deleteTarget.advance_amount)})?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = deleteTarget;
                  setDeleteTarget(null);
                  await onDeleteRecord(target);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Delete Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
