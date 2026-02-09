import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { User, Mail, Calendar, Music, Heart, Loader2, Save, X } from 'lucide-react';

export function ProfileView() {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    // Form state
    const [displayName, setDisplayName] = useState(user?.user_metadata?.full_name || user?.user_metadata?.name || '');
    const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url || '');

    if (!user) return null;

    const initial = user.email ? user.email[0].toUpperCase() : 'U';
    const joinDate = new Date(user.created_at || Date.now()).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const handleSave = async () => {
        setLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({
                data: {
                    full_name: displayName,
                    avatar_url: avatarUrl
                }
            });

            if (error) throw error;
            window.location.reload();
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Error al actualizar perfil');
        } finally {
            setLoading(false);
            setIsEditing(false);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-12 relative">
            {/* Background effects */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-900/10 blur-[100px] rounded-full pointer-events-none" />

            {/* Header / Identity Section */}
            <div className="flex flex-col md:flex-row items-center md:items-start gap-10">

                {/* Holographic Avatar Container */}
                <div className="relative group">
                    {/* Rotating Rings */}
                    <div className="absolute -inset-4 border border-purple-500/30 rounded-full animate-spin-slow w-[160px] h-[160px] md:w-[192px] md:h-[192px]" />
                    <div className="absolute -inset-4 border-2 border-transparent border-t-prowler-pink/50 rounded-full animate-spin-slow w-[160px] h-[160px] md:w-[192px] md:h-[192px]" style={{ animationDirection: 'reverse', animationDuration: '12s' }} />

                    <Avatar className="h-32 w-32 md:h-40 md:w-40 border-4 border-black shadow-[0_0_30px_rgba(168,85,247,0.5)] z-10 relative">
                        <AvatarImage src={isEditing ? avatarUrl : user.user_metadata?.avatar_url} alt="Profile" className="object-cover" />
                        <AvatarFallback className="text-4xl bg-black text-prowler-pink font-black border border-purple-500/50">
                            {initial}
                        </AvatarFallback>
                    </Avatar>

                    {/* Glitch Identity Tag */}
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur border border-prowler-pink px-4 py-1 skew-x-[-10deg]">
                        <span className="text-xs font-mono text-prowler-pink font-bold skew-x-[10deg] tracking-widest">
                            STATUS: ACTIVE
                        </span>
                    </div>
                </div>

                {/* User Details */}
                <div className="flex-1 space-y-4 text-center md:text-left pt-4">
                    {isEditing ? (
                        <div className="space-y-4 max-w-md mx-auto md:mx-0 anim-enter">
                            <div>
                                <Label className="text-prowler-pink font-mono text-xs mb-1 block">{">>"} SET_USERNAME</Label>
                                <Input
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    className="input-prowler h-12 text-lg"
                                    placeholder="Enter alias..."
                                />
                            </div>
                        </div>
                    ) : (
                        <div>
                            <h1 className="text-4xl md:text-6xl font-black text-white italic tracking-tighter uppercase glow-text-prowler animate-glitch-subtle mb-2">
                                {user.user_metadata?.full_name || displayName || 'UNKNOWN_USER'}
                            </h1>
                            <div className="flex items-center justify-center md:justify-start gap-3 mt-2">
                                <span className="bg-purple-900/40 text-purple-300 px-3 py-1 rounded text-xs font-mono border border-purple-500/30">
                                    ID: {user.id.slice(0, 8)}
                                </span>
                                <span className="text-zinc-500 text-sm font-bold tracking-widest uppercase">
                                    // SYSTEM_V2.0
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Data Grid */}
            <div className="grid gap-8 md:grid-cols-2">

                {/* Personal Data Card */}
                <div className="card-prowler p-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-purple-500/20 pb-4">
                        <h3 className="text-xl font-black italic uppercase text-white flex items-center gap-2">
                            <User className="w-5 h-5 text-prowler-pink" />
                            User_Protocol
                        </h3>
                        <div className="flex gap-1">
                            <div className="w-2 h-2 bg-prowler-pink rounded-full animate-pulse" />
                            <div className="w-2 h-2 bg-purple-600 rounded-full" />
                            <div className="w-2 h-2 bg-purple-900 rounded-full" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        {isEditing && (
                            <div className="space-y-4 pb-4 border-b border-purple-500/20 animate-in fade-in slide-in-from-left-4">
                                <div>
                                    <Label className="text-prowler-pink font-mono text-xs mb-1 block">{">>"} AVATAR_SOURCE_URL</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            value={avatarUrl}
                                            onChange={(e) => setAvatarUrl(e.target.value)}
                                            className="input-prowler font-mono text-xs"
                                            placeholder="https://..."
                                        />
                                        <Button
                                            type="button"
                                            className="bg-purple-900 border border-purple-500 text-white hover:bg-purple-800"
                                            onClick={() => setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`)}
                                            title="Randomize"
                                        >
                                            🎲
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="space-y-3 font-mono text-sm">
                            <div className="flex justify-between items-center bg-black/40 p-3 border-l-2 border-purple-500">
                                <span className="text-zinc-500">EMAIL_ADDRESS</span>
                                <span className="text-white">{user.email}</span>
                            </div>
                            <div className="flex justify-between items-center bg-black/40 p-3 border-l-2 border-prowler-pink">
                                <span className="text-zinc-500">INIT_DATE</span>
                                <span className="text-white">{joinDate}</span>
                            </div>
                        </div>

                        <div className="pt-4 flex gap-4">
                            {isEditing ? (
                                <>
                                    <Button
                                        className="btn-prowler-action flex-1 h-12"
                                        onClick={handleSave}
                                        disabled={loading}
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                                        SAVE_CHANGES
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        className="border border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 h-12 px-6"
                                        onClick={() => setIsEditing(false)}
                                        disabled={loading}
                                    >
                                        CANCEL
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    variant="ghost"
                                    className="w-full border border-purple-500/30 hover:bg-purple-500/10 text-prowler-pink hover:text-white transition-all duration-300 font-mono text-xs tracking-widest h-12 uppercase group relative overflow-hidden"
                                    onClick={() => {
                                        setDisplayName(user.user_metadata?.full_name || '');
                                        setAvatarUrl(user.user_metadata?.avatar_url || '');
                                        setIsEditing(true);
                                    }}
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-2 group-hover:gap-4 transition-all">
                                        [ MODIFY_PROFILE_DATA ]
                                    </span>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Statistics Card */}
                <div className="card-prowler p-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-purple-500/20 pb-4">
                        <h3 className="text-xl font-black italic uppercase text-white flex items-center gap-2">
                            <ActivityStats className="w-5 h-5 text-prowler-pink" />
                            Neural_Activity
                        </h3>
                        <div className="text-xs font-mono text-zinc-500 animate-pulse">
                            Scanning...
                        </div>
                    </div>

                    <CardContent className="grid grid-cols-2 gap-4 p-0">
                        <div className="bg-black/40 border border-purple-500/10 p-6 flex flex-col items-center justify-center gap-2 group hover:border-prowler-pink/50 transition-colors">
                            <Heart className="w-8 h-8 text-zinc-600 group-hover:text-red-500 transition-colors duration-300" />
                            <div className="text-3xl font-black text-white">0</div>
                            <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Liked_Tracks</div>
                        </div>
                        <div className="bg-black/40 border border-purple-500/10 p-6 flex flex-col items-center justify-center gap-2 group hover:border-prowler-pink/50 transition-colors">
                            <Music className="w-8 h-8 text-zinc-600 group-hover:text-prowler-pink transition-colors duration-300" />
                            <div className="text-3xl font-black text-white">0</div>
                            <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Playlists</div>
                        </div>
                    </CardContent>

                    <div className="bg-purple-900/10 p-4 border border-purple-500/20 text-center">
                        <p className="text-xs text-purple-300 font-mono">
                            {">>"} SYSTEM RECALIBRATION IN PROGRESS {"<<"}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ActivityStats({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
    );
}
