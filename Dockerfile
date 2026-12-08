# Portfolio: React (Vite) frontend + FastAPI backend in one container.
#
# Build:  docker build -t portfolio .
# Run:    docker run -p 8000:8000 portfolio      ->  http://localhost:8000
#
# Stage 1 builds the React app; stage 2 is a slim Python image that serves
# the API, the static assets and the built frontend (no Node at runtime).

# ---------- Stage 1: build the frontend ----------
FROM node:20-alpine AS frontend
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY frontend/ ./
# vite.config.js writes the build to ../backend/frontend_dist
RUN npm run build

# ---------- Stage 2: Python runtime ----------
FROM python:3.11-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PORT=8000

WORKDIR /app/backend

COPY backend/requirements.txt ./
RUN pip install -r requirements.txt

COPY backend/app ./app
COPY backend/static ./static
COPY --from=frontend /app/backend/frontend_dist ./frontend_dist

# Run as a non-root user
RUN useradd --create-home --uid 10001 appuser && chown -R appuser /app
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import os, urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.environ.get(\"PORT\", \"8000\")}/api/health', timeout=4)" || exit 1

# Shell form so $PORT (set by hosts such as Render) is respected
CMD uvicorn app.main:app --host 0.0.0.0 --port ${PORT} --proxy-headers --forwarded-allow-ips="*"
