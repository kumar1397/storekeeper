# StoreKeeper Frontend

A Next.js App Router frontend for the StoreKeeper commerce reliability MVP.

## Requirements

- Node.js 20+
- The StoreKeeper NestJS API running locally (default: `http://localhost:3000`)

## Run locally

```powershell
npm install
Copy-Item .env.local.example .env.local
npm run dev
```

Open http://localhost:3001 if you configure Next.js to use port 3001, or http://localhost:3000 if the API is on another port. Because the NestJS API currently uses port 3000, run Next.js on port 3001:

```powershell
npm run dev -- --port 3001
```

Set `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Restart Next.js after changing environment variables.

## Backend endpoints used

- `GET /incidents`
- `GET /incidents/:id`
- `PATCH /incidents/:id/resolve`
- `POST /incidents/:id/retry`
- `GET /incidents/:id/analyze`
- `POST /incidents/:id/ai-recover`

The frontend assumes the incident API returns the incident with its optional `order` and `store` relations, as the current NestJS service does.

## Included screens

- Overview dashboard with incident metrics
- Incident list, search, status/severity filters and CSV export
- Incident detail with AI analysis and recovery actions
- Linked orders view (orders associated with incidents only)
- API connection settings

## Important backend integration notes

1. The orders screen is intentionally limited to orders included in incident responses. A full order catalogue needs a `GET /orders` endpoint; this frontend does not invent one.
2. Browser calls to the NestJS API require CORS to allow the Next.js origin (`http://localhost:3001`).
3. If the API has a global prefix, update the paths in `src/lib/api.ts`.
4. Keep `GEMINI_API_KEY` in the NestJS backend `.env`. Never put it in a `NEXT_PUBLIC_` variable.
5. The app currently assumes no authentication, matching the current local MVP API.

## Build

```powershell
npm run build
```

## CORS reminder for NestJS

In `apps/api/src/main.ts`, ensure CORS is enabled for local development:

```typescript
app.enableCors({
  origin: 'http://localhost:3001',
});
```

If CORS is already configured, do not add a duplicate configuration.
