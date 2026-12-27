# ChatGPT Clone

A React and Express chat application with password authentication, Google Sign-In, JWT sessions, MySQL persistence, and Gemini responses.

## Architecture

- React Context owns authentication state and React Router protects chat routes.
- Express uses controller, service, validation, middleware, and database layers.
- MySQL stores password/Google users, conversations owned by users, and message history.
- Gemini receives history only from the authenticated user's selected conversation.
- The old shared `conversations` table is preserved as `legacy_shared_messages` during migration and is never exposed by the chat APIs.

## Local setup

Backend:

```powers
cd Backend
cp .env.example .env
npm install
npm run migrate
npm start
```

Frontend:

```powers
cd Frontend
cp .env.example .env
npm install
npm run dev
```

The frontend is served at `http://localhost:5173` and the API at `http://localhost:3001` by default.

## Database migration

Back up the database before migration:

```sql
mysqldump -u USER -p DATABASE_NAME > chatgpt_clone_backup.sql
```

Then run:

```powers
cd Backend
npm run migrate
```

The migration creates `_migrations` tracking, renames an existing old shared `conversations` table to `legacy_shared_messages`, and creates `users`, normalized `conversations`, and `messages` tables. It is safe to rerun.

For a fresh installation, `Backend/db/schema.sql` creates the normalized structure. Never run it as a replacement for migration against a populated database.

## Environment

Backend variables are documented in `Backend/.env.example`. `JWT_SECRET` and `GEMINI_API_KEY` must be configured. `GOOGLE_CLIENT_ID` is required for Google Sign-In.

Frontend variables are documented in `Frontend/.env.example`. Use the same Google Web Client ID in frontend and backend.

## Google Cloud configuration

Create or use a Google OAuth 2.0 **Web application** client. Register these Authorized JavaScript origins:

- `https://chat.zelalem.tech`
- `http://localhost:5173`

Do not include page paths or trailing paths. Configure the resulting Client ID as `VITE_GOOGLE_CLIENT_ID` in the frontend and `GOOGLE_CLIENT_ID` in the backend.

## API endpoints

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/google`
- `GET /api/auth/me`

Chat (Bearer JWT required):

- `GET /api/chat/conversations`
- `POST /api/chat/conversations`
- `GET /api/chat/conversations/:conversationId/messages`
- `POST /api/chat/conversations/:conversationId/messages`

The backend never accepts a user ID as chat ownership proof. All conversation and message queries require the JWT identity.

## Verification

```powers
cd Backend
npm install
npm test

cd ../Frontend
npm install
npm run lint
npm run build
```

Before deployment, configure CORS origins with `FRONTEND_URLS` (comma-separated) or `FRONTEND_URL`, MySQL credentials, a strong JWT secret, Gemini credentials, and the production Google Client ID.
