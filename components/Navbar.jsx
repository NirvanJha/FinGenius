import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiUser, FiStar, FiHome } from 'react-icons/fi';

/**
 * Navbar for FinGenius app.
 */
const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Get user initials for avatar (if available)
  const getInitials = (nameOrEmail) => {
    if (!nameOrEmail) return '';
    const parts = nameOrEmail.split('@')[0].split(/[.\s_]/).filter(Boolean);
    return parts.map(p => p[0]?.toUpperCase()).join('').slice(0, 2) || 'U';
  };

  // Optional: Confirm before logout
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <header>
      <nav
        className="sticky top-0 z-50 bg-gradient-to-r from-gray-900/90 via-gray-800/80 to-gray-900/90
        backdrop-blur-md shadow-lg px-6 py-3 flex items-center justify-between border-b border-gray-700"
        aria-label="Main navigation"
      >
        {/* Logo / Brand */}
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            className="text-2xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-400 drop-shadow focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="Go to dashboard"
          >
            <FiHome className="inline mb-1 mr-1" /> FinGenius
          </Link>
        </div>

        {/* Nav Links */}
        <div className="flex items-center gap-2">
          <Link
            to="/watchlist"
            className="px-3 py-1 rounded-lg text-yellow-300 hover:bg-yellow-400/10 transition font-semibold flex items-center gap-1 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            aria-current={window.location.pathname === "/watchlist" ? "page" : undefined}
          >
            <FiStar /> Watchlist
          </Link>

          {user ? (
