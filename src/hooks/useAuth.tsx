import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { dropSession, readToken, saveSession } from '../api/http';
import { meApi, signInApi } from '../api/ticketsApi';
import { UserDto } from '../types';

interface AuthCtx {
  token: string | null;
  user: UserDto | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<UserDto>;
  signOut: () => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readToken());
  const [user, setUser] = useState<UserDto | null>(() => {
    const raw = localStorage.getItem('sd_user_data');
    if (!raw) return null;
    try { return JSON.parse(raw) as UserDto; } catch { return null; }
  });
  const [loading, setLoading] = useState<boolean>(() => Boolean(readToken()));

  useEffect(() => {
    if (!readToken()) { setLoading(false); return; }
    meApi()
      .then((profile) => {
        setUser(profile);
        localStorage.setItem('sd_user_data', JSON.stringify(profile));
      })
      .catch(() => { dropSession(); setToken(null); setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<UserDto> => {
    const auth = await signInApi(email, password);
    saveSession(auth.accessToken, JSON.stringify(auth.user));
    setToken(auth.accessToken);
    setUser(auth.user);
    const fresh = await meApi();
    setUser(fresh);
    localStorage.setItem('sd_user_data', JSON.stringify(fresh));
    return fresh;
  }, []);

  const signOut = useCallback(() => {
    dropSession();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
