import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ApiError,
  ApiPreferences,
  ApiUser,
  ApiUserStats,
  authApi,
  musicApi,
} from '../api/client';

const TOKEN_STORAGE_KEY = 'musicapp_access_token';

function safeReadToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function safeWriteToken(token: string) {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore restricted storage environments
  }
}

function safeClearToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore restricted storage environments
  }
}

export interface AppSession {
  access_token: string;
}

interface AuthContextType {
  user: ApiUser | null;
  session: AppSession | null;
  preferences: ApiPreferences | null;
  stats: ApiUserStats;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updatePreferences: (genres: string[]) => Promise<void>;
  updateUserProfile: (data: {
    full_name?: string;
    bio?: string;
    avatar_url?: string;
    banner_url?: string;
  }) => Promise<void>;
  uploadUserMedia: (field: 'avatar' | 'banner', file: File) => Promise<string | null>;
  refreshUserStats: () => Promise<void>;
  isBreaching: boolean;
  triggerBreach: (state: boolean) => void;
}

const DEFAULT_STATS: ApiUserStats = {
  liked_tracks: 0,
  playlists: 0,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AppSession | null>(null);
  const [user, setUser] = useState<ApiUser | null>(null);
  const [preferences, setPreferences] = useState<ApiPreferences | null>(null);
  const [stats, setStats] = useState<ApiUserStats>(DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [isBreaching, setIsBreaching] = useState(false);

  useEffect(() => {
    const savedToken = safeReadToken();
    if (!savedToken) {
      setIsLoading(false);
      return;
    }

    authApi
      .me(savedToken)
      .then((res) => {
        const activeToken = res.access_token || savedToken;
        setSession({ access_token: activeToken });
        setUser(res.user);
        setPreferences(res.preferences);
        setStats(res.stats || DEFAULT_STATS);
        if (res.access_token) {
          safeWriteToken(res.access_token);
        }
      })
      .catch((err) => {
        // Solo invalidar token si el servidor confirmó 401/404 (no si el backend se está reiniciando)
        if (err instanceof ApiError && (err.status === 401 || err.status === 404)) {
          safeClearToken();
        }
        setSession(null);
        setUser(null);
        setPreferences(null);
        setStats(DEFAULT_STATS);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const applyAuthResponse = (res: {
    access_token: string;
    user: ApiUser;
    preferences: ApiPreferences;
    stats?: ApiUserStats;
  }) => {
    safeWriteToken(res.access_token);
    setSession({ access_token: res.access_token });
    setUser(res.user);
    setPreferences(res.preferences);
    setStats(res.stats || DEFAULT_STATS);
  };

  const signIn = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    applyAuthResponse(res);
  };

  const signUp = async (email: string, password: string) => {
    const res = await authApi.register(email, password);
    applyAuthResponse(res);
  };

  const signOut = async () => {
    safeClearToken();
    setPreferences(null);
    setSession(null);
    setUser(null);
    setStats(DEFAULT_STATS);
  };

  const updatePreferences = async (genres: string[]) => {
    if (!user || !session?.access_token) return;

    const updated = await musicApi.updatePreferences(session.access_token, {
      favorite_genres: genres,
      onboarding_completed: true,
    });

    setPreferences({
      user_id: user.id,
      favorite_genres: updated.favorite_genres,
      onboarding_completed: updated.onboarding_completed,
    });
  };

  const updateUserProfile = async (payload: {
    full_name?: string;
    bio?: string;
    avatar_url?: string;
    banner_url?: string;
  }) => {
    if (!session?.access_token) return;
    const res = await authApi.updateProfile(session.access_token, payload);
    setUser(res.user);
  };

  const uploadUserMedia = async (
    field: 'avatar' | 'banner',
    file: File
  ): Promise<string | null> => {
    if (!session?.access_token) return null;
    const res = await authApi.uploadMedia(session.access_token, field, file);
    setUser(res.user);
    return res.url;
  };

  const refreshUserStats = async () => {
    if (!session?.access_token) return;
    try {
      const res = await authApi.me(session.access_token);
      setStats(res.stats || DEFAULT_STATS);
    } catch {
      // Ignorar errores transitorios
    }
  };

  const triggerBreach = (state: boolean) => {
    setIsBreaching(state);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        preferences,
        stats,
        isLoading,
        signIn,
        signUp,
        signOut,
        updatePreferences,
        updateUserProfile,
        uploadUserMedia,
        refreshUserStats,
        isBreaching,
        triggerBreach,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
