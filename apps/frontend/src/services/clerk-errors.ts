type ClerkErrorLike = {
  errors?: { code?: string; longMessage?: string; message?: string }[];
  code?: string;
  longMessage?: string;
  message?: string;
} | null | undefined;

/** Friendlier wording for the Clerk errors customers actually hit. */
const FRIENDLY: Record<string, string> = {
  form_password_incorrect: 'That password is incorrect. Try again or sign in with an email code.',
  form_identifier_not_found: "We couldn't find an account with that email. Create one instead?",
  form_identifier_exists: 'An account with this email already exists. Sign in instead.',
  form_code_incorrect: "That code isn't right. Check the email and try again.",
  verification_expired: 'That code has expired. Send a new one.',
  form_password_pwned: 'This password has appeared in a data breach. Please choose a different one.',
  too_many_requests: 'Too many attempts. Please wait a moment and try again.',
};

/** A readable message from any Clerk error shape. */
export function clerkErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const e = err as ClerkErrorLike;
  const first = e?.errors?.[0];
  const code = first?.code ?? e?.code;
  return (
    (code && FRIENDLY[code]) ||
    first?.longMessage ||
    first?.message ||
    e?.longMessage ||
    e?.message ||
    fallback
  );
}
