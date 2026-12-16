export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  locale: string;
  label: string;
}

export interface Friend {
  id: string;
  name: string;
}

export interface FoodItem {
  id: string;
  name: string;
  priceCents: number;
  assignedFriendIds: string[];
}

export interface BillState {
  venueName: string;
  currency: CurrencyCode;
  friends: Friend[];
  items: FoodItem[];
  taxPercent: number;
  additionalChargesCents: number;
}

export interface FriendSplitBreakdown {
  friend: Friend;
  assignedItemsCount: number;
  foodCents: number;
  taxCents: number;
  additionalChargesCents: number;
  totalCents: number;
}

export interface ItemShareDetail {
  item: FoodItem;
  assignedFriends: Friend[];
  perPersonCents: number;
  isUnassigned: boolean;
}

export interface BillCalculationResult {
  assignedSubtotalCents: number;
  unassignedSubtotalCents: number;
  unassignedItemsCount: number;
  taxCents: number;
  additionalChargesCents: number;
  grandTotalCents: number;
  friendBreakdowns: FriendSplitBreakdown[];
  itemDetails: ItemShareDetail[];
  sumOfFriendTotalsCents: number;
}
