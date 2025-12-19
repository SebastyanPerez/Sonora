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
                overlayClassName="bg-black/95 backdrop-blur-md"
                className="w-[calc(100%-2rem)] sm:max-w-[550px] bg-[#0A0A0A] border-primary/60 text-white shadow-[0_0_150px_-30px_rgba(147,51,234,0.7)] p-0 overflow-hidden rounded-[2.5rem] animate-in fade-in zoom-in-95 duration-300"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-transparent to-pink-600/10 pointer-events-none" />

                <div className="p-10">
                    <DialogHeader className="mb-10 space-y-3">
                        <DialogTitle className="text-center text-4xl font-black tracking-tighter">
                            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-500 text-transparent bg-clip-text">
                                MusicaApp
                            </span>
                        </DialogTitle>
                        <DialogDescription className="text-center text-lg text-gray-400 font-medium px-6">
                            Tu música, tus reglas. Inicia sesión para continuar.
                        </DialogDescription>
                    </DialogHeader>

                    <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as 'login' | 'register')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 bg-white/10 border border-white/10 p-2 h-20 mb-12 rounded-3xl">
                            <TabsTrigger value="login" className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-fuchsia-600 data-[state=active]:shadow-lg">
                                Entrar
                            </TabsTrigger>
                            <TabsTrigger value="register" className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-fuchsia-600 data-[state=active]:to-pink-600 data-[state=active]:shadow-lg">
                                Nuevo
                            </TabsTrigger>
                        </TabsList>

                        <form onSubmit={handleSubmit} className="space-y-5 relative">
                            <div className="space-y-4">
                                <div className="space-y-1.5 group">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-400">
                                        Correo Electrónico
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500 transition-colors group-focus-within:text-purple-400" />
                                        <Input
                                            type="email"
                                            placeholder="nombre@ejemplo.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="h-14 pl-12 bg-white/5 border-white/10 focus:border-purple-500/50 focus:ring-purple-500/20 rounded-xl transition-all"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5 group">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-400">
                                        Contraseña
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500 transition-colors group-focus-within:text-purple-400" />
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="h-14 pl-12 pr-12 bg-white/5 border-white/10 focus:border-purple-500/50 focus:ring-purple-500/20 rounded-xl transition-all"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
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
                                className={cn(
                                    "w-full h-16 text-xl font-bold rounded-2xl transition-all duration-300 shadow-lg",
                                    activeTab === 'login'
                                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-purple-900/20"
                                        : "bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-500 hover:to-pink-500 shadow-pink-900/20"
                                )}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Procesando...
                                    </>
                                ) : (
                                    activeTab === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'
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
