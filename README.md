# MedAI — Medical AI Assistant

This project contains a React/Vite frontend, a FastAPI AI service, and a Spring Boot + MySQL authentication service.

## Services

| Service | Default URL | Purpose |
|---|---|---|
| React / Vite | http://localhost:5173 | User interface |
| Spring Boot | http://localhost:8081 | Registration, login, JWT, roles |
| FastAPI | http://localhost:8000 | AI chat, image analysis and voice |
| MySQL | localhost:3306 | Authentication database |

## Start the frontend

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

## Start the authentication service

See [`login-update/README.md`](login-update/README.md) for MySQL setup, environment variables, and Spring Boot instructions.

## Start the AI service

See `Backend/requirements.txt` and configure the required environment variables locally. Do not commit `.env` files or API keys.

## Current implementation scope

- Real account registration and login through Spring Boot.
- BCrypt password hashing and one-hour signed JWT sessions.
- Public registration is limited to the PATIENT role; `/api/admin/**` requires ADMIN.
- FastAPI remains a separate AI service.

Consultation persistence, JWT verification in FastAPI, PDF report parsing, medical RAG, emergency detection, and production rate limiting are not implemented in this phase. Do not deploy the services publicly until those protections and features are completed.
