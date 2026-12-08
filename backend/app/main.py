"""Portfolio API.

Serves:
  /api/*      JSON content (profile + project case studies)
  /static/*   images, CV and other assets
  /*          the built React single-page app (in production)
"""

import json
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

APP_DIR = Path(__file__).resolve().parent
DATA_DIR = APP_DIR / "data"
PROJECTS_DIR = DATA_DIR / "projects"
STATIC_DIR = APP_DIR.parent / "static"
FRONTEND_DIST = Path(os.getenv("FRONTEND_DIST", APP_DIR.parent / "frontend_dist")).resolve()

app = FastAPI(title="Portfolio API", docs_url="/api/docs", openapi_url="/api/openapi.json")
app.add_middleware(GZipMiddleware, minimum_size=1000)


@app.middleware("http")
async def no_cache_api(request, call_next):
    """API content changes whenever the JSON files are edited; never let browsers reuse it."""
    response = await call_next(request)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response

# Only needed when the frontend is hosted on a different origin (e.g. local Vite dev server).
_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
if _origins:
    app.add_middleware(CORSMiddleware, allow_origins=_origins, allow_methods=["GET"], allow_headers=["*"])


def _read_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def _load_projects() -> list[dict]:
    projects = [_read_json(p) for p in PROJECTS_DIR.glob("*.json")]
    projects = [p for p in projects if not p.get("draft")]
    return sorted(projects, key=lambda p: p.get("order", 999))


SUMMARY_FIELDS = ("slug", "title", "subtitle", "category", "date", "cover", "summary", "tags", "metrics", "links")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/profile")
def profile():
    return _read_json(DATA_DIR / "profile.json")


@app.get("/api/projects")
def projects():
    return [{k: p.get(k) for k in SUMMARY_FIELDS} for p in _load_projects()]


@app.get("/api/projects/{slug}")
def project(slug: str):
    items = _load_projects()
    for i, p in enumerate(items):
        if p["slug"] == slug:
            prev_p = items[i - 1] if i > 0 else None
            next_p = items[i + 1] if i < len(items) - 1 else None
            return {
                **p,
                "prev": {"slug": prev_p["slug"], "title": prev_p["title"]} if prev_p else None,
                "next": {"slug": next_p["slug"], "title": next_p["title"]} if next_p else None,
            }
    raise HTTPException(status_code=404, detail="Project not found")


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


# ---- Single-page app (production build) -------------------------------------
@app.get("/{full_path:path}", include_in_schema=False)
def spa(full_path: str):
    if full_path.startswith("api/"):
        return JSONResponse({"detail": "Not found"}, status_code=404)
    index = FRONTEND_DIST / "index.html"
    if not index.exists():
        return JSONResponse({"detail": "Frontend not built. Run `npm run build` in /frontend."}, status_code=404)
    candidate = (FRONTEND_DIST / full_path).resolve()
    if full_path and candidate.is_file() and candidate.is_relative_to(FRONTEND_DIST):
        headers = {"Cache-Control": "public, max-age=31536000, immutable"} if full_path.startswith("assets/") else None
        return FileResponse(candidate, headers=headers)
    if full_path.startswith("assets/"):
        return JSONResponse({"detail": "Not found"}, status_code=404)
    return FileResponse(index, headers={"Cache-Control": "no-cache"})
