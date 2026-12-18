import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getSupabase } from './supabase';

const guestKey = 'concierge.guest';

export const LoginRegController = {
  async login(email: string, password: string) {
    const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  },
  async register(email: string, password: string) {
    const { data, error } = await getSupabase().auth.signUp({ email: email.trim(), password });
    if (error) throw error;
    return Boolean(data.session);
  },
};

type Auth = {
  owner: string | null;
  ready: boolean;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [guest, setGuest] = useState(false);
  const [guestReady, setGuestReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(guestKey).then((value) => {
      if (active) setGuest(value === 'true');
    }).catch(() => undefined).finally(() => {
      if (active) setGuestReady(true);
    });
    const { data } = getSupabase().auth.onAuthStateChange((event, current) => {
      setSession(current);
      setSessionReady(true);
      if (event === 'SIGNED_IN' && current) {
        setGuest(false);
        void AsyncStorage.removeItem(guestKey).catch(() => undefined);
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const owner = session?.user.id ?? (guest ? 'guest' : null);
  const continueAsGuest = async () => {
    await AsyncStorage.setItem(guestKey, 'true');
    setGuest(true);
  };
  const signOut = async () => {
    await AsyncStorage.removeItem(guestKey);
    setGuest(false);
    if (session) {
      const { error } = await getSupabase().auth.signOut({ scope: 'local' });
      if (error) throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ owner, ready: guestReady && sessionReady, continueAsGuest, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('AuthProvider is required');
  return auth;
}
