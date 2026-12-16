import { Receipt, RotateCcw, Sparkles } from 'lucide-react';
import { CURRENCIES } from '../utils/billCalculations';
import { CurrencyCode } from '../types/bill';

interface TopBarProps {
  venueName: string;
  currency: CurrencyCode;
  onVenueNameChange: (name: string) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onLoadDemo: () => void;
  onRequestReset: () => void;
}

export function TopBar({
  venueName,
  currency,
  onVenueNameChange,
  onCurrencyChange,
  onLoadDemo,
  onRequestReset,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-8 lg:px-8">
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-sm">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-display whitespace-nowrap text-xl font-extrabold tracking-tight text-slate-900">
            Split<span className="text-blue-600">Mate</span>
          </span>
        </div>

        <div className="order-3 flex w-full items-center gap-2 sm:gap-3 lg:order-2 lg:w-auto lg:flex-1 lg:max-w-md">
          <label htmlFor="venue-name-input" className="sr-only">
            Restaurant or canteen name
          </label>
          <input
            id="venue-name-input"
            type="text"
            value={venueName}
            onChange={(e) => onVenueNameChange(e.target.value)}
            placeholder="Restaurant or canteen name..."
            maxLength={60}
            className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none"
          />

          <label htmlFor="currency-select" className="sr-only">
            Currency
          </label>
          <select
            id="currency-select"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="h-10 shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="order-2 flex items-center gap-2.5 shrink-0 lg:order-3">
          <button
            type="button"
            onClick={onLoadDemo}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-purple-200 bg-purple-50 px-3.5 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Demo Bill</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}
