import { HandleSSOCallback } from '@clerk/react';
import { useNavigate } from 'react-router-dom';
import { Container, Loader } from '@/components';
import { PATHS } from '@/router/paths';

/** Where to go after Google, saved by the sign-in modal before leaving the site. */
export const SSO_RETURN_KEY = 'ecotrivia.ssoReturn';

const takeReturnPath = () => {
  const to = sessionStorage.getItem(SSO_RETURN_KEY);
  sessionStorage.removeItem(SSO_RETURN_KEY);
  // Only same-site paths, never a full URL.
  return to && to.startsWith('/') && !to.startsWith('//') ? to : PATHS.home;
};

/** Google sends the browser back here; Clerk finishes the sign-in (or sign-up) and we move on. */
export function SsoCallbackPage() {
  const navigate = useNavigate();

  return (
    <Container>
      <Loader />
      <HandleSSOCallback
        navigateToApp={({ decorateUrl }) => {
          const to = decorateUrl(takeReturnPath());
          if (to.startsWith('http')) window.location.href = to;
          else navigate(to, { replace: true });
        }}
        // Clerk needs more from the user (e.g. a missing required field): reopen our modal.
        navigateToSignIn={() => navigate(PATHS.login, { replace: true })}
        navigateToSignUp={() => navigate(PATHS.register, { replace: true })}
      />
    </Container>
  );
}
