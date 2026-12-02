# Synergize API and database

The API uses Node.js 20 or newer, Express, and MongoDB through Mongoose. It does not start until its configuration is valid and MongoDB is reachable.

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

- Email verification, password reset, email change, and home invitations use the Resend API by default. Set `EMAIL_API_KEY` and `EMAIL_FROM`; set `EMAIL_PROVIDER=brevo` to use Brevo. In local development without email credentials, action links are printed to the server console and registration responses include a development verification link.
- Profile image uploads need `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
- The AI Advisor needs `AI_API_KEY`; `AI_MODEL` is set to `gemini-3.5-flash-lite`. 
- Historical provider rates are maintained in `data/provider-rates.csv`. The file contains headers only; add rates from a cited provider advisory before syncing. No rate values are guessed or bundled.

## Production database setup

Set `NODE_ENV=production`, `MONGODB_URI`, both JWT secrets, and `CLIENT_URL` in the hosting provider's secret settings. Add Cloudinary, email, and AI credentials if those features are enabled. Run `npm run db:indexes` once against the production database before deployment; production startup disables automatic index creation. Run the seed command when shared providers/catalog data needs to be initialized or updated.

The local Compose service stores data in the named `synergize-mongodb` volume. Back up or export production MongoDB data before schema/index changes.
