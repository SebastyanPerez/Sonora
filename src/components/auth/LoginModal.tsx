import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Loader2, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { cn } from '../ui/utils';

export function LoginModal({ children }: { children?: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const { signIn, signUp } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

    // Reset state when closing or switching tabs
    useEffect(() => {
        if (!isOpen) {
            setError(null);
            setEmail('');
            setPassword('');
            setShowPassword(false);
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
            setError('Por favor, completa todos los campos');
            return false;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('Por favor, ingresa un correo electrónico válido');
            return false;
        }
        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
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
            setIsOpen(false);
        } catch (err: any) {
            setError(err.message || 'Error al procesar la solicitud');
        } finally {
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
                    className="inline-block cursor-pointer transition-transform hover:scale-105 active:scale-95"
                >
                    {children}
                </div>
            ) : (
                <DialogTrigger asChild>
                    <Button variant="ghost" className="hover:text-primary transition-colors">Iniciar Sesión</Button>
                </DialogTrigger>
            )}
            <DialogContent
                overlayClassName="bg-black/90 backdrop-blur-3xl"
                style={{
                    position: 'fixed',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                }}
                className="w-[calc(100%-2.5rem)] sm:max-w-[500px] bg-[#050505]/40 border-white/10 text-white shadow-[0_0_100px_rgba(139,92,246,0.3)] p-0 overflow-hidden rounded-[3rem] animate-in fade-in zoom-in-95 duration-500 backdrop-blur-3xl"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-fuchsia-500/5 to-pink-500/5 pointer-events-none" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-fuchsia-500/20 to-transparent blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none animate-pulse" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-purple-500/20 to-transparent blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none animate-pulse" />

                <div className="p-10 relative">
                    <DialogHeader className="mb-12 space-y-4">
                        <DialogTitle className="text-center text-5xl sm:text-6xl font-black tracking-tightest">
                            <span className="bg-gradient-to-b from-white via-white/90 to-white/40 text-transparent bg-clip-text drop-shadow-[0_10px_20px_rgba(255,255,255,0.2)]">
                                MusicaApp
                            </span>
                        </DialogTitle>
                        <DialogDescription className="text-center text-sm sm:text-base text-gray-400 font-medium tracking-wide uppercase px-4 opacity-70">
                            The music experience you deserve.
                        </DialogDescription>
                    </DialogHeader>

                    <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as 'login' | 'register')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 bg-white/5 border border-white/5 p-1.5 h-16 mb-12 rounded-2xl">
                            <TabsTrigger value="login" className="rounded-xl text-sm font-bold tracking-wider uppercase data-[state=active]:bg-white data-[state=active]:text-black transition-all duration-300">
                                Login
                            </TabsTrigger>
                            <TabsTrigger value="register" className="rounded-xl text-sm font-bold tracking-wider uppercase data-[state=active]:bg-white data-[state=active]:text-black transition-all duration-300">
                                Join
                            </TabsTrigger>
                        </TabsList>

                        <form onSubmit={handleSubmit} className="space-y-5 relative">
                            <div className="space-y-4">
                                <div className="space-y-1.5 group">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-400">
                                        Correo Electrónico
                                    </label>
                                    <div className="relative group/input">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-fuchsia-500/20 border border-purple-500/30 shadow-lg shadow-purple-500/20 group-focus-within/input:from-purple-500/30 group-focus-within/input:to-fuchsia-500/30 group-focus-within/input:border-purple-400/50 group-focus-within/input:shadow-purple-400/40 transition-all duration-300 z-10 pointer-events-none">
                                            <Mail className="h-5 w-5 text-purple-300 group-focus-within/input:text-purple-200 transition-colors" />
                                        </div>
                                        <Input
                                            type="email"
                                            placeholder="EMAIL ADDRESS"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="h-14 pl-20 bg-white/[0.03] border border-white/10 focus:border-purple-500/50 focus:ring-0 focus:shadow-[0_0_20px_rgba(168,85,247,0.15)] rounded-xl transition-all duration-300 placeholder:text-gray-600 text-sm font-medium tracking-[0.1em] shadow-inner"
                                            required
                                        />
                                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-px bg-white/20 group-focus-within/input:w-full transition-all duration-500" />
                                    </div>
                                </div>

                                <div className="space-y-1.5 group">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-400">
                                        Contraseña
                                    </label>
                                    <div className="relative group/input">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-fuchsia-500/20 border border-purple-500/30 shadow-lg shadow-purple-500/20 group-focus-within/input:from-purple-500/30 group-focus-within/input:to-fuchsia-500/30 group-focus-within/input:border-purple-400/50 group-focus-within/input:shadow-purple-400/40 transition-all duration-300 z-10 pointer-events-none">
                                            <Lock className="h-5 w-5 text-purple-300 group-focus-within/input:text-purple-200 transition-colors" />
                                        </div>
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="PASSWORD"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="h-14 pl-20 pr-12 bg-white/[0.03] border border-white/10 focus:border-purple-500/50 focus:ring-0 focus:shadow-[0_0_20px_rgba(168,85,247,0.15)] rounded-xl transition-all duration-300 placeholder:text-gray-600 text-sm font-medium tracking-[0.1em] shadow-inner"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-400/60 hover:text-purple-300 hover:bg-purple-500/10 rounded-lg transition-all duration-200 p-2 z-20"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-px bg-white/20 group-focus-within/input:w-full transition-all duration-500" />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl flex items-center gap-2 animate-in fade-in zoom-in duration-200">
                                    <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-red-400" />
                                    {error}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full h-16 text-sm font-black tracking-[0.2em] uppercase rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-600 bg-size-200 bg-pos-0 hover:bg-pos-100 text-white shadow-[0_10px_40px_rgba(168,85,247,0.4)] hover:shadow-[0_15px_50px_rgba(168,85,247,0.6)] transition-all duration-500 active:scale-[0.98] border border-purple-400/30"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        PROCESSING
                                    </>
                                ) : (
                                    activeTab === 'login' ? 'Proceed' : 'Create Account'
                                )}
                            </Button>

                            <p className="text-center text-xs text-gray-500 mt-6">
                                Al continuar, aceptas nuestros <span className="text-gray-400 underline cursor-pointer hover:text-white transition-colors">Términos de Servicio</span> y <span className="text-gray-400 underline cursor-pointer hover:text-white transition-colors">Privacidad</span>.
                            </p>
                        </form>
                    </Tabs>
                </div>
            </DialogContent>
        </Dialog>
    );
}
