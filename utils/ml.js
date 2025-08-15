// src/utils/ml.js

/**
 * Mock function to return ML insight for a given stock symbol.
 * In real case, replace with actual ML API or logic.
 * @param {string} symbol
 * @returns {Promise<string>}
 */
export const getMLInsightsBatch = async (symbols = []) => {
  const params = new URLSearchParams();
  symbols.forEach((s) => params.append("symbols", s));
  const response = await fetch(`http://localhost:5000/api/ml-insights?${params.toString()}`);
  if (!response.ok) throw new Error("Failed to fetch ML insights.");
  const data = await response.json();

  // Create a map of symbol -> rating text (e.g., "Strong Buy (0.96)")
  const insightsMap = {};
  for (const prediction of data.predictions || []) {
    insightsMap[prediction.symbol] = `${prediction.rating} (${prediction.score})`;
  }

  return insightsMap;
};
