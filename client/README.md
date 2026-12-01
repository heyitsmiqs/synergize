# Synergize Frontend

React + Vite frontend for the Synergize household electricity and water companion.

## Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_API_URL` to the backend API base URL (for local development, `http://localhost:5000/api`). Start the API and MongoDB service from the repository's `server` setup before signing in. The frontend restores sessions through the API's HTTP-only refresh cookie; bearer access tokens stay in memory.
