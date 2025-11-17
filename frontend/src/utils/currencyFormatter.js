// Currency formatting utility
// Supports multiple currencies with proper formatting

const CURRENCY_CONFIG = {
  USD: { symbol: '$', position: 'before', decimal: 2, separator: ',' },
  IDR: { symbol: 'Rp', position: 'before', decimal: 0, separator: '.' },
  EUR: { symbol: '€', position: 'before', decimal: 2, separator: ',' },
  GBP: { symbol: '£', position: 'before', decimal: 2, separator: ',' },
  JPY: { symbol: '¥', position: 'before', decimal: 0, separator: ',' },
  SGD: { symbol: 'S$', position: 'before', decimal: 2, separator: ',' },
  MYR: { symbol: 'RM', position: 'before', decimal: 2, separator: ',' },
  AUD: { symbol: 'A$', position: 'before', decimal: 2, separator: ',' },
  CAD: { symbol: 'C$', position: 'before', decimal: 2, separator: ',' },
  CNY: { symbol: '¥', position: 'before', decimal: 2, separator: ',' }
};

/**
 * Format number with thousands separator
 * @param {number} num - Number to format
 * @param {string} separator - Separator character (default: ',')
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number
 */
export const formatNumber = (num, separator = ',', decimals = 2) => {
  const fixed = Number(num).toFixed(decimals);
  const parts = fixed.split('.');
  
  // Add thousands separator
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  
  // Remove decimal part if it's .00
  if (decimals > 0 && parts[1] === '0'.repeat(decimals)) {
    return parts[0];
  }
  
  return parts.join('.');
};

/**
 * Format currency based on currency code
 * @param {number} amount - Amount to format
 * @param {string} currencyCode - Currency code (USD, IDR, etc.)
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, currencyCode = 'USD') => {
  const config = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  const formattedAmount = formatNumber(amount, config.separator, config.decimal);
  
  if (config.position === 'before') {
    return `${config.symbol}${formattedAmount}`;
  } else {
    return `${formattedAmount}${config.symbol}`;
  }
};

/**
 * Parse currency string to get amount and currency code
 * @param {string} priceString - Price string like "From $45" or "From Rp100000"
 * @returns {object} Object with amount and currencyCode
 */
export const parseCurrency = (priceString) => {
  if (!priceString) return { amount: 0, currencyCode: 'USD' };
  
  // Remove "From" and trim
  const cleaned = priceString.replace(/from/i, '').trim();
  
  // Try to match currency symbol
  for (const [code, config] of Object.entries(CURRENCY_CONFIG)) {
    if (cleaned.startsWith(config.symbol)) {
      const amountStr = cleaned.substring(config.symbol.length).replace(/[,\.]/g, '');
      const amount = parseFloat(amountStr) || 0;
      return { amount, currencyCode: code };
    }
  }
  
  // Default to USD
  const amount = parseFloat(cleaned.replace(/[^\d.]/g, '')) || 0;
  return { amount, currencyCode: 'USD' };
};

/**
 * Get currency symbol from currency code
 * @param {string} currencyCode - Currency code
 * @returns {string} Currency symbol
 */
export const getCurrencySymbol = (currencyCode) => {
  return CURRENCY_CONFIG[currencyCode]?.symbol || '$';
};

/**
 * Format price with "From" prefix
 * @param {number} amount - Amount to format
 * @param {string} currencyCode - Currency code
 * @returns {string} Formatted price with "From" prefix
 */
export const formatPriceFrom = (amount, currencyCode = 'USD') => {
  return `From ${formatCurrency(amount, currencyCode)}`;
};

export default {
  formatCurrency,
  formatNumber,
  parseCurrency,
  getCurrencySymbol,
  formatPriceFrom,
  CURRENCY_CONFIG
};
