import React from "react";
import StockSearch from "./StockSearch";
import Watchlist from "./Watchlist";

const SearchWatchlistPanel = () => {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10 animate-fade-in">
      <div className="bg-gradient-to-tr from-[#232526] to-[#414345] rounded-2xl shadow-lg p-6 backdrop-blur-md">
        <h2 className="text-xl font-bold mb-4 text-green-300">🔍 Stock Search</h2>
        <StockSearch />
      </div>
      <div className="bg-gradient-to-tr from-[#232526] to-[#414345] rounded-2xl shadow-lg p-6 backdrop-blur-md">
        <h2 className="text-xl font-bold mb-4 text-yellow-300">⭐ Watchlist</h2>
        <Watchlist />
      </div>
    </section>
  );
};

export default SearchWatchlistPanel;
