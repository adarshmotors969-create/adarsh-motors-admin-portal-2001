import React from 'react';
import type { SiteSettings } from '../App';
import { DEFAULT_BRANCH_ADDRESS } from '../utils/sectionVisibilitySync';

export interface BookingPhotoDoc {
  id: string;
  name: string;
  url: string;
  label?: string;
}

export type BookingPaymentStatus =
  | 'Advance Paid'
  | 'Balance Pending'
  | 'Converted to Delivery'
  | 'Cancelled / Refunded';

export interface BookingPaymentRecord {
  id: string;
  receipt_number: string;
  customer_name: string;
  mobile: string;
  city?: string;
  vehicle_name: string;
  reg_number?: string;
  vehicle_category?: string;
  total_price: number;
  advance_amount: number;
  balance_amount: number;
  payment_mode: string;
  transaction_ref?: string;
  expected_delivery_date?: string;
  status: BookingPaymentStatus;
  notes?: string;
  photos?: BookingPhotoDoc[];
  created_by?: string;
  created_at: string;
  updated_at?: string;
}

export function formatBookingDate(isoOrDate?: string): string {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatBookingTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

interface BookingReceiptSheetProps {
  record: BookingPaymentRecord;
  settings?: Partial<SiteSettings>;
  formatINR: (n: number) => string;
  includePhotos?: boolean;
}

export function BookingReceiptSheet({
  record,
  settings,
  formatINR,
  includePhotos = true,
}: BookingReceiptSheetProps) {
  const photos = Array.isArray(record.photos) ? record.photos : [];
  const balance = Math.max(
    0,
    Number(record.total_price || 0) - Number(record.advance_amount || 0)
  );

  return (
    <div
      id="booking-receipt-print-root"
      className="bg-white text-slate-900 rounded-2xl border-2 border-slate-900 overflow-hidden shadow-sm font-sans text-xs sm:text-sm select-text"
    >
      {/* Top Dealership Header */}
      <div className="bg-slate-900 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="text-base sm:text-xl font-black tracking-wider uppercase">
            {settings?.dealershipName || 'ADARSH MOTORS DEALERSHIP PVT LTD'}
          </div>
          <div className="text-[11px] text-slate-300 mt-0.5">
            {settings?.address || DEFAULT_BRANCH_ADDRESS}
          </div>
          <div className="text-[11px] text-slate-300 font-mono mt-0.5">
            Ph: {settings?.salesPhone || '+91 9014540489'}
            {settings?.gstin ? ` · GSTIN: ${settings.gstin}` : ''}
          </div>
        </div>
        <div className="sm:text-right shrink-0">
          <span className="inline-block px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-black uppercase tracking-widest">
            ADVANCE BOOKING RECEIPT
          </span>
          <div className="font-mono font-bold text-sm text-white mt-1.5 tabular-nums">
            {record.receipt_number}
          </div>
        </div>
      </div>

      {/* Receipt Metadata Strip */}
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Booking Date
          </div>
          <div className="font-mono font-bold text-slate-900 tabular-nums mt-0.5">
            {formatBookingDate(record.created_at)}{' '}
            <span className="text-slate-500 font-normal">
              {formatBookingTime(record.created_at)}
            </span>
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Payment Mode
          </div>
          <div className="font-bold text-slate-900 mt-0.5">
            {record.payment_mode}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            UTR / Transaction Ref
          </div>
          <div className="font-mono font-bold text-slate-900 mt-0.5 truncate">
            {record.transaction_ref || 'Counter Receipt'}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Booking Status
          </div>
          <div className="font-bold text-emerald-700 mt-0.5">{record.status}</div>
        </div>
      </div>

      {/* Customer & Vehicle Details */}
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Received From (Customer)
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {record.customer_name}
            </div>
            <div className="text-xs font-mono text-slate-700">
              Mobile: +91 {record.mobile}
            </div>
            {record.city && (
              <div className="text-xs text-slate-600">Location: {record.city}</div>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Reserved Vehicle Details
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {record.vehicle_name}
            </div>
            <div className="text-xs font-mono text-slate-700">
              Reg / Plate: {record.reg_number || 'Showroom Stock / Pending'}
            </div>
            {record.expected_delivery_date && (
              <div className="text-xs text-slate-600">
                Expected Delivery: <strong className="text-slate-900">{formatBookingDate(record.expected_delivery_date)}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Itemized Financial Breakdown */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-[11px] uppercase font-bold">
                <th className="py-2.5 px-4">Payment Description</th>
                <th className="py-2.5 px-4 text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              <tr>
                <td className="py-2.5 px-4 font-sans font-semibold text-slate-800">
                  Agreed Vehicle Deal Price
                </td>
                <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                  {formatINR(Number(record.total_price || 0))}
                </td>
              </tr>
              <tr className="bg-emerald-50/60">
                <td className="py-3 px-4 font-sans font-extrabold text-emerald-800">
                  Booking / Advance Amount Received ({record.payment_mode})
                </td>
                <td className="py-3 px-4 text-right font-black text-emerald-700 text-base">
                  {formatINR(Number(record.advance_amount || 0))}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-sans font-bold text-slate-900">
                  Balance Payable Before Delivery Handover
                </td>
                <td className="py-2.5 px-4 text-right font-black text-red-700 text-base">
                  {formatINR(balance)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Notes */}
        {record.notes && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
            <span className="font-bold text-slate-900">Booking Terms / Remarks: </span>
            {record.notes}
          </div>
        )}

        {/* Uploaded Photos / Proof Slips */}
        {includePhotos && photos.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
              Attached Payment Proof / Vehicle Photos ({photos.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {photos.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50"
                >
                  <img
                    src={p.url}
                    alt={p.name}
                    className="w-full h-28 object-cover bg-white"
                  />
                  <div className="px-2 py-1 text-[10px] font-semibold text-slate-700 truncate">
                    {p.label || p.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Terms & Signature Footer */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end text-xs">
          <div className="text-[11px] text-slate-600 leading-relaxed">
            <div className="font-bold text-slate-800 mb-0.5">Showroom Notice</div>
            This receipt confirms advance booking hold only. Final Delivery Note (Form 29/30 &amp; RC handover) will be issued upon settlement of the balance payable amount.
            {record.created_by && (
              <div className="mt-1 font-mono text-slate-500">
                Issued by: {record.created_by}
              </div>
            )}
          </div>
          <div className="sm:text-right pt-4 sm:pt-0">
            <div className="inline-block border-t border-slate-400 pt-1.5 min-w-[180px] text-center">
              <div className="font-bold text-slate-900">Authorized Signatory</div>
              <div className="text-[10px] text-slate-500">Adarsh Motors Dealership</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function generateBookingReceiptHtml(
  record: BookingPaymentRecord,
  settings: Partial<SiteSettings> | undefined,
  formatINR: (n: number) => string,
  includePhotos = true
): string {
  const esc = (v: any) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const balance = Math.max(
    0,
    Number(record.total_price || 0) - Number(record.advance_amount || 0)
  );
  const photos = includePhotos && Array.isArray(record.photos) ? record.photos : [];
  const photosHtml =
    photos.length > 0
      ? `<div style="margin-top:16px;"><div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#475569;margin-bottom:8px;">Attached Proof & Vehicle Photos</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">${photos
          .map(
            (p) =>
              `<div style="border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;"><img src="${esc(
                p.url
              )}" style="width:100%;height:110px;object-fit:cover;display:block;" /><div style="padding:4px 8px;font-size:10px;color:#334155;">${esc(
                p.label || p.name
              )}</div></div>`
          )
          .join('')}</div></div>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Booking Receipt ${esc(record.receipt_number)} - Adarsh Motors</title>
<style>
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #f8fafc; margin: 0; padding: 24px; color: #0f172a; }
  .sheet { max-width: 780px; margin: 0 auto; background: #fff; border: 2px solid #0f172a; border-radius: 14px; overflow: hidden; }
  .header { background: #0f172a; color: #fff; padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
  .badge { background: #dc2626; color: #fff; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 6px; letter-spacing: 0.08em; display: inline-block; }
  .meta { background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 12px 22px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; font-size: 12px; }
  .body { padding: 20px 22px; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
  .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  table { width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; margin-bottom: 14px; }
  th { background: #f1f5f9; text-align: left; padding: 10px 14px; font-size: 11px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; }
  td { padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
  .right { text-align: right; font-family: ui-monospace, SFMono-Regular, monospace; }
  @media print { body { background: #fff; padding: 0; } .no-print { display: none; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div style="font-size:18px;font-weight:900;text-transform:uppercase;">${esc(
          settings?.dealershipName || 'ADARSH MOTORS DEALERSHIP PVT LTD'
        )}</div>
        <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">${esc(
          settings?.address || DEFAULT_BRANCH_ADDRESS
        )}</div>
        <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">Ph: ${esc(
          settings?.salesPhone || '+91 9014540489'
        )}</div>
      </div>
      <div style="text-align:right;">
        <span class="badge">ADVANCE BOOKING RECEIPT</span>
        <div style="font-family:monospace;font-weight:800;font-size:14px;margin-top:6px;">${esc(
          record.receipt_number
        )}</div>
      </div>
    </div>
    <div class="meta">
      <div><div style="font-size:10px;color:#64748b;font-weight:700;text-transform:uppercase;">Date</div><strong>${esc(
        formatBookingDate(record.created_at)
      )}</strong></div>
      <div><div style="font-size:10px;color:#64748b;font-weight:700;text-transform:uppercase;">Payment Mode</div><strong>${esc(
        record.payment_mode
      )}</strong></div>
      <div><div style="font-size:10px;color:#64748b;font-weight:700;text-transform:uppercase;">UTR / Ref</div><strong>${esc(
        record.transaction_ref || 'Counter Receipt'
      )}</strong></div>
      <div><div style="font-size:10px;color:#64748b;font-weight:700;text-transform:uppercase;">Status</div><strong style="color:#047857;">${esc(
        record.status
      )}</strong></div>
    </div>
    <div class="body">
      <div class="grid2">
        <div class="box">
          <div style="font-size:10px;color:#64748b;font-weight:800;text-transform:uppercase;margin-bottom:4px;">Customer Details</div>
          <div style="font-size:15px;font-weight:800;">${esc(record.customer_name)}</div>
          <div style="font-size:12px;margin-top:2px;">Mobile: +91 ${esc(record.mobile)}</div>
          ${record.city ? `<div style="font-size:12px;color:#475569;margin-top:2px;">${esc(record.city)}</div>` : ''}
        </div>
        <div class="box">
          <div style="font-size:10px;color:#64748b;font-weight:800;text-transform:uppercase;margin-bottom:4px;">Vehicle Reserved</div>
          <div style="font-size:15px;font-weight:800;">${esc(record.vehicle_name)}</div>
          <div style="font-size:12px;margin-top:2px;">Reg No: ${esc(record.reg_number || 'Showroom Stock')}</div>
          ${
            record.expected_delivery_date
              ? `<div style="font-size:12px;color:#475569;margin-top:2px;">Expected Delivery: ${esc(
                  formatBookingDate(record.expected_delivery_date)
                )}</div>`
              : ''
          }
        </div>
      </div>
      <table>
        <thead>
          <tr><th>Description</th><th class="right">Amount</th></tr>
        </thead>
        <tbody>
          <tr><td>Agreed Vehicle Deal Price</td><td class="right"><strong>${esc(
            formatINR(record.total_price || 0)
          )}</strong></td></tr>
          <tr style="background:#ecfdf5;"><td><strong style="color:#065f46;">Advance / Booking Paid (${esc(
            record.payment_mode
          )})</strong></td><td class="right"><strong style="color:#047857;font-size:15px;">${esc(
            formatINR(record.advance_amount || 0)
          )}</strong></td></tr>
          <tr><td><strong>Balance Payable Before Delivery</strong></td><td class="right"><strong style="color:#b91c1c;font-size:15px;">${esc(
            formatINR(balance)
          )}</strong></td></tr>
        </tbody>
      </table>
      ${
        record.notes
          ? `<div class="box" style="font-size:12px;"><strong>Remarks:</strong> ${esc(
              record.notes
            )}</div>`
          : ''
      }
      ${photosHtml}
      <div style="margin-top:26px;padding-top:14px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:flex-end;font-size:11px;color:#475569;">
        <div style="max-width:60%;">Advance booking confirmation receipt. Final Delivery Note issued on balance settlement.${
          record.created_by ? `<br/>Issued by: ${esc(record.created_by)}` : ''
        }</div>
        <div style="border-top:1px solid #94a3b8;padding-top:6px;min-width:170px;text-align:center;color:#0f172a;font-weight:700;">Authorized Signatory</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}
