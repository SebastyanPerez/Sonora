import React, { createContext, useContext, useEffect, useState } from 'react';

export type PlayerSkin = 'editorial' | 'vinyl' | 'poster';

export interface UiPreferences {
  lightMode: boolean;
  reducedMotion: boolean;
  notifications: {
    newReleases: boolean;
    weeklyDigest: boolean;
  };
  highQualityAudio: boolean;
  playerSkin: PlayerSkin;
}

const STORAGE_KEY = 'musicapp_ui_preferences';

function getInitialPreferences(): UiPreferences {
  const systemReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const defaults: UiPreferences = {
    lightMode: false,
    reducedMotion: systemReducedMotion,
    notifications: {
      newReleases: true,
      weeklyDigest: true,
    },
    highQualityAudio: true,
    playerSkin: 'editorial',
  };

  if (typeof window === 'undefined') return defaults;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return defaults;
    const parsed = JSON.parse(saved);
    return {
      ...defaults,
      ...parsed,
      notifications: {
        ...defaults.notifications,
        ...(parsed.notifications || {}),
      },
    };
  } catch {
    return defaults;
  }
}

interface UiPreferencesContextValue {
  preferences: UiPreferences;
  isEffectiveReducedMotion: boolean;
  updatePreference: <K extends keyof UiPreferences>(key: K, value: UiPreferences[K]) => void;
  updateNotification: (key: keyof UiPreferences['notifications'], value: boolean) => void;
}

const UiPreferencesContext = createContext<UiPreferencesContextValue | undefined>(undefined);

export function UiPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<UiPreferences>(getInitialPreferences);
  const [osReducedMotion, setOsReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const isEffectiveReducedMotion = preferences.reducedMotion || osReducedMotion;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors
    }

    const root = document.documentElement;
    if (preferences.lightMode) {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }

    root.setAttribute('data-reduced-motion', isEffectiveReducedMotion ? 'true' : 'false');
  }, [preferences, isEffectiveReducedMotion]);

  const updatePreference = <K extends keyof UiPreferences>(key: K, value: UiPreferences[K]) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateNotification = (key: keyof UiPreferences['notifications'], value: boolean) => {
    setPreferences((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value,
      },
    }));
  };

  return React.createElement(
    UiPreferencesContext.Provider,
    {
      value: {
        preferences,
        isEffectiveReducedMotion,
        updatePreference,
        updateNotification,
      },
    },
    children
  );
}

export function useLocalPreferences() {
  const ctx = useContext(UiPreferencesContext);
  if (!ctx) {
    throw new Error('useLocalPreferences must be used within UiPreferencesProvider');
  }
  return ctx;
}
