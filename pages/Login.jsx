import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../utils/firebase'; // ✅ Ensure path is correct!

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 🔐 Redirect if already logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate('/dashboard');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  // 🧠 Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // No need to navigate here — useEffect above handles it
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white font-inter">
      <div className="bg-gradient-to-br from-[#2c3e50]/60 to-[#000000]/50 backdrop-blur-xl shadow-2xl rounded-2xl p-10 w-full max-w-md border border-gray-700 animate-fade-in">
        <h1 className="text-4xl font-bold text-center mb-6 tracking-tight drop-shadow-lg">🔐 Login to FinGenius</h1>
        <p className="text-center text-gray-400 mb-8 text-sm">Enter your credentials to access your dashboard.</p>

        {error && (
          <div className="bg-red-500/80 text-white text-sm px-4 py-2 rounded mb-4 shadow-md text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 rounded-xl bg-gray-800/80 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl bg-gray-800/80 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="submit"
            className={`w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 ${
              loading
                ? 'bg-green-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-400 to-blue-500 hover:scale-[1.02] shadow-md hover:shadow-lg'
            }`}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-sm text-center text-gray-400">
          Don’t have an account?{' '}
          <span
            onClick={() => navigate('/register')}
            className="text-blue-400 hover:underline cursor-pointer"
          >
            Register here
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
