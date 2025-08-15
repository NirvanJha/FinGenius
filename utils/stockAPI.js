/**
 * Fetches stock details for a given symbol from your backend API.
 * @param {string} symbol
 * @returns {Promise<object|null>} Stock details object or null if error.
 */
export async function fetchStockDetails(symbol) {
  try {
    const res = await fetch(`http://localhost:5000/stock-details?symbol=${encodeURIComponent(symbol)}`);
    if (!res.ok) {
      console.error(`Error fetching stock details: ${res.status} ${res.statusText}`);
      return null;
    }
    const data = await res.json();
    if (data.error) {
      console.error(`API error: ${data.error}`);
      return null;
    }
    return data;
  } catch (error) {
    console.error("Network error fetching stock details:", error);
    return null;
  }
}
