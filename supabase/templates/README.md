# MasterLabX Supabase Auth Email Templates

These are production-ready Supabase Auth templates. Copy the HTML body from the matching file into **Supabase Dashboard → Authentication → Email Templates** (the project may label this **Auth → Emails → Templates**) and set the subject shown below. Supabase's template editor is not exposed by the connected project-management tool, so these files are the source of truth until copied into that dashboard.

The templates use Supabase's supported Go-template variables such as `{{ .ConfirmationURL }}`, `{{ .Email }}`, and `{{ .Token }}`. Confirmation, recovery, email-change, invite and magic-link actions use the Supabase-generated `ConfirmationURL`; it respects the redirect URL supplied by the application and routes through `/auth/callback` before the customer reaches the app. The URL remains the actual secure Supabase action link, not a mock link.

## Template files and subject lines

| Supabase email template | File | Subject |
| --- | --- | --- |
| Confirm signup | `confirmation.html` | `Welcome to MasterLabX — Confirm Your Email` |
| Reset password | `recovery.html` | `Reset your MasterLabX password` |
| Change email address | `email_change.html` | `Confirm your new MasterLabX email` |
| Invite user | `invite.html` | `You’re invited to MasterLabX` |
| Magic link | `magic_link.html` | `Your MasterLabX sign-in link` |
| Reauthentication | `reauthentication.html` | `{{ .Token }} is your MasterLabX verification code` |
| Password changed notification | `password_changed_notification.html` | `Your MasterLabX password was changed` |
| Email changed notification | `email_changed_notification.html` | `Your MasterLabX email was changed` |
| Phone changed notification | `phone_changed_notification.html` | `Your MasterLabX phone number was changed` |
| MFA factor enrolled | `mfa_factor_enrolled_notification.html` | `A security method was added to MasterLabX` |
| MFA factor unenrolled | `mfa_factor_unenrolled_notification.html` | `A security method was removed from MasterLabX` |
| Identity linked | `identity_linked_notification.html` | `A sign-in method was linked to MasterLabX` |
| Identity unlinked | `identity_unlinked_notification.html` | `A sign-in method was removed from MasterLabX` |

## Sender name and authenticated delivery

The latest live Auth configuration now reports Custom SMTP values populated for `smtp.gmail.com` on port `465`, username/sender address `official.masterlabx@gmail.com`, and sender name `MasterLabX`. This confirms the settings have been saved, but not that Google accepted the credential or that mail delivery works. Send a fresh confirmation email and verify delivery. If SMTP authentication fails, replace the credential with a fresh Google App Password. The Auth templates and subjects still show Supabase defaults until the template editor is updated; the available connector does not expose those template edits.

1. Open **Project Settings → Authentication → SMTP Settings** (or **Authentication → SMTP Settings** in the current dashboard).
2. Enable **Custom SMTP** and select an email provider. For a Gmail mailbox, use Google's SMTP server (`smtp.gmail.com`), port `465` with SSL or `587` with STARTTLS, the complete Gmail address as username, and a Google **App Password** as the password (requires 2-Step Verification). Do not use the regular Gmail password. A dedicated transactional email provider is preferable for production volume and deliverability.
3. Set **Sender name** to `MasterLabX`; set **Sender email** to the mailbox/provider address you control. Confirm the provider permits that From address. Set a reply-to/support address if the dashboard offers it.
4. Save, then send a test confirmation email. The From display should read `MasterLabX`, and the message should come from the configured mailbox/domain rather than Supabase's default sender.
5. Open **Authentication → Email Templates**, set each desired subject from the table, and paste the matching file contents into its template editor. At minimum apply Confirm signup and Reset password; for consistent branding apply the remaining templates too.

Supabase Auth does not manage a Gmail/Google sender profile photo. The logo is embedded in the email body from `https://masterlabx.vercel.app/brand/masterlabx-email-logo.png`; the square `masterlabx-email-avatar.png` is provided for a mailbox/provider profile avatar where supported. If Gmail still displays an old/default avatar, update the Google Account profile picture for the sending mailbox. A custom logo shown next to messages for every Gmail recipient generally requires a verified sending domain and the relevant BIMI/VMC setup; an email HTML logo alone cannot force Gmail's inbox avatar.

## Verification redirect configuration

The live project's Site URL is `https://masterlabx.vercel.app`. The exact callback URL `https://masterlabx.vercel.app/auth/callback` is now allow-listed, along with existing production, preview and localhost patterns. Signup and resend use `/auth/callback?next=/account`; password reset uses `/auth/callback?next=/reset-password`. The app exchanges the one-time code / token hash server-side and redirects to `/account` or `/reset-password` as appropriate. Do not replace `{{ .ConfirmationURL }}` with a plain website URL: the Supabase-generated link contains the one-time verification action.

## Brand assets

- `public/brand/masterlabx-email-logo.png` — exact user-provided wordmark, black 2:1 email-header crop.
- `public/brand/masterlabx-email-avatar.png` — square version for sender/profile avatar support.

Both are generated from the user's uploaded MasterLabX logo, not a redrawn approximation. Keep the header asset publicly reachable at the URL used in the templates.
