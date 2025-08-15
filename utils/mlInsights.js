/**
 * Deterministically generates a mock ML insight for a stock symbol.
 * For demo purposes only.
 * @param {string} symbol
 * @returns {{
 *   trend: string,
 *   risk: string,
 *   recommendation: string,
 *   volatility: string
 * }}
 */
export const getMLInsight = (symbol) => {
  // Use symbol to seed pseudo-randomness for consistent output per symbol
  let hash = 0;
  for (let i = 0; i < symbol.length; i++) {
    hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
  }
  const seededRandom = Math.abs(Math.sin(hash)) % 1;

  const trends = ["Bullish", "Bearish", "Sideways"];
  const riskLevels = ["Low", "Medium", "High"];
  const recommendations = ["Buy", "Hold", "Sell"];

  return {
    trend: trends[Math.floor(seededRandom * trends.length)],
    risk: riskLevels[Math.floor(seededRandom * riskLevels.length)],
    recommendation: recommendations[Math.floor(seededRandom * recommendations.length)],
    volatility: (40 + seededRandom * 60).toFixed(2) + "%", // 40% to 100%
  };
};

// --- Optional: Async version to simulate API latency ---
/**
 * Simulates fetching ML insight for a stock symbol (async).
 * @param {string} symbol
 * @returns {Promise<object>}
 */
export const getMLInsightAsync = async (symbol) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getMLInsight(symbol));
    }, 350 + Math.random() * 400); // Simulate 350-750ms latency
  });
};
