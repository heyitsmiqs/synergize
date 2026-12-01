# Synergize API

## Configure the server

Copy `.env.example` to `.env`, then set `MONGODB_URI` to a local MongoDB connection string or your MongoDB Atlas connection string. Keep `.env` private; it is ignored by Git.

The API checks its configuration and waits for MongoDB before it starts listening. If MongoDB is unavailable, startup fails with a message pointing to the connection settings. The server does not override the machine's DNS settings.

## Start locally

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

The API uses port `5000` by default and allows the frontend at `http://localhost:5173`. Set `PORT` and `CLIENT_URL` in `.env` to change these values.
