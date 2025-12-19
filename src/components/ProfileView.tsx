import { useAuth } from '../contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { User, Mail, Calendar, Music, Heart } from 'lucide-react';

export function ProfileView() {
    const { user } = useAuth();

    if (!user) return null;

    const initial = user.email ? user.email[0].toUpperCase() : 'U';
    const joinDate = new Date(user.created_at || Date.now()).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-6 mb-8">
                <Avatar className="h-24 w-24 border-2 border-primary/20">
                    <AvatarImage src={user.user_metadata?.avatar_url} alt="Profile" />
                    <AvatarFallback className="text-2xl bg-primary/20 text-primary">
                        {initial}
                    </AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Mi Perfil</h1>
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
                        <div className="pt-4">
                            <Button variant="outline" className="w-full border-white/20 hover:bg-white/10 text-white hover:text-white">
                                Editar Perfil
                            </Button>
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
                            <div className="text-2xl font-bold">12</div>
                            <div className="text-xs text-muted-foreground">Favoritos</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-lg text-center">
                            <Music className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                            <div className="text-2xl font-bold">5</div>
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
