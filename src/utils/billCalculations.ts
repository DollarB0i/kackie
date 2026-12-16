import {
  BillCalculationResult,
  BillState,
  CurrencyCode,
  CurrencyConfig,
  Friend,
  FriendSplitBreakdown,
  ItemShareDetail,
} from '../types/bill';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', locale: 'en-IE', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
};

export function formatMoney(cents: number, currencyCode: CurrencyCode): string {
  const cfg = CURRENCIES[currencyCode] ?? CURRENCIES.INR;
  const amount = cents / 100;
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function parseCurrencyInputToCents(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+(\.\d{0,2})?$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}

/**
 * Distributes `totalCents` across `recipientIds` using integer division
 * plus deterministic largest-remainder cent allocation so the sum of shares
 * always matches `totalCents` exactly with zero rounding drift.
 */
export function distributeCentsEqually(
  totalCents: number,
  recipientIds: string[],
  rotationOffset = 0
): Record<string, number> {
  const result: Record<string, number> = {};
  const count = recipientIds.length;
  if (count === 0) return result;

  const safeTotal = Math.max(0, Math.round(totalCents));
  const base = Math.floor(safeTotal / count);
  const remainder = safeTotal % count;

  for (let i = 0; i < count; i++) {
    result[recipientIds[i]] = base;
  }

  for (let r = 0; r < remainder; r++) {
    const index = (r + rotationOffset) % count;
    const id = recipientIds[index];
    result[id] += 1;
  }

  return result;
}

export function calculateBillSplit(state: BillState): BillCalculationResult {
  const friendMap = new Map<string, Friend>();
  state.friends.forEach((f) => friendMap.set(f.id, f));

  const foodTotalsByFriend: Record<string, number> = {};
  const itemCountsByFriend: Record<string, number> = {};
  state.friends.forEach((f) => {
    foodTotalsByFriend[f.id] = 0;
    itemCountsByFriend[f.id] = 0;
  });

  let assignedSubtotalCents = 0;
  let unassignedSubtotalCents = 0;
  let unassignedItemsCount = 0;

  const itemDetails: ItemShareDetail[] = state.items.map((item, idx) => {
    const validIds = item.assignedFriendIds.filter((id) => friendMap.has(id));
    const assignedFriends = validIds
      .map((id) => friendMap.get(id))
      .filter((f): f is Friend => Boolean(f));

    if (validIds.length === 0) {
      unassignedSubtotalCents += item.priceCents;
      unassignedItemsCount += 1;
      return {
        item,
        assignedFriends: [],
        perPersonCents: 0,
        isUnassigned: true,
      };
    }

    assignedSubtotalCents += item.priceCents;
    const shares = distributeCentsEqually(item.priceCents, validIds, idx);
    validIds.forEach((id) => {
      foodTotalsByFriend[id] += shares[id];
      itemCountsByFriend[id] += 1;
    });

    return {
      item,
      assignedFriends,
      perPersonCents: Math.round(item.priceCents / validIds.length),
      isUnassigned: false,
    };
  });

  const safeTaxPercent = Math.max(0, Math.min(100, state.taxPercent || 0));
  const taxCents = Math.round(assignedSubtotalCents * (safeTaxPercent / 100));
  const additionalChargesCents =
    state.friends.length > 0 ? Math.max(0, Math.round(state.additionalChargesCents || 0)) : 0;

  const allFriendIds = state.friends.map((f) => f.id);
  const taxShares = distributeCentsEqually(taxCents, allFriendIds, 0);
  const chargeShares = distributeCentsEqually(
    additionalChargesCents,
    allFriendIds,
    Math.floor(allFriendIds.length / 2)
  );

  const friendBreakdowns: FriendSplitBreakdown[] = state.friends.map((friend) => {
    const foodCents = foodTotalsByFriend[friend.id] ?? 0;
    const friendTaxCents = taxShares[friend.id] ?? 0;
    const friendChargeCents = chargeShares[friend.id] ?? 0;
    return {
      friend,
      assignedItemsCount: itemCountsByFriend[friend.id] ?? 0,
      foodCents,
      taxCents: friendTaxCents,
      additionalChargesCents: friendChargeCents,
      totalCents: foodCents + friendTaxCents + friendChargeCents,
    };
  });

  const grandTotalCents =
    state.friends.length > 0
      ? assignedSubtotalCents + taxCents + additionalChargesCents
      : 0;

  const sumOfFriendTotalsCents = friendBreakdowns.reduce(
    (sum, b) => sum + b.totalCents,
    0
  );

  return {
    assignedSubtotalCents,
    unassignedSubtotalCents,
    unassignedItemsCount,
    taxCents,
    additionalChargesCents,
    grandTotalCents,
    friendBreakdowns,
    itemDetails,
    sumOfFriendTotalsCents,
  };
}

export function formatThermalReceiptText(
  state: BillState,
  result: BillCalculationResult
): string {
  const fmt = (c: number) => formatMoney(c, state.currency);
  const venue = state.venueName.trim() || 'SplitMate Bill';
  const now = new Date().toLocaleString(CURRENCIES[state.currency].locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const lines: string[] = [
    '========================================',
    `  ${venue.toUpperCase()}`,
    `  SplitMate Smart Bill Receipt`,
    `  ${now}`,
    '========================================',
    '',
    'ITEMS:',
  ];

  if (result.itemDetails.length === 0) {
    lines.push('  (No food items added)');
  } else {
    result.itemDetails.forEach(({ item, assignedFriends, isUnassigned }) => {
      const assignees = isUnassigned
        ? 'Unassigned'
        : assignedFriends.map((f) => f.name).join(', ');
      lines.push(`- ${item.name} : ${fmt(item.priceCents)}`);
      lines.push(
        `  [${assignedFriends.length > 1 ? `Shared x${assignedFriends.length}` : 'Individual'}: ${assignees}]`
      );
    });
  }

  lines.push('');
  lines.push('----------------------------------------');
  lines.push(`Food Subtotal      : ${fmt(result.assignedSubtotalCents)}`);
  lines.push(`Tax (${state.taxPercent}%)          : ${fmt(result.taxCents)}`);
  lines.push(`Additional Charges : ${fmt(result.additionalChargesCents)}`);
  lines.push(`GRAND TOTAL        : ${fmt(result.grandTotalCents)}`);
  lines.push('----------------------------------------');
  lines.push('');
  lines.push('INDIVIDUAL SPLIT:');

  if (result.friendBreakdowns.length === 0) {
    lines.push('  (No friends added)');
  } else {
    result.friendBreakdowns.forEach((b) => {
      lines.push(
        `* ${b.friend.name}: ${fmt(b.totalCents)} (Food ${fmt(b.foodCents)} + Tax ${fmt(b.taxCents)} + Charges ${fmt(b.additionalChargesCents)})`
      );
    });
  }

  lines.push('');
  lines.push('========================================');
  lines.push('  Generated with SplitMate');
  lines.push('========================================');

  return lines.join('\n');
}
