import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { sanitizeText } from '../utils/formatters';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadProfile = useCallback(async (userId) => {
    if (!supabase || !userId) {
      setProfile(null);
      return null;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      setProfile(data);
      return data;
    }
    return null;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      const currentUser = data?.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        loadProfile(currentUser.id).finally(() => {
          if (isMounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        loadProfile(nextUser.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      isMounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadProfile]);

  const register = useCallback(async ({ username, fullName, email, phone, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: {
          message:
            'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file to enable live registration.',
        },
      };
    }

    const cleanUsername = sanitizeText(username).toLowerCase();
    const cleanFullName = sanitizeText(fullName);
    const cleanEmail = sanitizeText(email).toLowerCase();
    const cleanPhone = sanitizeText(phone);

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          username: cleanUsername,
          full_name: cleanFullName,
          phone: cleanPhone,
        },
      },
    });

    if (error) return { error };

    if (data?.user && data?.session) {
      await loadProfile(data.user.id);
    }
    return { data, error: null };
  }, [loadProfile]);

  const login = useCallback(async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: {
          message:
            'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file to enable live login.',
        },
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitizeText(email).toLowerCase(),
      password,
    });

    if (error) return { error };

    if (data?.user) {
      await loadProfile(data.user.id);
    }
    return { data, error: null };
  }, [loadProfile]);

  const logout = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: {
          message:
            'Supabase is not configured yet. Configure .env to send password reset emails.',
        },
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(
      sanitizeText(email).toLowerCase(),
      {
        redirectTo: `${window.location.origin}/account`,
      }
    );
    return { error };
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!isSupabaseConfigured || !supabase || !user) {
        return {
          error: { message: 'Please sign in with a configured Supabase account to save your profile.' },
        };
      }

      const payload = {
        full_name: sanitizeText(updates.full_name),
        phone: sanitizeText(updates.phone),
        default_address: sanitizeText(updates.default_address),
        default_landmark: sanitizeText(updates.default_landmark),
      };

      const { data, error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', user.id)
        .select()
        .single();

      if (!error && data) {
        setProfile(data);
      }
      return { data, error };
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        isSupabaseConfigured,
        register,
        login,
        logout,
        resetPassword,
        updateProfile,
        refreshProfile: () => (user ? loadProfile(user.id) : Promise.resolve(null)),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

