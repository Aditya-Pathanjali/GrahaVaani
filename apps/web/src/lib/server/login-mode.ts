// Server-only. How people sign in (decision D25).
//   LOGIN_WITH=username (default)  no email is ever sent; signed in straight after sign-up; no password reset (D25).
//   LOGIN_WITH=email               sign-up confirms the email by a link; forgot password emails a reset link (D24, D28).
//                                  Needs a working sender: Resend with a verified domain.
// Both take an email and an optional username at sign-up, and sign in with either.
export type LoginWith = 'username' | 'email';

export function loginWith(): LoginWith {
  return process.env.LOGIN_WITH === 'email' ? 'email' : 'username';
}

export const EMAIL_OFF_MESSAGE = 'Email links are switched off on this site. Sign in with your username and password.';
