# Authentication & Security Flow

This document describes the authentication mechanisms and security patterns implemented in the Manga Online Frontend.

## 🔐 Authentication Overview

The application uses a cookie-based session system managed by the backend. The frontend is responsible for initiating requests, handling OAuth redirects, and maintaining the global authentication state via Redux.

### 1. Standard Authentication Flow
- **Signup**: User submits data $\rightarrow$ `AuthApiService.signup` $\rightarrow$ Backend sends verification email $\rightarrow$ User is prompted to verify email.
- **Login**: User submits credentials $\rightarrow$ `AuthApiService.login` $\rightarrow$ Backend sets session cookie $\rightarrow$ Redux state updated to `isLoggedIn: true`.
- **Session Initialization**: On application mount, `SessionProvider` triggers `UserApiService.getMe()` to verify if a session cookie is already present and active.

### 2. OAuth2 Flow
The application supports external authentication providers (e.g., Google).

**Sequence**:
1. **Initiation**: User clicks "Login with [Provider]" $\rightarrow$ `OAuthApiService.initiateOAuth` $\rightarrow$ Backend returns a redirect URL $\rightarrow$ Frontend redirects user to the Provider.
2. **Callback**: User authenticates with Provider $\rightarrow$ Provider redirects back to frontend with `code` and `state` $\rightarrow$ Frontend calls `OAuthApiService.handleOAuthCallback` $\rightarrow$ Backend verifies code and sets session cookie.
3. **Linking**: Authenticated users can link/unlink OAuth accounts via `linkOAuthAccount` and `unlinkOAuthAccount` services.

### 3. Account Recovery
- **Password Forget**: User submits email $\rightarrow$ `AuthApiService.passwordForget` $\rightarrow$ Backend sends reset token.
- **Password Reset**: User visits reset page with `token` $\rightarrow$ Submits new password via `AuthApiService.passwordReset`.

---

## 🛡️ Security & Session Management

### 1. Automatic Token Refresh
To prevent sudden session expiration during active use, the project implements an automatic refresh mechanism.

**Mechanism**: `Responser` $\rightarrow$ `SessionRefresher`
- **Intercept**: When `Responser.fetchWithAuth` receives a `401 Unauthorized` response.
- **Refresh**: It invokes `SessionRefresher.refreshOnce()`, which calls the `/auth/refresh` endpoint.
- **Retry**:
  - If refresh is **OK**: The original request is retried once.
  - If refresh is **Expired/Error**: The session is considered dead, and the user is effectively logged out.

### 2. Request Credentials
All authentication-related requests use `credentials: 'include'` in the `fetch` options. This ensures that the browser sends the session cookies with every request to the backend.

### 3. Client-Side State Protection
- **Redux Protection**: The `userSlice` tracks the `isLoggedIn` state.
- **Route Protection**: Components use `isLoggedIn` to conditionally render protected views or redirect unauthenticated users.
- **UI Guards**: The `usePopup` hook can be configured with `checkIsLoggedUser: true` to block unauthorized users from opening specific UI elements.

---

## 🔄 Summary Table: Auth Actions

| Action | Service Method | Redux Effect | Key Endpoint |
| :--- | :--- | :--- | :--- |
| Login | `AuthApiService.login` | `isLoggedIn` $\rightarrow$ `true` | `/auth/login` |
| Logout | `AuthApiService.logout` | `isLoggedIn` $\rightarrow$ `false` | `/auth/logout` |
| OAuth Init | `OAuthApiService.initiateOAuth`| Redirects User | `/oauth/{provider}/url` |
| OAuth Callback| `OAuthApiService.handleOAuthCallback`| `isLoggedIn` $\rightarrow$ `true` | `/oauth/{provider}/callback` |
| Refresh | `SessionRefresher` | Internal retry logic | `/auth/refresh` |
