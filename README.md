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

For local development, you can start the backend from the project root with `npm run dev:server`.

Install the Python inference dependencies before starting the backend:

```bash
cd server
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
npm start
```

### 3. AI Research Lab API

The Research Lab uses the saved Random Forest model in `jeevika-ml/models` and serves predictions on port `8000`. Start it in another terminal from the project root with `npm run dev:ml`. Set `VITE_ML_API_URL` when the API is hosted elsewhere; the frontend reads this value at build time. The Render blueprint includes a separate ML service and sets the frontend URL automatically.

The inference pipeline looks for `risk_model.pkl`, `risk_scaler.pkl`, and `risk_meta.json` under `server/models/` by default. Set `MODEL_DIR` to another directory when deploying an existing model bundle. The metadata feature order and model/scaler input width are checked before inference. Use the same compatible scikit-learn version that was used to serialize the model. This repository currently contains no model bundle, so triage clearly identifies the rule-based fallback until a compatible trained bundle is supplied. The Python script does not train a model or silently substitute a Python heuristic.

Run the synthetic backend pipeline tests with:

```bash
cd server
npm test
```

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
- The triage screen calls the Express endpoint. Critical safety rules take priority; otherwise the Python ML pipeline runs when a compatible model bundle is present, with a clearly labeled rule-based fallback when it is not. Neither output is a diagnosis. Probabilities are omitted unless a model has meaningful calibrated confidence.
- The backend's demo credentials and Base64 bearer tokens are for local demonstration only. They are not secure authentication and must be replaced before any real deployment or use with personal health information.
- The sync endpoint and several persistence workflows are prototype-level and should be reviewed before production use.
- Do not enter real patient-identifiable or sensitive health information into this prototype.

## Demo login

The original demo credentials are retained for the local admin/doctor demonstration:

- `admin` / `admin123`
- `doctor` / `doctor123`

These credentials are public in the source and must never be used in production.
