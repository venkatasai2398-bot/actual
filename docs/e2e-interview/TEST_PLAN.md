# Actual Budget — E2E Test Plan

## 1. Overview

**Application:** [Actual Budget](https://github.com/actualbudget/actual) — a local-first, envelope-style personal finance app.

**Test scope:** Two core user journeys that represent the product's primary value:

| Feature | Why it matters |
|---------|----------------|
| **Envelope budgeting** | Actual's differentiator — users assign income to categories and track balances month-to-month |
| **Transaction management** | Daily workflow — recording spending and seeing it reflected in accounts and the budget |

**Environment:**

- Local dev server at `http://localhost:3001` (via `yarn start` or `docker compose up --build`)
- Browser: Chromium (Playwright default)
- Test data: built-in **Create test file** fixture (pre-populated demo budget)

**Out of scope for this plan:** Bank sync, mobile layouts, visual regression (VRT), Electron desktop shell, multi-device sync server.

---

## 2. Test Strategy

| Layer | Tool | Role |
|-------|------|------|
| E2E | Playwright | User-facing flows through the real UI |
| Fixtures | `ConfigurationPage.createTestFile()` | Deterministic starting state |
| Page models | `e2e/page-models/*` | Reusable, stable selectors |

**Principles:**

- Prefer `data-testid` and role-based locators over CSS classes
- One logical assertion cluster per test; isolate with `beforeEach` setup
- Avoid `waitForTimeout`; use `expect().toBeVisible()` and row-level waits
- Reuse existing project fixtures (`e2e/fixtures.ts`) for animation disabling

---

## 3. Feature 1 — Envelope Budgeting

### 3.1 Description

Users view the monthly budget table, assign amounts to categories, transfer surplus between categories, and read summary totals (available funds, budgeted, overspent).

### 3.2 Test Cases

| ID | Test case | Preconditions | Steps | Expected result | Priority |
|----|-----------|---------------|-------|-----------------|----------|
| EB-01 | Budget page loads with summary | Test file created | Open app → Create test file | Budget table and summary (Available funds, Budgeted, etc.) visible | P0 |
| EB-02 | Assign amount to a category | On budget page | Click category budget cell → enter `75.00` → confirm | Category budgeted cell shows `75.00`; total budgeted increases | P0 |
| EB-03 | Transfer balance between categories | Category A has positive balance | Click balance cell on row A → Transfer → select category B | Row B balance equals sum of prior A + B balances | P0 |
| EB-04 | Spent column links to transactions | Category has spending | Click spent amount on a category row | Navigates to filtered account transactions view | P1 |
| EB-05 | Budget totals are numeric | On budget page | Read footer totals | `budgeted`, `spent`, `balance` are valid numbers | P1 |

### 3.3 Implemented tests

File: `packages/desktop-client/e2e/interview/envelope-budgeting.test.ts`

- EB-01, EB-02, EB-03, EB-05

---

## 4. Feature 2 — Transaction Management & Budget Impact

### 4.1 Description

Users create bank accounts, add transactions with payee/category/amount, and verify balances update. Spending should appear in the budget's spent column for the assigned category.

### 4.2 Test Cases

| ID | Test case | Preconditions | Steps | Expected result | Priority |
|----|-----------|---------------|-------|-----------------|----------|
| TX-01 | Create on-budget account | Test file created | Add account "Interview Checking", balance $500 | Account shows $500.00; starting-balance transaction present | P0 |
| TX-02 | Add categorized expense | Account from TX-01 | Add transaction: payee, Food, debit $42.50 | Row shows correct payee, category, debit; account balance decreases | P0 |
| TX-03 | Expense reflected in budget | TX-02 completed | Navigate to Budget → find Food category | Spent column includes the new transaction amount | P0 |
| TX-04 | Income transaction (credit) | Existing account | Add credit transaction $100 to Income category | Credit column populated; balance increases | P1 |
| TX-05 | Filter transactions by note | Transactions exist | Filter by unique note string | Only matching rows displayed | P2 (covered in upstream `transactions.test.ts`) |

### 4.3 Implemented tests

File: `packages/desktop-client/e2e/interview/transaction-budget-flow.test.ts`

- TX-01, TX-02, TX-03

---

## 5. Risk & Mitigation

| Risk | Mitigation |
|------|------------|
| Virtualized budget table slow to mount | `budgetPage.waitFor()` + 30s timeout on first visibility |
| React Aria re-renders detach elements | Use existing `fillReactInput` / `clickReactAriaButton` patterns from `navigation.ts` |
| Flaky inline cell editing | Tab out of cell after entry; assert on saved row text, not input value |
| CI vs local path length (Windows) | Clone to short path (`C:\a\actual`); enable `git config core.longpaths true` |

---

## 6. Running the Tests

```bash
# From repo root — install deps (first time)
yarn install

# Run only interview E2E tests (starts dev server automatically)
yarn workspace @actual-app/web run playwright test e2e/interview/

# Or with Docker for the app, then point Playwright at it:
docker compose up --build -d
E2E_START_URL=http://localhost:3001 yarn workspace @actual-app/web run playwright test e2e/interview/
```

---

## 7. Traceability Matrix

| Requirement | Test file | Test name |
|-------------|-----------|-----------|
| Assign budget to category | `envelope-budgeting.test.ts` | assigns a budget amount to a category |
| Transfer between categories | `envelope-budgeting.test.ts` | transfers surplus from one category to another |
| Create account + transaction | `transaction-budget-flow.test.ts` | creates an account and records an expense transaction |
| Budget reflects spending | `transaction-budget-flow.test.ts` | shows new spending in the budget category spent column |
