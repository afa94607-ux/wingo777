import { countrySpecs, isValidBIC, isValidIBAN } from 'ibantools';

export interface CountryBankProfile {
  countryCode: string;
  usesIban: boolean;
  showBankName: boolean;
  accountLabel: string;
  accountPlaceholder: string;
  routingLabel: string;
  routingPlaceholder: string;
  routingRequired: boolean;
  banks: string[];
  currencyHint: string;
}

const COUNTRY_CURRENCIES: Record<string, string> = {
  KH: 'USD',
  IN: 'INR',
  US: 'USD',
  GB: 'GBP',
  SG: 'SGD',
  AU: 'AUD',
  CA: 'CAD',
  TH: 'THB',
  VN: 'VND',
  MY: 'MYR',
  ID: 'IDR',
  PH: 'PHP',
  JP: 'JPY',
  KR: 'KRW',
  CN: 'CNY',
  AE: 'AED',
  SA: 'SAR',
  BR: 'BRL',
  NG: 'NGN',
  ZA: 'ZAR',
  CH: 'CHF',
  DE: 'EUR',
  FR: 'EUR',
  ES: 'EUR',
  IT: 'EUR',
  NL: 'EUR',
};

const LOCAL_BANK_SUGGESTIONS: Record<string, string[]> = {
  IN: ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank'],
  KH: ['ABA Bank', 'ACLEDA Bank', 'Wing Bank', 'Canadia Bank', 'Prince Bank'],
  US: ['Chase Bank', 'Bank of America', 'Wells Fargo', 'Citibank'],
  GB: ['Barclays', 'HSBC UK', 'Lloyds Bank', 'NatWest', 'Monzo'],
  SG: ['DBS Bank', 'OCBC Bank', 'UOB'],
  AU: ['Commonwealth Bank', 'ANZ', 'Westpac', 'NAB'],
  CA: ['RBC', 'TD Canada Trust', 'Scotiabank', 'BMO', 'CIBC'],
  TH: ['Kasikornbank', 'SCB', 'Bangkok Bank', 'Krungthai Bank'],
  VN: ['Vietcombank', 'Techcombank', 'BIDV', 'VPBank'],
  PH: ['BDO', 'BPI', 'Metrobank', 'UnionBank'],
  ID: ['Bank Mandiri', 'BCA', 'BRI', 'BNI'],
  MY: ['Maybank', 'CIMB', 'Public Bank', 'RHB'],
};

export function isIbanCountry(iso2: string): boolean {
  const upper = iso2.toUpperCase();
  const spec = (countrySpecs as Record<string, { IBANRegistry?: boolean } | undefined>)[upper];
  return Boolean(spec?.IBANRegistry);
}

export function getCountryCurrencyHint(iso2: string): string {
  const upper = iso2.toUpperCase();
  if (COUNTRY_CURRENCIES[upper]) return COUNTRY_CURRENCIES[upper];
  if (isIbanCountry(upper)) return 'EUR';
  return 'USD';
}

export function getCountryBankProfile(iso2: string): CountryBankProfile {
  const upper = iso2.toUpperCase();
  const currencyHint = getCountryCurrencyHint(upper);

  if (upper === 'IN') {
    return {
      countryCode: upper,
      usesIban: false,
      showBankName: true,
      accountLabel: 'Account Number',
      accountPlaceholder: '9 to 18 digit account number',
      routingLabel: 'IFSC Code',
      routingPlaceholder: 'e.g. SBIN0001234',
      routingRequired: true,
      banks: LOCAL_BANK_SUGGESTIONS.IN,
      currencyHint,
    };
  }
  if (upper === 'KH') {
    return {
      countryCode: upper,
      usesIban: false,
      showBankName: true,
      accountLabel: 'Account Number',
      accountPlaceholder: 'e.g. 001234567',
      routingLabel: 'SWIFT / BIC (Optional for local)',
      routingPlaceholder: 'e.g. ABAAKHPP or leave blank',
      routingRequired: false,
      banks: LOCAL_BANK_SUGGESTIONS.KH,
      currencyHint,
    };
  }
  if (upper === 'US') {
    return {
      countryCode: upper,
      usesIban: false,
      showBankName: true,
      accountLabel: 'Account Number',
      accountPlaceholder: '4 to 17 digit account number',
      routingLabel: 'ABA Routing Number',
      routingPlaceholder: '9-digit routing number',
      routingRequired: true,
      banks: LOCAL_BANK_SUGGESTIONS.US,
      currencyHint,
    };
  }
  if (upper === 'GB') {
    return {
      countryCode: upper,
      usesIban: false,
      showBankName: true,
      accountLabel: 'Account Number / GB IBAN',
      accountPlaceholder: '8-digit account number or GB IBAN',
      routingLabel: 'Sort Code',
      routingPlaceholder: '6-digit Sort Code (e.g. 200000)',
      routingRequired: true,
      banks: LOCAL_BANK_SUGGESTIONS.GB,
      currencyHint,
    };
  }
  if (upper === 'AU') {
    return {
      countryCode: upper,
      usesIban: false,
      showBankName: true,
      accountLabel: 'Account Number',
      accountPlaceholder: '6 to 10 digit account number',
      routingLabel: 'BSB Code',
      routingPlaceholder: '6-digit BSB (e.g. 062000)',
      routingRequired: true,
      banks: LOCAL_BANK_SUGGESTIONS.AU,
      currencyHint,
    };
  }
  if (upper === 'CA') {
    return {
      countryCode: upper,
      usesIban: false,
      showBankName: true,
      accountLabel: 'Account Number',
      accountPlaceholder: '7 to 12 digit account number',
      routingLabel: 'Transit & Institution (8 digits)',
      routingPlaceholder: 'e.g. 000312345 (8-9 digits)',
      routingRequired: true,
      banks: LOCAL_BANK_SUGGESTIONS.CA,
      currencyHint,
    };
  }
  if (isIbanCountry(upper) || upper === 'GLOBAL') {
    return {
      countryCode: upper,
      usesIban: true,
      showBankName: true,
      accountLabel: 'IBAN',
      accountPlaceholder: upper === 'GLOBAL' ? 'e.g. DE89370400440532013000' : `e.g. ${upper}... IBAN`,
      routingLabel: 'BIC / SWIFT Code',
      routingPlaceholder: '8 or 11 character BIC/SWIFT',
      routingRequired: true,
      banks: ['Standard Chartered', 'HSBC', 'Revolut', 'Wise', 'Local IBAN Bank'],
      currencyHint,
    };
  }

  return {
    countryCode: upper,
    usesIban: false,
    showBankName: true,
    accountLabel: 'Account Number',
    accountPlaceholder: 'Local bank account number',
    routingLabel: 'SWIFT / BIC or Bank Code',
    routingPlaceholder: 'e.g. 8/11 char SWIFT or local code',
    routingRequired: true,
    banks: LOCAL_BANK_SUGGESTIONS[upper] || ['Local Commercial Bank', 'Standard Chartered', 'HSBC'],
    currencyHint,
  };
}

export function validateClientBankInput(params: {
  countryCode: string;
  accountNumber?: string;
  routingCodeValue?: string;
  isEdit?: boolean;
}): string | null {
  const upper = params.countryCode.toUpperCase();
  const acct = (params.accountNumber || '').replace(/[\s-]+/g, '').toUpperCase();
  const route = (params.routingCodeValue || '').replace(/[\s-]+/g, '').toUpperCase();
  const profile = getCountryBankProfile(upper);

  if (profile.routingRequired && !route) {
    return `${profile.routingLabel} is required for ${upper}.`;
  }
  if (upper === 'IN') {
    if (acct && !/^\d{9,18}$/.test(acct)) return 'Indian account number must be 9 to 18 digits.';
    if (route && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(route)) return 'Invalid IFSC code format (e.g. SBIN0001234).';
  } else if (upper === 'US') {
    if (acct && !/^\d{4,17}$/.test(acct)) return 'US account number must be 4 to 17 digits.';
    if (route && !/^\d{9}$/.test(route)) return 'US ABA routing number must be 9 digits.';
  } else if (upper === 'GB') {
    if (acct && !/^\d{8}$/.test(acct) && !(isValidIBAN(acct) && acct.startsWith('GB'))) {
      return 'UK account must be an 8-digit account number or a valid GB IBAN.';
    }
    if (route && !/^\d{6}$/.test(route) && !isValidBIC(route)) {
      return 'UK Sort Code must be 6 digits (or valid 8/11-char SWIFT/BIC).';
    }
  } else if (upper === 'AU') {
    if (acct && !/^\d{6,10}$/.test(acct)) return 'Australian account number must be 6 to 10 digits.';
    if (route && !/^\d{6}$/.test(route)) return 'Australian BSB must be 6 digits.';
  } else if (upper === 'CA') {
    if (acct && !/^\d{7,12}$/.test(acct)) return 'Canadian account number must be 7 to 12 digits.';
    if (route && !/^\d{8,9}$/.test(route)) return 'Canadian institution/transit number must be 8 to 9 digits.';
  } else if (profile.usesIban) {
    if (acct) {
      if (!isValidIBAN(acct)) return 'Invalid IBAN (checksum failed).';
      if (upper !== 'GLOBAL' && !acct.startsWith(upper)) {
        return `IBAN must start with ${upper} for the selected country.`;
      }
    }
    if (route && !isValidBIC(route)) return 'Invalid BIC / SWIFT code (expected 8 or 11 characters).';
  } else {
    if (acct && !/^[A-Z0-9]{6,24}$/.test(acct)) {
      return 'Account number must be 6 to 24 alphanumeric characters.';
    }
    if (route && route !== 'LOCAL' && !isValidBIC(route) && !/^[A-Z0-9]{3,16}$/.test(route)) {
      return 'Routing / SWIFT code must be 3 to 16 alphanumeric characters.';
    }
  }

  if (!params.isEdit && !acct) {
    return `${profile.accountLabel} is required.`;
  }
  return null;
}
