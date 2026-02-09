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
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8 relative">
            {/* Background Aura */}
            <div className="absolute top-20 left-10 w-[300px] h-[300px] bg-purple-900/10 blur-[80px] rounded-full pointer-events-none" />

            <div className="flex flex-col md:flex-row items-center md:items-start gap-4 mb-8 relative z-10">
                <div className="p-4 bg-black/50 border border-purple-500/30 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                    <Settings className="w-8 h-8 text-prowler-pink animate-spin-slow" />
                </div>
                <div className="text-center md:text-left">
                    <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter glow-text-prowler">
                        SYSTEM_CONFIG
                    </h1>
                    <p className="text-purple-300 font-mono text-sm">
                        {">>"} CUSTOMIZE_USER_INTERFACE_PARAMETERS
                    </p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
                {/* Visual Settings */}
                <div className="card-prowler p-6 flex flex-col h-full">
                    <div className="flex items-center gap-3 border-b border-purple-500/20 pb-4 mb-6">
                        <Moon className="w-5 h-5 text-purple-400" />
                        <h3 className="font-bold text-white uppercase tracking-wider">Visual_Output</h3>
                    </div>

                    <div className="space-y-6 flex-1">
                        <div className="flex items-center justify-between group">
                            <div className="space-y-1">
                                <Label className="text-base text-white font-mono group-hover:text-prowler-pink transition-colors">Light_Mode</Label>
                                <p className="text-xs text-zinc-400">Enable high-contrast light theme overlay</p>
                            </div>
                            <Switch
                                checked={preferences.lightMode}
                                onCheckedChange={(v: boolean) => updatePreference('lightMode', v)}
                                className="data-[state=checked]:bg-prowler-pink"
                            />
                        </div>
                        <div className="flex items-center justify-between group">
                            <div className="space-y-1">
                                <Label className="text-base text-white font-mono group-hover:text-prowler-pink transition-colors">Reduced_Motion</Label>
                                <p className="text-xs text-zinc-400">Disable complex neural rendering effects</p>
                            </div>
                            <Switch
                                checked={preferences.reducedMotion}
                                onCheckedChange={(v) => updatePreference('reducedMotion', v)}
                                className="data-[state=checked]:bg-prowler-pink"
                            />
                        </div>
                    </div>
                </div>

                {/* Notification Feed */}
                <div className="card-prowler p-6 flex flex-col h-full">
                    <div className="flex items-center gap-3 border-b border-purple-500/20 pb-4 mb-6">
                        <Bell className="w-5 h-5 text-yellow-400" />
                        <h3 className="font-bold text-white uppercase tracking-wider">Data_Feed</h3>
                    </div>

                    <div className="space-y-6 flex-1">
                        <div className="flex items-center justify-between group">
                            <div className="space-y-1">
                                <Label className="text-base text-white font-mono group-hover:text-yellow-400 transition-colors">New_Releases</Label>
                                <p className="text-xs text-zinc-400">Sync new artist data to local feed</p>
                            </div>
                            <Switch
                                checked={preferences.notifications.newReleases}
                                onCheckedChange={(v) => updateNotification('newReleases', v)}
                                className="data-[state=checked]:bg-yellow-500"
                            />
                        </div>
                        <div className="flex items-center justify-between group">
                            <div className="space-y-1">
                                <Label className="text-base text-white font-mono group-hover:text-yellow-400 transition-colors">Weekly_Digest</Label>
                                <p className="text-xs text-zinc-400">Receive algorithmic playlist generation</p>
                            </div>
                            <Switch
                                checked={preferences.notifications.weeklyDigest}
                                onCheckedChange={(v) => updateNotification('weeklyDigest', v)}
                                className="data-[state=checked]:bg-yellow-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Audio Processing */}
                <div className="card-prowler p-6 flex flex-col h-full">
                    <div className="flex items-center gap-3 border-b border-purple-500/20 pb-4 mb-6">
                        <Volume2 className="w-5 h-5 text-green-400" />
                        <h3 className="font-bold text-white uppercase tracking-wider">Audio_Processing</h3>
                    </div>

                    <div className="space-y-6 flex-1">
                        <div className="flex items-center justify-between group">
                            <div className="space-y-1">
                                <Label className="text-base text-white font-mono group-hover:text-green-400 transition-colors">Hi-Res_Audio</Label>
                                <p className="text-xs text-zinc-400">Enable lossless audio stream decoding</p>
                            </div>
                            <Switch
                                checked={preferences.highQualityAudio}
                                onCheckedChange={(v) => updatePreference('highQualityAudio', v)}
                                className="data-[state=checked]:bg-green-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="card-prowler p-6 flex flex-col h-full border-red-500/30">
                    <div className="flex items-center gap-3 border-b border-red-500/20 pb-4 mb-6">
                        <Shield className="w-5 h-5 text-red-500" />
                        <h3 className="font-bold text-white uppercase tracking-wider text-red-500">Security_Protocol</h3>
                    </div>
                    <div className="flex-1 flex items-center">
                        <div className="w-full space-y-4">
                            <p className="text-xs text-red-400/70 font-mono text-center mb-4">
                                WARNING: THIS ACTION WILL TERMINATE ACTIVE SESSION TOKEN.
                            </p>
                            <Button
                                variant="destructive"
                                className="w-full bg-red-900/20 border border-red-500/50 hover:bg-red-500 hover:text-white text-red-500 transition-all uppercase font-black tracking-widest h-12 skew-x-[-10deg]"
                                onClick={() => {
                                    if (confirm('¿Estás seguro? Se cerrará tu sesión.')) {
                                        signOut();
                                    }
                                }}
                            >
                                <span className="skew-x-[10deg]">TERMINATE_SESSION_GLOBAL</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
