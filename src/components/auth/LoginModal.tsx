import { AlertCircle, Loader2 } from 'lucide-react';
import React, { useEffect, useId, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';

export function LoginModal({ children }: { children?: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signIn, signUp, triggerBreach } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  const emailId = useId();
  const passwordId = useId();

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setEmail('');
      setPassword('');
      setLoading(false);
    }
  }, [isOpen]);

  useEffect(() => {
    setError(null);
  }, [activeTab]);

  const validateForm = () => {
    if (!email.trim() || !password) {
      setError('Completa tu correo electrónico y contraseña.');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setError('Ingresa un correo electrónico con formato válido (ej. nombre@correo.com).');
      return false;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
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
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
      }
      triggerBreach(true);
      setIsOpen(false);
    } catch (err: any) {
      setError(err?.message || 'No se pudo completar la autenticación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || <Button variant="default" size="sm">Iniciar sesión</Button>}
      </DialogTrigger>

      <DialogContent className="max-w-md w-full p-6 sm:p-7 border border-border bg-card">
        <DialogHeader className="space-y-3 items-center text-center">
          {/* Emblema geométrico Prowler estático (sin glitch infinito que distraiga al escribir) */}
          <div className="size-16 rounded-2xl bg-primary/12 border border-primary/25 flex items-center justify-center p-2.5">
            <svg viewBox="0 0 100 100" aria-hidden="true" className="w-full h-full">
              <path
                d="M50 8 L85 24 L80 80 L50 94 L20 80 L15 24 Z"
                fill="currentColor"
                className="text-primary/20"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                d="M30 35 L70 35 L65 75 L50 85 L35 75 Z"
                className="fill-card stroke-primary"
                strokeWidth="3"
              />
              <path d="M34 46 L47 51 L44 56 L31 51 Z" className="fill-prowler-pink prowler-eyes" />
              <path d="M66 46 L53 51 L56 56 L69 51 Z" className="fill-prowler-pink prowler-eyes" />
            </svg>
          </div>

          <div className="space-y-1 text-center">
            <DialogTitle className="font-display text-2xl font-bold text-foreground">
              {activeTab === 'login' ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {activeTab === 'login'
                ? 'Accede para sincronizar tus playlists y canciones favoritas.'
                : 'Guarda tus playlists y preferencias en tu base de datos local.'}
            </DialogDescription>
          </div>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(v: string) => setActiveTab(v as 'login' | 'register')}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 bg-muted p-1 h-10 rounded-lg">
            <TabsTrigger
              value="login"
              className="rounded-md text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs"
            >
              Iniciar sesión
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="rounded-md text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs"
            >
              Registrarse
            </TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit} className="space-y-4 pt-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor={emailId} className="text-sm font-medium text-foreground block">
                Correo electrónico
              </label>
              <Input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="nombre@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 bg-input-background border-input text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={passwordId} className="text-sm font-medium text-foreground block">
                Contraseña
              </label>
              <Input
                id={passwordId}
                type="password"
                autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 bg-input-background border-input text-foreground placeholder:text-muted-foreground"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="bg-destructive/12 border border-destructive/35 p-3 rounded-lg text-xs font-medium text-foreground flex items-start gap-2.5"
              >
                <AlertCircle className="size-4 text-destructive shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" size="lg" className="w-full font-semibold" disabled={loading}>
              {loading && <Loader2 className="size-4 animate-spin" />}
              {loading
                ? 'Verificando...'
                : activeTab === 'login'
                ? 'Entrar a mi cuenta'
                : 'Crear cuenta'}
            </Button>
          </form>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
