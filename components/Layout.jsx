import React from "react";
import Navbar from "./Navbar";

/**
 * Main layout wrapper for the app.
 * @param {object} props
 * @param {React.ReactNode} props.children - Page content
 * @param {string} [props.brand] - Brand name for footer
 * @param {boolean} [props.showDecor] - Show decorative blurred shapes
 */
const Layout = ({
  children,
  brand = "YourBrand",
  showDecor = true,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-[#0f2027] to-gray-800 text-white font-inter relative">
      {/* Decorative blurred background shapes */}
      {showDecor && (
        <>
          <div className="absolute top-0 left-0 w-96 h-96 bg-purple-700 opacity-30 rounded-full blur-3xl -z-10 animate-pulse-slow" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600 opacity-20 rounded-full blur-3xl -z-10 animate-pulse-slow" />
        </>
      )}

      <header>
        <Navbar />
      </header>

      <main
        className="flex justify-center items-start pt-8 pb-12 px-2 min-h-[80vh] transition-all duration-300"
        role="main"
        aria-label="Main content"
      >
        <div className="w-full max-w-5xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-3xl shadow-2xl p-8
                        backdrop-blur-md bg-opacity-70 border border-gray-700 animate-fade-in">
          {children}
        </div>
      </main>

      <footer className="text-center text-gray-500 text-xs py-4">
        &copy; {new Date().getFullYear()} {brand}. All rights reserved.
      </footer>
    </div>
  );
};

export default Layout;
