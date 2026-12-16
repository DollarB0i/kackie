import { FormEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
  Utensils,
} from 'lucide-react';
import { CurrencyCode, FoodItem, Friend, ItemShareDetail } from '../types/bill';
import { CURRENCIES, formatMoney, parseCurrencyInputToCents } from '../utils/billCalculations';

interface FoodPanelProps {
  friends: Friend[];
  itemDetails: ItemShareDetail[];
  currency: CurrencyCode;
  onAddItem: (name: string, priceCents: number, assignedFriendIds: string[]) => void;
  onUpdateItem: (
    id: string,
    name: string,
    priceCents: number,
    assignedFriendIds: string[]
  ) => void;
  onDeleteItem: (id: string) => void;
}

export function FoodPanel({
  friends,
  itemDetails,
  currency,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: FoodPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [itemName, setItemName] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Keep selectedFriendIds clean if a friend is deleted while composing
  useEffect(() => {
    const validSet = new Set(friends.map((f) => f.id));
    setSelectedFriendIds((prev) => prev.filter((id) => validSet.has(id)));
  }, [friends]);

  const resetForm = () => {
    setEditingId(null);
    setItemName('');
    setPriceInput('');
    setSelectedFriendIds([]);
    setFormError(null);
  };

  const handleStartEdit = (item: FoodItem) => {
    setEditingId(item.id);
    setItemName(item.name);
    setPriceInput((item.priceCents / 100).toFixed(2));
    const validSet = new Set(friends.map((f) => f.id));
    setSelectedFriendIds(item.assignedFriendIds.filter((id) => validSet.has(id)));
    setFormError(null);
  };

  const toggleFriend = (friendId: string) => {
    setSelectedFriendIds((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : [...prev, friendId]
    );
    if (formError) setFormError(null);
  };

  const handleSelectAllFriends = () => {
    setSelectedFriendIds(friends.map((f) => f.id));
    if (formError) setFormError(null);
  };

  const handleClearFriends = () => {
    setSelectedFriendIds([]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = itemName.trim();
    if (!cleanName) {
      setFormError('Please enter a food or drink item name.');
      return;
    }

    const cents = parseCurrencyInputToCents(priceInput);
    if (cents === null || cents <= 0) {
      setFormError('Please enter a valid price greater than 0 (up to 2 decimal places).');
      return;
    }

    if (friends.length === 0) {
      setFormError('Add at least one friend first so you can assign this item.');
      return;
    }

    if (selectedFriendIds.length === 0) {
      setFormError('Select at least one friend to assign this item.');
      return;
    }

    if (editingId) {
      onUpdateItem(editingId, cleanName, cents, selectedFriendIds);
    } else {
      onAddItem(cleanName, cents, selectedFriendIds);
    }
    resetForm();
  };

  const currencySymbol = CURRENCIES[currency].symbol;
  const filteredItems = itemDetails.filter(({ item, assignedFriends }) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      assignedFriends.some((f) => f.name.toLowerCase().includes(q))
    );
  });

  return (
    <section
      aria-labelledby="food-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
            <Utensils className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="food-heading"
              className="font-display text-base font-bold text-slate-900 sm:text-lg"
            >
              Food & Drink Items
            </h2>
            <p className="text-xs text-slate-500">
              Assign items individually or split shared dishes equally
            </p>
          </div>
        </div>

        {itemDetails.length >= 3 && (
          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter items..."
              aria-label="Filter food items"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            {editingId ? 'Edit Food Item' : 'Add Food Item'}
          </span>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <label htmlFor="food-name-input" className="block text-xs font-medium text-slate-600">
              Item Name
            </label>
            <input
              id="food-name-input"
              type="text"
              value={itemName}
              onChange={(e) => {
                setItemName(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g., Masala Dosa, Farmhouse Pizza"
              maxLength={64}
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="food-price-input" className="block text-xs font-medium text-slate-600">
              Price ({currencySymbol})
            </label>
            <input
              id="food-price-input"
              type="text"
              inputMode="decimal"
              value={priceInput}
              onChange={(e) => {
                setPriceInput(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="0.00"
              className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600">
              Assign to Friends ({selectedFriendIds.length} selected)
            </span>

            {friends.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleSelectAllFriends}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Select All
                </button>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handleClearFriends}
                  className="font-medium text-slate-500 hover:text-slate-800"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {friends.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              Add friends in the panel above to assign items.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {friends.map((friend) => {
                const isSelected = selectedFriendIds.includes(friend.id);
                return (
                  <button
                    key={friend.id}
                    type="button"
                    onClick={() => toggleFriend(friend.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'border-purple-600 bg-purple-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{friend.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {formError && (
          <p role="alert" className="mt-3 text-xs font-medium text-rose-600">
            {formError}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 text-sm font-semibold text-white shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {editingId ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Save Item</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Item</span>
              </>
            )}
          </button>
        </div>
      </form>

      {itemDetails.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-700">No food items added yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Enter an item name, price, and select who ordered or shared it.
          </p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-6 text-center text-xs text-slate-500">
          No items match &ldquo;{searchTerm}&rdquo;.
        </div>
      ) : (
        <div className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
          {filteredItems.map(({ item, assignedFriends, perPersonCents, isUnassigned }) => {
            const isShared = assignedFriends.length > 1;
            const isEditingThis = editingId === item.id;

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors sm:flex-row sm:items-center ${
                  isEditingThis ? 'bg-blue-50/40' : 'hover:bg-slate-50/80'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{item.name}</h3>
                    {isUnassigned && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unassigned</span>
                      </span>
                    )}
                  </div>

                  {isUnassigned ? (
                    <p className="mt-1 text-xs text-amber-700">
                      Click Edit to assign at least one friend to include this in the split.
                    </p>
                  ) : (
                    <p className="tabular-nums mt-1 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        {isShared
                          ? `Shared (${assignedFriends.length})`
                          : 'Individual'}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{assignedFriends.map((f) => f.name).join(', ')}</span>
                      {isShared && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-medium text-purple-700">
                            ~{formatMoney(perPersonCents, currency)} / person
                          </span>
                        </>
                      )}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="tabular-nums text-sm font-bold text-slate-900">
                    {formatMoney(item.priceCents, currency)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === item.id) resetForm();
                        onDeleteItem(item.id);
                      }}
                      aria-label={`Delete ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
