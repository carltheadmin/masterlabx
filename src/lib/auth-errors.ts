export type RegistrationAuthError = {
  code?: string;
  message?: string;
};

/** Convert common Supabase sign-up failures into safe, actionable copy for customers. */
export function getRegistrationErrorMessage(error: RegistrationAuthError) {
  const code = (error.code ?? "").toLowerCase();
  const message = (error.message ?? "").toLowerCase();

  if (code.includes("email_rate_limit") || code.includes("over_email_send_rate_limit") || message.includes("email rate limit") || message.includes("over_email_send_rate_limit")) {
    return "Too many confirmation emails were requested. Please wait a few minutes, then try again. Check Inbox, Spam, and Promotions for an email already sent.";
  }
  if (code.includes("email_exists") || message.includes("already registered") || message.includes("already exists") || message.includes("user already")) {
    return "That email may already have an account. Try logging in or use Forgot password.";
  }
  if (message.includes("confirmation email") || message.includes("error sending") || message.includes("smtp") || message.includes("mail transport")) {
    return "We could not send the verification email. Check Inbox, Spam, and Promotions. If an account was created, use Resend verification from the Verify Email page; otherwise please try again later.";
  }
  if (message.includes("database error saving new user") || message.includes("database error creating user")) {
    return "We could not finish setting up your account. Please try again in a few minutes. If the problem continues, contact support.";
  }
  return "We could not create the account. Please try again in a moment, or contact support if the problem continues.";
}
