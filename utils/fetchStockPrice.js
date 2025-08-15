const API_KEY = import.meta.env.VITE_TWELVE_DATA_API_KEY;

/**
 * Fetches the latest stock price for a given symbol from Twelve Data API.
 * @param {string} symbol - Stock symbol (e.g., "AAPL", "RELIANCE.BSE", "TCS:NSE")
 * @param {number|null} [fallback=null] - Optional fallback price if fetch fails
 * @returns {Promise<number|null>} Latest price as a number, or null/fallback if error
 */
export const fetchStockPrice = async (symbol, fallback = null) => {
  if (!API_KEY) {
    console.error("Twelve Data API key is missing.");
    return fallback;
  }

  // Format symbol for API (e.g., "RELIANCE.BSE" or "TCS:NSE")
  const formattedSymbol = symbol.includes(":") || symbol.includes(".")
    ? symbol
    : symbol.toUpperCase();

  const url = `https://api.twelvedata.com/price?symbol=${encodeURIComponent(formattedSymbol)}&apikey=${API_KEY}`;

  // Fetch with timeout (10s)
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    const data = await response.json();

    if (data.status === "error" || !data.price) {
      console.error(`Error fetching price for ${symbol}:`, data.message || data);
      return fallback;
    }

    const price = parseFloat(data.price);
    return isNaN(price) ? fallback : price;
  } catch (error) {
    clearTimeout(timeout);
    if (error.name === "AbortError") {
      console.error(`Timeout fetching price for ${symbol}`);
    } else {
      console.error("Network error fetching price for", symbol, error);
    }
    return fallback;
  }
};
