/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/auth.service';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [initialSession] = useState(() => {
    const token = authService.getStoredToken();
    const user = authService.getStoredUser();
    return { token, user: token && user ? user : null };
  });
  const [user, setUser] = useState(initialSession.user);
  const [loading, setLoading] = useState(Boolean(initialSession.token && initialSession.user));

  useEffect(() => {
    if (!initialSession.token || !initialSession.user) {
      return;
    }

    authService
      .getCurrentUser()
      .then(setUser)
      .catch(() => authService.logout())
      .finally(() => setLoading(false));
  }, [initialSession.token, initialSession.user]);

  const register = async values => {
    const data = await authService.register(values);
    setUser(data.user);
    return data;
  };
  const login = async values => {
    const data = await authService.login(values);
    setUser(data.user);
    return data;
  };
  const loginWithGoogle = async credential => {
    const data = await authService.loginWithGoogle(credential);
    setUser(data.user);
    return data;
  };
  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, register, login, loginWithGoogle, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
