import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    try {
      await register(email, password);
      alert('Registered successfully ✅');
      setEmail('');
      setPassword('');
      // Redirect to login or dashboard
      navigate('/login');
    } catch (err) {
      setError('Registration failed ❌: ' + (err?.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  // Reset error on input change
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setError('');
  };
  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setError('');
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
      <form
        className="bg-gray-800 p-8 rounded shadow-md w-full max-w-sm"
        onSubmit={handleRegister}
        autoComplete="off"
      >
        <h2 className="text-2xl font-bold mb-4 text-center">Register</h2>
        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
        <input
          type="email"
          placeholder="Email"
          className="w-full p-2 mb-3 bg-gray-700 rounded"
          value={email}
          onChange={handleEmailChange}
          autoFocus
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full p-2 mb-3 bg-gray-700 rounded"
          value={password}
          onChange={handlePasswordChange}
        />
        <button
          type="submit"
          className={`w-full py-2 rounded ${loading ? 'bg-blue-300' : 'bg-blue-500 hover:bg-blue-600'}`}
          disabled={loading}
        >
          {loading ? 'Registering...' : 'Register'}
        </button>
        <div className="text-center mt-3 text-sm">
          Already have an account?{' '}
          <span
            className="text-blue-400 hover:underline cursor-pointer"
            onClick={() => navigate('/login')}
          >
            Login
          </span>
        </div>
      </form>
    </div>
  );
};

export default Register;
