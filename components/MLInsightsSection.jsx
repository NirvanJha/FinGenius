import React from "react";
import MLInsightsPanel from "./MLInsightsPanel";

const MLInsightsSection = () => (
  <section className="mb-10 animate-fade-in">
    <div className="bg-gradient-to-tr from-[#232526] to-[#414345] rounded-2xl shadow-lg p-6 backdrop-blur-md">
      <h2 className="text-xl font-bold mb-4 text-blue-300">🤖 ML Insights</h2>
      <MLInsightsPanel />
    </div>
  </section>
);

export default MLInsightsSection;
