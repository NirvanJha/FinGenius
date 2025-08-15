import React from 'react';
import DashboardHeader from '../components/DashboardHeader';
import TickerGrid from '../components/TickerGrid';
import SearchWatchlistPanel from '../components/SearchWatchlistPanel';
import MLInsightsSection from '../components/MLInsightsSection';
import PortfolioPanel from '../components/PortfolioPanel';

const defaultHoldings = [
  { symbol: 'RELIANCE.BSE', quantity: 10, avgPrice: 2500 },
  { symbol: 'TCS.BSE', quantity: 5, avgPrice: 3500 },
  { symbol: 'AAPL', quantity: 2, avgPrice: 180 },
];

const tickers = [
  { symbol: "RELIANCE.BSE", source: "fyers" },
  { symbol: "TCS.BSE", source: "fyers" },
  { symbol: "AAPL", source: "alpaca" },
  { symbol: "TSLA", source: "alpaca" },
];

const Dashboard = ({ holdings = defaultHoldings }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-[#0f2027] to-gray-800 p-4 sm:p-6 text-white font-inter">
      <DashboardHeader />
      <TickerGrid tickers={tickers} />
      <SearchWatchlistPanel />
      <MLInsightsSection />
      <PortfolioPanel data={holdings} />
    </div>
  );
};

export default Dashboard;
