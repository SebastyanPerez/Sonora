import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Settings, Moon, Bell, Volume2, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { useLocalPreferences } from '../hooks/useLocalPreferences';
import { useAuth } from '../contexts/AuthContext';

export function PreferencesView() {
    const { preferences, updatePreference, updateNotification } = useLocalPreferences();
    const { signOut } = useAuth();

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-primary/20 rounded-full">
                    <Settings className="w-8 h-8 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Preferencias</h1>
                    <p className="text-muted-foreground">
                        Personaliza tu experiencia en MusicApp
                    </p>
                </div>
            </div>

            <div className="grid gap-6">
                {/* Apariencia */}
                <Card className="bg-white/5 border-white/10 text-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Moon className="w-5 h-5 text-blue-400" />
                            Apariencia
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Ajusta cómo se ve la aplicación
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base text-white">Modo Claro</Label>
                                <p className="text-sm text-muted-foreground">
                                    Usar tema claro en la interfaz
                                </p>
                            </div>
                            <Switch
                                checked={preferences.lightMode}
                                onCheckedChange={(v: boolean) => updatePreference('lightMode', v)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base text-white">Animaciones Reducidas</Label>
                                <p className="text-sm text-muted-foreground">
                                    Desactivar animaciones complejas
                                </p>
                            </div>
                            <Switch
                                checked={preferences.reducedMotion}
                                onCheckedChange={(v) => updatePreference('reducedMotion', v)}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Notificaciones */}
                <Card className="bg-white/5 border-white/10 text-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bell className="w-5 h-5 text-yellow-400" />
                            Notificaciones
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base text-white">Nuevos Lanzamientos</Label>
                                <p className="text-sm text-muted-foreground">
                                    Notificarme sobre nueva música de artistas que sigo
                                </p>
                            </div>
                            <Switch
                                checked={preferences.notifications.newReleases}
                                onCheckedChange={(v) => updateNotification('newReleases', v)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base text-white">Recomendaciones Semanales</Label>
                                <p className="text-sm text-muted-foreground">
                                    Recibir playlist personalizada cada semana
                                </p>
                            </div>
                            <Switch
                                checked={preferences.notifications.weeklyDigest}
                                onCheckedChange={(v) => updateNotification('weeklyDigest', v)}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Audio */}
                <Card className="bg-white/5 border-white/10 text-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Volume2 className="w-5 h-5 text-green-400" />
                            Audio
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base text-white">Alta Calidad</Label>
                                <p className="text-sm text-muted-foreground">
                                    Reproducir música en la mejor calidad disponible
                                </p>
                            </div>
                            <Switch
                                checked={preferences.highQualityAudio}
                                onCheckedChange={(v) => updatePreference('highQualityAudio', v)}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Privacidad - Boton de peligro */}
                <Card className="bg-white/5 border-white/10 text-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-red-400" />
                            Zona de Peligro
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button
                            variant="destructive"
                            className="w-full sm:w-auto"
                            onClick={() => {
                                if (confirm('¿Estás seguro? Se cerrará tu sesión.')) {
                                    signOut();
                                }
                            }}
                        >
                            Cerrar Sesión Globalmente
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
