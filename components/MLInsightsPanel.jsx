import React, { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { getWatchlist } from "@/utils/firebase";
import { getMLInsightsBatch } from "@/utils/ml";
import { Card, CardContent } from "@/components/ui/card";
import { FiTrendingUp, FiTrendingDown, FiAlertCircle } from "react-icons/fi";

const getInsightType = (insight = "") => {
  const txt = insight.toLowerCase();
  if (txt.includes("strong buy")) return "strong-buy";
  if (txt.includes("buy")) return "bullish";
  if (txt.includes("sell")) return "bearish";
  if (txt.includes("hold")) return "neutral";
  return "neutral";
};

const MLInsightsPanel = () => {
  const { user } = useAuth();
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    const fetchInsights = async () => {
      setLoading(true);
      setError("");

      try {
        const watchlist = await getWatchlist(user.uid);
        if (!Array.isArray(watchlist) || watchlist.length === 0) {
          setInsights([]);
          return;
        }

        const insightsMap = await getMLInsightsBatch(watchlist);

        const results = watchlist.map((symbol) => ({
          symbol,
          insight: insightsMap[symbol] || "No ML insight available.",
        }));

        setInsights(results);
      } catch (err) {
        console.error("ML Insight Fetch Error:", err);
        setError("Failed to load insights. Try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, [user]);

  const cards = useMemo(
    () =>
      insights.map((stock, idx) => {
        const type = getInsightType(stock.insight);
        return (
          <Card
            key={stock.symbol}
            className={`bg-gradient-to-br from-gray-800/70 to-gray-900/80 rounded-2xl shadow-md border border-gray-700
              backdrop-blur-md transition-all duration-200 hover:scale-[1.02]
              ${
                type === "strong-buy"
                  ? "ring-2 ring-purple-500"
                  : type === "bullish"
                  ? "ring-2 ring-green-400"
                  : type === "bearish"
                  ? "ring-2 ring-red-400"
                  : "ring-1 ring-gray-600"
              }
              animate-fade-in`}
            style={{ animationDelay: `${idx * 60}ms` }}
          >
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl font-semibold tracking-wide text-white">
                  {stock.symbol}
                </span>
                {type === "bullish" || type === "strong-buy" ? (
                  <FiTrendingUp className="text-green-400" />
                ) : type === "bearish" ? (
                  <FiTrendingDown className="text-red-400" />
                ) : null}
              </div>
              <p className="text-sm text-gray-300">{stock.insight}</p>
            </CardContent>
          </Card>
        );
      }),
    [insights]
  );

  return (
    <section className="p-6 text-white">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        🧠 ML Insights Panel
      </h2>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-gray-800/60 border border-gray-700"
            />
          ))}
        </div>
      ) : error ? (
        <div className="text-red-400 text-center flex items-center justify-center gap-2">
          <FiAlertCircle /> {error}
        </div>
      ) : insights.length === 0 ? (
        <div className="text-gray-400 text-center">No insights available yet. Add stocks to your watchlist!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards}
        </div>
      )}
    </section>
  );
};

export default MLInsightsPanel;
