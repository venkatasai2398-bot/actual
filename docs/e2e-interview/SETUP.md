# Local Setup — Actual Budget E2E Interview

## Prerequisites

- **Node.js** 22+ ([nodejs.org](https://nodejs.org/))
- **Yarn** 4 (bundled in repo via `.yarn/releases/`)
- **Docker Desktop** (optional, recommended for isolated dev environment)
- **Git** with long paths enabled on Windows:

```powershell
git config --global core.longpaths true
```

> **Windows tip:** Clone to a short path (e.g. `C:\a\actual`) to avoid "Filename too long" errors on Playwright snapshot assets.

## Option A — Docker Compose

```bash
cd actual
docker compose up --build
```

Open http://localhost:3001

Then run Playwright against the running server:

```bash
E2E_START_URL=http://localhost:3001 yarn workspace @actual-app/web run playwright test e2e/interview/
```

## Option B — Native development (recommended on Windows)

On Windows, `yarn start` invokes shell scripts that require `sh`. Use the production
bundle + static server instead (same approach as CI):

```powershell
cd actual
node .yarn/releases/yarn-4.13.0.cjs install
$env:REACT_APP_NETLIFY = 'true'
node .yarn/releases/yarn-4.13.0.cjs lage build:browser --to=@actual-app/web
node .yarn/releases/yarn-4.13.0.cjs workspace @actual-app/web exec playwright install chromium
$env:E2E_USE_BUILD = '1'
node .yarn/releases/yarn-4.13.0.cjs workspace @actual-app/web run playwright test e2e/interview/
```

On macOS/Linux you can also run `yarn start` and let Playwright auto-start the dev server.

## Submission branch

All deliverables live on branch `e2e-interview-submission`:

| Deliverable | Location |
|-------------|----------|
| Test plan | `docs/e2e-interview/TEST_PLAN.md` |
| AI session logs | `docs/e2e-interview/ai-sessions/*.md` |
| Playwright tests | `packages/desktop-client/e2e/interview/*.test.ts` |
| Setup notes | `docs/e2e-interview/SETUP.md` |
