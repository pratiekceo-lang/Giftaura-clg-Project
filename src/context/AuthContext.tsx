import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { authService, Profile, SignUpParams, SignInParams } from '../services/authService';

export type PostAuthRedirect = 'checkout' | 'buy-now' | 'account' | null;

interface SignUpResult {
  user: User | null;
  session: Session | null;
  needsEmailConfirmation: boolean;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  isLoading: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register' | 'forgot';
  postAuthRedirect: PostAuthRedirect;
  openAuthModal: (
    mode?: 'login' | 'register' | 'forgot',
    options?: { redirectTo?: PostAuthRedirect }
  ) => void;
  closeAuthModal: () => void;
  clearPostAuthRedirect: () => void;
  signUp: (params: SignUpParams) => Promise<SignUpResult>;
  signIn: (params: SignInParams) => Promise<{ user: User | null; session: Session | null; profile: Profile | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<Pick<Profile, 'full_name' | 'phone' | 'avatar_url'>>) => Promise<Profile | null>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [postAuthRedirect, setPostAuthRedirect] = useState<PostAuthRedirect>(null);

  const syncUserProfile = async (authUser: User): Promise<Profile | null> => {
    try {
      const synced = await authService.syncProfileFromUser(authUser);
      if (synced) {
        setProfile(synced);
        return synced;
      }
      return null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    // 1. Initial session load
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await syncUserProfile(session.user);
      }
      setIsLoading(false);
    });

    // 2. Auth state subscription
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);

      if (newSession?.user) {
        await syncUserProfile(newSession.user);
      } else {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const openAuthModal = (
    mode: 'login' | 'register' | 'forgot' = 'login',
    options?: { redirectTo?: PostAuthRedirect }
  ) => {
    setAuthModalMode(mode);
    if (options && options.redirectTo !== undefined) {
      setPostAuthRedirect(options.redirectTo);
    }
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const clearPostAuthRedirect = () => {
    setPostAuthRedirect(null);
  };

  const signUp = async (params: SignUpParams): Promise<SignUpResult> => {
    setIsLoading(true);
    try {
      const result = await authService.signUp(params);
      if (result.session && result.user) {
        setSession(result.session);
        setUser(result.user);
        await syncUserProfile(result.user);
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (params: SignInParams) => {
    setIsLoading(true);
    try {
      const result = await authService.signIn(params);
      let resolvedProfile: Profile | null = null;
      if (result.session && result.user) {
        setSession(result.session);
        setUser(result.user);
        resolvedProfile = await syncUserProfile(result.user);
      }
      return { user: result.user, session: result.session, profile: resolvedProfile };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      await authService.signOut();
      setUser(null);
      setProfile(null);
      setSession(null);
      setPostAuthRedirect(null);
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    await authService.resetPassword(email);
  };

  const updateProfile = async (
    updates: Partial<Pick<Profile, 'full_name' | 'phone' | 'avatar_url'>>
  ): Promise<Profile | null> => {
    if (!user) return null;
    const updated = await authService.updateProfile(user.id, updates);
    setProfile(updated);
    return updated;
  };

  const refreshProfile = async () => {
    if (user) {
      await syncUserProfile(user);
    }
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        isLoading,
        isAdmin,
        isAuthModalOpen,
        authModalMode,
        postAuthRedirect,
        openAuthModal,
        closeAuthModal,
        clearPostAuthRedirect,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
