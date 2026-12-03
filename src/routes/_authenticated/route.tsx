import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { loginRedirectFor } from '@/lib/auth-guard';
import { isMobileVerified } from '@/lib/mobile-verification';
import { safeRedirect } from '@/lib/auth-redirect';

const ONBOARDING_EXEMPT_PATHS = new Set(['/onboarding', '/welcome']);

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const [{ data: sessionData }, { data: userData }] = await Promise.all([
      supabase.auth.getSession(),
      supabase.auth.getUser(),
    ]);
    const target = loginRedirectFor({ hadSession: !!sessionData.session, user: userData.user, href: location.href });
    if (target) throw redirect({ to: '/login', search: target });
    // Signed in, but no mobile number confirmed by a one-time code yet: the dashboard stays closed until it is.
    if (!isMobileVerified(userData.user)) {
      throw redirect({ to: '/verify-mobile', search: { redirect: safeRedirect(location.href) } });
    }

    if (!ONBOARDING_EXEMPT_PATHS.has(location.pathname)) {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userData.user!.id)
        .single();
      if (error) throw new Error('Could not verify your store setup status. Please try again.');
      const onboarding = profile as typeof profile & { onboarding_completed?: boolean };
      if (!onboarding.onboarding_completed) {
        throw redirect({ href: '/onboarding' });
      }
    }
  },
  component: () => <Outlet />,
});
