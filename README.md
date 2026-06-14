# Review System Frontend

React single-page application for the Review System REST API. Built with Vite, React, Material UI, and react-router-dom.

## Prerequisites

- Node.js 18+
- Review System backend running at `http://localhost:3000`

## Setup

```bash
cd review-system
npm install
cp .env.example .env
npm run dev
```

The dev server runs at [http://localhost:5173](http://localhost:5173).

### Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:3000` | Backend API base URL |

During development, Vite proxies `/api` requests to the backend to reduce CORS issues.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run tests in watch mode |
| `npm run test:run` | Run tests once |

## Authentication

- Login: `POST /api/auth/login`
- Signup: `POST /api/auth/signup`
- Password update: `PUT /api/auth/password/:userId`

There is no JWT. The logged-in user object is stored in `localStorage` under `currentUser` and managed by `AuthContext`.

## Roles and Navigation

| Role | Home route | Features |
|------|------------|----------|
| `admin` | `/admin` | Dashboard, user management, store management, browse stores |
| `user` | `/stores` | Browse stores, submit/update ratings, profile |
| `owner` | `/owner` | Owner dashboard, browse stores, profile |

## Sample Flow

1. Sign up as a normal user at `/signup`
2. Browse stores at `/stores` and open a store detail page
3. Submit a 1–5 star rating on the store detail page
4. Log in as an admin to manage users and stores at `/admin/users` and `/admin/stores`
5. Log in as a store owner to view ratings on `/owner`

## Validation Rules

Client-side validation mirrors the backend:

- **Name:** 20–60 characters
- **Password:** 8–16 characters, at least 1 uppercase, at least 1 special character
- **Address:** max 400 characters
- **Email:** valid email format
- **Rating:** integer 1–5

## Project Structure

```
src/
  components/     Shared UI (AppShell, DataTable, RatingStars, etc.)
  context/        AuthContext, NotificationContext
  pages/          Route pages by feature area
  services/       Axios API wrappers
  utils/          Validators and helpers
```
