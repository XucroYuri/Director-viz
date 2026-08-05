# AGENTS.md -- Director-viz

## Purpose
AI film pre-visualization workstation ("Omni-Director Pre-Viz"). Uses Google Gemini for AI-driven film visualization and pre-visualization.

## Tech Stack
- **Framework**: React 19 + Vite + TypeScript
- **AI**: Google GenAI (`@google/genai`)
- **Infra**: Docker, Docker Compose
- **Styling**: Tailwind CSS (inferred from components)

## Key Files
| File | Role |
|------|------|
| `App.tsx` | Root application component |
| `index.tsx` | Entry point |
| `components/` | Reusable UI components |
| `hooks/` | Custom React hooks |
| `services/` | API service layer |
| `styles/` | CSS/styling |
| `types.ts` | TypeScript type definitions |
| `constants.ts` | Application constants |
| `vite.config.ts` | Vite configuration |
| `docker-compose.yml` | Docker deployment |
| `Dockerfile` | Container build definition |

## Build & Run
```bash
npm ci && npm run dev              # Native dev (requires GEMINI_API_KEY in .env.local)

# Docker (recommended):
npm run docker:up                  # localhost:3000
npm run docker:up:build            # Force rebuild
npm run docker:down                # Stop containers
npm run docker:clean               # Full cleanup
```

## For AI Agents
- Docker is the recommended runtime
- `GEMINI_API_KEY` required in `.env.local`
- Uses `@google/genai` package for all AI calls
- Single-page React app -- no routing framework
- All AI calls go through service layer in `services/`
- Environment variables MUST be set before dev server starts
