import { createContext, useState, useEffect, useContext, useRef } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [wedding, setWedding] = useState(null);
  const [role,    setRole]    = useState(null);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user);
      await loadWedding();
    } catch {
      setUser(null); setWedding(null); setRole(null);
    } finally {
      setLoading(false);
    }
  };

  const loadWedding = async () => {
    try {
      const { data } = await api.get('/wedding');
      setWedding(data.data.wedding);
      setRole(data.data.role || 'owner');
    } catch (err) {
      if (err.response?.status === 403) setRole(null);
      setWedding(null);
    }
  };

  // login: OTP verify ke baad user object directly pass karo
  const login = async (email, password, userData = null) => {
    if (userData) {
      // OTP verified — userData directly set karo
      setUser(userData);
      await loadWedding();
      return;
    }
    // Legacy (agar kabhi direct use ho)
    const { data } = await api.post('/auth/login/send-otp', { email, password });
    return data;
  };

  const register = async (formData) => {
    const { data } = await api.post('/auth/register/send-otp', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  };

  const completeRegistration = async (userData) => {
    setUser(userData);
    await loadWedding();
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    setUser(null); setWedding(null); setRole(null);
    window.location.href = '/login';
  };

  const updateWeddingState = (w) => setWedding(w);
  const updateUserState    = (u) => setUser(prev => ({ ...prev, ...u }));

  return (
    <AuthContext.Provider value={{
      user, wedding, role, loading,
      login, register, logout,
      completeRegistration,
      updateWeddingState, updateUserState,
      isOwner: role === 'owner',
      isGuest: role === 'guest',
      refreshWedding: loadWedding,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
