# Full-Stack Developer Portfolio

A bilingual (Uzbek / English) developer portfolio with a custom content-management dashboard.

| Part      | Stack |
|-----------|-------|
| Frontend  | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion, GSAP ScrollTrigger, Lucide, React Hook Form + Zod |
| Backend   | Django 5.2, Django REST Framework, Simple JWT, PostgreSQL (SQLite locally), WhiteNoise, optional S3-compatible media |

```
Portfolio/
├── backend/            Django API (apps: core, profiles, projects, skills, experience, education, services, contact)
├── frontend/           Next.js site + admin dashboard (/admin)
├── render.yaml         Render blueprint (API + PostgreSQL)
└── README.md
```

---

## Features

**Public site:** hero, bento project grid with case-study pages (`/projects/<slug>`), skills (grouped, no invented percentages), cosmic experience timeline, about, services, a contact form that saves to the database, and SEO (localized metadata, Open Graph, sitemap, robots, JSON-LD).

**Language:** Uzbek is the default. The choice is stored in a `lang` cookie, so it survives a refresh. `?lang=en` works for shared links. Every piece of content has `_uz` and `_en` fields; if one is empty, the other is shown.

**Admin dashboard (`/admin`):** dashboard with stats and activity, then CRUD for projects (gallery, cover, technologies, featured/published, ordering), skills, experience, education, services, contact messages (read/unread, search, delete), profile (photo, CV) and site settings (SEO, social links, availability, default language). It also has a password change screen.

**Security**
- Only staff users can log in. Passwords are hashed by Django and never stored in the frontend.
- JWTs live only in `httpOnly`, `SameSite=Strict` cookies (`Secure` in production). The browser never sees a token.
- Next.js route handlers proxy admin calls to Django (backend-for-frontend pattern). The proxy uses a path allowlist and an Origin check on mutations, and refreshes the access token automatically.
- Access token lasts 15 minutes; refresh tokens rotate and are blacklisted on logout.
- Rate limits: contact 5/hour, login 10/hour, anonymous 300/hour.
- The contact form has a honeypot field and server-side validation.
- CORS allows trusted origins only. Production adds HSTS, SSL redirect and secure cookies, plus security headers on both apps.
- Uploads are checked for type and size (images ≤ 4 MB, CV PDF ≤ 5 MB).
- Public endpoints return published or visible content only. Admin endpoints require `IsAdminUser`.

---

## Local development

Requirements: **Python 3.11+**, **Node.js 20+**.

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows:  .venv\Scripts\activate      macOS/Linux:  source .venv/bin/activate
python -m pip install -r requirements.txt

cp .env.example .env            # then set DJANGO_SECRET_KEY (any long random string)
python manage.py migrate
python manage.py seed_content   # optional demo content in UZ/EN (--force to overwrite)
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

Generate a secret key:

```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

- API docs: http://127.0.0.1:8000/api/docs/ (available when `DJANGO_DEBUG=true`)
- Health check: http://127.0.0.1:8000/api/health/
- Run the tests: `python manage.py test`

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev          # http://localhost:3000   (admin: http://localhost:3000/admin)
```

Other scripts: `npm run lint`, `npm run typecheck`, `npm run build`, `npm start`.

> **Windows note:** on some machines Windows Smart App Control blocks Next.js' native compiler
> (`@next/swc-win32-x64-msvc`). For that case the project ships `@next/swc-wasm-nodejs`, and a
> `postinstall` script prepares it as a WebAssembly fallback. The scripts use `--webpack`, so
> dev and build keep working either way. On Linux/macOS (and Vercel), the native compiler is used.

To test a production build locally against `127.0.0.1`, set `NEXT_IMAGE_ALLOW_LOCAL_IP=true` in `.env.local`. Never set it on Vercel.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `DJANGO_SECRET_KEY` | prod | Long random string. Production refuses to start without it. |
| `DJANGO_DEBUG` | | `true` locally, `false` in production (default `false`). |
| `DJANGO_ALLOWED_HOSTS` | prod | Comma-separated hostnames. Render/Railway hostnames are added automatically. |
| `DATABASE_URL` | prod | `postgres://user:pass@host:5432/db`. Empty means SQLite. |
| `CORS_ALLOWED_ORIGINS` | prod | Frontend origin(s), e.g. `https://yourname.vercel.app`. |
| `CSRF_TRUSTED_ORIGINS` | prod | API origin(s) for the built-in Django admin, e.g. `https://api.example.com`. |
| `NUM_PROXIES` | prod | `1` behind Render/Railway, so rate limits use the real client IP. |
| `AWS_STORAGE_BUCKET_NAME`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_ENDPOINT_URL`, `AWS_S3_REGION_NAME`, `AWS_S3_CUSTOM_DOMAIN` | prod | S3-compatible media storage (S3, Cloudflare R2, Backblaze B2). |
| `EMAIL_*`, `DEFAULT_FROM_EMAIL`, `CONTACT_NOTIFY_EMAIL` | | Optional email notification for new contact messages. |
| `THROTTLE_CONTACT`, `THROTTLE_LOGIN`, `THROTTLE_ANON` | | Override rate limits. |
| `JWT_ACCESS_MINUTES`, `JWT_REFRESH_DAYS` | | Token lifetimes (15 minutes / 7 days by default). |

### Frontend (`frontend/.env.local` / Vercel)

| Variable | Description |
|----------|-------------|
| `API_URL` | URL the Next.js **server** uses to reach Django. |
| `NEXT_PUBLIC_API_URL` | Public Django URL used by the browser (contact form) and for media. |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site (canonical URLs, sitemap, Open Graph). |
| `NEXT_PUBLIC_MEDIA_URL` | Optional. CDN / bucket domain for uploaded media, so `next/image` can optimise it. |

---

## Deployment

The recommended setup is **Django + PostgreSQL on Render (or Railway)** and **Next.js on Vercel**. Deploy the backend first.

### Backend on Render

1. Push the repository to GitHub.
2. In Render, create a **New → Blueprint** and select the repo. `render.yaml` creates the PostgreSQL database and the `portfolio-api` web service, generates `DJANGO_SECRET_KEY`, and connects `DATABASE_URL`.
3. Fill in the variables marked `sync: false`:
   - `CORS_ALLOWED_ORIGINS=https://<your-vercel-domain>`
   - `CSRF_TRUSTED_ORIGINS=https://<your-api-domain>`
   - The S3/R2 credentials for media. Render's disk is ephemeral, so uploads are lost on redeploy without object storage.
4. The build runs `backend/build.sh` (`pip install`, `collectstatic`, `migrate`). gunicorn serves the app, and the health check is `/api/health/`.
5. Create the admin user from the service **Shell**:
   ```bash
   python manage.py createsuperuser
   python manage.py seed_content     # optional demo content
   ```

### Backend on Railway (alternative)

1. Create a project from the repo and set the service **Root Directory** to `backend`.
2. Add a **PostgreSQL** plugin and reference its `DATABASE_URL` in the service variables.
3. Add `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`, `NUM_PROXIES=1`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` and the S3 variables.
4. `backend/railway.json` runs `collectstatic` at build time and `migrate` before each deploy, then starts gunicorn.
5. Run `python manage.py createsuperuser` with `railway run` or from the service shell.

### Frontend on Vercel

1. **Add New → Project**, import the repo, and set **Root Directory** to `frontend`. Vercel detects Next.js automatically.
2. Set the environment variables:
   ```
   API_URL=https://<your-api-domain>
   NEXT_PUBLIC_API_URL=https://<your-api-domain>
   NEXT_PUBLIC_SITE_URL=https://<your-vercel-domain>
   NEXT_PUBLIC_MEDIA_URL=https://<your-media-domain>   # if using a custom media domain
   ```
3. Deploy. Then make sure the backend's `CORS_ALLOWED_ORIGINS` contains the final Vercel domain (and any custom domain), and redeploy the API if you changed it.

Notes:
- Vercel functions limit request bodies to about 4.5 MB. Admin uploads pass through the Next.js proxy, which is why the upload limit is 4 MB.
- Content edits in the dashboard refresh the public pages immediately. Otherwise, pages are re-fetched at most every 60 seconds.

### Checklist after deploying

- [ ] `https://<api>/api/health/` returns `{"status": "ok"}`
- [ ] The site loads in Uzbek, the language switcher works, and the choice survives a refresh
- [ ] You can log in at `/admin/login`; editing the profile changes the public site
- [ ] Sending the contact form creates a message under **Admin → Messages**
- [ ] Image uploads display (object storage configured)
- [ ] Change the admin password under **Admin → Settings**

---

## API overview

| Prefix | Access | Purpose |
|--------|--------|---------|
| `/api/public/site/` | public | Profile + site settings |
| `/api/public/projects/`, `/skills/`, `/experience/`, `/education/`, `/services/` | public, read-only | Published / visible content |
| `/api/public/contact/` | public, `POST`, throttled | Create a contact message |
| `/api/auth/login/`, `/refresh/`, `/logout/`, `/me/`, `/change-password/` | staff | JWT authentication |
| `/api/admin/...` | staff only | Full CRUD for every resource, dashboard stats |
| `/django-admin/` | superuser | Django's built-in admin (fallback) |

Never commit `.env` files, `db.sqlite3`, or `media/`; the root `.gitignore` already excludes them.
