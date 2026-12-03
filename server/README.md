# Synergize API and database

The API uses Node.js 20 or newer, Express, and MongoDB through Mongoose. Locally it runs as an Express server. In production, the Express app is deployed as the backend service in the single Vercel project and connects to MongoDB Atlas through request middleware.

## Local setup with Docker

From the repository root, start the local MongoDB service:

```powershell
docker compose up -d mongodb
```

Then configure and start the API:

```powershell
Set-Location server
Copy-Item .env.example .env
```

Set two different secrets of at least 32 characters in `server/.env` for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`. The example values are placeholders. Set `MONGODB_URI` to `mongodb://127.0.0.1:27017/synergize` for the local container, or use a MongoDB Atlas connection string. `.env` is ignored by Git; do not commit credentials.

Install dependencies, create indexes, seed shared catalog/provider records, and start the API:

```powershell
npm install
npm run db:indexes
npm run seed
npm run dev
```

The health endpoint is `http://localhost:5000/api/health`. The frontend development origin defaults to `http://localhost:5173`.

## Optional services

- Email verification, password reset, email change, and home invitations use Nodemailer with Gmail SMTP. Set `GMAIL_USER` and a Google App Password in `GMAIL_APP_PASSWORD`. App Passwords require 2-Step Verification; use `GMAIL_FROM` only for a sender alias already approved in Gmail. In local development without Gmail credentials, action links are printed to the server console and the registration verification request includes a development verification link.
- Profile image uploads need `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
- The AI Advisor needs `AI_API_KEY`; `AI_MODEL` is set to `gemini-3.5-flash-lite`. 
- Historical provider rates are maintained in `data/provider-rates.csv`. The file contains headers only; add rates from a cited provider advisory before syncing. No rate values are guessed or bundled.

## Vercel deployment

Create one Vercel project for the repository and keep its Root Directory at the repository root. Select **Services** as the project's framework, then deploy the root `vercel.json`. It defines a Vite `client` service and an Express `server` service, routes `/api/*` to Express, and sends all other paths to the React app. The client service includes an SPA fallback for React Router deep links. Vercel builds the two service roots independently.

Set these Vercel Environment Variables for Production (and Preview if those deployments should use the API):

- `NODE_ENV=production`
- `VITE_API_URL=/api` (client service build variable; API calls stay on the same origin)
- `MONGODB_URI` and, if needed, `DB_NAME`
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and optionally `GMAIL_FROM`
- `AI_API_KEY` and optionally `AI_MODEL`

Set `CLIENT_URL` to the production site origin so account links return to the Vercel-hosted frontend. Configure MongoDB Atlas Network Access to permit Vercel's backend service to reach the cluster, and restrict the Atlas database user to the Synergize database. Run `npm run db:indexes` once against the production database before deployment; production startup disables automatic index creation. Run the seed command when shared providers/catalog data needs to be initialized or updated.

Vercel keeps backend service instances warm and reuses the Mongoose connection where possible. The connection pool is capped at five sockets per instance by default; tune `MONGODB_MAX_POOL_SIZE` if the Atlas connection budget requires it. After deployment, verify `https://<your-domain>/api/health` returns `{"ok":true}` and test a React Router deep link directly.

The local Compose service stores data in the named `synergize-mongodb` volume. Back up or export production MongoDB data before schema/index changes.
