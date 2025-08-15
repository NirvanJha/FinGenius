import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { fetchStockPrice } from '../utils/fetchStockPrice';
import StockDetailModal from './StockDetailModal';

const isValidSymbol = (symbol) =>
  /^[A-Za-z0-9.-]{1,10}$/.test(symbol);

const Watchlist = () => {
  const { user } = useAuth();
  const [stocks, setStocks] = useState([]);
  const [newStock, setNewStock] = useState('');
  const [prices, setPrices] = useState({});
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const pricesTimeout = useRef(null);

  // Fetch watchlist from Firestore
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(
      collection(db, `users/${user.uid}/watchlist`),
      (snapshot) => {
        setStocks(snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })));
      },
      (err) => {
        console.error('Firestore watchlist error:', err);
        setError('Failed to load watchlist.');
      }
    );
    return () => unsub();
  }, [user]);

  // Debounced price fetching
  const fetchPrices = useCallback(async () => {
    setLoadingPrices(true);
    try {
      const updatedPrices = {};
      await Promise.all(
        stocks.map(async (stock) => {
          const price = await fetchStockPrice(stock.symbol);
          updatedPrices[stock.symbol] = price;
        })
      );
      setPrices(updatedPrices);
    } catch (err) {
      console.error('Error fetching prices:', err);
      setError('Failed to fetch stock prices.');
    } finally {
      setLoadingPrices(false);
    }
  }, [stocks]);

  useEffect(() => {
    if (pricesTimeout.current) clearTimeout(pricesTimeout.current);
    if (stocks.length > 0) {
      // Debounce by 300ms to avoid rapid API calls
      pricesTimeout.current = setTimeout(fetchPrices, 300);
      // Refresh prices every 60 seconds
      const interval = setInterval(fetchPrices, 60000);
      return () => {
        clearTimeout(pricesTimeout.current);
        clearInterval(interval);
      };
    } else {
      setPrices({});
    }
  }, [stocks, fetchPrices]);

  // Add new stock to watchlist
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
    } catch (err) {
      console.error('Error adding stock:', err);
      setError('Failed to add stock. Please try again.');
    }
  };

  // Remove stock from watchlist
  const removeStock = async (id) => {
    try {
      await deleteDoc(doc(db, `users/${user.uid}/watchlist`, id));
    } catch (err) {
      console.error('Error removing stock:', err);
      setError('Failed to remove stock. Please try again.');
    }
  };

  // Reset error on input change
  useEffect(() => {
    if (error && newStock) setError('');
  }, [newStock, error]);

  // Memoized price display
  const getPriceDisplay = (symbol) =>
    prices[symbol] !== undefined
      ? `₹${Number(prices[symbol]).toFixed(2)}`
      : '...';

  return (
    <div className="p-6 text-white max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 flex items-center justify-between">
        <span>📈 My Watchlist</span>
        {loadingPrices && (
          <span className="text-sm text-green-400 animate-pulse">Updating prices...</span>
        )}
      </h1>

      <form onSubmit={addStock} className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Add stock (e.g., AAPL)"
          value={newStock}
          onChange={(e) => setNewStock(e.target.value)}
          className="p-2 bg-gray-700 rounded w-full focus:outline-none focus:ring-2 focus:ring-green-400"
          aria-label="Add stock symbol"
          maxLength={10}
        />
        <button
          type="submit"
          className="bg-green-500 px-4 py-2 rounded hover:bg-green-600 transition"
          aria-label="Add stock to watchlist"
        >
          Add
        </button>
      </form>

      {error && (
        <div className="mb-4 text-red-500 text-sm font-semibold">{error}</div>
      )}

      {stocks.length === 0 ? (
        <p className="text-center text-gray-400 mt-8">
          Your watchlist is empty. Add some stocks to get started!
        </p>
      ) : (
        <ul className="space-y-2">
          {stocks.map((stock) => (
            <li
              key={stock.id}
              onClick={() => setSelectedSymbol(stock.symbol)}
              className="cursor-pointer bg-gray-800 p-3 flex justify-between items-center rounded hover:bg-gray-700 transition"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedSymbol(stock.symbol)}
              aria-label={`View details for ${stock.symbol}`}
            >
              <span className="flex items-center gap-2">
                <span className="font-semibold">{stock.symbol}</span>
                <span className="text-green-400">
                  {getPriceDisplay(stock.symbol)}
                </span>
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeStock(stock.id);
                }}
                className="text-red-400 hover:text-red-600 transition"
                aria-label={`Remove ${stock.symbol} from watchlist`}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.stopPropagation();
                    removeStock(stock.id);
                  }
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <StockDetailModal
        symbol={selectedSymbol}
        isOpen={!!selectedSymbol}
        onClose={() => setSelectedSymbol(null)}
        error={modalError}
        setError={setModalError}
      />
    </div>
  );
};

export default Watchlist;
