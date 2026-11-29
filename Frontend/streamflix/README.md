# 🎬 StreamFlix — Frontend

A React frontend for a university streaming application project.

StreamFlix provides a film catalogue, film details, account registration and activation, login, and individual profiles. It communicates with a separate Spring Boot backend through an HTTP API.

> **Project status:** Active development. Account authentication and catalogue integration are implemented. Some profile features, search, filtering, and the player remain interface mockups.

## Technology Stack

| Technology | Responsibility |
|---|---|
| React | Components and application state |
| Vite | Development server and build tooling |
| JavaScript / JSX | Application logic and markup |
| React Router | Client-side routing |
| SCSS Modules | Component-scoped styles |
| CSS custom properties | Shared colours and styling values |
| Fetch API | Communication with the backend |
| React Context | Shared authentication state |

**Backend:** Java, Spring Boot, Spring Security, Spring Data JPA, and PostgreSQL.

The frontend communicates with the backend API and does not access the database directly.

## Current Features

| Feature | Status |
|---|---|
| Film catalogue | Loads films from the backend |
| Film details | Loads an individual film by ID |
| Film creation | Form and POST integration added; authenticated submission needs verification |
| Film posters | Shared local placeholder image |
| Account registration | Connected to the backend |
| Account activation | Reads the activation link and submits an activation request |
| Login | Stores the returned access token and profile ID in context |
| Profile creation | Creates a profile and receives authentication data |
| Session restoration | Requests a new access token after a page reload |
| Access-token refresh | Shared request helper retries once after a `401` response |
| Logout API method | Implemented; interface integration should be checked |
| Protected routes | Require an access token in frontend state |
| Unknown routes | Display the 404 page |
| Profile page and preferences | Interface with demonstration data |
| Search and filtering | Interface only |
| Profile switching and image upload | Not implemented |
| Video player | Visual mockup without video playback |
| Password recovery | Form layout; complete recovery flow not implemented |
| Email delivery | Not implemented |

Age-based visibility must be enforced by the backend using the selected profile's stored age. Frontend controls alone do not enforce access restrictions.

## Getting Started

### Install dependencies

Run these commands in the frontend directory containing `package.json`:

```bash
npm install
npm run dev
```

Open the URL printed by Vite. The expected development address is:

```text
http://localhost:5173
```

### Start the backend

Start PostgreSQL and the Spring Boot application.

If the backend uses Docker Compose, run this from its configuration directory:

```bash
docker compose up -d
```

Then start Spring Boot, for example through IntelliJ IDEA.

| Service | Expected address |
|---|---|
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:8080` |

The backend CORS configuration must allow the actual frontend origin. If Vite selects a different port, update the configuration or restore the expected port.

## Project Structure

| Location | Purpose |
|---|---|
| `src/main.jsx` | Application entry point and AuthProvider wrapper |
| `src/App.jsx` | Routes and initial loading check |
| `src/context/AuthContext.js` | Authentication context definition |
| `src/context/AuthProvider.jsx` | Authentication state and session restoration |
| `src/api/authApi.js` | Authentication API methods |
| `src/api/fetchWithAuth.js` | Bearer-token requests with one refresh retry |
| `src/pages/` | Page components and their SCSS Modules |
| `src/components/FilmCard/` | Reusable film card |
| `src/components/ui/Input/` | Shared input component |
| `src/assets/images/` | Local images and placeholders |
| `src/styles/global.scss` | Global styles and shared colours |

Context and provider are kept in separate files to support the React Fast Refresh lint rule.

## Authentication State

`AuthProvider` wraps the application and provides:

| Value | Purpose |
|---|---|
| `accessToken` | Current access token, stored in memory |
| `profileId` | Selected profile identifier |
| `isLoading` | Whether initial session restoration is running |
| `saveAuth(token, id)` | Updates the token and selected profile |

Components access these values with:

```jsx
const { accessToken, profileId, saveAuth } = useContext(AuthContext);
```

`saveAuth` uses `useCallback` so its function reference remains stable across provider renders.

Access tokens are not stored in `localStorage`. The refresh token is stored in an HttpOnly cookie managed by the browser.

## Registration and Activation

### Registration

The registration form sends:

```json
{
  "email": "viewer@example.com",
  "password": "example-password",
  "password_check": "example-password"
}
```

The backend creates an inactive account and stores a BCrypt password hash.

During local development, the registration endpoint returns an activation URL as plain text:

```text
http://localhost:5173/activate?token=<token>&id=<accountId>
```

The frontend reads this response with `response.text()`. The link can currently be logged to the console for testing.

Once email delivery is implemented, the backend should send the link by email and stop returning it in the registration response.

### Activation

The `/activate` page reads `token` and `id` from the query string.

When the user clicks the activation button, it sends:

```json
{
  "token": "<activation-token>",
  "id": 4
}
```

The backend validates the token and activates the account.

The activation token is separate from both the access token and the CSRF token.

## Login and Profile Creation

Login submits:

```json
{
  "email": "viewer@example.com",
  "password": "example-password",
  "profileName": "Main profile"
}
```

Profile creation submits:

```json
{
  "email": "viewer@example.com",
  "password": "example-password",
  "profileName": "Main profile",
  "age": 21
}
```

After successful profile creation, the backend also performs login.

Both flows return authentication data:

```json
{
  "accessToken": "<access-token>",
  "profileId": 1
}
```

The frontend stores the result:

```jsx
saveAuth(data.accessToken, data.profileId);
```

The browser also receives the refresh cookie.

One account can contain multiple profiles. The backend must verify that a requested profile belongs to the authenticated account.

## Session Restoration

A full browser reload clears React state, including the in-memory access token.

To restore the session:

1. `AuthProvider` starts with `isLoading` set to `true`.
2. Its effect calls `authApi.refreshAccessToken()`.
3. The browser sends the refresh cookie.
4. The backend validates it and returns a new access token.
5. The provider saves the result and sets `isLoading` to `false`.

While restoration is running, `App` displays a loading message instead of evaluating protected routes:

```jsx
if (isLoading) {
    return <p>Loading...</p>;
}
```

This prevents an immediate redirect to login before the refresh request finishes.

If restoration fails, the current implementation logs the error and completes loading without an access token. An expired session requires signing in again, not registering a new account.

### Selected profile after reload

The current provider reads:

```jsx
setProfileId(data.profileId ?? null);
```

The selected profile is restored only if `/refresh` returns `profileId`. If the endpoint returns only an access token, profile selection needs a separate restoration mechanism.

## CSRF and Cookies

Authentication POST requests use CSRF protection.

The frontend first calls:

```text
GET /api/auth/csrf
```

The response contains the token and header name. The browser also receives the CSRF cookie.

The following POST request includes:

```js
credentials: 'include',
headers: {
    'Content-Type': 'application/json',
    [csrf.headerName]: csrf.token,
}
```

These settings have different purposes:

- `credentials: 'include'` allows the browser to accept and send cookies for these cross-origin requests.
- The CSRF header supplies the token that Spring Security validates against the cookie.

The current API methods request CSRF data before each authentication POST. This does not necessarily generate a new token when a valid CSRF cookie already exists.

GET requests such as loading films do not require a CSRF header under the current configuration.

Protected POST, PUT, PATCH, and DELETE requests still require CSRF protection, in addition to any required Bearer token.

## Authenticated Requests and Token Refresh

Protected requests send:

```http
Authorization: Bearer <access-token>
```

`fetchWithAuth()` handles the following process:

1. Send the request with the current access token.
2. If the response is `401`, call `refreshAccessToken()`.
3. Pass the new token to the supplied `onRefresh` callback.
4. Retry the original request once with the new token.
5. Return the response to the caller.

Example:

```js
const response = await fetchWithAuth(
    'http://localhost:8080/film',
    {},
    accessToken,
    (newToken) => saveAuth(newToken, profileId),
);
```

The helper returns a Fetch `Response`. The calling component checks `response.ok` and reads its body.

By contrast, `authApi.refreshAccessToken()` already returns parsed JSON. Its result does not have `.ok` or `.json()`.

The helper does not automatically add CSRF headers to protected write requests. Those must be supplied through the request options.

### HTTP status handling

| Status | Meaning in this authentication flow |
|---|---|
| `401` | Authentication is missing or invalid; attempt one refresh |
| `403` | Access denied or CSRF validation failed; do not automatically refresh |
| `500` | Server error; refreshing the token does not resolve it |

The backend uses an `authenticationEntryPoint` for `401` responses and an `accessDeniedHandler` for `403` responses.

The JWT filter leaves requests unauthenticated when it catches an invalid token. JWT parsing errors, including expiration, must be handled consistently by `JwtService`.

### Avoiding duplicate catalogue loading

The Home page keeps the latest token in a ref:

```jsx
const tokenRef = useRef(accessToken);
const isAuthenticated = Boolean(accessToken);
```

A separate effect updates the ref when the access token changes.

The catalogue-loading effect depends on:

```jsx
[isAuthenticated, profileId, saveAuth]
```

Refreshing an existing token leaves `isAuthenticated` equal to `true`. This avoids restarting catalogue loading solely because the token changed.

The request helper performs the necessary retry itself.

### Effect cleanup

Loading effects use a `cancelled` flag to ignore results after cleanup.

React invokes the cleanup when the component unmounts or before rerunning the effect.

This flag does not cancel the HTTP request itself.

## Authentication Endpoints

Base URL:

```text
http://localhost:8080/api/auth/
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/csrf` | Obtain CSRF data |
| POST | `/create-account` | Register an inactive account |
| POST | `/activate` | Activate an account |
| POST | `/create-profile` | Create a profile and log in |
| POST | `/login` | Log in with account credentials and profile name |
| POST | `/refresh` | Obtain a new access token using the refresh cookie |
| POST | `/logout` | Revoke the refresh token and clear its cookie |

These authentication endpoints do not require an access token under the current configuration. POST requests still require valid CSRF data.

## Routing and Navigation

| URL | Page | Access |
|---|---|---|
| `/` | Home | Protected |
| `/film/:id` | Film details | Protected |
| `/profile` | Profile | Protected |
| `/create-film` | Create film | Protected |
| `/register` | Registration | Public |
| `/login` | Login | Public |
| `/create-profile` | Create profile | Public |
| `/activate` | Account activation | Public |
| `/change-password` | Password recovery form | Public |
| Unmatched path | Not found | Public |

The activation route is `/activate`; `token` and `id` are query parameters, not part of the route definition.

Use `Link` and `useNavigate` for internal navigation:

```jsx
<Link to="/profile">Profile</Link>
```

```jsx
navigate('/', { replace: true });
```

`replace: true` replaces the current browser-history entry.

Frontend route protection controls which page is displayed. The backend remains responsible for authentication, ownership checks, and permissions.

## Film API

Base URL:

```text
http://localhost:8080
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/film` | Retrieve films |
| GET | `/film/{id}` | Retrieve a film by ID |
| POST | `/film/add` | Create a film |

Film data currently includes:

| Property | Purpose |
|---|---|
| `id` | Film identifier |
| `name` | Title |
| `description` | Description |
| `minAge` | Minimum viewer age |
| `genre` | Genre |

The frontend uses a shared local poster image. Poster and video uploads are not implemented.

Film cards receive their ID separately from React's `key`:

```jsx
<FilmCard
    key={film.id}
    id={film.id}
    image={poster}
    title={film.name}
    genre={film.genre}
/>
```

Cards link to `/film/${id}`, and the Film page reads the ID using `useParams()`.

## Forms and Styling

Forms use controlled inputs:

```jsx
<Input
    id="email"
    label="Email address"
    type="email"
    value={email}
    onChange={setEmail}
/>
```

The shared Input component passes the entered string to its callback:

```jsx
onChange={(event) => onChange(event.target.value)}
```

Form submit handlers call `event.preventDefault()` to prevent a browser reload.

Shared styles and colours are defined in:

```text
src/styles/global.scss
```

Page and component styles use `.module.scss` files:

```jsx
import styles from './Home.module.scss';
```

```scss
.card {
    background: var(--color-surface);
    color: var(--color-text);
}
```

Local images are imported from their actual source location:

```jsx
import poster from '../../assets/images/poster.jpg';
```

## Known Limitations and Next Steps

- Confirm selected-profile restoration when `/refresh` returns only an access token.
- Coordinate simultaneous `401` responses so multiple requests share one refresh operation.
- Improve user-facing handling of refresh failures and network errors.
- Complete logout interface integration and clear authentication state after logout.
- Verify authenticated film creation, including CSRF headers.
- Implement email delivery for activation.
- Add activation-token expiration.
- Complete password recovery.
- Implement profile switching, image upload, search, and filters.
- Verify age-based filtering throughout the film API.

Refresh-token rotation is not currently implemented.

## Troubleshooting

| Problem | What to check |
|---|---|
| Redirected to login during startup | Ensure route checks wait for `isLoading` to become false |
| Session is lost after reload | Inspect `/csrf`, `/refresh`, and the refresh cookie |
| Token restored but profile ID is missing | Check whether `/refresh` returns `profileId` |
| Films return `401` | Check the Bearer header and refresh request |
| Request returns `403` | Check CSRF data and backend permissions |
| CORS error | Verify the allowed origin, headers, and credentials configuration |
| Extra film request after token refresh | Check effect dependencies and the token ref |
| Effect reruns after provider renders | Ensure `saveAuth` uses `useCallback` |
| `response.json is not a function` | Check whether the API method already returned parsed JSON |
| Duplicate variable declaration | Remove repeated state or context declarations |
| Input cannot be edited | Check `value` and `onChange` |
| State log shows the previous value | State setters update a subsequent render |
| Fast Refresh export warning | Keep AuthContext and AuthProvider in separate files |

Use the browser's Console and Network tabs to inspect request headers, cookies, response status codes, and response bodies.

Do not commit passwords, access tokens, refresh tokens, or real activation links.