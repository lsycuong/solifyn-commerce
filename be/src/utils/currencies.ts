export interface Currency {
  code: string;
  symbol: string;
  label: string;
}

export const CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', label: 'USD - US Dollar' },
  { code: 'SGD', symbol: 'S$', label: 'SGD - Singapore Dollar' },
  { code: 'INR', symbol: '₹', label: 'INR - Indian Rupee' },
  { code: 'AUD', symbol: 'A$', label: 'AUD - Australian Dollar' },
  { code: 'BRL', symbol: 'R$', label: 'BRL - Brazilian Real' },
  { code: 'CAD', symbol: 'C$', label: 'CAD - Canadian Dollar' },
  { code: 'DKK', symbol: 'kr.', label: 'DKK - Danish Krone' },
  { code: 'EUR', symbol: '€', label: 'EUR - Euro' },
  { code: 'NOK', symbol: 'kr', label: 'NOK - Norwegian Krone' },
  { code: 'GBP', symbol: '£', label: 'GBP - British Pound' },
  { code: 'SEK', symbol: 'kr', label: 'SEK - Swedish Krona' },
  { code: 'CHF', symbol: 'CHF', label: 'CHF - Swiss Franc' },
  { code: 'HKD', symbol: 'HK$', label: 'HKD - Hong Kong Dollar' },
  { code: 'HUF', symbol: 'Ft', label: 'HUF - Hungarian Forint' },
  { code: 'JPY', symbol: '¥', label: 'JPY - Japanese Yen' },
  { code: 'MXN', symbol: '$', label: 'MXN - Mexican Peso' },
  { code: 'MYR', symbol: 'RM', label: 'MYR - Malaysian Ringgit' },
  { code: 'PLN', symbol: 'zł', label: 'PLN - Polish Zloty' },
  { code: 'CZK', symbol: 'Kč', label: 'CZK - Czech Koruna' },
  { code: 'NZD', symbol: 'NZ$', label: 'NZD - New Zealand Dollar' },
  { code: 'AED', symbol: 'د.إ', label: 'AED - UAE Dirham' },
  { code: 'COP', symbol: '$', label: 'COP - Colombian Peso' },
  { code: 'RON', symbol: 'lei', label: 'RON - Romanian Leu' },
  { code: 'THB', symbol: '฿', label: 'THB - Thai Baht' },
  { code: 'BGN', symbol: 'лв.', label: 'BGN - Bulgarian Lev' },
  { code: 'IDR', symbol: 'Rp', label: 'IDR - Indonesian Rupiah' },
  { code: 'DOP', symbol: 'RD$', label: 'DOP - Dominican Peso' },
  { code: 'PHP', symbol: '₱', label: 'PHP - Philippine Peso' },
  { code: 'TRY', symbol: '₺', label: 'TRY - Turkish Lira' },
  { code: 'KRW', symbol: '₩', label: 'KRW - South Korean Won' },
  { code: 'TWD', symbol: 'NT$', label: 'TWD - Taiwan Dollar' },
  { code: 'VND', symbol: '₫', label: 'VND - Vietnamese Dong' },
  { code: 'PKR', symbol: '₨', label: 'PKR - Pakistani Rupee' },
  { code: 'CLP', symbol: '$', label: 'CLP - Chilean Peso' },
  { code: 'UYU', symbol: '$U', label: 'UYU - Uruguayan Peso' },
  { code: 'ARS', symbol: '$', label: 'ARS - Argentine Peso' },
  { code: 'ZAR', symbol: 'R', label: 'ZAR - South African Rand' },
  { code: 'DZD', symbol: 'د.ج', label: 'DZD - Algerian Dinar' },
  { code: 'TND', symbol: 'د.t.', label: 'TND - Tunisian Dinar' },
  { code: 'MAD', symbol: 'د.م.', label: 'MAD - Moroccan Dirham' },
  { code: 'KES', symbol: 'KSh', label: 'KES - Kenyan Shilling' },
  { code: 'KWD', symbol: 'د.ك', label: 'KWD - Kuwaiti Dinar' },
  { code: 'JOD', symbol: 'د.ا', label: 'JOD - Jordanian Dinar' },
  { code: 'ALL', symbol: 'L', label: 'ALL - Albanian Lek' },
  { code: 'XCD', symbol: '$', label: 'XCD - East Caribbean Dollar' },
  { code: 'AMD', symbol: '֏', label: 'AMD - Armenian Dram' },
  { code: 'BSD', symbol: '$', label: 'BSD - Bahamian Dollar' },
  { code: 'BHD', symbol: '.د.ب', label: 'BHD - Bahraini Dinar' },
  { code: 'BOB', symbol: 'Bs.', label: 'BOB - Bolivian Boliviano' },
  { code: 'BAM', symbol: 'KM', label: 'BAM - Bosnia-Herzegovina Mark' },
  { code: 'KHR', symbol: '៛', label: 'KHR - Cambodian Riel' },
  { code: 'CRC', symbol: '₡', label: 'CRC - Costa Rican Colon' },
  { code: 'XOF', symbol: 'CFA', label: 'XOF - West African CFA Franc' },
  { code: 'EGP', symbol: 'E£', label: 'EGP - Egyptian Pound' },
  { code: 'ETB', symbol: 'Br', label: 'ETB - Ethiopian Birr' },
  { code: 'GMD', symbol: 'D', label: 'GMD - Gambian Dalasi' },
  { code: 'GHS', symbol: '₵', label: 'GHS - Ghanaian Cedi' },
  { code: 'GTQ', symbol: 'Q', label: 'GTQ - Guatemalan Quetzal' },
  { code: 'GYD', symbol: '$', label: 'GYD - Guyanaese Dollar' },
  { code: 'ILS', symbol: '₪', label: 'ILS - Israeli New Shekel' },
  { code: 'JMD', symbol: 'J$', label: 'JMD - Jamaican Dollar' },
  { code: 'MOP', symbol: 'MOP$', label: 'MOP - Macanese Pataca' },
  { code: 'MGA', symbol: 'Ar', label: 'MGA - Malagasy Ariary' },
  { code: 'MUR', symbol: '₨', label: 'MUR - Mauritian Rupee' },
  { code: 'MDL', symbol: 'L', label: 'MDL - Moldovan Leu' },
  { code: 'MNT', symbol: '₮', label: 'MNT - Mongolian Tugrik' },
  { code: 'NAD', symbol: '$', label: 'NAD - Namibian Dollar' },
  { code: 'NGN', symbol: '₦', label: 'NGN - Nigerian Naira' },
  { code: 'MKD', symbol: 'ден', label: 'MKD - Macedonian Denar' },
  { code: 'OMR', symbol: 'ر.ع.', label: 'OMR - Omani Rial' },
  { code: 'PYG', symbol: '₲', label: 'PYG - Paraguayan Guarani' },
  { code: 'PEN', symbol: 'S/.', label: 'PEN - Peruvian Sol' },
  { code: 'QAR', symbol: 'ر.ق', label: 'QAR - Qatari Rial' },
  { code: 'RWF', symbol: 'FRw', label: 'RWF - Rwandan Franc' },
  { code: 'SAR', symbol: 'ر.س', label: 'SAR - Saudi Riyal' },
  { code: 'RSD', symbol: 'дин.', label: 'RSD - Serbian Dinar' },
  { code: 'LKR', symbol: '₨', label: 'LKR - Sri Lankan Rupee' },
  { code: 'TZS', symbol: 'TSh', label: 'TZS - Tanzanian Shilling' },
  { code: 'TTD', symbol: 'TT$', label: 'TTD - Trinidad & Tobago Dollar' },
  { code: 'UZS', symbol: 'soʻm', label: 'UZS - Uzbekistani Som' },
  { code: 'RUB', symbol: '₽', label: 'RUB - Russian Ruble' },
  { code: 'CNY', symbol: '¥', label: 'CNY - Chinese Yuan' },
  { code: 'KZT', symbol: '₸', label: 'KZT - Kazakhstani Tenge' },
];

export const getCurrencySymbol = (code: string): string => {
  if (!code) return '';
  const currency = CURRENCIES.find(
    (c) => c.code.toLowerCase() === code.toLowerCase(),
  );
  return currency ? currency.symbol : code.toUpperCase();
};

/**
 * Currencies that do not use fractional subunits (e.g. 1 JPY = 1 smallest unit)
 */
export const ZERO_DECIMAL_CURRENCIES = [
  'jpy',
  'krw',
  'vnd',
  'clp',
  'pyg',
  'rwf',
  'xof',
  'mga',
  'khr',
];

/**
 * Currencies that use 1/1000 fractional subunits (e.g. 1 KWD = 1000 Fils)
 */
export const THREE_DECIMAL_CURRENCIES = [
  'kwd',
  'bhd',
  'omr',
  'jod',
  'tnd',
];

/**
 * Returns the divisor to convert smallest currency unit (e.g. cents) into standard currency unit.
 */
export const getCurrencyDivisor = (code: string): number => {
  if (!code) return 100;
  const lowerCode = code.toLowerCase();
  if (ZERO_DECIMAL_CURRENCIES.includes(lowerCode)) {
    return 1;
  }
  if (THREE_DECIMAL_CURRENCIES.includes(lowerCode)) {
    return 1000;
  }
  return 100;
};
