import { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';

const STORAGE_KEY = 'pixelforge_nexus_auth';
const AuthContext = createContext(null);

const loadStoredAuth = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_error) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(loadStoredAuth);

  const saveState = (state) => {
    setAuthState(state);
    if (state) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const login = async (email, password) => {
    const payload = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    });

    const nextState = {
      accessToken: payload.accessToken,
      csrfToken: payload.csrfToken,
      user: payload.user
    };

    saveState(nextState);
    return nextState;
  };

  const logout = () => {
    saveState(null);
  };

  const authorizedRequest = async (path, options = {}) => {
    if (!authState?.accessToken) {
      throw new Error('Session expired. Please log in again.');
    }

    try {
      return await apiRequest(path, {
        ...options,
        token: authState.accessToken,
        csrfToken: authState.csrfToken
      });
    } catch (error) {
      if (error.message.toLowerCase().includes('invalid or expired token') || error.message.toLowerCase().includes('authentication')) {
        logout();
      }
      throw error;
    }
  };

  const value = useMemo(() => ({
    authState,
    user: authState?.user || null,
    isAuthenticated: Boolean(authState?.accessToken),
    login,
    logout,
    authorizedRequest
  }), [authState]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
