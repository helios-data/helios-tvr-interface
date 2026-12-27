#build React application
FROM node:24-slim AS builder 

WORKDIR /app/frontend

# Copy package files and install dependencies to image
COPY frontend/package.json ./ 
COPY frontend/package-lock.json ./ 
RUN npm ci

# copy the rest of frontend/ to ./
COPY frontend/ ./ 
RUN npm run build

#build a second - final image
FROM python:3.13-slim

#uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/

WORKDIR /app/backend

COPY helios-python-sdk/ /app/helios-python-sdk
COPY backend/ ./
RUN uv sync --frozen 

#copy the built page from first img 
COPY --from=builder /app/frontend/dist /app/frontend/dist

#settings and cmd 
ENV TVR_SOURCE=helios
ENV HELIOS_HOST=Helios
ENV HELIOS_PORT=5000
ENV PYTHONUNBUFFERED=1

EXPOSE 8000 

ENTRYPOINT [ "executable" ] ["uv", "run", "--no-sync", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]