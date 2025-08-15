import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { auth } from '../firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

const AuthContext = createContext();

/**
 * Provides authentication context for the app.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true); // For initial auth check
  const [actionLoading, setActionLoading] = useState(false); // For login/register/logout actions
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async (email, password) => {
    setActionLoading(true);
    setError(null);
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      setUser(res.user);
      return res.user;
    } catch (err) {
      setError(err.message || "Login failed.");
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const register = async (email, password) => {
    setActionLoading(true);
    setError(null);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      setUser(res.user);
      return res.user;
    } catch (err) {
      setError(err.message || "Registration failed.");
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const logout = async () => {
    setActionLoading(true);
    setError(null);
    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      setError(err.message || "Logout failed.");
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Memoize context value for performance
  const value = useMemo(
    () => ({
      user,
      loading: authLoading || actionLoading,
      authLoading,
      actionLoading,
      error,
      login,
      register,
      logout,
    }),
    [user, authLoading, actionLoading, error]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Custom hook to access authentication context.
 */
export const useAuth = () => useContext(AuthContext);
