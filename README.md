# Invitara — Smart Digital Invitation & Event Management Platform

**Tagline:** Create. Invite. Celebrate.

Invitara is a modern, secure Digital Invitation and Event Management Platform built with Next.js 16, React 19, Tailwind CSS v4, NestJS 12, Prisma ORM (PostgreSQL), Redis, and Supabase Auth.

## Key Capabilities

- **Interactive Invitation Studio (`/dashboard/invitations/new`, `/dashboard/invitations/[id]`)**: Split-screen editor with Desktop/Mobile live preview, 6 curated themes, editorial serif/modern sans typography, envelope reveal, countdown timer, schedule timeline, FAQs, and PIN protection.
- **Public Digital Invitation & RSVP Engine (`/i/[slug]`)**: Personalized VIP greetings via `?token=`, scrypt PIN-gate unlocking, capacity enforcement with automatic waitlisting, one-click `.ics` calendar downloads, and instant HMAC-signed QR entry passes.
- **Guest CRM & Venue Door Check-In (`/dashboard/guests`)**: Searchable/filterable guest directory, bulk CSV/text import, formula-injection-safe CSV export, personal VIP invite links, and instant QR pass verification.
- **Hardened Security**:
  - Next.js 16 `proxy.ts` session handling, PKCE `/auth/callback` with open-redirect validation, and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
  - NestJS `helmet`, strict CORS allowlist, `ValidationPipe` (`whitelist` + `forbidNonWhitelisted`), `@nestjs/throttler` rate limiting, Supabase JWT/JWKS guard, `scrypt` PIN hashing, and HMAC-SHA256 QR pass signing.

## Getting Started

1. Ensure Node.js (>= 20) and pnpm are installed (plus Docker for PostgreSQL & Redis).
2. Start PostgreSQL and Redis:
   ```bash
   docker compose up -d
   ```
3. Install dependencies and generate the Prisma client:
   ```bash
   pnpm install
   ```
4. Apply the Prisma schema (when PostgreSQL is running):
   ```bash
   pnpm --filter backend exec prisma db push
   ```
5. Start both frontend (`:3000`) and backend (`:3001`):
   ```bash
   pnpm dev
   ```

## Verification Commands

- **Backend tests & lint:**
  ```bash
  pnpm --filter backend lint
  pnpm --filter backend test
  pnpm --filter backend test:e2e
  pnpm --filter backend build
  ```
- **Frontend lint & build:**
  ```bash
  pnpm --filter frontend lint
  pnpm --filter frontend build
  ```
