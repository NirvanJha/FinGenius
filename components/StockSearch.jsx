import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FaPlus, FaCheck, FaSearch, FaSpinner } from "react-icons/fa";
import { getWatchlist, addToWatchlist } from "@/utils/firebase";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import PortfolioInputModal from "@/components/PortfolioInputModal";
import { getMLInsight } from "@/utils/mlInsights";

const API_KEY = import.meta.env.VITE_TWELVE_API_KEY;

const StockSearch = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistSet, setWatchlistSet] = useState(new Set());
  const [selectedStock, setSelectedStock] = useState(null);
  const [livePrice, setLivePrice] = useState(null);
  const [mlInsight, setMLInsight] = useState(null);
  const [mlInsightLoading, setMLInsightLoading] = useState(false);
  const [mlInsightError, setMLInsightError] = useState("");
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState("");
  const [error, setError] = useState("");

  // Debounce search
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const res = await axios.get(
          `https://api.twelvedata.com/symbol_search?symbol=${query}&apikey=${API_KEY}`
        );
        setResults(res.data.data || []);
        setError("");
      } catch (err) {
        setError("Search failed. Try again.");
        setResults([]);
      }
      setLoading(false);
    }, 500);
    return () => clearTimeout(timeout);
  }, [query]);

  // Fetch watchlist on mount
  useEffect(() => {
    const fetchWatchlist = async () => {
      const list = await getWatchlist();
      setWatchlist(list || []);
      setWatchlistSet(new Set(list || []));
    };
    fetchWatchlist();
  }, []);

  const addToWatchlistHandler = async (symbol) => {
    setAdding(symbol);
    await addToWatchlist(symbol);
    const updatedList = await getWatchlist();
    setWatchlist(updatedList);
    setWatchlistSet(new Set(updatedList));
    setAdding("");
  };

  const fetchLivePrice = useCallback(async (symbol) => {
    try {
      const res = await fetch(`http://localhost:4000/api/price/${symbol}`);
      const data = await res.json();
      return data.price || null;
    } catch {
      return null;
    }
  }, []);

  // Fetch ML insight when stock is selected
  useEffect(() => {
    if (!selectedStock) return;
    setMLInsight(null);
    setMLInsightLoading(true);
    setMLInsightError("");
    getMLInsight(selectedStock.symbol)
      .then((insight) => setMLInsight(insight))
      .catch(() => setMLInsightError("Failed to fetch ML insight."))
      .finally(() => setMLInsightLoading(false));
  }, [selectedStock]);

  const handleStockClick = async (stock) => {
    setSelectedStock(null);
    setLivePrice(null);
    setMLInsight(null);
    setMLInsightError("");
    setSelectedStock(stock);
    const price = await fetchLivePrice(stock.symbol);
    setLivePrice(price);
  };

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="relative mb-4">
        <Input
          type="text"
          placeholder="Search stock symbol (e.g., AAPL, RELIANCE)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pr-10"
          aria-label="Search stock symbol"
        />
        <FaSearch className="absolute right-3 top-3 text-gray-400" aria-hidden="true" />
      </div>

      {loading && (
        <div className="flex justify-center items-center my-8">
          <FaSpinner className="animate-spin text-blue-400 text-2xl" />
        </div>
      )}

      {error && <div className="text-red-500 text-center mb-4">{error}</div>}

      {!loading && !error && results.length === 0 && query.length >= 2 && (
        <div className="text-gray-400 text-center mb-4">No stocks found.</div>
      )}

      <div className="grid gap-4">
        {results.map((stock) => {
          const alreadyAdded = watchlistSet.has(stock.symbol);
          return (
            <Dialog key={stock.symbol}>
              <DialogTrigger asChild>
                <Card
                  onClick={() => handleStockClick(stock)}
                  className="cursor-pointer hover:shadow-lg transition bg-gradient-to-br from-gray-800/80 to-gray-900/90 rounded-xl"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && handleStockClick(stock)}
                >
                  <CardContent className="flex justify-between items-center p-3">
                    <div>
                      <div className="text-lg font-semibold">{stock.name}</div>
                      <div className="text-sm text-gray-400">{stock.symbol}</div>
                    </div>
                    <Button
                      variant={alreadyAdded ? "secondary" : "default"}
                      disabled={alreadyAdded || adding === stock.symbol}
                      onClick={async (e) => {
                        e.stopPropagation();
                        await addToWatchlistHandler(stock.symbol);
                      }}
                      className="flex items-center gap-1"
                    >
                      {adding === stock.symbol ? (
                        <FaSpinner className="animate-spin" />
                      ) : alreadyAdded ? (
                        <FaCheck />
                      ) : (
                        <FaPlus />
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </DialogTrigger>

              {selectedStock?.symbol === stock.symbol && (
                <DialogContent className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 rounded-2xl shadow-xl p-6">
                  <div className="space-y-3">
                    <h3 className="text-xl font-bold">{stock.name}</h3>
                    <p className="text-gray-400">{stock.symbol}</p>
                    <p>
                      💵 Live Price:{" "}
                      <strong>
                        {livePrice !== null ? `₹${livePrice}` : "Loading..."}
                      </strong>
                    </p>

                    {/* ML Insight */}
                    <div className="bg-gray-800/70 p-3 rounded-lg border text-sm">
                      <p>
                        <strong>🧠 ML Insight</strong>
                      </p>
                      {mlInsightLoading ? (
                        <span className="flex items-center gap-2 text-blue-400">
                          <FaSpinner className="animate-spin" /> Loading...
                        </span>
                      ) : mlInsightError ? (
                        <span className="text-red-400">{mlInsightError}</span>
                      ) : mlInsight ? (
                        <>
                          <p>📈 Trend: <span className="font-semibold">{mlInsight.trend}</span></p>
                          <p>⚠️ Risk: <span className="font-semibold">{mlInsight.risk}</span></p>
                          <p>📊 Volatility: {mlInsight.volatility}</p>
                          <p>✅ Recommendation: <span className="font-semibold">{mlInsight.recommendation}</span></p>
                        </>
                      ) : (
                        <span className="text-gray-400">No insight available.</span>
                      )}
                    </div>

                    {/* Portfolio Add */}
                    <PortfolioInputModal symbol={stock.symbol} />
                  </div>
                </DialogContent>
              )}
            </Dialog>
          );
        })}
      </div>
    </div>
  );
};

export default StockSearch;
