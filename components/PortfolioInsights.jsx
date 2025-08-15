import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { FaArrowUp, FaArrowDown, FaRupeeSign } from "react-icons/fa";

const COLORS = ["#22c55e", "#ef4444", "#3b82f6", "#fbbf24", "#a78bfa", "#f472b6"];

const PortfolioInsights = ({ data, loading }) => {
  // Memoize calculations for performance
  const {
    totalInvested,
    chartData,
    totalCurrent,
    totalProfit,
    profitPercent,
  } = useMemo(() => {
    const totalInvested = data?.reduce(
      (sum, stock) =>
        sum +
        Math.max(0, (stock.buyPrice ?? stock.avgPrice ?? 0) * Math.max(0, stock.quantity)),
      0
    );
    const chartData = data?.map((stock) => ({
      name: stock.symbol,
      value: Math.max(0, (stock.buyPrice ?? stock.avgPrice ?? 0) * Math.max(0, stock.quantity)),
    })) || [];
    const totalCurrent = data?.reduce(
      (sum, stock) =>
        sum +
        Math.max(0, (stock.currentPrice ?? stock.buyPrice ?? stock.avgPrice ?? 0) * Math.max(0, stock.quantity)),
      0
    );
    const totalProfit = totalCurrent - totalInvested;
    const profitPercent = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;
    return { totalInvested, chartData, totalCurrent, totalProfit, profitPercent };
  }, [data]);

  if (loading) {
    return (
      <Card className="p-8 mt-8 bg-gradient-to-br from-gray-800/80 to-gray-900/90 rounded-2xl shadow-xl text-center text-gray-400">
        Loading portfolio data...
      </Card>
    );
  }

  if (!data || data.length === 0)
    return (
      <Card className="p-8 mt-8 bg-gradient-to-br from-gray-800/80 to-gray-900/90 rounded-2xl shadow-xl text-center text-gray-400">
        No portfolio data available.
      </Card>
    );

  return (
    <Card className="p-8 mt-8 bg-gradient-to-br from-gray-800/80 to-gray-900/90 rounded-2xl shadow-2xl border-0 backdrop-blur-md bg-opacity-80 animate-fade-in">
      <h3 className="text-2xl font-bold mb-6 flex items-center gap-2 text-indigo-300">
        <FaRupeeSign className="text-green-400" /> Portfolio Insights
      </h3>
      <div className="grid md:grid-cols-2 gap-8 items-center">
        {/* Stats */}
        <div className="space-y-3" aria-label="Portfolio statistics">
          <div className="flex items-center gap-2 text-lg">
            <span className="font-semibold text-gray-300">Invested:</span>
            <span className="text-white font-bold" aria-label={`Invested amount: ₹${totalInvested.toFixed(2)}`}>
              ₹{totalInvested.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-lg">
            <span className="font-semibold text-gray-300">Current Value:</span>
            <span className="text-blue-400 font-bold" aria-label={`Current value: ₹${totalCurrent.toFixed(2)}`}>
              ₹{totalCurrent.toFixed(2)}
            </span>
          </div>
          <div
            className={`flex items-center gap-2 text-lg font-semibold ${
              totalProfit >= 0 ? "text-green-400" : "text-red-400"
            }`}
            aria-label={`Profit or loss: ₹${totalProfit.toFixed(2)}, ${profitPercent.toFixed(2)} percent`}
          >
            <span>
              {totalProfit >= 0 ? <FaArrowUp /> : <FaArrowDown />}
            </span>
            <span>P/L: ₹{totalProfit.toFixed(2)}</span>
            <span className="ml-2 text-xs bg-black/30 px-2 py-0.5 rounded">
              {profitPercent >= 0 ? "+" : ""}
              {profitPercent.toFixed(2)}%
            </span>
          </div>
        </div>
        {/* Pie Chart */}
        <div className="w-full h-56 flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart aria-label="Portfolio allocation pie chart">
              <Pie
                dataKey="value"
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name }) => name}
                isAnimationActive={true}
                animationDuration={900}
              >
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#22223b",
                  border: "none",
                  borderRadius: "10px",
                  color: "#fff",
                  fontSize: "14px"
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
};

PortfolioInsights.propTypes = {
  data: PropTypes.array,
  loading: PropTypes.bool,
};

export default PortfolioInsights;
