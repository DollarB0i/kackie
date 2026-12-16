import { useEffect, useState } from 'react';
import { Calculator, Percent, ReceiptIndianRupee } from 'lucide-react';
import { BillCalculationResult, CurrencyCode } from '../types/bill';
import { CURRENCIES, formatMoney, parseCurrencyInputToCents } from '../utils/billCalculations';

interface ChargesAndSummaryPanelProps {
  taxPercent: number;
  additionalChargesCents: number;
  currency: CurrencyCode;
  calculation: BillCalculationResult;
  onTaxChange: (taxPercent: number) => void;
  onAdditionalChargesChange: (cents: number) => void;
}

export function ChargesAndSummaryPanel({
  taxPercent,
  additionalChargesCents,
  currency,
  calculation,
  onTaxChange,
  onAdditionalChargesChange,
}: ChargesAndSummaryPanelProps) {
  const [taxInput, setTaxInput] = useState(String(taxPercent));
  const [chargesInput, setChargesInput] = useState((additionalChargesCents / 100).toFixed(2));
  const [taxError, setTaxError] = useState<string | null>(null);
  const [chargesError, setChargesError] = useState<string | null>(null);

  useEffect(() => {
    setTaxInput(String(taxPercent));
    setTaxError(null);
  }, [taxPercent]);

  useEffect(() => {
    setChargesInput(
      additionalChargesCents === 0 ? '0' : (additionalChargesCents / 100).toFixed(2)
    );
    setChargesError(null);
  }, [additionalChargesCents]);

  const handleTaxInputChange = (raw: string) => {
    setTaxInput(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      setTaxError(null);
      onTaxChange(0);
      return;
    }
    if (!/^\d+(\.\d{0,2})?$/.test(trimmed)) {
      setTaxError('Enter a valid percentage between 0 and 100.');
      return;
    }
    const val = Number(trimmed);
    if (!Number.isFinite(val) || val < 0 || val > 100) {
      setTaxError('Tax percentage must be between 0% and 100%.');
      return;
    }
    setTaxError(null);
    onTaxChange(val);
  };

  const handleChargesInputChange = (raw: string) => {
    setChargesInput(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      setChargesError(null);
      onAdditionalChargesChange(0);
      return;
    }
    const cents = parseCurrencyInputToCents(trimmed);
    if (cents === null) {
      setChargesError('Enter a valid non-negative amount (up to 2 decimal places).');
      return;
    }
    setChargesError(null);
    onAdditionalChargesChange(cents);
  };

  const currencySymbol = CURRENCIES[currency].symbol;

  return (
    <section
      aria-labelledby="summary-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Calculator className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="summary-heading"
              className="font-display text-base font-bold text-slate-900 sm:text-lg"
            >
              Tax, Charges & Split Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Tax and additional charges are divided equally among all friends
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tax-percent-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <Percent className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            <span>Tax Percentage (%)</span>
          </label>
          <input
            id="tax-percent-input"
            type="text"
            inputMode="decimal"
            value={taxInput}
            onChange={(e) => handleTaxInputChange(e.target.value)}
            placeholder="0"
            className="tabular-nums mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          {taxError ? (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {taxError}
            </p>
          ) : (
            <p className="tabular-nums mt-1.5 text-xs text-slate-500">
              Calculated tax: {formatMoney(calculation.taxCents, currency)}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="additional-charges-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <ReceiptIndianRupee className="h-3.5 w-3.5 text-purple-600" aria-hidden="true" />
            <span>Additional Charges ({currencySymbol})</span>
          </label>
          <input
            id="additional-charges-input"
            type="text"
            inputMode="decimal"
            value={chargesInput}
            onChange={(e) => handleChargesInputChange(e.target.value)}
            placeholder="0.00"
            className="tabular-nums mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          {chargesError ? (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {chargesError}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-500">
              Service fee, packaging, delivery, or tip
            </p>
          )}
        </div>
      </div>

      {calculation.unassignedItemsCount > 0 && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800"
        >
          {calculation.unassignedItemsCount}{' '}
          {calculation.unassignedItemsCount === 1 ? 'item is' : 'items are'} currently unassigned (
          <span className="tabular-nums font-semibold">
            {formatMoney(calculation.unassignedSubtotalCents, currency)}
          </span>
          ) and excluded from totals until assigned to a friend.
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4">
        <div>
          <span className="text-xs font-medium text-slate-500">Food Subtotal</span>
          <p className="tabular-nums mt-0.5 text-base font-bold text-slate-900">
            {formatMoney(calculation.assignedSubtotalCents, currency)}
          </p>
        </div>
        <div>
          <span className="text-xs font-medium text-slate-500">Tax ({taxPercent}%)</span>
          <p className="tabular-nums mt-0.5 text-base font-bold text-slate-900">
            {formatMoney(calculation.taxCents, currency)}
          </p>
        </div>
        <div>
          <span className="text-xs font-medium text-slate-500">Extra Charges</span>
          <p className="tabular-nums mt-0.5 text-base font-bold text-slate-900">
            {formatMoney(calculation.additionalChargesCents, currency)}
          </p>
        </div>
        <div>
          <span className="text-xs font-semibold text-blue-700">Grand Total</span>
          <p className="tabular-nums mt-0.5 text-lg font-extrabold text-blue-700">
            {formatMoney(calculation.grandTotalCents, currency)}
          </p>
        </div>
      </div>

      {calculation.friendBreakdowns.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Friend</th>
                <th className="px-3 py-3 text-right">Food</th>
                <th className="px-3 py-3 text-right">Tax Share</th>
                <th className="px-3 py-3 text-right">Charges</th>
                <th className="px-4 py-3 text-right">Owes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {calculation.friendBreakdowns.map((b) => (
                <tr key={b.friend.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    {b.friend.name}
                  </td>
                  <td className="tabular-nums px-3 py-2.5 text-right text-slate-600">
                    {formatMoney(b.foodCents, currency)}
                  </td>
                  <td className="tabular-nums px-3 py-2.5 text-right text-slate-600">
                    {formatMoney(b.taxCents, currency)}
                  </td>
                  <td className="tabular-nums px-3 py-2.5 text-right text-slate-600">
                    {formatMoney(b.additionalChargesCents, currency)}
                  </td>
                  <td className="tabular-nums px-4 py-2.5 text-right font-bold text-purple-700">
                    {formatMoney(b.totalCents, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50/90 text-xs font-bold text-slate-900">
                <td className="px-4 py-3">Total Reconciled</td>
                <td className="tabular-nums px-3 py-3 text-right">
                  {formatMoney(calculation.assignedSubtotalCents, currency)}
                </td>
                <td className="tabular-nums px-3 py-3 text-right">
                  {formatMoney(calculation.taxCents, currency)}
                </td>
                <td className="tabular-nums px-3 py-3 text-right">
                  {formatMoney(calculation.additionalChargesCents, currency)}
                </td>
                <td className="tabular-nums px-4 py-3 text-right text-sm text-blue-700">
                  {formatMoney(calculation.sumOfFriendTotalsCents, currency)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
