import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { authService } from '../services/authService.js';
import { tokenStore } from '../services/tokenStore.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [token, setToken] = useState(() => tokenStore.get());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!tokenStore.get());

  // Latest location, read by the unauthorized listener without re-subscribing.
  const locationRef = useRef(location);
  locationRef.current = location;
  // While restoring the session or logging out, a 401 is expected and must not redirect.
  const quietRef = useRef(false);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    setUser(null);
  }, []);

  // Restore the session after a page refresh.
  useEffect(() => {
    if (!tokenStore.get()) return undefined;
    let cancelled = false;
    quietRef.current = true;
    authService
      .me()
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        if (!cancelled) clearSession();
      })
      .finally(() => {
        quietRef.current = false;
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  // Any 401 on an authenticated request → drop the session and go to the login page.
  useEffect(() => {
    function onUnauthorized() {
      if (quietRef.current || !tokenStore.get()) return;
      clearSession();
      toast.info(errorMessage({ code: 'UNAUTHENTICATED' }));
      const { pathname, search } = locationRef.current;
      navigate('/connexion', { replace: true, state: { from: pathname + search } });
    }
    window.addEventListener('oliveconnect:unauthorized', onUnauthorized);
    return () => window.removeEventListener('oliveconnect:unauthorized', onUnauthorized);
  }, [clearSession, navigate, toast]);

  const login = useCallback(async (email, motDePasse) => {
    tokenStore.clear(); // never send a stale token along with credentials
    const session = await authService.login(email, motDePasse);
    tokenStore.set(session.token);
    setToken(session.token);
    setUser(session.utilisateur);
    return session.utilisateur;
  }, []);

  const logout = useCallback(async () => {
    quietRef.current = true;
    try {
      await authService.logout();
    } catch {
      // The session may already be invalid server-side; we leave anyway.
    } finally {
      quietRef.current = false;
    }
    clearSession();
    navigate('/connexion', { replace: true });
  }, [clearSession, navigate]);

  const hasRole = useCallback(
    (...roles) => !!user && (roles.length === 0 || roles.flat().includes(user.role)),
    [user]
  );

  const value = useMemo(
    () => ({ user, token, loading, login, logout, hasRole }),
    [user, token, loading, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** @returns {{ user, token, loading, login(email, pwd), logout(), hasRole(...roles) }} */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
