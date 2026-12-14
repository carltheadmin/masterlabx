# KitHaus Supabase Auth Email Templates

These HTML files are the branded versions of Supabase Auth messages. They keep Supabase template variables such as `{{ .ConfirmationURL }}`, `{{ .Token }}`, and `{{ .Email }}` intact; retain those variables when pasting templates into the Supabase dashboard.

| Auth message | File | Suggested subject |
| --- | --- | --- |
| Confirm signup | `confirmation.html` | Welcome to KitHaus — Confirm Your Email |
| Reset password | `recovery.html` | Reset your KitHaus password |
| Change email | `email_change.html` | Confirm your new KitHaus email |
| Invite | `invite.html` | You’re invited to KitHaus |
| Magic link | `magic_link.html` | Your KitHaus sign-in link |
| Reauthentication | `reauthentication.html` | `{{ .Token }}` is your KitHaus verification code |
| Password changed | `password_changed_notification.html` | Your KitHaus password was changed |
| Email changed | `email_changed_notification.html` | Your KitHaus email was changed |
| Phone changed | `phone_changed_notification.html` | Your KitHaus phone number was changed |
| MFA enrolled / unenrolled | `mfa_factor_enrolled_notification.html`, `mfa_factor_unenrolled_notification.html` | A security method was updated for KitHaus |
| Identity linked / unlinked | `identity_linked_notification.html`, `identity_unlinked_notification.html` | A sign-in method was updated for KitHaus |

## Branding and assets

- Email HTML references `{{ .SiteURL }}/brand/kithaus-wordmark.png`; keep Supabase Auth Site URL aligned with the active site domain.
- Keep current Auth URLs until a KitHaus domain is selected and verified, then add it while preserving the existing working host during transition.
- The standalone KitHaus symbol is `public/brand/kithaus-icon.png`; it is used for browser and mobile icons.

## SMTP status

The owner reported that custom SMTP was turned off. That change has not been independently verified here. This repository change does not configure SMTP or modify Supabase settings. Verify the live sender configuration in Supabase before making delivery claims; the auth templates themselves do not determine mail delivery.

## Applying templates

Paste the HTML for each message into the matching template under Supabase Authentication settings, and set the listed subject separately. Keep the Supabase-generated confirmation/recovery links intact. The website template files and live dashboard templates are separate: updating files here does not automatically update the Supabase dashboard.
