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
  const { signIn, signUp } = useAuth();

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
      setError('Ingresa un correo electrónico válido (ej. nombre@correo.com).');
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
        {children || (
          <Button variant="default" size="sm" className="rounded-full px-4 font-semibold">
            Iniciar sesión
          </Button>
        )}
      </DialogTrigger>

      {/* Modal dividido limpio estilo DICE */}
      <DialogContent className="max-w-md w-full p-0 overflow-hidden border border-border bg-card rounded-2xl gap-0">
        <div className="bg-[#0e0e10] text-white px-6 pt-7 pb-6 text-center space-y-3 border-b border-white/10">
          <div className="mx-auto size-12 rounded-2xl bg-white text-[#0a0a0b] flex items-center justify-center brand-mark-enter">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="8" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <DialogHeader className="space-y-1 text-center sm:text-center">
            <DialogTitle className="font-display text-2xl font-extrabold text-white">
              {activeTab === 'login' ? 'Entra a Sonora' : 'Crea tu cuenta'}
            </DialogTitle>
            <DialogDescription className="text-xs text-white/70">
              {activeTab === 'login'
                ? 'Sincroniza tus playlists y canciones favoritas.'
                : 'Guarda tus listas y recibe recomendaciones a tu medida.'}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-4">
          <Tabs
            value={activeTab}
            onValueChange={(v: string) => setActiveTab(v as 'login' | 'register')}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 bg-muted p-1 h-10 rounded-full">
              <TabsTrigger
                value="login"
                className="rounded-full text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs"
              >
                Iniciar sesión
              </TabsTrigger>
              <TabsTrigger
                value="register"
                className="rounded-full text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs"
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
                  className="h-10 rounded-xl bg-input-background border-input text-foreground placeholder:text-muted-foreground"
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
                  className="h-10 rounded-xl bg-input-background border-input text-foreground placeholder:text-muted-foreground"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="bg-destructive/12 border border-destructive/35 p-3 rounded-xl text-xs font-medium text-foreground flex items-start gap-2.5"
                >
                  <AlertCircle className="size-4 text-destructive shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full rounded-full font-bold"
                disabled={loading}
              >
                {loading && <Loader2 className="size-4 animate-spin" />}
                {loading
                  ? 'Verificando...'
                  : activeTab === 'login'
                  ? 'Continuar'
                  : 'Crear cuenta'}
              </Button>
            </form>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
