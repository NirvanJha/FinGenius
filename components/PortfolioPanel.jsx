import React from "react";
import PortfolioTracker from "./PortfolioTracker";
import PortfolioInsights from "./PortfolioInsights";

const PortfolioPanel = ({ data }) => (
  <section className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
    <div className="bg-gradient-to-tr from-[#232526] to-[#414345] rounded-2xl shadow-lg p-6 backdrop-blur-md">
      <h2 className="text-xl font-bold mb-4 text-pink-300">📈 Portfolio Tracker</h2>
      <PortfolioTracker />
    </div>
    <div className="bg-gradient-to-tr from-[#232526] to-[#414345] rounded-2xl shadow-lg p-6 backdrop-blur-md">
      <h2 className="text-xl font-bold mb-4 text-indigo-300">💡 Portfolio Insights</h2>
      <PortfolioInsights data={data} />
    </div>
  </section>
);

export default PortfolioPanel;
