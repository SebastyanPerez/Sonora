import { useState, useEffect } from 'react';

interface Preferences {
    lightMode: boolean;
    reducedMotion: boolean;
    notifications: {
        newReleases: boolean;
        weeklyDigest: boolean;
    };
    highQualityAudio: boolean;
}

const DEFAULT_PREFERENCES: Preferences = {
    lightMode: false,
    reducedMotion: false,
    notifications: {
        newReleases: true,
        weeklyDigest: true,
    },
    highQualityAudio: true,
};

export function useLocalPreferences() {
    const [preferences, setPreferences] = useState<Preferences>(() => {
        if (typeof window === 'undefined') return DEFAULT_PREFERENCES;

        try {
            const saved = window.localStorage.getItem('musicapp_ui_preferences');
            return saved ? JSON.parse(saved) : DEFAULT_PREFERENCES;
        } catch (error) {
            console.error('Error reading preferences:', error);
            return DEFAULT_PREFERENCES;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem('musicapp_ui_preferences', JSON.stringify(preferences));

            // Apply Light Mode: Default app is dark.
            // If lightMode is true -> Remove 'dark' class (if present) or add 'light' theme.
            // Since we previously used 'dark' class for dark mode, we'll invert it:
            // lightMode = true -> remove 'dark'
            // lightMode = false -> add 'dark' (default state)

            if (preferences.lightMode) {
                document.documentElement.classList.remove('dark');
                document.documentElement.classList.add('light'); // Optional, depending on CSS
            } else {
                document.documentElement.classList.add('dark');
                document.documentElement.classList.remove('light');
            }
        } catch (error) {
            console.error('Error saving preferences:', error);
        }
    }, [preferences]);

    const updatePreference = (key: keyof Preferences, value: any) => {
        setPreferences(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const updateNotification = (key: keyof Preferences['notifications'], value: boolean) => {
        setPreferences(prev => ({
            ...prev,
            notifications: {
                ...prev.notifications,
                [key]: value
            }
        }));
    };

    return {
        preferences,
        updatePreference,
        updateNotification
    };
}
