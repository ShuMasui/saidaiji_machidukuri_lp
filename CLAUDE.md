# CLAUDE.md (Harness Rules for saidaijimachidukuri_lp_v2)

This file defines the project's development workflow, command guidelines, and coding standards. It acts as the harness instructions for AI agents working on this project.

## Development Commands

- **Start HP development server:** `npm run dev:hp` (starts on http://localhost:4321)
- **Start Admin SPA development server:** `npm run dev:web` (starts on http://localhost:5173)
- **Start Go Backend locally:** `npm run dev:backend` (starts on http://localhost:8080)
- **Build all workspaces (`hp`, `web`, `backend`):** `npm run build`
- **Astro CLI commands:** `npm --prefix hp run astro -- [command]` (e.g., `npm --prefix hp run astro -- check`)

## Coding & Architectural Guidelines

### 1. Design & Styling (Crucial)
- **Theme:** "Wa-Modern" (和モダン - Japanese traditional merged with premium modern web design).
- **Core Color Palette:**
  - Base: Warm White / Alabaster (`#FBF9F5` / `hsl(40, 30%, 97%)`)
  - Text/Ink: Charcoal/Ink (`#2C2C2C` / `hsl(0, 0%, 17%)`)
  - Main: Deep Indigo-Navy (`#1C2A39` / `hsl(211, 35%, 17%)`)
  - Accent: Sacred Vermilion/Red (`#D13B2E` / `hsl(4, 64%, 50%)`)
  - Highlight/Sub: Antique Gold (`#C5A059` / `hsl(40, 48%, 56%)`)
- **Styling Method:** Use modern scoped Vanilla CSS in `<style>` blocks in Astro components. Avoid TailwindCSS unless explicitly requested.
- **Typography:** Load Noto Serif JP and Noto Sans JP. Apply vertical writing (`writing-mode: vertical-rl`) for impactful, elegant Japanese catchphrases.
- **Interactions:** Use buttery-smooth CSS transitions (`transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1)`) and micro-animations for high-end engagement.

### 2. Component Structure
- Astro components (`.astro`) are preferred over UI frameworks unless interactive state requires them.
- All code should be written in strict TypeScript. Proper interface definitions for component `Props` are required.
- Place reusable pieces in `src/components/`, layout structures in `src/layouts/`, and pages in `src/pages/`.

### 3. SEO & Accessibility (a11y)
- Write semantic HTML5 tags (`header`, `main`, `footer`, `nav`, `section`, `article`).
- Provide alternative text (`alt` attribute) for all images.
- Each page must have an optimized title, meta description, and exactly one `<h1>` heading.

## Workflow Rules
- Always run commands from the project root directory.
- Verify changes by running a production build (`npm run build`) before declaring a task complete.
- Be humble, professional, and clear when explaining the rationale behind design and technical choices.
