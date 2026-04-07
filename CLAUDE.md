# CLAUDE.md — AI Assistant Guide for 1001 Excuses AI

## Project Overview

**1001 Excuses AI** is a Next.js 15 web app that generates creative, AI-powered excuses. Users input a situation and customize options (tone, category, length, image style), then the app generates excuse text, an optional image, audio narration, and animated video using Google's Genkit AI framework and Gemini/Imagen/Veo models.

---

## Repository Structure

```
src/
├── app/                        # Next.js App Router pages
│   ├── page.tsx                # Main excuse generator UI
│   ├── layout.tsx              # Root layout with ThemeProvider
│   ├── globals.css             # Tailwind base styles
│   ├── api/subscribe/route.ts  # POST endpoint: email subscriptions → Firestore
│   ├── favorites/page.tsx      # Starred excuses (localStorage)
│   ├── history/page.tsx        # All generated excuses (localStorage)
│   ├── templates/page.tsx      # Pre-built excuse templates
│   └── notifications/page.tsx  # Email notification signup UI
├── ai/                         # Genkit AI flows (server-side)
│   ├── genkit.ts               # Genkit instance + Google AI plugin config
│   ├── dev.ts                  # Registers flows for Genkit dev UI
│   └── flows/
│       ├── generate-excuse.ts       # Text + image generation (Gemini + Imagen)
│       ├── generate-audio.ts        # TTS audio (Gemini 2.5 Flash)
│       ├── generate-video.ts        # Video animation (Veo 2.0)
│       └── surprise-me-excuse.ts    # Random excuse generator
├── components/
│   ├── ui/                     # shadcn/ui components (30+ Radix-based)
│   ├── Header.tsx              # Navigation + dark/light theme toggle
│   ├── ExcuseCard.tsx          # Excuse display: copy, share, favorite, media
│   ├── HowToGuide.tsx          # Onboarding guide component
│   ├── Logo.tsx                # App logo
│   └── ThemeProvider.tsx       # next-themes provider
├── hooks/
│   ├── useLocalStorage.ts      # Generic localStorage hook
│   └── use-toast.ts            # Toast notification hook
└── lib/
    ├── types.ts                # Core TypeScript interfaces (Excuse type)
    ├── firebase.ts             # Firebase SDK initialization
    ├── templates.ts            # Pre-built excuse template data
    └── utils.ts                # cn() utility (clsx + tailwind-merge)
docs/
└── blueprint.md                # Product design spec and style guide
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15.3.3 (App Router) |
| Language | TypeScript 5 (strict mode) |
| AI Framework | Genkit 1.14.1 + @genkit-ai/googleai |
| UI Components | shadcn/ui (Radix UI primitives) |
| Styling | Tailwind CSS 3.4.1 + dark mode |
| Forms | React Hook Form 7 + Zod validation |
| Backend/DB | Firebase (Firestore) |
| Icons | Lucide React |
| Theme | next-themes |
| Hosting | Firebase App Hosting |

**AI Models used:**
- `gemini-1.5-flash` — Excuse text generation
- `imagen4` / `imagen4-ultra` — Image generation (via Imagen 4.0 Fast)
- `gemini-2.5-flash-preview-tts` — Text-to-speech audio
- `veo2` — Image-to-video animation

---

## Development Workflow

### Setup

```bash
npm install          # Install dependencies (applies patches via postinstall)
```

Create `.env.local` with required environment variables (see below).

### Dev Commands

```bash
npm run dev                 # Next.js dev server with Turbopack on port 9002
npm run genkit:dev          # Genkit dev UI for testing AI flows interactively
npm run genkit:watch        # Genkit dev UI with file watching
npm run build               # Production build
npm run start               # Production server
npm run lint                # ESLint
npm run typecheck           # tsc --noEmit (type checking without build)
```

### Branch Strategy

- Default development branch: `claude/add-claude-documentation-JaMvd`
- Stable branch: `main`
- Always push to the designated feature branch; never push directly to `main` without explicit instruction.

---

## Environment Variables

Create a `.env.local` file (never commit this):

```env
# Firebase (client-side, NEXT_PUBLIC_ prefix required)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# Google AI / Genkit (server-side only)
GEMINI_API_KEY=
```

---

## Key Conventions

### Client vs Server Components

- Pages and interactive components use `'use client'` directive
- All Genkit AI flows are in `src/ai/flows/` and use `'use server'` — never import these in client components directly; call them as server actions
- Firebase client SDK is initialized in `src/lib/firebase.ts` (client-side)

### Component Patterns

- Functional components with React hooks only (no class components)
- shadcn/ui components live in `src/components/ui/` — do not manually edit these; use the shadcn CLI to add/update
- Custom components in `src/components/` follow PascalCase naming
- Use `cn()` from `src/lib/utils.ts` for conditional className composition

### Styling

- Tailwind utility classes only — no inline styles, no CSS modules
- Dark mode via `dark:` variant (managed by `ThemeProvider`)
- Design tokens: soft blue `#77B5FE`, light purple accent, Inter font
- Responsive: mobile-first approach

### State & Data

- Excuse history and favorites are stored in **localStorage** (not a database) — the `useLocalStorage` hook abstracts this
- The `Excuse` type is defined in `src/lib/types.ts` — always reference this type when working with excuse objects
- Email subscriptions are the only cloud-persisted data (Firestore via `src/app/api/subscribe/route.ts`)

### AI Flows (Genkit)

- All flows are defined with `ai.defineFlow()` in `src/ai/flows/`
- Flows use Zod schemas for input/output validation
- Register new flows in `src/ai/dev.ts` so they appear in the Genkit dev UI
- The main flow `generate-excuse.ts` returns both `excuse` (string) and `imageUrl` (base64 data URI)
- Audio and video generation are separate flows triggered on demand

### Forms and Validation

- All forms use React Hook Form with Zod schema validation via `@hookform/resolvers/zod`
- Form schemas are defined inline near the component that uses them

### Error Handling

- Use try-catch blocks for async AI flow calls and Firebase operations
- Surface errors to users with toast notifications (`useToast` hook)
- Don't silently swallow errors

---

## Important Configuration Notes

- **`next.config.ts`**: TypeScript build errors and ESLint warnings are ignored (`ignoreBuildErrors: true`, `ignoreDuringBuilds: true`) — rely on `npm run typecheck` and `npm run lint` instead
- **Server action limits**: 20MB body size, 120s timeout (set in `next.config.ts`) — necessary for base64 image payloads
- **Firebase patch**: `patches/firebase+11.10.0.patch` fixes ESM compatibility — applied automatically via `postinstall`
- **Port**: Dev server runs on port `9002` (not default 3000)

---

## No Testing Framework

There are currently no automated tests in this repository. Use these instead:
- `npm run typecheck` — TypeScript type safety
- `npm run lint` — ESLint code quality
- Manual testing via `npm run dev` and Genkit dev UI (`npm run genkit:dev`)

---

## Adding New Features

1. **New AI capability**: Create a flow in `src/ai/flows/`, register it in `src/ai/dev.ts`, call it as a server action from a client component
2. **New UI component**: Prefer shadcn/ui components (`npx shadcn-ui@latest add <component>`); custom components go in `src/components/`
3. **New page**: Create `src/app/<route>/page.tsx` with `'use client'` if interactive
4. **New type**: Add to `src/lib/types.ts`
5. **New template**: Add to `src/lib/templates.ts` following existing structure

---

## Firebase App Hosting

- Config: `apphosting.yaml` (1 max instance)
- Deploys automatically from the connected branch
- Environment variables must be configured in Firebase App Hosting console (not `.env.local`)
