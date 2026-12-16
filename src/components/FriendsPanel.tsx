import { FormEvent, useState } from 'react';
import { UserPlus, Users, X } from 'lucide-react';
import { CurrencyCode, FriendSplitBreakdown } from '../types/bill';
import { formatMoney } from '../utils/billCalculations';

interface FriendsPanelProps {
  breakdowns: FriendSplitBreakdown[];
  currency: CurrencyCode;
  onAddFriend: (name: string) => { ok: boolean; error?: string };
  onRemoveFriend: (friendId: string) => void;
}

const AVATAR_TONES = [
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-indigo-100 text-indigo-700',
  'bg-sky-100 text-sky-700',
];

export function FriendsPanel({
  breakdowns,
  currency,
  onAddFriend,
  onRemoveFriend,
}: FriendsPanelProps) {
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = onAddFriend(nameInput);
    if (!result.ok) {
      setError(result.error ?? 'Please enter a valid friend name.');
      return;
    }
    setNameInput('');
    setError(null);
  };

  return (
    <section
      aria-labelledby="friends-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Users className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="friends-heading"
              className="font-display text-base font-bold text-slate-900 sm:text-lg"
            >
              Friends in This Bill
            </h2>
            <p className="text-xs text-slate-500">
              Add everyone sharing the meal · {breakdowns.length}{' '}
              {breakdowns.length === 1 ? 'person' : 'people'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="friend-name-input" className="sr-only">
            Friend name
          </label>
          <input
            id="friend-name-input"
            type="text"
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Enter friend's name (e.g., Rohan)"
            maxLength={32}
            className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add Friend</span>
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
            {error}
          </p>
        )}
      </form>

      {breakdowns.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center">
          <p className="text-sm font-medium text-slate-700">No friends added yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add at least one friend above before assigning food items and calculating splits.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {breakdowns.map((entry, idx) => {
            const initials = entry.friend.name
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() ?? '')
              .join('');
            const tone = AVATAR_TONES[idx % AVATAR_TONES.length];

            return (
              <div
                key={entry.friend.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 transition-colors hover:border-slate-300 hover:bg-white"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${tone}`}
                  >
                    {initials || '?'}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {entry.friend.name}
                    </p>
                    <p className="tabular-nums text-xs text-slate-500">
                      {entry.assignedItemsCount}{' '}
                      {entry.assignedItemsCount === 1 ? 'item' : 'items'} ·{' '}
                      <span className="font-semibold text-slate-800">
                        {formatMoney(entry.totalCents, currency)}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveFriend(entry.friend.id)}
                  aria-label={`Remove ${entry.friend.name}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
