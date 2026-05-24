# FitMM 3-Tier Architecture

```
Next.js (3000)  →  Node.js API (4000)  →  Python FastAPI (8000)  →  Gemini 2.5 Flash
```

## Run locally

### 1. AI microservice (Python)

```bash
cd services/ai-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# set GEMINI_API_KEY (optional — mock data works without it)
uvicorn main:app --reload --port 8000
```

### 2. Main backend (Node.js)

```bash
cd services/backend
npm install
copy .env.example .env
npm run dev
```

### 3. Frontend (Next.js)

```bash
copy .env.local.example .env.local
npm install
npm run dev
```

## Key endpoints

| Layer | Endpoint | Purpose |
|-------|----------|---------|
| Next.js | `/input` | Sliders + `capture="user"` camera |
| Next.js | `/results` | Nano Banana avatar + look picker |
| Node | `POST /api/generate-outfit` | Proxy + Yangon Street Co. hoist |
| Python | `POST /api/ai/recommend` | Gemini JSON outfit curation |
