import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardHeader = () => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-gray-900/90 via-gray-800/80 to-gray-900/90 backdrop-blur-md shadow-lg px-4 py-3 rounded-b-2xl mb-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-4xl font-extrabold tracking-tight flex items-center gap-2 drop-shadow">
          📊 Dashboard
        </span>
        {user && (
          <span className="ml-4 text-lg text-gray-300 font-medium hidden sm:inline">
            Welcome, {user.displayName || user.email}
          </span>
        )}
      </div>
      <NavLink
        to="/portfolio"
        className="inline-flex items-center px-4 py-2 rounded-lg bg-gradient-to-r from-green-400 to-blue-500 text-white font-semibold shadow-lg hover:scale-105 hover:from-green-500 hover:to-blue-600 transition-all duration-200"
      >
        <span className="mr-2">View Portfolio</span> →
      </NavLink>
    </header>
  );
};

export default DashboardHeader;
