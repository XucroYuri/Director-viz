# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Identity
- **Name**: Director-viz (Omni-Director Pre-Viz Workstation)
- **Type**: AI film pre-visualization workstation
- **Stack**: React 19 + Vite + TypeScript + Google Gemini (`@google/genai`)

## Quick Reference

```bash
# Docker (recommended):
npm run docker:up               # localhost:3000
npm run docker:up:build         # Force rebuild
npm run docker:down             # Stop
npm run docker:clean            # Full cleanup

# Native:
npm ci && npm run dev           # Requires GEMINI_API_KEY in .env.local
```

## Development Rules

1. **Docker First**: Docker is the recommended development runtime for consistency.
2. **AI**: Google Gemini via `@google/genai` SDK. All AI calls through service layer in `services/`.
3. **React**: React 19 functional components. No class components. TypeScript strict mode.
4. **No Router**: This is a single-page application. No Next.js or React Router.
5. **Environment**: `GEMINI_API_KEY` in `.env.local` required for all modes.
6. **Components**: All reusable UI in `components/`. Hooks in `hooks/`. Services in `services/`.
7. **Styling**: Tailwind CSS utility classes. Keep consistent with existing patterns.

## Avoid
- Adding a routing framework (it's a single-page app)
- Bypassing the services layer for AI calls
- Skipping Docker testing (some features only work in Docker)
- Hardcoding API keys
