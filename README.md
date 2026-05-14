# RAAH Frontend (Next.js 14)

Production-grade scaffold for the RAAH platform UI.

## Stack
- Next.js 14 App Router + TypeScript + Tailwind
- Zustand (auth, notifications)
- TanStack Query (infinite feeds, caching)
- Axios with refresh-token interceptor
- Socket.IO client (`/events` namespace)
- React Hook Form + Zod
- wavesurfer.js (audio waveform/trim)
- Radix UI primitives (Dialog, Accordion, Toast)

## Setup
```bash
cp .env.example .env.local
npm install
npm run dev
```
App runs on `http://localhost:3000`. Make sure the NestJS backend is running at the URL in `NEXT_PUBLIC_API_URL`.

## Structure
```
app/
  (auth)/        signup, signin, verify-email, forgot-password, reset-password
  (main)/        layout, home feed, discover, competitions, studio, profile, winners, notifications, admin
components/      Shared UI (SubmissionCard, CompetitionCard, PollWidget, CountdownTimer, ...)
lib/             axios, socket, query client, validators
store/           zustand stores
middleware.ts    Route protection
```

## Notes
- The access token lives in memory only (Zustand). The refresh token is in an HttpOnly cookie set by the backend.
- All protected routes use `middleware.ts` to redirect to `/signin?next=...` when unauthenticated.
- Socket events (`notification:new`, `poll:updated`, `submission:liked`, etc.) update the TanStack Query cache live.
