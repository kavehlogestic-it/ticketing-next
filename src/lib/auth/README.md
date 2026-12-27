# Session handling

1. Signing in calls `POST /api/auth/login`. The returned JWT is stored in the httpOnly `__access_token`
   cookie, which expires together with the token. Page scripts never see it.
2. `getCurrentUser()` (`src/lib/auth/session.ts`) asks the backend who the token belongs to, once per
   request. Nothing the browser sends about the user is trusted.
3. An expired session returns to the login page. An unreachable backend shows an error page instead.
4. There is no refresh token: after `Jwt:ExpiresMinutes` (8 hours) users sign in again.
5. `signOut()` (`src/features/auth/sign-out.ts`) clears the cookies, stored notifications and old page caches.

The live connection (`/ticketHub`) and attachments (`/api/attachments/*`) pass through this app, which
forwards the cookie to the backend. The backend checks access to every ticket, reply and file.
