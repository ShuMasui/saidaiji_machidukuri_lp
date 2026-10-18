# CLAUDE.md (Harness Rules for saidaijimachidukuri_lp_v2 Monorepo)

This file defines the project's development workflow, command guidelines, and coding standards. It acts as the harness instructions for AI agents working on this project.

## Mandatory Architecture & Coding Rules
Before creating, modifying, or reviewing code in any workspace (`backend/`, `web/`, or `hp/`), you **MUST** read **[`docs/engineering/codingrule.md`](docs/engineering/codingrule.md)** and activate the corresponding architecture skill:
- **`backend/` (Go 1.27 Cloud Functions):** Activate `go-architecture` (`.agents/skills/go-architecture/SKILL.md`).
- **`web/` (React + Vite Admin SPA):** Activate `web-architecture` (`.agents/skills/web-architecture/SKILL.md`).
- **`hp/` (Astro v6 Public Site):** Activate `hp-architecture` (`.agents/skills/hp-architecture/SKILL.md`).

## Development, Build, Lint, Test & Deploy Commands (`Makefile`)
Always use the root `Makefile` commands rather than ad-hoc scripts:

- **Local Development:**
  - `make hp-dev` (http://localhost:4321)
  - `make web-dev` (http://localhost:5173)
  - `make backend-dev` (http://localhost:8080)
- **Build:**
  - `make hp-build` | `make web-build` | `make backend-build` | `make build` (all)
- **Lint:**
  - `make hp-lint` | `make web-lint` | `make backend-lint` | `make lint` (all)
- **Unit Tests:**
  - `make hp-test` | `make web-test` | `make backend-test` | `make test` (all)
- **Deploy:**
  - `make firestore-deploy` | `make backend-deploy` | `make web-deploy` | `make hp-deploy`
  - `make deploy-to-prod` (deploys all targets to production)
