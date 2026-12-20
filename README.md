# Invitara — Smart Digital Invitation & Event Management Platform

**Tagline:** Design online. Invite personally. Plan the whole day.

Invitara is a full-stack Digital Invitation, RSVP, Table Seating, and Event Planning platform built with **Next.js 16 (standalone)**, **React 19**, **Tailwind CSS v4**, **NestJS 12**, **Prisma ORM (PostgreSQL)**, **Redis**, and **Supabase Auth**.

## Platform Capabilities

- **Template Gallery & Interactive Opening Seals (`/templates`)**: 15 curated designs across **Wedding**, **Birthday**, **Parties**, and **Corporate** with interactive pearl seals, crimson wax seals, ring envelopes, gift boxes, snow globes, crackers, and VIP lanyard passes.
- **Online Live Invitation Editor (`/dashboard/invitations/new`, `/dashboard/invitations/[id]`)**: Split-screen studio with Undo/Redo, phone & full-card live preview, show/hide/reorder sections, custom fonts & accent colors, multi-function event schedules, built-in previewable background music library, and live editing after sending.
- **Guest List, Personalized Links & WhatsApp (`/dashboard/guests`)**: Per-guest salutation types (`SOLO` / `COUPLE` / `FAMILY`), side & function tags, Excel/CSV bulk import, formula-safe CSV export, customizable WhatsApp message templates with one-click dispatch, host approval queue for public RSVPs, printable entrance QR signs, and door QR pass verification.
- **Table Arrangement & Seating Designer (`/dashboard/seating`)**: Drag-and-drop floorplan (Round, Square, Long, Head tables), visual seat chips, Auto-Seat assignment, printable seating charts & foldable name cards, and published **"Find Your Table"** guest search on live invitations.
- **Planning Tools Suite (`/dashboard/planning`)**: Task checklist with due dates, budget & deposit tracker with CSV export, vendor directory, liquor & beverage calculator, Co-Planners with per-tool view/edit permissions, and guest photo gallery moderation.

## Run Locally with Docker (Recommended)

Run the entire stack (**PostgreSQL + Redis + NestJS API + Next.js Frontend**) in Docker with one command:

```bash
docker compose up --build
```

- **Frontend:** `http://localhost:3000`
- **Templates Gallery:** `http://localhost:3000/templates`
- **Backend API & Health:** `http://localhost:3001/api/health`
- **Live Demo Invitations:**
  - Wedding: `http://localhost:3000/i/sanduni-ravindu-wedding?token=tok_kasun_vip`
  - Birthday: `http://localhost:3000/i/amaya-turns-five`
  - Team Pass: `http://localhost:3000/i/year-end-team-meetup`

*(If Docker reports `permission denied` on `/var/run/docker.sock`, run `sudo usermod -aG docker "$USER" && newgrp docker` or `sudo docker compose up --build`.)*

## Verification Commands

```bash
pnpm --filter backend lint
pnpm --filter backend test
pnpm --filter backend test:e2e
pnpm --filter backend build
pnpm --filter frontend lint
pnpm --filter frontend build
```
