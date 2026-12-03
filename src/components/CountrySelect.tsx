import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X, Check } from 'lucide-react';
import type { CountryCode } from 'libphonenumber-js';
import {
  ALL_COUNTRIES,
  filterCountries,
  getCountryOption,
  getLocalizedCountryName,
  RESTRICTED_COUNTRY_CODES,
} from '../lib/countries';

interface CountryPickerModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  language: string;
  selectedIso2: string;
  showDialCode: boolean;
  excludeRestricted?: boolean;
  onSelect: (iso2: CountryCode) => void;
}

function CountryPickerModal({
  open,
  onClose,
  title,
  language,
  selectedIso2,
  showDialCode,
  excludeRestricted = false,
  onSelect,
}: CountryPickerModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const tmr = setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(tmr);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const list = filterCountries(query, language);
    return excludeRestricted
      ? list.filter((c) => !RESTRICTED_COUNTRY_CODES.has(c.iso2))
      : list;
  }, [query, language, excludeRestricted]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 flex flex-col max-h-[82vh] sm:max-h-[75vh] overflow-hidden"
      >
        <div className="px-4 pt-4 pb-3 border-b border-slate-100 space-y-3 shrink-0 bg-white">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="h-8 w-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="relative" dir="ltr">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                showDialCode
                  ? 'Search country, ISO code, or +code...'
                  : 'Search country or ISO code...'
              }
              className="w-full h-10 pl-9 pr-8 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#F54E2E] focus:bg-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-2 h-6 w-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-slate-50 px-2 py-1.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No matching countries found.
            </div>
          ) : (
            filtered.map((c) => {
              const active = c.iso2 === selectedIso2.toUpperCase();
              const label = getLocalizedCountryName(c.iso2, language);
              return (
                <button
                  key={c.iso2}
                  type="button"
                  onClick={() => {
                    onSelect(c.iso2);
                    onClose();
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-colors ${
                    active
                      ? 'bg-orange-50 text-[#F54E2E] font-semibold'
                      : 'text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg leading-none shrink-0" aria-hidden="true">
                      {c.flag}
                    </span>
                    <span className="text-sm truncate">{label}</span>
                    <span className="text-[11px] font-mono-num text-slate-400 shrink-0">
                      {c.iso2}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    {showDialCode && (
                      <span
                        dir="ltr"
                        className={`text-xs font-mono-num font-semibold ${
                          active ? 'text-[#F54E2E]' : 'text-slate-600'
                        }`}
                      >
                        {c.dialCode}
                      </span>
                    )}
                    {active && <Check className="w-4 h-4 text-[#F54E2E]" />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between shrink-0">
          <span>
            {filtered.length} of {ALL_COUNTRIES.length} countries &amp; territories
          </span>
          <span>ISO 3166-1</span>
        </div>
      </div>
    </div>
  );
}

export function PhoneCountrySelect({
  value,
  onChange,
  language,
  disabled = false,
}: {
  value: CountryCode;
  onChange: (iso2: CountryCode) => void;
  language: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const current = getCountryOption(value) || getCountryOption('KH')!;

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        aria-label="Select phone country code"
        className="h-12 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 hover:border-orange-400 focus:outline-none focus:border-orange-500 inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
      >
        <span className="text-base leading-none" aria-hidden="true">
          {current.flag}
        </span>
        <span dir="ltr" className="font-mono-num text-xs sm:text-sm">
          {current.dialCode}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </button>

      <CountryPickerModal
        open={open}
        onClose={() => setOpen(false)}
        title="Select Country Calling Code"
        language={language}
        selectedIso2={current.iso2}
        showDialCode
        onSelect={onChange}
      />
    </>
  );
}

export function RegionCountrySelect({
  value,
  onChange,
  language,
}: {
  value: string;
  onChange: (iso2: string) => void;
  language: string;
}) {
  const [open, setOpen] = useState(false);
  const upper = value.toUpperCase();
  const current = getCountryOption(upper);
  const label = !upper
    ? 'Select country...'
    : current
    ? `${getLocalizedCountryName(current.iso2, language)} (${current.iso2})`
    : upper === 'OTHER'
    ? 'Other Region'
    : upper === 'GLOBAL'
    ? 'International / IBAN (GLOBAL)'
    : upper;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Select registration country or region"
        className="w-full h-12 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 hover:border-orange-400 focus:outline-none focus:border-orange-500 flex items-center justify-between gap-2 min-w-0"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-base leading-none shrink-0" aria-hidden="true">
            {current?.flag || '🌐'}
          </span>
          <span className="truncate">{label}</span>
        </span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      <CountryPickerModal
        open={open}
        onClose={() => setOpen(false)}
        title="Select Country / Region"
        language={language}
        selectedIso2={upper}
        showDialCode={false}
        excludeRestricted
        onSelect={(iso2) => onChange(iso2)}
      />
    </>
  );
}
