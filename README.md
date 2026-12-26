# Nelum frontend

The web app for Nelum, a fictional bank. Next.js 16 (App Router), TypeScript and Tailwind CSS. It needs the services
from the `nelum-backend` repository.

## Run it

Start the backend in development mode first (`docker compose up -d` and `./scripts/dev.sh` in that repository). Then,
with Node 22 or later:

```bash
npm install
./scripts/bootstrap-dev.sh   # once: writes .env.local with a random session secret
npm run dev                  # http://localhost:3000
```

Demo users and one-time codes are described in the backend's README.

With the backend running fully in containers, run this one in a container too. It expects the backend in
`../nelum-backend`; set `BACKEND_DIR` if yours is elsewhere.

```bash
docker compose up -d --build
```

## Check

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Layout

```
src/app              routes; (bank) holds every page that needs a session
src/features/*       one folder per business area: forms and Server Actions
src/components       shared interface pieces
src/lib              gateway client, session cookie, formatting, API types
src/proxy.ts         runs before each page: session refresh and security headers
```

## How it talks to the bank

- The browser only talks to this app. This app calls the gateway from the server, so tokens never reach the browser.
  They are kept in an encrypted, HttpOnly cookie.
- Pages load data in Server Components with `api()`. Changes go through Server Actions, which return a `Result` rather
  than throw, so that forms can show the bank's message.
- The password is encrypted in the browser for identity-service. This server cannot read it.
- Every response has a Content Security Policy with a fresh nonce. This is why partial prerendering is switched off, and
  why inline `style` attributes and scripts do not work.
- After 10 minutes without input the customer is signed out.
