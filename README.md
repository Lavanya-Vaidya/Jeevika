# Jeevika

Jeevika is a prototype community-health workspace for patient triage, symptom review, village-level monitoring, resource planning and administrative summaries.

## Project structure

- `src/` — primary React + TypeScript application (Vite, Tailwind, shadcn/ui).
- `server/` — Express API, SQLite persistence, role-based demo login and hybrid triage services.
- `client/` — an additional lightweight React client retained from the original project.

## Run locally

### 1. Frontend

From the project root:

```bash
npm install
cp .env.example .env
npm run dev
```

Vite runs on port `8080` by default.

### 2. Backend

In a second terminal:

```bash
cd server
npm install
npm start
```

The API runs on port `5050` by default. Check `http://localhost:5050/health`.

Set `VITE_API_URL` in the root `.env` file if the backend is hosted somewhere other than `http://localhost:5050`. This variable is read at build time.

## Build and checks

```bash
npm run build
npm run lint
npm test
```

The TypeScript check can also be run with:

```bash
npx tsc --noEmit
```

## Deployment

The included `render.yaml` describes a static frontend and a Node backend. Update the `VITE_API_URL` value in `render.yaml` to the actual backend URL before deploying. Since Vite embeds environment variables during the build, redeploy the frontend after changing it.

## Important prototype limitations

- The main dashboard uses illustrative in-app sample data; it is not a live patient registry.
- The current triage screen uses a local, rule-based scoring function so its basic workflow remains available offline. It is not a validated diagnostic model and must not replace assessment by a qualified health professional.
- The backend's demo credentials and Base64 bearer tokens are for local demonstration only. They are not secure authentication and must be replaced before any real deployment or use with personal health information.
- The sync endpoint and several persistence workflows are prototype-level and should be reviewed before production use.
- Do not enter real patient-identifiable or sensitive health information into this prototype.

## Demo login

The original demo credentials are retained for the local admin/doctor demonstration:

- `admin` / `admin123`
- `doctor` / `doctor123`

These credentials are public in the source and must never be used in production.
