import { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import { BillCalculationResult, BillState } from '../types/bill';
import {
  CURRENCIES,
  formatMoney,
  formatThermalReceiptText,
} from '../utils/billCalculations';

interface ThermalReceiptProps {
  bill: BillState;
  calculation: BillCalculationResult;
}

export function ThermalReceipt({ bill, calculation }: ThermalReceiptProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const receiptText = formatThermalReceiptText(bill, calculation);
    try {
      await navigator.clipboard.writeText(receiptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy method if clipboard permission is unavailable
      const textarea = document.createElement('textarea');
      textarea.value = receiptText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const timestamp = new Date().toLocaleString(CURRENCIES[bill.currency].locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const venue = bill.venueName.trim() || 'SplitMate Bill';

  return (
    <aside aria-label="Thermal receipt" className="lg:sticky lg:top-24">
      <div className="no-print mb-3 flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-600">
          Thermal Receipt
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Receipt</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>
        </div>
      </div>

      <div className="print-only-receipt relative overflow-hidden rounded-xl border border-slate-200 bg-[#fffef9] shadow-sm">
        <div className="thermal-edge-top h-2 w-full" aria-hidden="true" />

        <div className="font-mono-receipt px-5 py-5 text-xs text-slate-800 sm:px-6">
          <div className="border-b border-dashed border-slate-300 pb-4 text-center">
            <p className="text-sm font-bold uppercase tracking-wide text-slate-950">
              {venue}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              SplitMate Smart Bill Splitter
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{timestamp}</p>
          </div>

          <div className="border-b border-dashed border-slate-300 py-4">
            <div className="flex justify-between text-[11px] font-bold uppercase text-slate-500">
              <span>Item</span>
              <span>Amount</span>
            </div>

            {calculation.itemDetails.length === 0 ? (
              <p className="mt-3 text-center text-[11px] text-slate-400">
                No items recorded yet
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2.5">
                {calculation.itemDetails.map(({ item, assignedFriends, isUnassigned }) => (
                  <li key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-semibold text-slate-900">{item.name}</span>
                      <span className="shrink-0 font-semibold text-slate-900">
                        {formatMoney(item.priceCents, bill.currency)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {isUnassigned
                        ? '[Unassigned — excluded]'
                        : assignedFriends.length > 1
                          ? `Shared (${assignedFriends.length}): ${assignedFriends.map((f) => f.name).join(', ')}`
                          : `For: ${assignedFriends[0].name}`}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-1.5 border-b border-dashed border-slate-300 py-4 text-[12px]">
            <div className="flex justify-between text-slate-600">
              <span>Food Subtotal</span>
              <span>{formatMoney(calculation.assignedSubtotalCents, bill.currency)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax ({bill.taxPercent}%)</span>
              <span>{formatMoney(calculation.taxCents, bill.currency)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Additional Charges</span>
              <span>{formatMoney(calculation.additionalChargesCents, bill.currency)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-300 pt-2 text-sm font-bold text-slate-950">
              <span>GRAND TOTAL</span>
              <span>{formatMoney(calculation.grandTotalCents, bill.currency)}</span>
            </div>
          </div>

          <div className="border-b border-dashed border-slate-300 py-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">
              Per-Person Split ({calculation.friendBreakdowns.length})
            </p>

            {calculation.friendBreakdowns.length === 0 ? (
              <p className="mt-2 text-center text-[11px] text-slate-400">
                Add friends to view split
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {calculation.friendBreakdowns.map((b) => (
                  <li key={b.friend.id} className="space-y-0.5">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{b.friend.name}</span>
                      <span>{formatMoney(b.totalCents, bill.currency)}</span>
                    </div>
                    <p className="text-[10px] text-slate-500">
                      Food {formatMoney(b.foodCents, bill.currency)} · Tax{' '}
                      {formatMoney(b.taxCents, bill.currency)} · Chg{' '}
                      {formatMoney(b.additionalChargesCents, bill.currency)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 text-center text-[11px] text-slate-500">
            <p>Thank you for dining together!</p>
            <p className="mt-0.5 text-[10px] text-slate-400">
              Exact cent-accurate split · SplitMate
            </p>
          </div>
        </div>

        <div className="thermal-edge-bottom h-2 w-full" aria-hidden="true" />
      </div>
    </aside>
  );
}
