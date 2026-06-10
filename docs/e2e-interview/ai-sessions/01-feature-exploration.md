# AI Session 1 — Project Exploration & Feature Selection

**Goal:** Understand Actual Budget's architecture, local setup, and existing test infrastructure; pick 1–2 features for E2E coverage.

---

## Prompt

```
I'm preparing Playwright E2E tests for the Actual Budget open-source project
(https://github.com/actualbudget/actual).

Please help me:
1. Summarize how to run the app locally (Docker and yarn dev server).
2. Locate existing Playwright tests and page models.
3. Identify the two most critical user-facing features for envelope-budgeting apps.
4. Note which of those already have upstream E2E coverage and where gaps remain
   for a focused interview submission.
```

---

## Agent response (summary)

### Local setup

- **Docker:** `docker compose up --build` → app at `http://localhost:3001`
- **Native:** Node 22+, Yarn 4 → `yarn install` → `yarn start`
- Playwright config auto-starts `yarn start` unless `E2E_START_URL` is set

### Test infrastructure

| Path | Purpose |
|------|---------|
| `packages/desktop-client/e2e/` | Playwright tests |
| `packages/desktop-client/e2e/page-models/` | Page object models |
| `packages/desktop-client/e2e/fixtures.ts` | Custom test fixture (animation disable) |
| `packages/desktop-client/playwright.config.ts` | Runner config |

Existing suites cover accounts, budget, transactions, onboarding, schedules, rules, payees, reports, and mobile variants.

### Feature selection rationale

| Feature | Critical because | Existing coverage | Gap for submission |
|---------|------------------|-------------------|-------------------|
| **Envelope budgeting** | Core product value — assign & move money between categories | `budget.test.ts` (summary, transfer, spent link) | End-to-end "assign budget amount via inline edit" flow |
| **Transactions → budget** | Users must see spending hit category totals | Separate `transactions.test.ts` and `budget.test.ts` | **Cross-page** flow: new expense → verify budget spent column |

**Decision:** Implement interview tests in `e2e/interview/` covering inline budget assignment, category transfer, and transaction-to-budget integration — without duplicating upstream VRT-heavy tests.

---

## Artifacts produced

- Feature list documented in `TEST_PLAN.md` §3–4
- Confirmed `ConfigurationPage.createTestFile()` as test entry point
