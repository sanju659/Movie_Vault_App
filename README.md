<h1 align="center">
  <img src="./public/film.jpg" width="40" />
  WatchVault
</h1>

**Your personal cinema diary.** Discover movies and TV series, build your own collection, record every viewing, and follow the actors and directors you love.

Built with Next.js, TypeScript, MongoDB and the TMDB API.

[Live Demo](https://movie-vault-app-gamma.vercel.app/) · [Screenshots](#screenshots) · [Features](#features) · [Tech Stack](#tech-stack) · [Setup](#installation--setup) · [Security](#security-features) · [API](#api-documentation)

## Live Demo

🔗 **[View the live app](https://movie-vault-app-gamma.vercel.app/)**

## Screenshots

| Landing page | Dashboard |
| --- | --- |
| ![Landing page](screenshots/landing.png) | ![Dashboard](screenshots/dashboard.png) |

| Discover | Search |
| --- | --- |
| ![Discover](screenshots/discover.png) | ![Search](screenshots/search.png) |

| Title details | My Collection |
| --- | --- |
| ![Title details](screenshots/title-details.png) | ![My Collection](screenshots/collection.png) |

| Watch history | Person page |
| --- | --- |
| ![Watch history](screenshots/history.png) | ![Person page](screenshots/person.png) |

## Features

**Discover and search**
- Trending, popular and top-rated movies and series, plus upcoming movies
- Search movies, TV series and people
- Browse by year, genre, minimum TMDB rating and original language, with sorting
- Detail pages with cast, directors or creators, and recommendations

**Personal library**
- Mark titles as Watchlist, Watching or Watched
- Rate from 0.5 to 5 stars
- Filter by status, type, genre, release year and rating
- Search and sort your collection

**Viewing diary**
- Record viewing dates and notes, with automatic rewatch detection
- Timeline grouped by month
- Timezone-aware dates, so a late-night viewing stays on the right day

**People**
- Save actors, directors and creators
- See how many of a person's titles you have watched

**Account**
- Sign up, log in and log out
- Password reset by email, and password change
- Export your data as JSON
- Delete your account and all your data

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions) |
| UI | React 19, Tailwind CSS 4, React Icons |
| Language | TypeScript |
| Database | MongoDB with Mongoose |
| Authentication | JWT sessions (`jose`), Argon2id (`@node-rs/argon2`) |
| Validation | Zod |
| Email | Nodemailer (SMTP) |
| Movie data | TMDB API |
| Deployment | Vercel |

## Project Structure

```text
├── app/
│   ├── (app)/            # Signed-in pages: dashboard, discover, search,
│   │                     # collection, history, movie, tv, person, settings
│   ├── api/              # Route handlers: auth, users, health
│   ├── login/            # Public auth pages
│   ├── signup/
│   ├── forgot-password/
│   ├── reset-password/
│   ├── privacy/
│   ├── terms/
│   └── page.tsx          # Landing page
├── components/           # Reusable UI components
├── lib/                  # Shared types, constants and helpers
├── server/               # Server-side code
│   ├── actions/          # Server Actions
│   ├── auth/             # Passwords, sessions, origin checks
│   ├── models/           # Mongoose models
│   ├── services/         # Business logic and TMDB client
│   └── validation/       # Zod schemas
├── public/               # Static assets
└── screenshots/          # README images
```

## Installation & Setup

### Prerequisites

- Node.js 20.19 or later
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A [TMDB](https://www.themoviedb.org/settings/api) API Read Access Token

### Steps

```bash
git clone https://github.com/sanju659/Movie_Vault_App.git
cd Movie_Vault_App
npm install
cp .env.example .env.local
```

Fill in `.env.local` (see below), then start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

## Environment Variables

### Required

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `TMDB_READ_ACCESS_TOKEN` | TMDB API Read Access Token |
| `SESSION_SECRET` | At least 32 characters. Generate with `openssl rand -base64 48` |

### Required in production for email

| Variable | Description |
| --- | --- |
| `APP_URL` | Public URL of the app, used for links in emails |
| `SMTP_USER` | SMTP username |
| `SMTP_PASSWORD` | SMTP password (for Gmail, use an App Password) |

In local development, if the SMTP credentials are blank, emails are printed in the terminal instead of being sent.

### Optional

| Variable | Default |
| --- | --- |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `465` |
| `EMAIL_FROM` | `WatchVault <SMTP_USER>` |
| `PASSWORD_RESET_TTL_MINUTES` | `30` |
| `SESSION_COOKIE_NAME` | `wv_session` |
| `SESSION_TTL_DAYS` | `30` |
| `AUTH_THROTTLE_LIMIT` | `5` |
| `THROTTLE_WINDOW_SECONDS` | `60` |
| `TMDB_BASE_URL` | `https://api.themoviedb.org/3` |
| `TMDB_REQUEST_TIMEOUT_MS` | `8000` |
| `TMDB_DETAILS_TTL_DAYS` | `7` |
| `LIBRARY_SNAPSHOT_MAX_AGE_DAYS` | `30` |

## Security Features

- **Password hashing** with Argon2id
- **Sessions** in signed, HTTP-only, SameSite cookies (Secure in production)
- **Session revocation** on password change or reset, across other devices
- **Rate limiting** on authentication and sensitive account actions, with hashed keys
- **Password reset tokens** that are single-use, expiring and stored only as hashes
- **Account enumeration protection** on login and forgot-password
- **Origin checks** on state-changing API routes
- **Input validation** with Zod
- **Data isolation**: user data queries are scoped to the signed-in user
- **Security headers**, including HSTS, frame protection and a baseline Content Security Policy

## Database Design

| Collection | Purpose | Key indexes |
| --- | --- | --- |
| `users` | Accounts and preferences | Unique `email` |
| `libraryitems` | Status, rating and title snapshot | Unique `userId + mediaType + tmdbId` |
| `watchevents` | Viewing dates and notes | `userId + watchedOn` |
| `savedpeople` | Saved actors and filmmakers | Unique `userId + personId` |
| `tmdbcaches` | Shared cache of title details | Unique `mediaType + tmdbId` |
| `ratelimits` | Temporary request counters | TTL on `expiresAt` |

Viewing history is stored separately from the library, so it can be kept when a title is removed.

## API Documentation

| Method | Endpoint | Auth | Description |
| --- | --- | :---: | --- |
| `POST` | `/api/auth/register` | No | Create an account |
| `POST` | `/api/auth/login` | No | Log in |
| `POST` | `/api/auth/logout` | No | Log out |
| `GET` | `/api/auth/me` | Yes | Get the current user |
| `POST` | `/api/auth/forgot-password` | No | Request a reset link |
| `POST` | `/api/auth/reset-password` | Token | Set a new password |
| `PATCH` | `/api/users/me` | Yes | Update timezone |
| `DELETE` | `/api/users/me` | Yes | Delete account |
| `PATCH` | `/api/users/me/password` | Yes | Change password |
| `GET` | `/api/users/me/export` | Yes | Download your data |
| `GET` | `/api/health` | No | Check app and database health |

Library, rating, viewing and saved-people changes are handled by Server Actions.

## Future Improvements

- [ ] Written reviews
- [ ] Custom collections
- [ ] Episode-level tracking for TV series
- [ ] Automated tests
- [ ] Stricter Content Security Policy

## Author & Contact

**Your Name**

- GitHub: [@sanju659](https://github.com/sanju659)
- LinkedIn: [Your profile](https://www.linkedin.com/in/sanjumondal03/)

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.
