import React, { useEffect, useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  FaArrowUp,
  FaArrowDown,
  FaRupeeSign,
  FaTrophy,
  FaSkull,
} from "react-icons/fa";
import { getPortfolio } from "@/utils/firebase";

ChartJS.register(ArcElement, Tooltip, Legend);

const fetchLivePrice = async (symbol) => {
  try {
    const res = await fetch(`http://localhost:4000/api/price/${symbol}`);
    const data = await res.json();
    return data.price || 0;
  } catch (err) {
    console.error("Live price fetch error:", err);
    return 0;
  }
};

const PortfolioInsights = () => {
  const [summary, setSummary] = useState({
    totalInvested: 0,
    currentValue: 0,
    profit: 0,
    profitPercent: 0,
    data: [],
    topPerformer: null,
    worstPerformer: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const calculate = async () => {
      setLoading(true);
      setError("");

      try {
        const portfolio = await getPortfolio();
        let totalInvested = 0;
        let currentValue = 0;
        const performance = [];

        const chartData = await Promise.all(
          (portfolio || []).map(async (stock) => {
            const price = await fetchLivePrice(stock.symbol);
            const qty = Math.max(stock.quantity || 0, 0);
            const invested = (stock.buyPrice || 0) * qty;
            const current = price * qty;
            const gain = current - invested;

            totalInvested += invested;
            currentValue += current;

            performance.push({
              symbol: stock.symbol,
              gain,
              gainPercent: invested > 0 ? (gain / invested) * 100 : 0,
            });

            return {
              label: stock.symbol,
              value: current,
            };
          })
        );

        performance.sort((a, b) => b.gainPercent - a.gainPercent);

        const profit = currentValue - totalInvested;
        const profitPercent = totalInvested > 0 ? ((profit / totalInvested) * 100).toFixed(2) : 0;

        setSummary({
          totalInvested: totalInvested.toFixed(2),
          currentValue: currentValue.toFixed(2),
          profit: profit.toFixed(2),
          profitPercent,
          data: chartData,
          topPerformer: performance[0],
          worstPerformer: performance[performance.length - 1],
        });
      } catch (err) {
        console.error("PortfolioInsights error:", err);
        setError("Failed to fetch portfolio data.");
      } finally {
        setLoading(false);
      }
    };

    calculate();
  }, []);

  const chart = useMemo(
    () => ({
      labels: summary.data.map((d) => d.label),
      datasets: [
        {
          data: summary.data.map((d) => d.value),
          backgroundColor: [
            "#4ade80",
            "#60a5fa",
            "#f472b6",
            "#facc15",
            "#34d399",
            "#a78bfa",
          ],
          borderWidth: 1,
        },
      ],
    }),
    [summary.data]
  );

  return (
    <Card className="p-8 max-w-4xl mx-auto mt-10 shadow-xl rounded-2xl bg-gradient-to-br from-gray-800/80 to-gray-900/90 backdrop-blur-md border-0 animate-fade-in transition-transform duration-300 hover:scale-[1.01]">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-indigo-300">
        <FaRupeeSign className="text-green-400" /> Portfolio Insights
      </h2>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-56">
          <div className="animate-spin h-10 w-10 text-blue-400 mb-2 border-4 border-blue-400 border-t-transparent rounded-full" />
          <span className="text-gray-400">Fetching live portfolio data...</span>
        </div>
      ) : error ? (
        <div className="text-center text-red-400 py-8">{error}</div>
      ) : summary.data.length === 0 ? (
        <div className="text-center text-gray-400 py-8">
          No portfolio data. Add holdings to see insights.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-8">
            <div className="flex flex-col">
              <span className="text-gray-400">Total Invested</span>
              <span className="text-emerald-400 font-semibold">₹{summary.totalInvested}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-gray-400">Current Value</span>
              <span className="text-blue-400 font-semibold">₹{summary.currentValue}</span>
            </div>
            <div className="flex flex-col col-span-2 sm:col-span-1">
              <span className="text-gray-400">Profit / Loss</span>
              <span
                className={`font-semibold flex items-center gap-2 ${
                  summary.profit >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {summary.profit >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                ₹{summary.profit} ({summary.profitPercent}%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8 text-sm text-gray-300">
            {summary.topPerformer && (
              <div className="bg-gray-800/50 p-4 rounded-xl shadow">
                <span className="text-xs text-green-400 uppercase">Top Performer</span>
                <div className="text-lg font-bold mt-1 flex items-center gap-2 text-white">
                  <FaTrophy className="text-yellow-400" />
                  {summary.topPerformer.symbol} (+{summary.topPerformer.gainPercent.toFixed(2)}%)
                </div>
              </div>
            )}
            {summary.worstPerformer && (
              <div className="bg-gray-800/50 p-4 rounded-xl shadow">
                <span className="text-xs text-red-400 uppercase">Worst Performer</span>
                <div className="text-lg font-bold mt-1 flex items-center gap-2 text-white">
                  <FaSkull className="text-red-400" />
                  {summary.worstPerformer.symbol} ({summary.worstPerformer.gainPercent.toFixed(2)}%)
                </div>
              </div>
            )}
          </div>

          <div className="w-full flex justify-center">
            <div className="w-[300px] sm:w-[380px] aspect-square">
              <Doughnut
                data={chart}
                options={{
                  plugins: {
                    legend: {
                      labels: { color: "#fff", font: { size: 14 } },
                    },
                    tooltip: {
                      backgroundColor: "#1f2937",
                      titleColor: "#fff",
                      bodyColor: "#fff",
                      borderColor: "#6366f1",
                      borderWidth: 1,
                    },
                  },
                  cutout: "70%",
                  responsive: true,
                  maintainAspectRatio: false,
                }}
              />
            </div>
          </div>
        </>
      )}
    </Card>
  );
};

export default PortfolioInsights;
