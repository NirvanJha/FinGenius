import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { fetchStockPrice } from '../utils/fetchStockPrice';
import { Card, CardContent } from "@/components/ui/card";
import PortfolioInputModal from "@/components/PortfolioInputModal";
import { FaPlus, FaTrash } from "react-icons/fa";

// Utility for symbol validation
const isValidSymbol = (symbol) => /^[A-Za-z0-9.-]{1,10}$/.test(symbol);

const Watchlist = () => {
  const { user } = useAuth();
  const [stocks, setStocks] = useState([]);
  const [newStock, setNewStock] = useState('');
  const [prices, setPrices] = useState({});
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [priceLoading, setPriceLoading] = useState(false);
  const [error, setError] = useState('');
  const pricesTimeout = useRef(null);

  // Fetch watchlist
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const unsub = onSnapshot(
      collection(db, `users/${user.uid}/watchlist`),
      (snapshot) => {
        const stockList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setStocks(stockList);
        setLoading(false);
      },
      () => {
        setError("Failed to load watchlist.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, [user]);

  // Debounced price fetching
  useEffect(() => {
    if (pricesTimeout.current) clearTimeout(pricesTimeout.current);
    if (stocks.length > 0) {
      pricesTimeout.current = setTimeout(async () => {
        setPriceLoading(true);
        const updatedPrices = {};
        await Promise.all(
          stocks.map(async (stock) => {
            const price = await fetchStockPrice(stock.symbol);
            updatedPrices[stock.symbol] = price;
          })
        );
        setPrices(updatedPrices);
        setPriceLoading(false);
      }, 300);
    } else {
      setPrices({});
    }
    // Cleanup
    return () => clearTimeout(pricesTimeout.current);
  }, [stocks]);

  // Add stock handler
  const addStock = async (e) => {
    e.preventDefault();
    setError('');
    const symbol = newStock.trim().toUpperCase();
    if (!symbol) {
      setError('Please enter a stock symbol.');
      return;
    }
    if (!isValidSymbol(symbol)) {
      setError('Invalid symbol format.');
      return;
    }
    if (stocks.find((s) => s.symbol === symbol)) {
      setError(`${symbol} is already in your watchlist.`);
      return;
    }
    try {
      await addDoc(collection(db, `users/${user.uid}/watchlist`), { symbol });
      setNewStock('');
    } catch {
      setError('Failed to add stock. Try again.');
    }
  };

  // Remove stock handler
  const removeStock = async (id) => {
    try {
      await deleteDoc(doc(db, `users/${user.uid}/watchlist`, id));
    } catch {
      setError('Failed to remove stock. Try again.');
    }
  };

  // Modal open handler
  const openModal = (symbol) => {
    setSelectedSymbol(symbol);
    setModalOpen(true);
  };

  // Reset error on input change
  useEffect(() => {
    if (error && newStock) setError('');
  }, [newStock, error]);

  // Price display helper
  const getPriceDisplay = (symbol) =>
    prices[symbol] !== undefined
      ? `₹${Number(prices[symbol]).toFixed(2)}`
      : '...';

  return (
    <div className="p-6 text-white max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
        📈 My Watchlist
        {priceLoading && (
          <span className="text-green-400 text-sm animate-pulse ml-2">Updating prices...</span>
        )}
      </h1>

      <form onSubmit={addStock} className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Add stock (e.g., AAPL)"
          value={newStock}
          onChange={(e) => setNewStock(e.target.value)}
          className="p-2 bg-gray-700 rounded w-full focus:outline-none focus:ring-2 focus:ring-green-400"
          maxLength={10}
          aria-label="Add stock symbol"
        />
        <button
          type="submit"
          className="bg-green-500 px-4 py-2 rounded hover:bg-green-600 flex items-center gap-1"
          aria-label="Add stock"
        >
          <FaPlus /> Add
        </button>
      </form>

      {error && (
        <div className="mb-4 text-red-400 font-semibold">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-20">
          <svg className="animate-spin h-6 w-6 text-blue-400" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
        </div>
      ) : stocks.length === 0 ? (
        <div className="text-center text-gray-400 mt-8">
          Your watchlist is empty. Add some stocks to get started!
        </div>
      ) : (
        <ul className="space-y-3">
          {stocks.map((stock) => (
            <Card
              key={stock.id}
              className="bg-gradient-to-br from-gray-800/80 to-gray-900/90 rounded-xl shadow-md hover:shadow-xl transition flex justify-between items-center p-4"
            >
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-2">
                <span className="font-semibold text-lg flex items-center">
                  {stock.symbol}
                  <span className="text-green-400 ml-3 text-base">
                    {getPriceDisplay(stock.symbol)}
                  </span>
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => openModal(stock.symbol)}
                    className="px-3 py-1 rounded bg-blue-500 hover:bg-blue-600 text-white text-sm flex items-center gap-1 transition"
                    aria-label={`Add info for ${stock.symbol}`}
                  >
                    <FaPlus /> Add Info
                  </button>
                  <button
                    onClick={() => removeStock(stock.id)}
                    className="px-3 py-1 rounded bg-red-500 hover:bg-red-600 text-white text-sm flex items-center gap-1 transition"
                    aria-label={`Remove ${stock.symbol} from watchlist`}
                  >
                    <FaTrash /> Remove
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </ul>
      )}

      <PortfolioInputModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        symbol={selectedSymbol}
        onSave={() => setModalOpen(false)}
      />
    </div>
  );
};

export default Watchlist;
