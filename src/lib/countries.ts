import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';

export interface CountryOption {
  iso2: CountryCode;
  dialCode: string;
  flag: string;
  enName: string;
}

export const RESTRICTED_COUNTRY_CODES = new Set<string>(['KP', 'IR', 'SY']);

const enDisplayNames =
  typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

export function countryCodeToFlag(iso2: string): string {
  const upper = iso2.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '🌐';
  return String.fromCodePoint(
    127397 + upper.charCodeAt(0),
    127397 + upper.charCodeAt(1)
  );
}

export function getLocalizedCountryName(iso2: string, language = 'en'): string {
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      const dn = new Intl.DisplayNames([language, 'en'], { type: 'region' });
      const localized = dn.of(iso2.toUpperCase());
      if (localized) return localized;
    }
  } catch {
    // Fallback to English display name below
  }
  return enDisplayNames?.of(iso2.toUpperCase()) || iso2.toUpperCase();
}

export const ALL_COUNTRIES: CountryOption[] = getCountries()
  .map((iso2) => {
    const enName = enDisplayNames?.of(iso2) || iso2;
    return {
      iso2,
      dialCode: `+${getCountryCallingCode(iso2)}`,
      flag: countryCodeToFlag(iso2),
      enName,
    };
  })
  .sort((a, b) => a.enName.localeCompare(b.enName, 'en'));

export const COUNTRY_BY_ISO2 = new Map<string, CountryOption>(
  ALL_COUNTRIES.map((c) => [c.iso2, c])
);

export function getCountryOption(iso2: string): CountryOption | undefined {
  return COUNTRY_BY_ISO2.get(iso2.toUpperCase());
}

export function filterCountries(query: string, language = 'en'): CountryOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_COUNTRIES;
  const qDigits = q.replace(/^\+/, '');
  return ALL_COUNTRIES.filter((c) => {
    const localName = getLocalizedCountryName(c.iso2, language).toLowerCase();
    const dialDigits = c.dialCode.slice(1);
    return (
      c.enName.toLowerCase().includes(q) ||
      localName.includes(q) ||
      c.iso2.toLowerCase().includes(q) ||
      c.dialCode.includes(q) ||
      (qDigits.length > 0 && dialDigits.startsWith(qDigits))
    );
  });
}

export interface PhoneValidationResult {
  valid: boolean;
  e164?: string;
  nationalNumber?: string;
  dialCode?: string;
  country?: CountryCode;
  error?: string;
}

export function validateAndFormatPhone(
  rawInput: string,
  selectedCountry: CountryCode
): PhoneValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a valid phone number.' };
  }

  const parsed = parsePhoneNumberFromString(trimmed, selectedCountry);
  if (!parsed || !parsed.isValid()) {
    const countryName = getLocalizedCountryName(selectedCountry, 'en');
    return {
      valid: false,
      error: `Please enter a valid phone number for ${countryName} (${`+${getCountryCallingCode(selectedCountry)}`}).`,
    };
  }

  return {
    valid: true,
    e164: parsed.format('E.164'),
    nationalNumber: parsed.nationalNumber,
    dialCode: `+${parsed.countryCallingCode}`,
    country: parsed.country || selectedCountry,
  };
}
