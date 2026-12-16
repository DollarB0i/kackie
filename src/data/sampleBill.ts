import { BillState } from '../types/bill';

export const SAMPLE_DEMO_BILL: BillState = {
  venueName: 'Central Campus Canteen',
  currency: 'INR',
  friends: [
    { id: 'f-aarav', name: 'Aarav' },
    { id: 'f-diya', name: 'Diya' },
    { id: 'f-kabir', name: 'Kabir' },
    { id: 'f-meera', name: 'Meera' },
  ],
  items: [
    {
      id: 'i-pizza',
      name: 'Wood-Fired Margherita Pizza (Shared)',
      priceCents: 64000,
      assignedFriendIds: ['f-aarav', 'f-diya', 'f-kabir', 'f-meera'],
    },
    {
      id: 'i-fries',
      name: 'Peri-Peri Loaded Fries',
      priceCents: 24000,
      assignedFriendIds: ['f-aarav', 'f-kabir'],
    },
    {
      id: 'i-coffee',
      name: 'Iced Hazelnut Latte',
      priceCents: 18500,
      assignedFriendIds: ['f-diya'],
    },
    {
      id: 'i-wrap',
      name: 'Paneer Tikka Grill Wrap',
      priceCents: 21000,
      assignedFriendIds: ['f-meera'],
    },
    {
      id: 'i-chai',
      name: 'Masala Chai (x2)',
      priceCents: 9000,
      assignedFriendIds: ['f-aarav', 'f-diya'],
    },
  ],
  taxPercent: 5,
  additionalChargesCents: 6000,
};

export const EMPTY_BILL: BillState = {
  venueName: 'My Restaurant Bill',
  currency: 'INR',
  friends: [],
  items: [],
  taxPercent: 0,
  additionalChargesCents: 0,
};
