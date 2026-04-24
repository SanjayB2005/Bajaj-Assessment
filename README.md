# SRM Graph API + React Client

Two-app implementation for the engineering challenge:
- `backend`: Express API with `POST /bfhl`
- `frontend`: React + Vite client to test the API

## Folder Structure

- `backend/package.json`
- `backend/server.js`
- `backend/src/constants.js`
- `backend/src/graphService.js`
- `frontend/package.json`
- `frontend/index.html`
- `frontend/vite.config.js`
- `frontend/.env.example`
- `frontend/src/main.jsx`
- `frontend/src/App.jsx`
- `frontend/src/index.css`
- `frontend/src/App.css`

## Backend Local Run

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:3000` by default.

Optional backend environment variables:
- `PORT` (default: `3000`)
- `CORS_ORIGIN` (comma-separated list of allowed origins; defaults to `*`)

## Frontend Local Run

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `frontend/.env`:

```bash
VITE_API_BASE_URL=http://localhost:3000
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## API Contract

### Endpoint

`POST /bfhl`

### Request Body

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

### Success Response Shape

```json
{
  "user_id": "sanjaybaskaran_01012004",
  "email_id": "sanjaybaskaran@srmist.edu.in",
  "college_roll_number": "RA2311003020564",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "A": {
          "B": {
            "D": {}
          },
          "C": {
            "E": {
              "F": {}
            }
          }
        }
      },
      "depth": 4
    },
    {
      "root": "X",
      "tree": {},
      "has_cycle": true
    },
    {
      "root": "P",
      "tree": {
        "P": {
          "Q": {
            "R": {}
          }
        }
      },
      "depth": 3
    },
    {
      "root": "G",
      "tree": {
        "G": {
          "H": {},
          "I": {}
        }
      },
      "depth": 2
    }
  ],
  "invalid_entries": ["hello", "1->2", "A->"],
  "duplicate_edges": ["G->H"],
  "summary": {
    "total_trees": 3,
    "total_cycles": 1,
    "largest_tree_root": "A"
  }
}
```

### Validation Rules Implemented

- Strict edge format: `^[A-Z]->[A-Z]$`
- Explicit self-loop rejection (for example `A->A`)
- Invalid entries preserved in original order, including repeats
- Duplicate edges listed once, in first duplicate occurrence order
- Multi-parent filtering: first accepted parent per child wins
- Cycle handling: one hierarchy entry per cyclic component
  - `root` is lexicographically smallest node in that component
  - `tree` is `{}`
  - `has_cycle` is `true`
  - no `depth` field
- Acyclic hierarchy entries include only `root`, `tree`, and `depth`

## Quick Manual Tests (PowerShell)

Run backend first (`cd backend && npm run dev`), then use a new terminal:

### 1) Tree contract test

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/bfhl" -ContentType "application/json" -Body '{"data":["A->B","A->C","B->D"]}'
```

Expected: one hierarchy rooted at `A`, `depth = 3`, no invalid/duplicate/cycles.

### 2) Validation matrix test

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/bfhl" -ContentType "application/json" -Body '{"data":["hello","1->2","AB->C","A-B","A->","A->A"]}'
```

Expected `invalid_entries` in same order.

### 3) Duplicate test

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/bfhl" -ContentType "application/json" -Body '{"data":["A->B","A->B","A->B"]}'
```

Expected: `duplicate_edges = ["A->B"]`.

### 4) Multi-parent test

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/bfhl" -ContentType "application/json" -Body '{"data":["A->D","B->D"]}'
```

Expected: only `A->D` accepted into hierarchy.

### 5) Cycle test

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/bfhl" -ContentType "application/json" -Body '{"data":["A->B","B->C","C->A"]}'
```

Expected: hierarchy entry with `has_cycle = true`, empty tree, no depth.

## Deployment Notes

## Render (Backend)

1. Create a new Web Service from the `backend` directory.
2. Build command: `npm install`
3. Start command: `node server.js`
4. Set env vars as needed:
   - `PORT` (Render usually provides this automatically)
   - `CORS_ORIGIN` (set to your Vercel frontend URL, or comma-separated URLs)

## Vercel (Frontend)

1. Import the `frontend` directory as a project.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set environment variable:
   - `VITE_API_BASE_URL=https://<your-render-backend-domain>`

## Cross-Origin Expectations

If frontend and backend are on different domains, set backend `CORS_ORIGIN` to the deployed frontend origin so browser calls to `/bfhl` are allowed.

## Evaluation Readiness Checklist

- Runtime target: the graph processing logic is linear in graph size and is prechecked locally.
  - Run: `cd backend && npm run perf:check`
  - This checks one stress request and fails if it takes more than 3000 ms.
- CORS: enabled globally in backend via Express `cors` middleware.
- Route contract: `/bfhl` accepts `POST` with `Content-Type: application/json`.
  - Non-JSON content type receives HTTP 415.
  - Malformed JSON receives HTTP 400.
- Dynamic behavior: responses are derived from input data through `processGraphData` (not hardcoded).
