import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { musicApi } from '../api/client';

interface UserPreferences {
    favorite_genres: string[];
    onboarding_completed: boolean;
}

interface AuthContextType {
    user: User | null;
    session: Session | null;
    preferences: UserPreferences | null;
    isLoading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
    updatePreferences: (genres: string[]) => Promise<void>;
    isBreaching: boolean;
    triggerBreach: (state: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [preferences, setPreferences] = useState<UserPreferences | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isBreaching, setIsBreaching] = useState(false);

    useEffect(() => {
        // 1. Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user && session.access_token) {
                fetchPreferences(session.access_token);
            } else {
                setIsLoading(false);
            }
        });

        // 2. Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user && session.access_token) {
                fetchPreferences(session.access_token);
            } else {
                setPreferences(null);
                setIsLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchPreferences = async (token: string) => {
        try {
            const data = await musicApi.getPreferences(token);

            if (data) {
                setPreferences(data);
            } else {
                // No preferences found (first login before onboarding)
                setPreferences({ favorite_genres: [], onboarding_completed: false });
            }
        } catch (error) {
            console.error('Error in fetchPreferences:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const signOut = async () => {
        try {
            await supabase.auth.signOut();
        } catch (error) {
            console.error('Error signing out:', error);
        } finally {
            // Manually clear state to ensure UI updates immediately
            setPreferences(null);
            setSession(null);
            setUser(null);
        }
    };

    const updatePreferences = async (genres: string[]) => {
        if (!user || !session?.access_token) return;

        const updates = {
            user_id: user.id,
            favorite_genres: genres,
            onboarding_completed: true,
        };

        try {
            await musicApi.updatePreferences(session.access_token, updates);

            // Update local state
            setPreferences({
                favorite_genres: genres,
                onboarding_completed: true
            });
        } catch (error) {
            console.error('Error updating preferences:', error);
            throw error;
        }
    };

    const signIn = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
    };

    const signUp = async (email: string, password: string) => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}` }
            }
        });
        if (error) throw error;
    };

    const triggerBreach = (state: boolean) => {
        setIsBreaching(state);
    };

    return (
        <AuthContext.Provider value={{
            session,
            user,
            preferences,
            isLoading,
            signIn,
            signUp,
            signOut,
            updatePreferences,
            isBreaching,
            triggerBreach
        }}>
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
