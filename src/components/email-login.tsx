import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { AUTH_MESSAGES, friendlyAuthError } from '@/lib/auth-errors';
import { GOOGLE_MODE, SUPABASE_CONFIGURED } from '@/lib/auth-config';
import { AuthField, AuthNotice, PasswordField, Spinner } from '@/components/auth-shell';

type Mode = 'signin' | 'forgot';
type Notice = { tone: 'info' | 'error' | 'success'; text: string } | null;

/**
 * Email + password login (and "Forgot password?") that works on any host. On success the login page's auth listener
 * (SIGNED_IN) continues to the dashboard / mobile verification exactly like Google sign-in does.
 * Registration lives on its own page (/signup). Shown only when VITE_EMAIL_LOGIN=true.
 */
export function EmailLogin() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  function switchMode(next: Mode) {
    setNotice(null);
    setMode(next);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) { setNotice({ tone: 'error', text: 'Enter a valid email address.' }); return; }
    if (mode === 'signin' && password.length === 0) { setNotice({ tone: 'error', text: 'Enter your password.' }); return; }
    if (!SUPABASE_CONFIGURED) { setNotice({ tone: 'error', text: AUTH_MESSAGES.notConfigured }); return; }
    setBusy(true);
    setNotice(null);
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password });
        if (error) setNotice({ tone: 'error', text: friendlyAuthError(error) });
        // Success: the login page listener (SIGNED_IN) takes over and opens the dashboard.
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/reset-password` });
        // Same answer whether or not the address has an account, so this form cannot be used to discover accounts.
        if (error && /rate|too many|network|fetch/i.test(`${error.message} ${(error as { code?: string }).code ?? ''}`)) setNotice({ tone: 'error', text: friendlyAuthError(error) });
        else setNotice({ tone: 'success', text: 'If an account exists for that email, a password reset link is on its way.' });
      }
    } catch (err) {
      setNotice({ tone: 'error', text: friendlyAuthError(err) });
    } finally {
      setBusy(false);
    }
  }

  const withGoogle = GOOGLE_MODE !== 'off';
  return (
    <section aria-labelledby="email-login-title" className={withGoogle ? '' : 'mt-6'}>
      {withGoogle && (
        <div className="auth-divider" role="separator" aria-hidden="true">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F2A24]/40">or with email</span>
        </div>
      )}
      <h2 id="email-login-title" className={mode === 'forgot' ? 'mt-5 text-base font-semibold text-[#1F2A24]' : 'sr-only'}>
        {mode === 'signin' ? 'Log in with email' : 'Reset your password'}
      </h2>
      {mode === 'forgot' && (
        <p className="mt-1 text-[13px] leading-relaxed text-[#1F2A24]/60">Enter your email and we’ll send you a link to choose a new password.</p>
      )}
      <form onSubmit={submit} noValidate className="mt-5 grid gap-4">
        <AuthField
          id="login-email" label="Email address" type="email" inputMode="email" autoComplete="email"
          placeholder="you@example.com" value={email} onChange={setEmail} disabled={busy}
        />
        {mode === 'signin' && (
          <div>
            <PasswordField
              id="login-password" label="Password" autoComplete="current-password"
              placeholder="Your password" value={password} onChange={setPassword} disabled={busy}
            />
            <div className="mt-1.5 flex justify-end">
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="inline-flex min-h-[36px] items-center text-[13px] font-medium text-[#0F3D2E] underline-offset-2 hover:underline focus:outline-none focus-visible:underline"
              >
                Forgot password?
              </button>
            </div>
          </div>
        )}
        <button type="submit" disabled={busy} aria-busy={busy} className="auth-primary">
          {busy && <Spinner className="h-4 w-4" />}
          {mode === 'signin' ? (busy ? 'Logging in…' : 'Login') : (busy ? 'Sending…' : 'Send reset link')}
        </button>
      </form>
      {notice && <div className="mt-4"><AuthNotice tone={notice.tone}>{notice.text}</AuthNotice></div>}
      <p className="mt-5 text-center text-[14px] text-[#1F2A24]/65">
        {mode === 'signin' ? (
          <>
            Don’t have an account?{' '}
            <Link to="/signup" className="font-semibold text-[#0F3D2E] underline-offset-2 hover:underline">Create Account</Link>
          </>
        ) : (
          <button type="button" onClick={() => switchMode('signin')} className="inline-flex min-h-[36px] items-center font-semibold text-[#0F3D2E] underline-offset-2 hover:underline">
            Back to login
          </button>
        )}
      </p>
    </section>
  );
}
