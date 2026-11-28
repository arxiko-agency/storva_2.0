import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MailCheck } from 'lucide-react';
import { pageHead } from '@/lib/storva';
import { supabase } from '@/integrations/supabase/client';
import { AUTH_MESSAGES, friendlyAuthError } from '@/lib/auth-errors';
import { EMAIL_LOGIN_ENABLED, SUPABASE_CONFIGURED } from '@/lib/auth-config';
import { loginReturnUrl } from '@/lib/auth-redirect';
import { isMobileVerified } from '@/lib/mobile-verification';
import { AuthField, AuthNotice, AuthShell, PasswordField, Spinner } from '@/components/auth-shell';

export const Route = createFileRoute('/signup')({
  head: () => pageHead('Create your STORVA account', 'Create a STORVA account with your name, email and a password to start managing your store.'),
  component: Signup,
});

function Signup() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const leaving = useRef(false);

  function continueToStore(user?: { phone?: string | null; phone_confirmed_at?: string | null } | null) {
    if (leaving.current) return;
    leaving.current = true;
    if (user && !isMobileVerified(user)) {
      void navigate({ to: '/verify-mobile', search: { redirect: '/dashboard' }, replace: true });
      return;
    }
    void navigate({ to: '/dashboard', replace: true });
  }

  // Someone who is already signed in has no reason to register again.
  useEffect(() => {
    let active = true;
    supabase.auth.getSession()
      .then(async ({ data }) => {
        if (!active || !data.session) return;
        const { data: found } = await supabase.auth.getUser();
        if (active && found.user) continueToStore(found.user);
      })
      .catch(() => { /* offline: leave the form visible */ });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const name = fullName.trim().replace(/\s+/g, ' ');
    const address = email.trim();
    if (name.length < 2) { setNotice({ tone: 'error', text: 'Enter your full name.' }); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) { setNotice({ tone: 'error', text: 'Enter a valid email address.' }); return; }
    if (password.length < 8) { setNotice({ tone: 'error', text: 'Use a password with at least 8 characters.' }); return; }
    if (password !== confirm) { setNotice({ tone: 'error', text: 'The two passwords don’t match.' }); return; }
    if (!SUPABASE_CONFIGURED) { setNotice({ tone: 'error', text: AUTH_MESSAGES.notConfigured }); return; }
    setBusy(true);
    setNotice(null);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: address,
        password,
        options: { data: { full_name: name }, emailRedirectTo: loginReturnUrl(window.location.origin) },
      });
      if (error) { setNotice({ tone: 'error', text: friendlyAuthError(error) }); return; }
      // For an address that is already registered the backend answers with a user that has no identities (and no error).
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setNotice({ tone: 'error', text: AUTH_MESSAGES.accountExists });
        return;
      }
      if (data.session) { continueToStore(data.user); return; }
      setSentTo(address); // email confirmation is on: the link in the email finishes sign-up
    } catch (err) {
      setNotice({ tone: 'error', text: friendlyAuthError(err) });
    } finally {
      setBusy(false);
    }
  }

  if (!EMAIL_LOGIN_ENABLED) {
    return (
      <AuthShell>
        <h1 className="font-serif text-[30px] leading-tight font-normal text-[#1F2A24]">Sign-up isn’t available</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#1F2A24]/65">Creating an account with email is not enabled on this site. Please go back to the login page.</p>
        <Link to="/login" className="auth-primary mt-6 no-underline">Go to login</Link>
      </AuthShell>
    );
  }

  if (sentTo) {
    return (
      <AuthShell>
        <div className="py-4 text-center" role="status">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF5F0] text-[#0F3D2E]">
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="font-serif text-[32px] leading-tight font-normal text-[#1F2A24]">Check your inbox</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#1F2A24]/65">
            We sent a confirmation link to <span className="font-semibold text-[#1F2A24]">{sentTo}</span>. Open it to finish creating your account, then log in.
          </p>
          <Link to="/login" className="auth-primary mt-6 no-underline">Back to login</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="text-center sm:text-left">
        <h1 className="font-serif text-[34px] leading-[1.08] tracking-tight text-[#1F2A24] font-normal sm:text-[38px]">
          Create your <span className="italic text-[#0F3D2E]">STORVA</span> account
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#1F2A24]/65">Start managing your store in minutes. All you need is your name, an email and a password.</p>
      </div>

      <form onSubmit={submit} noValidate className="mt-7 grid gap-4">
        <AuthField id="signup-name" label="Full name" autoComplete="name" placeholder="Your full name" value={fullName} onChange={setFullName} disabled={busy} maxLength={80} />
        <AuthField id="signup-email" label="Email address" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={setEmail} disabled={busy} />
        <PasswordField id="signup-password" label="Password" autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={setPassword} disabled={busy} />
        <PasswordField id="signup-confirm" label="Confirm password" autoComplete="new-password" placeholder="Re-enter your password" value={confirm} onChange={setConfirm} disabled={busy} />
        {notice && <AuthNotice tone={notice.tone}>{notice.text}</AuthNotice>}
                {notice?.text === AUTH_MESSAGES.accountExists && (
          <p className="text-center text-[14px]">
            <Link to="/login" className="font-semibold text-[#0F3D2E] underline-offset-2 hover:underline">Go to login (Google or password)</Link>
          </p>
        )}
        <button type="submit" disabled={busy} aria-busy={busy} className="auth-primary">
          {busy && <Spinner className="h-4 w-4" />}
          {busy ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="mt-5 text-center text-[14px] text-[#1F2A24]/65">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#0F3D2E] underline-offset-2 hover:underline">Login</Link>
      </p>
      <p className="mt-4 text-center text-[12px] leading-relaxed text-[#1F2A24]/50">
        By creating an account, you agree to our{' '}
        <Link to="/terms" className="font-medium text-[#0F3D2E] underline-offset-2 hover:underline">Terms</Link>
        {' '}and{' '}
        <Link to="/privacy" className="font-medium text-[#0F3D2E] underline-offset-2 hover:underline">Privacy Policy</Link>.
      </p>
    </AuthShell>
  );
}
