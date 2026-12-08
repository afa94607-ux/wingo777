import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  SUPPORTED_LANGUAGES,
  detectBrowserLanguage,
  getLanguageMeta,
  t,
  type AppLanguage,
} from '../lib/i18n';

interface LanguageSelectorProps {
  variant?: 'header-dark' | 'header-light' | 'admin-dark';
  compact?: boolean;
}

export function LanguageSelector({
  variant = 'header-dark',
  compact = false,
}: LanguageSelectorProps) {
  const { language, setLanguage } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  const currentMeta = useMemo(() => getLanguageMeta(language), [language]);
  const browserSuggested = useMemo(() => detectBrowserLanguage(), []);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (item) =>
        item.nativeName.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.shortLabel.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        window.requestAnimationFrame(() => {
          triggerRef.current?.focus();
        });
      }
      return;
    }

    wasOpenRef.current = true;
    const prevBodyOverflow = document.body.style.overflow;
    const prevDocOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevDocOverflow;
    };
  }, [open]);

  const handleSelect = (code: AppLanguage) => {
    setLanguage(code);
    setOpen(false);
  };

  const triggerClasses =
    variant === 'admin-dark'
      ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
      : variant === 'header-light'
        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
        : 'bg-white/20 hover:bg-white/30 text-white';

  const modalNode = open ? (
    <div
      className="fixed inset-0 z-[9999] bg-slate-950/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'lang_select_title')}
    >
      <div
        ref={modalRef}
        className="bg-white text-slate-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-orange-200/80 overflow-hidden flex flex-col max-h-[85vh] max-h-[85dvh] pb-[env(safe-area-inset-bottom,0px)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="text-white px-5 py-4 flex items-center justify-between shrink-0"
          style={{
            background:
              'linear-gradient(110deg, #FF8500 0%, #FF5500 35%, #EF190D 75%, #B90808 100%)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Globe className="w-5 h-5 shrink-0" />
            <h3 className="font-display font-bold text-base truncate">
              {t(language, 'lang_select_title')}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t(language, 'common_close')}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3.5 border-b border-orange-100 bg-[#FFF8EE] shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(language, 'lang_search_placeholder')}
              className="w-full ps-9 pe-9 py-2.5 bg-white border border-orange-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#EF190D]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t(language, 'common_close')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Language List */}
        <div className="overflow-y-auto overscroll-contain p-2.5 space-y-1.5 flex-1 min-h-0 bg-white">
          {filteredLanguages.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              {t(language, 'lang_no_results')}
            </div>
          ) : (
            filteredLanguages.map((item) => {
              const selected = item.code === language;
              const isSuggested = item.code === browserSuggested && item.code !== 'en';
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleSelect(item.code)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-start transition cursor-pointer ${
                    selected
                      ? 'bg-[#FFF3E6] border border-[#FF8500]/60 text-[#B90808]'
                      : 'hover:bg-slate-50 border border-transparent text-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{item.nativeName}</span>
                      {item.nativeName !== item.englishName && (
                        <span className="text-xs text-slate-400">{item.englishName}</span>
                      )}
                      {isSuggested && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {t(language, 'lang_browser_suggested')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono-num uppercase text-slate-400">
                      {item.code}
                    </span>
                    {selected && <Check className="w-4 h-4 text-[#EF190D]" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t(language, 'lang_select_title')}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${triggerClasses}`}
      >
        <Globe className="w-3.5 h-3.5 shrink-0" />
        <span className="max-w-[84px] truncate">
          {compact ? currentMeta.shortLabel : currentMeta.nativeName}
        </span>
        <ChevronDown className="w-3 h-3 opacity-80 shrink-0" />
      </button>

      {modalNode && typeof document !== 'undefined'
        ? createPortal(modalNode, document.body)
        : null}
    </>
  );
}
