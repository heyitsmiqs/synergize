# Synergize Frontend

React + Vite frontend for the Synergize household electricity and water companion.

## Development

```bash
npm install
npm run dev
```

`VITE_API_URL` defaults to `/api`, the same-origin API path used in Vercel production. Vite proxies `/api` to `http://localhost:5000` during local development, so start the API and MongoDB service from the repository's `server` setup before signing in. The frontend restores sessions through the API's HTTP-only refresh cookie; bearer access tokens stay in memory.
