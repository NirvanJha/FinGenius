import React from "react";
import LiveTicker from "./LiveTicker";

const TickerGrid = ({ tickers }) => {
  return (
    <section className="mb-10 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {tickers.map((ticker) => (
          <div
            key={ticker.symbol}
            className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-lg p-5 flex flex-col items-center hover:shadow-2xl hover:scale-[1.03] transition-all duration-200"
          >
            <LiveTicker symbol={ticker.symbol} source={ticker.source} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default TickerGrid;
