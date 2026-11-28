import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Box, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { pageHead } from '@/lib/storva';
import { friendlyAuthError } from '@/lib/auth-errors';
import { supabase } from '@/integrations/supabase/client';

export const Route = createFileRoute('/reset-password')({
  head: () => pageHead('Choose a new password', 'Set a new password for your STORVA account.'),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // An expired or already-used recovery link comes back with an error instead of a session.
    const p = new URLSearchParams(window.location.hash.replace(/^#/, '') || window.location.search);
    if (p.get('error')) {
      setFailed(true);
      setNotice({ tone: 'error', text: 'This reset link has expired or was already used. Please request a new one.' });
      return;
    }
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && (event === 'PASSWORD_RECOVERY' || session)) setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => { if (active && s.session) setReady(true); });
    // No session after a few seconds: stop "verifying" forever and show the help text instead.
    const timer = window.setTimeout(() => { if (active) setFailed(true); }, 6000);
    return () => { active = false; window.clearTimeout(timer); data.subscription.unsubscribe(); };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setNotice({ tone: 'error', text: 'Choose a password with at least 8 characters.' });
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setNotice({ tone: 'error', text: friendlyAuthError(error) });
      return;
    }
    void navigate({ to: '/dashboard', replace: true });
  }

  return (
    <main className="min-h-screen w-full relative flex flex-col justify-between items-center bg-[#FFFFFF] px-4 py-6 sm:py-10 overflow-x-hidden selection:bg-[#E8F5EE] selection:text-[#064E3B]">
      {/* Background Ambient Glow & Patterns (CSS only - no images) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Radial mint gradient base */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(232,245,238,0.75),rgba(255,255,255,0)_80%)]" />

        {/* Soft ambient green glows */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[620px] h-[380px] rounded-full bg-gradient-to-b from-[#087F5B]/10 to-[#E8F5EE]/50 blur-[100px]" />
        <div className="absolute top-1/3 -right-28 w-[360px] h-[360px] rounded-full bg-[#087F5B]/5 blur-[90px]" />
        <div className="absolute bottom-12 -left-24 w-[320px] h-[320px] rounded-full bg-[#064E3B]/4 blur-[80px]" />

        {/* Subtle geometric dot pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#087F5B_0.75px,transparent_0.75px)] [background-size:24px_24px] opacity-[0.10] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_35%,#000_40%,transparent_100%)]" />

        {/* Abstract subtle concentric circular lines */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] rounded-full border border-[#087F5B]/[0.05]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[980px] h-[980px] rounded-full border border-[#087F5B]/[0.03]" />
      </div>

      {/* Top Bar / Navigation */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between relative z-10 mb-4 sm:mb-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#17211D]/60 hover:text-[#087F5B] transition-colors py-2 px-3 rounded-lg hover:bg-[#E8F5EE]/60 focus:outline-none focus:ring-2 focus:ring-[#087F5B]/20"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to login</span>
        </Link>
      </header>

      {/* Centered Authentication Card (Max-width ~460px) */}
      <div className="w-full max-w-[460px] relative z-10 bg-white/95 backdrop-blur-xl rounded-2xl border border-[#E2EBE5] shadow-[0_16px_48px_-16px_rgba(6,78,59,0.12),0_4px_16px_-4px_rgba(6,78,59,0.04)] p-6 sm:p-9 my-auto transition-all animate-in fade-in-50 zoom-in-95 duration-300">
        {/* Top of Card: STORVA Logo, Heading, and Subtitle */}
        <div className="flex flex-col items-center text-center mb-6 sm:mb-7">
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 mb-4 focus:outline-none"
            aria-label="STORVA home"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#087F5B] to-[#064E3B] flex items-center justify-center text-white shadow-[0_8px_20px_-4px_rgba(8,127,91,0.35)] ring-1 ring-white/30 transition-transform duration-300 group-hover:scale-105 group-hover:shadow-[0_10px_24px_-4px_rgba(8,127,91,0.45)]">
              <Box className="w-5 h-5 stroke-[2]" />
            </div>
            <span className="text-2xl font-black tracking-tight text-[#17211D] flex items-baseline">
              STORVA<span className="text-[#087F5B] text-3xl leading-none">.</span>
            </span>
          </Link>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#17211D]">
            Choose a new password
          </h1>
          <p className="text-xs sm:text-sm text-[#17211D]/65 mt-1.5 max-w-[340px] leading-relaxed">
            {ready
              ? 'Enter a new secure password for your STORVA account.'
              : failed
                ? 'We couldn’t verify a password reset link.'
                : 'Verifying your reset session or recovery link…'}
          </p>
        </div>

        {ready ? (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reset-new-password" className="block text-xs font-semibold text-[#17211D] tracking-wide">
                New password
              </label>
              <div className="relative">
                <input
                  id="reset-new-password"
                  required
                  type={visible ? 'text' : 'password'}
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full h-11 sm:h-12 px-3.5 pr-11 rounded-xl border border-[#D1E0D7] bg-[#FAFCFB] text-[#17211D] text-sm placeholder:text-[#17211D]/35 focus:outline-none focus:border-[#087F5B] focus:ring-4 focus:ring-[#087F5B]/15 focus:bg-white transition-all duration-200"
                />
                <button
                  type="button"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible(!visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#17211D]/45 hover:text-[#17211D] focus:outline-none p-1 rounded-md transition-colors cursor-pointer"
                >
                  {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 sm:h-12 mt-2 rounded-xl bg-gradient-to-r from-[#087F5B] to-[#064E3B] hover:from-[#064E3B] hover:to-[#043d2e] text-white font-semibold text-sm shadow-[0_4px_16px_rgba(8,127,91,0.28)] hover:shadow-[0_8px_24px_rgba(8,127,91,0.38)] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer"
            >
              {busy ? 'Saving…' : 'Save new password'}
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            {notice && (
              <div
                role={notice.tone === 'error' ? 'alert' : 'status'}
                className={`p-3.5 rounded-xl text-xs leading-relaxed flex items-start gap-2.5 border transition-all ${
                  notice.tone === 'error'
                    ? 'bg-rose-50/90 border-rose-200/80 text-rose-800'
                    : 'bg-[#E8F5EE] border-[#087F5B]/30 text-[#064E3B]'
                }`}
              >
                {notice.tone === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#087F5B] shrink-0 mt-0.5" />
                )}
                <div className="flex-1 font-medium">{notice.text}</div>
              </div>
            )}
          </form>
        ) : (
          <div className="text-center space-y-4 py-2">
            {notice && <p role="alert" className="text-xs font-medium text-destructive">{notice.text}</p>}
            <p className="text-xs text-[#17211D]/65 leading-relaxed">
              Open this page from the password reset link sent to your email. Password recovery links expire after 1 hour.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center w-full h-11 rounded-xl border border-[#D8E4DC] bg-white hover:bg-[#F9FCFA] hover:border-[#087F5B]/35 text-[#17211D] text-xs font-semibold transition-all duration-200 shadow-sm"
            >
              Back to login
            </Link>
          </div>
        )}

        {/* Footer Link */}
        <div className="mt-6 pt-5 border-t border-[#E8F5EE] text-center">
          <Link
            to="/login"
            className="text-xs font-medium text-[#087F5B] hover:text-[#064E3B] transition-colors hover:underline"
          >
            Remember your credentials? Log in
          </Link>
        </div>
      </div>

      {/* Footer Note */}
      <footer className="w-full max-w-5xl mx-auto text-center mt-6 relative z-10">
        <p className="text-[11px] text-[#17211D]/45">
          © 2026 STORVA. Built for modern ecommerce.
        </p>
      </footer>
    </main>
  );
}
