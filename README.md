# Anime Simple

Anime Simple is a cinematic anime discovery app powered by a React/Vite frontend and a Django API proxy for the public Jikan API.

## Features

- Browse popular, airing, upcoming, and most-favorited anime.
- Search anime by title with type, status, rating, and sort filters.
- View detail pages with synopsis, stats, trailer, streaming links, and related titles.
- Save favorites locally in the browser.
- Jump to a random anime.

## Local Development

Backend:

```bash
cd backend
..\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Frontend:

```bash
cd frontend
npm install
npm start
```

Local URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://127.0.0.1:8000`

## Production Deployment

### Frontend on Netlify

Use `frontend` as the Netlify base/package directory.

- Build command: `npm run build`
- Publish directory: `dist`
- Node version: `24`
- Environment variable: `VITE_API_BASE_URL=https://your-render-service.onrender.com/api`

The frontend includes `frontend/netlify.toml`, including the SPA rewrite for direct visits to routes like `/anime/52991`.

### Backend on Render

Use the root `render.yaml` blueprint, or create a Render Python web service manually with:

- Root directory: `backend`
- Build command: `bash build.sh`
- Start command: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`
- Health check path: `/api/health/`

Required Render environment values:

- `DJANGO_SECRET_KEY`: generated secret value.
- `DJANGO_DEBUG`: `False`.
- `DJANGO_CORS_ALLOWED_ORIGINS`: your Netlify URL, for example `https://your-site.netlify.app`.
- `DJANGO_CSRF_TRUSTED_ORIGINS`: same origin list as above.
- `DJANGO_ALLOWED_HOSTS`: optional for custom domains; Render's default hostname is auto-detected.
- `DATABASE_URL`: optional PostgreSQL URL. If omitted, Django falls back to SQLite.

## Checks

```bash
cd frontend
npm ci
npm test
npm run build
npm audit

cd ../backend
..\venv\Scripts\python.exe manage.py test
..\venv\Scripts\python.exe manage.py check --deploy
..\venv\Scripts\python.exe -m pip_audit -r requirements.txt
```

## API Routes

- `GET /api/health/`
- `GET /api/anime/top/`
- `GET /api/anime/search/?q=naruto`
- `GET /api/anime/random/`
- `GET /api/anime/<anime_id>/`
