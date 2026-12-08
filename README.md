# Portfolio: Md. Shahanur Zilane

React (Vite) frontend + FastAPI backend, deployed as **one** free Render web service.
FastAPI serves the JSON API (`/api/*`), images and the CV (`/static/*`), and the built React app.

```
backend/
  app/main.py               API + SPA serving
  app/data/profile.json     landing-page content (from the CV)
  app/data/projects/*.json  one file per project case study
  static/cv/                CV PDF
  static/projects/<slug>/   project screenshots
frontend/                   React app (builds into backend/frontend_dist)
render.yaml                 Render blueprint
```

## Run locally

```bash
# terminal 1: API
cd backend
python -m venv .venv && .venv/Scripts/activate   # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# terminal 2: frontend with hot reload (proxies /api and /static to :8000)
cd frontend
npm install
npm run dev        # http://localhost:5173
```

To check the production setup instead: `cd frontend && npm run build`, then open http://localhost:8000.

## Deploy on Render (free)

1. Push this `portfolio-site` folder to a GitHub repository (it must be the repo root).
2. In Render: **New → Blueprint**, then pick the repo. Render reads `render.yaml` and creates the service.
3. Wait for the build. The site will be at `https://<service-name>.onrender.com`.

Free instances sleep after about 15 minutes idle, so the first visit afterwards takes about 30–50s. The site shows a
"waking up the server" message while it waits.

## Editing content

- Landing page: edit `backend/app/data/profile.json`.
- Add a project: add `backend/app/data/projects/<slug>.json` and its images under `backend/static/projects/<slug>/`.
  Set `"draft": true` to hide a project.

## Run with Docker

```bash
docker build -t portfolio .
docker run -p 8000:8000 portfolio
```

Then open <http://localhost:8000>. The image builds the React app in a Node stage and serves everything from a slim Python image with Uvicorn. It respects the `PORT` environment variable, so it can also be deployed to any container host (for example Render with the Docker runtime).
