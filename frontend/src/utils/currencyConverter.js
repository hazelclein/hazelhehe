/**
 * Currency Converter Utility
 * Konversi mata uang ke USD untuk sorting yang akurat
 */

// Exchange rates ke USD (1 unit currency = X USD)
// Data ini bisa diupdate sesuai rate terbaru
export const exchangeRates = {
  USD: 1,           // 1 USD = 1 USD (base)
  IDR: 0.000067,    // 1 IDR = 0.000067 USD (1 USD ≈ 15,000 IDR)
  EUR: 1.10,        // 1 EUR = 1.10 USD
  GBP: 1.27,        // 1 GBP = 1.27 USD
  JPY: 0.0067,      // 1 JPY = 0.0067 USD (1 USD ≈ 150 JPY)
  SGD: 0.74,        // 1 SGD = 0.74 USD
  MYR: 0.22,        // 1 MYR = 0.22 USD
  AUD: 0.65,        // 1 AUD = 0.65 USD
  CAD: 0.73,        // 1 CAD = 0.73 USD
  CNY: 0.14         // 1 CNY = 0.14 USD
};

/**
 * Konversi harga dari currency tertentu ke USD
 * @param {number} amount - Jumlah dalam currency asli
 * @param {string} currency - Kode currency (USD, IDR, EUR, dll)
 * @returns {number} - Nilai dalam USD
 */
export const convertToUSD = (amount, currency) => {
  if (!amount || amount <= 0) return 0;
  if (!currency) return amount;
  
  const rate = exchangeRates[currency.toUpperCase()];
  if (!rate) {
    console.warn(`Exchange rate not found for ${currency}, using amount as-is`);
    return amount;
  }
  
  return amount * rate;
};

/**
 * Get minimum price dari ticket_prices dan konversi ke USD
 * @param {object} event - Event object dengan ticket_prices dan currency
 * @returns {number} - Minimum price dalam USD
 */
export const getMinPriceInUSD = (event) => {
  if (!event.ticket_prices) return 0;
  
  try {
    const prices = typeof event.ticket_prices === 'string' 
      ? JSON.parse(event.ticket_prices) 
      : event.ticket_prices;
    
    const priceValues = Object.values(prices).filter(p => p > 0);
    if (priceValues.length === 0) return 0;
    
    const minPrice = Math.min(...priceValues);
    const currency = event.currency || 'USD';
    
    return convertToUSD(minPrice, currency);
  } catch (e) {
    console.error('Error parsing ticket prices:', e);
    return 0;
  }
};

/**
 * Sort events by price (cheapest to expensive or vice versa)
 * @param {array} events - Array of events
 * @param {string} order - 'cheapest' or 'expensive'
 * @returns {array} - Sorted events
 */
export const sortEventsByPrice = (events, order = 'cheapest') => {
  return [...events].sort((a, b) => {
    const priceA = getMinPriceInUSD(a);
    const priceB = getMinPriceInUSD(b);
    
    if (order === 'cheapest') {
      return priceA - priceB; // Ascending
    } else {
      return priceB - priceA; // Descending
    }
  });
};

/**
 * Get currency ranking (from most expensive to cheapest)
 * Berguna untuk menampilkan info ke user
 */
export const getCurrencyRanking = () => {
  return Object.entries(exchangeRates)
    .sort((a, b) => b[1] - a[1])
    .map(([code, rate]) => ({
      code,
      rate,
      valueInUSD: rate
    }));
};

/**
 * Format price dengan currency symbol untuk display
 * @param {number} amount - Amount
 * @param {string} currency - Currency code
 * @returns {string} - Formatted price
 */
export const formatPriceWithCurrency = (amount, currency) => {
  const symbols = {
    USD: '$',
    IDR: 'Rp',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    SGD: 'S$',
    MYR: 'RM',
    AUD: 'A$',
    CAD: 'C$',
    CNY: '¥'
  };
  
  const symbol = symbols[currency] || currency;
  
  // Format number dengan thousand separator
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
  
  // Position symbol based on currency
  if (currency === 'EUR') {
    return `${formatted}${symbol}`;
  } else {
    return `${symbol}${formatted}`;
  }
};

export default {
  exchangeRates,
  convertToUSD,
  getMinPriceInUSD,
  sortEventsByPrice,
  getCurrencyRanking,
  formatPriceWithCurrency
};
