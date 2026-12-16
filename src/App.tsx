import { useEffect, useMemo, useState } from 'react';
import { ChargesAndSummaryPanel } from './components/ChargesAndSummaryPanel';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { FoodPanel } from './components/FoodPanel';
import { FriendsPanel } from './components/FriendsPanel';
import { ThermalReceipt } from './components/ThermalReceipt';
import { TopBar } from './components/TopBar';
import { EMPTY_BILL, SAMPLE_DEMO_BILL } from './data/sampleBill';
import { BillState, CurrencyCode } from './types/bill';
import { calculateBillSplit, formatMoney } from './utils/billCalculations';

const STORAGE_KEY = 'splitmate_bill_v1';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadInitialBill(): BillState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_DEMO_BILL;
    const parsed = JSON.parse(raw) as Partial<BillState>;
    if (!parsed || typeof parsed !== 'object') return SAMPLE_DEMO_BILL;

    return {
      venueName: typeof parsed.venueName === 'string' ? parsed.venueName : 'My Restaurant Bill',
      currency:
        parsed.currency && ['INR', 'USD', 'EUR', 'GBP'].includes(parsed.currency)
          ? parsed.currency
          : 'INR',
      friends: Array.isArray(parsed.friends)
        ? parsed.friends.filter(
            (f) => f && typeof f.id === 'string' && typeof f.name === 'string'
          )
        : [],
      items: Array.isArray(parsed.items)
        ? parsed.items.filter(
            (i) =>
              i &&
              typeof i.id === 'string' &&
              typeof i.name === 'string' &&
              typeof i.priceCents === 'number' &&
              Array.isArray(i.assignedFriendIds)
          )
        : [],
      taxPercent:
        typeof parsed.taxPercent === 'number' && Number.isFinite(parsed.taxPercent)
          ? Math.max(0, Math.min(100, parsed.taxPercent))
          : 0,
      additionalChargesCents:
        typeof parsed.additionalChargesCents === 'number' &&
        Number.isFinite(parsed.additionalChargesCents)
          ? Math.max(0, Math.round(parsed.additionalChargesCents))
          : 0,
    };
  } catch {
    return SAMPLE_DEMO_BILL;
  }
}

export default function App() {
  const [bill, setBill] = useState<BillState>(loadInitialBill);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bill));
    } catch {
      // Ignore storage quota errors
    }
  }, [bill]);

  const calculation = useMemo(() => calculateBillSplit(bill), [bill]);

  const handleAddFriend = (rawName: string): { ok: boolean; error?: string } => {
    const clean = rawName.trim();
    if (!clean) {
      return { ok: false, error: 'Friend name cannot be empty.' };
    }
    const duplicate = bill.friends.some(
      (f) => f.name.toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: `"${clean}" is already in this bill.` };
    }

    setBill((prev) => ({
      ...prev,
      friends: [...prev.friends, { id: createId('f'), name: clean }],
    }));
    return { ok: true };
  };

  const handleRemoveFriend = (friendId: string) => {
    setBill((prev) => ({
      ...prev,
      friends: prev.friends.filter((f) => f.id !== friendId),
      items: prev.items.map((item) => ({
        ...item,
        assignedFriendIds: item.assignedFriendIds.filter((id) => id !== friendId),
      })),
    }));
  };

  const handleAddItem = (
    name: string,
    priceCents: number,
    assignedFriendIds: string[]
  ) => {
    setBill((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: createId('i'),
          name,
          priceCents,
          assignedFriendIds,
        },
      ],
    }));
  };

  const handleUpdateItem = (
    id: string,
    name: string,
    priceCents: number,
    assignedFriendIds: string[]
  ) => {
    setBill((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? { ...item, name, priceCents, assignedFriendIds }
          : item
      ),
    }));
  };

  const handleDeleteItem = (id: string) => {
    setBill((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleLoadDemo = () => {
    setBill(SAMPLE_DEMO_BILL);
  };

  const handleConfirmReset = () => {
    setBill((prev) => ({
      ...EMPTY_BILL,
      currency: prev.currency,
    }));
    setIsResetModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <TopBar
        venueName={bill.venueName}
        currency={bill.currency}
        onVenueNameChange={(venueName) => setBill((prev) => ({ ...prev, venueName }))}
        onCurrencyChange={(currency: CurrencyCode) =>
          setBill((prev) => ({ ...prev, currency }))
        }
        onLoadDemo={handleLoadDemo}
        onRequestReset={() => setIsResetModalOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="no-print mb-6 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-2xs sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
              {bill.venueName.trim() || 'Smart Bill Splitter'}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              {bill.friends.length} {bill.friends.length === 1 ? 'friend' : 'friends'} ·{' '}
              {bill.items.length} {bill.items.length === 1 ? 'item' : 'items'} · Tax{' '}
              {bill.taxPercent}% · Saved automatically
            </p>
          </div>

          <div className="flex items-center gap-6 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Food Subtotal
              </span>
              <p className="tabular-nums text-base font-bold text-slate-900">
                {formatMoney(calculation.assignedSubtotalCents, bill.currency)}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                Grand Total
              </span>
              <p className="tabular-nums text-xl font-extrabold text-purple-700">
                {formatMoney(calculation.grandTotalCents, bill.currency)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="no-print space-y-6 lg:col-span-7 xl:col-span-8">
            <FriendsPanel
              breakdowns={calculation.friendBreakdowns}
              currency={bill.currency}
              onAddFriend={handleAddFriend}
              onRemoveFriend={handleRemoveFriend}
            />

            <FoodPanel
              friends={bill.friends}
              itemDetails={calculation.itemDetails}
              currency={bill.currency}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
            />

            <ChargesAndSummaryPanel
              taxPercent={bill.taxPercent}
              additionalChargesCents={bill.additionalChargesCents}
              currency={bill.currency}
              calculation={calculation}
              onTaxChange={(taxPercent) =>
                setBill((prev) => ({ ...prev, taxPercent }))
              }
              onAdditionalChargesChange={(additionalChargesCents) =>
                setBill((prev) => ({ ...prev, additionalChargesCents }))
              }
            />
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <ThermalReceipt bill={bill} calculation={calculation} />
          </div>
        </div>
      </main>

      <ConfirmResetModal
        isOpen={isResetModalOpen}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
