'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase/client';
import { Cloud, Lock, Mail } from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const configured = isFirebaseConfigured();

  const handleGoogleLogin = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setLoading(true);
    setError(null);
    setMessage(null);
    const provider = new GoogleAuthProvider();
    const isStandalonePwa =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true);

    try {
      if (isStandalonePwa) {
        await signInWithRedirect(auth, provider);
        return;
      }
      await signInWithPopup(auth, provider);
      onOpenChange(false);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, provider);
        return;
      }
      if (code === 'auth/popup-closed-by-user') {
        setError(
          'Sign-in popup closed. If you are on mobile or an installed app, tap "Use redirect sign-in" below.'
        );
      } else {
        setError(err instanceof Error ? err.message : 'Google sign-in failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRedirect = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setLoading(true);
    setError(null);
    try {
      await signInWithRedirect(auth, new GoogleAuthProvider());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google redirect sign-in failed');
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getFirebaseAuth();
    if (!auth) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, email, password);
        onOpenChange(false);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const defaultName = email.split('@')[0]?.trim();
        if (defaultName) {
          await updateProfile(cred.user, { displayName: defaultName });
        }
        onOpenChange(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-accent" />
            Sync EGO Across Devices
          </DialogTitle>
          <DialogDescription>
            Sign in with Google or email to back up and synchronize your habits, journal, and growth metrics across phone and desktop.
          </DialogDescription>
        </DialogHeader>

        {!configured ? (
          <div className="rounded-lg border border-border bg-secondary/50 p-4 text-sm text-muted-foreground space-y-2">
            <p className="font-medium text-foreground">Local-First Mode Active</p>
            <p>
              Firebase environment variables are not configured yet. All your progress is safely stored on this device and queued for sync.
            </p>
            <p className="text-xs">
              Add <code className="rounded bg-card px-1 py-0.5">NEXT_PUBLIC_FIREBASE_API_KEY</code>,{' '}
              <code className="rounded bg-card px-1 py-0.5">NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</code>, and{' '}
              <code className="rounded bg-card px-1 py-0.5">NEXT_PUBLIC_FIREBASE_PROJECT_ID</code> to enable cloud sync and Google login.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              Continue with Google
            </Button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-border" />
              <span className="mx-3 flex-shrink text-xs text-muted-foreground">or with email</span>
              <div className="flex-grow border-t border-border" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> Email
                </label>
                <Input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" /> Password
                </label>
                <Input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && (
                <div className="space-y-1.5">
                  <p className="text-xs text-destructive">{error}</p>
                  {error.includes('redirect sign-in') && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      onClick={handleGoogleRedirect}
                      disabled={loading}
                    >
                      Use redirect sign-in
                    </Button>
                  )}
                </div>
              )}
              {message && <p className="text-xs text-emerald-600 dark:text-emerald-400">{message}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            <p className="text-center text-xs text-muted-foreground">
              {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button
                type="button"
                className="font-medium text-foreground underline underline-offset-4"
                onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              >
                {mode === 'signin' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
