import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

export function LoginModal({ children }: { children?: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { signIn, signUp, triggerBreach } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

    useEffect(() => {
        if (!isOpen) {
            setError(null);
            setEmail('');
            setPassword('');
        }
    }, [isOpen]);

    useEffect(() => {
        setError(null);
    }, [activeTab]);

    const handleOpenChange = (open: boolean) => {
        setIsOpen(open);
    };

    const validateForm = () => {
        if (!email || !password) {
            setError('System Error: All fields required');
            return false;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('System Error: Invalid frequency (email)');
            return false;
        }
        if (password.length < 6) {
            setError('Security Alert: Password too short');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        setError(null);

        try {
            if (activeTab === 'login') {
                await signIn(email, password);
            } else {
                await signUp(email, password);
            }
            // Trigger Global Reality Breach Animation
            triggerBreach(true);
            setIsOpen(false);
        } catch (err: any) {
            setError(err.message || 'Connection Refused');
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            {children ? (
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen(true);
                    }}
                >
                    {children}
                </div>
            ) : (
                <DialogTrigger asChild>
                    <Button variant="ghost">Initialize Session</Button>
                </DialogTrigger>
            )}

            <DialogContent className="max-w-md w-full p-0 overflow-hidden border-2 border-prowler-pink/50 glass-panel-prowler shadow-[0_0_50px_rgba(217,70,239,0.2)]">
                {/* Scanline Overlay */}
                <div className="absolute inset-0 pointer-events-none z-0 scanline opacity-20" />

                <div className="relative z-10 p-8 space-y-6">
                    <DialogHeader className="space-y-4">
                        <div className="mx-auto w-32 h-32 relative mb-2 group">
                            <div className="absolute inset-0 bg-prowler-pink/20 blur-2xl rounded-full animate-pulse" />

                            {/* SVG Prowler Mask */}
                            <svg
                                viewBox="0 0 100 100"
                                className="w-full h-full drop-shadow-[0_0_15px_rgba(217,70,239,0.5)] animate-glitch-intense relative z-10"
                            >
                                <defs>
                                    <linearGradient id="prowlerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#2e1065" />
                                        <stop offset="100%" stopColor="#000000" />
                                    </linearGradient>
                                    <filter id="glow">
                                        <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                                        <feMerge>
                                            <feMergeNode in="coloredBlur" />
                                            <feMergeNode in="SourceGraphic" />
                                        </feMerge>
                                    </filter>
                                </defs>

                                {/* Background Shapes (The Hood/Cowl) */}
                                <path
                                    d="M50 10 L85 25 L80 80 L50 95 L20 80 L15 25 Z"
                                    fill="url(#prowlerGradient)"
                                    stroke="#d946ef"
                                    strokeWidth="1"
                                    className="opacity-90"
                                />

                                {/* The Mask Face */}
                                <path
                                    d="M30 35 L70 35 L65 75 L50 85 L35 75 Z"
                                    fill="#1a1a1a"
                                    stroke="#581c87"
                                    strokeWidth="2"
                                />

                                {/* Glowing Eyes (The Signature) */}
                                <g filter="url(#glow)">
                                    {/* Left Eye */}
                                    <path
                                        d="M35 45 L48 50 L45 55 L32 50 Z"
                                        fill="#d946ef"
                                        className="animate-pulse"
                                    />
                                    {/* Right Eye */}
                                    <path
                                        d="M65 45 L52 50 L55 55 L68 50 Z"
                                        fill="#d946ef"
                                        className="animate-pulse"
                                    />
                                </g>

                                {/* Tech Markings */}
                                <path d="M50 35 L50 45" stroke="#d946ef" strokeWidth="1" opacity="0.5" />
                                <path d="M30 35 L20 25" stroke="#d946ef" strokeWidth="2" opacity="0.8" />
                                <path d="M70 35 L80 25" stroke="#d946ef" strokeWidth="2" opacity="0.8" />
                            </svg>
                        </div>
                        <DialogTitle className="text-center text-3xl font-black text-white uppercase tracking-tighter italic glow-text-prowler">
                            Identity Verification
                        </DialogTitle>
                        <DialogDescription className="text-center text-prowler-pink font-bold uppercase tracking-widest text-xs">
                            {activeTab === 'login' ? 'Authenticate Credentials' : 'New User Registration'}
                        </DialogDescription>
                    </DialogHeader>

                    <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as 'login' | 'register')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 bg-black/40 border border-purple-500/30 p-1">
                            <TabsTrigger
                                value="login"
                                className="data-[state=active]:bg-prowler-pink data-[state=active]:text-white font-bold uppercase tracking-wide text-xs transition-all duration-300"
                            >
                                Login
                            </TabsTrigger>
                            <TabsTrigger
                                value="register"
                                className="data-[state=active]:bg-purple-600 data-[state=active]:text-white font-bold uppercase tracking-wide text-xs transition-all duration-300"
                            >
                                Register
                            </TabsTrigger>
                        </TabsList>

                        <form onSubmit={handleSubmit} className="space-y-5 py-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-white uppercase tracking-wider">
                                    User_ID (Email)
                                </label>
                                <div className="relative group">
                                    <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-prowler-pink rounded-lg blur opacity-20 group-hover:opacity-75 transition duration-500" />
                                    <Input
                                        type="email"
                                        placeholder=">> Enter Email..."
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="relative bg-black/60 border-purple-500/50 text-white placeholder:text-zinc-600 focus:border-prowler-pink focus:ring-1 focus:ring-prowler-pink font-mono"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-white uppercase tracking-wider">
                                    Access_Key (Password)
                                </label>
                                <div className="relative group">
                                    <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-prowler-pink rounded-lg blur opacity-20 group-hover:opacity-75 transition duration-500" />
                                    <Input
                                        type="password"
                                        placeholder=">> Enter Password..."
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="relative bg-black/60 border-purple-500/50 text-white placeholder:text-zinc-600 focus:border-prowler-pink focus:ring-1 focus:ring-prowler-pink font-mono"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/50 p-3 rounded text-xs font-bold text-red-500 uppercase tracking-wide flex items-center gap-2 animate-pulse">
                                    <span className="text-lg">⚠️</span> {error}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full bg-prowler-pink hover:bg-purple-600 text-white font-black uppercase tracking-[0.2em] py-6 text-lg relative overflow-hidden group transition-all duration-300 transform hover:scale-[1.02] border border-white/20 shadow-[0_0_20px_rgba(217,70,239,0.4)] hover:shadow-[0_0_30px_rgba(217,70,239,0.6)] clipped-corner"
                                disabled={loading}
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    {loading ? 'Processing...' : (activeTab === 'login' ? '>> INITIALIZE <<' : '>> CREATE ID <<')}
                                </span>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                            </Button>
                        </form>
                    </Tabs>
                </div>
            </DialogContent>
        </Dialog>
    );
}
