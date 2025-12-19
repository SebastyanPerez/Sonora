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

            // Refresh page to show new auth state (or could use a smarter session refresh)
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
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-6 mb-8">
                <Avatar className="h-24 w-24 border-2 border-primary/20">
                    <AvatarImage src={isEditing ? avatarUrl : user.user_metadata?.avatar_url} alt="Profile" />
                    <AvatarFallback className="text-2xl bg-primary/20 text-primary">
                        {initial}
                    </AvatarFallback>
                </Avatar>
                <div className="space-y-2 flex-1">
                    {isEditing ? (
                        <div className="max-w-md space-y-3">
                            <div>
                                <Label className="mb-2 block">Nombre de Usuario</Label>
                                <Input
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    className="bg-white/5 border-white/10"
                                />
                            </div>
                        </div>
                    ) : (
                        <h1 className="text-3xl font-bold text-white">
                            {user.user_metadata?.full_name || displayName || 'Usuario sin nombre'}
                        </h1>
                    )}

                    <p className="text-muted-foreground flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {user.email}
                    </p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="bg-white/5 border-white/10 text-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5 text-primary" />
                            Información Personal
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isEditing && (
                            <div className="space-y-4 pb-4 border-b border-white/10">
                                <div>
                                    <Label className="mb-2 block">Avatar URL</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            value={avatarUrl}
                                            onChange={(e) => setAvatarUrl(e.target.value)}
                                            className="bg-white/5 border-white/10"
                                            placeholder="https://..."
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() => setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`)}
                                            title="Generar aleatorio"
                                        >
                                            <div className="h-4 w-4">🎲</div>
                                        </Button>
                                    </div>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Usa una URL de imagen o genera un avatar aleatorio.
                                </p>
                            </div>
                        )}

                        <div className="flex justify-between py-2 border-b border-white/10">
                            <span className="text-muted-foreground">ID de Usuario</span>
                            <span className="font-mono text-xs">{user.id.slice(0, 8)}...</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-white/10">
                            <span className="text-muted-foreground flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                Miembro desde
                            </span>
                            <span>{joinDate}</span>
                        </div>

                        <div className="pt-4 flex gap-3">
                            {isEditing ? (
                                <>
                                    <Button
                                        className="flex-1 bg-primary hover:bg-primary/90"
                                        onClick={handleSave}
                                        disabled={loading}
                                    >
                                        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                                        Guardar
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => setIsEditing(false)}
                                        disabled={loading}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    variant="outline"
                                    className="w-full border-white/20 hover:bg-white/10 text-white hover:text-white"
                                    onClick={() => {
                                        setDisplayName(user.user_metadata?.full_name || '');
                                        setAvatarUrl(user.user_metadata?.avatar_url || '');
                                        setIsEditing(true);
                                    }}
                                >
                                    Editar Perfil
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/10 text-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ActivityStats className="w-5 h-5 text-primary" />
                            Tu Actividad
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Resumen de tu actividad en la plataforma
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                        <div className="bg-white/5 p-4 rounded-lg text-center">
                            <Heart className="w-6 h-6 text-red-400 mx-auto mb-2" />
                            <div className="text-2xl font-bold">--</div>
                            <div className="text-xs text-muted-foreground">Favoritos</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-lg text-center">
                            <Music className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                            <div className="text-2xl font-bold">--</div>
                            <div className="text-xs text-muted-foreground">Playlists</div>
                        </div>
                    </CardContent>
                </Card>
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
