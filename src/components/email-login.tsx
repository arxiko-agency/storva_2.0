import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { friendlyAuthError } from '@/lib/auth-errors';
import { loginReturnUrl } from '@/lib/auth-redirect';
import { AuthNotice, Spinner } from '@/components/auth-shell';

type Mode = 'signin' | 'signup' | 'forgot';
type Notice = { tone: 'info' | 'error' | 'success'; text: string } | null;

const field = 'mt-1 block w-full rounded-xl border border-[#1F2A24]/15 bg-white px-3.5 py-3 text-[15px] text-[#1F2A24] outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#0F3D2E]/15';

/**
 * Email + password sign-in that works on any host (no Lovable broker needed). On success the login page's
 * auth listener (SIGNED_IN) continues to the dashboard / mobile verification exactly like Google sign-in does.
 * Shown only when VITE_EMAIL_LOGIN=true.
 */
export function EmailLogin() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) { setNotice({ tone: 'error', text: 'Enter a valid email address.' }); return; }
    if (mode !== 'forgot' && password.length < 8) { setNotice({ tone: 'error', text: 'Use a password with at least 8 characters.' }); return; }
    setBusy(true);
    setNotice(null);
    try {
      const origin = window.location.origin;
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password });
        if (error) setNotice({ tone: 'error', text: friendlyAuthError(error) });
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: address, password, options: { emailRedirectTo: loginReturnUrl(origin) } });
        if (error) setNotice({ tone: 'error', text: friendlyAuthError(error) });
        else if (!data.session) setNotice({ tone: 'success', text: 'Check your inbox: we sent a confirmation link. Open it to finish creating your account.' });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${origin}/reset-password` });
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

  const title = mode === 'signin' ? 'Sign in with email' : mode === 'signup' ? 'Create an account with email' : 'Reset your password';
  return (
    <section aria-labelledby="email-login-title" className="mt-6">
      <h2 id="email-login-title" className="text-sm font-semibold text-[#1F2A24]">{title}</h2>
      <form onSubmit={submit} noValidate className="mt-3 grid gap-3">
        <label className="text-[13px] font-medium text-[#1F2A24]/80">Email
          <input type="email" autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} className={field} />
        </label>
        {mode !== 'forgot' && (
          <label className="text-[13px] font-medium text-[#1F2A24]/80">Password
            <input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className={field} />
          </label>
        )}
        <button type="submit" disabled={busy} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-4 text-[15px] font-semibold text-white disabled:opacity-60">
          {busy && <Spinner className="h-4 w-4" />}
          {mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
        </button>
      </form>
      {notice && <div className="mt-3"><AuthNotice tone={notice.tone}>{notice.text}</AuthNotice></div>}
      <div className="mt-3 flex flex-wrap justify-between gap-2 text-[13px] text-[#0F3D2E]">
        {mode === 'signin' ? (
          <>
            <button type="button" className="underline-offset-2 hover:underline" onClick={() => { setNotice(null); setMode('signup'); }}>Create an account</button>
            <button type="button" className="underline-offset-2 hover:underline" onClick={() => { setNotice(null); setMode('forgot'); }}>Forgot password?</button>
          </>
        ) : (
          <button type="button" className="underline-offset-2 hover:underline" onClick={() => { setNotice(null); setMode('signin'); }}>Back to sign in</button>
        )}
      </div>
    </section>
  );
}
