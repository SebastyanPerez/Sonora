import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Settings, Moon, Bell, Volume2, Shield } from 'lucide-react';
import { Button } from './ui/button';

export function PreferencesView() {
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
                                <Label className="text-base text-white">Modo Oscuro</Label>
                                <p className="text-sm text-muted-foreground">
                                    Usar tema oscuro en la interfaz
                                </p>
                            </div>
                            <Switch checked={true} onCheckedChange={() => { }} />
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base text-white">Animaciones Reducidas</Label>
                                <p className="text-sm text-muted-foreground">
                                    Desactivar animaciones complejas
                                </p>
                            </div>
                            <Switch checked={false} onCheckedChange={() => { }} />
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
                            <Switch checked={true} onCheckedChange={() => { }} />
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base text-white">Recomendaciones Semanales</Label>
                                <p className="text-sm text-muted-foreground">
                                    Recibir playlist personalizada cada semana
                                </p>
                            </div>
                            <Switch checked={true} onCheckedChange={() => { }} />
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
                            <Switch checked={true} onCheckedChange={() => { }} />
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
                        <Button variant="destructive" className="w-full sm:w-auto">
                            Eliminar Cuenta
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
