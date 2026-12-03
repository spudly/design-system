---
"@spudly/ui": minor
---

Password managers can now autofill the sign-in and sign-up forms on native: `TextField` accepts React Native's `textContentType` and forwards it on native only (web behavior is unchanged — web keeps the `autoComplete` tokens), `PasswordField` defaults `textContentType` to `"password"` (callers can override it), the SignInForm email field identifies itself as `"username"` so it pairs with the password field, and the SignUpForm email field identifies itself as `"emailAddress"`. On iOS and Android, a password manager offering a saved credential for the sign-in form and filling both the email and password fields is the testable outcome.
