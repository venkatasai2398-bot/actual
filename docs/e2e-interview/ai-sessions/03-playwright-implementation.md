# AI Session 3 — Playwright Implementation

**Goal:** Implement robust Playwright tests reusing Actual's conventions.

---

## Prompt

```
Implement Playwright E2E tests for Actual Budget in
packages/desktop-client/e2e/interview/:

1. envelope-budgeting.test.ts
   - EB-01: budget summary visible after createTestFile
   - EB-02: inline-edit budget cell to set $75.00 on first category row
   - EB-03: transferAllBalance between two category rows
   - EB-05: getTableTotals returns numbers

2. transaction-budget-flow.test.ts
   - TX-01: createAccount with $500 starting balance
   - TX-02: createSingleTransaction (Food, $42.50 debit)
   - TX-03: navigate to /budget, assert Food spent includes $42.50

Constraints:
- Import { test, expect } from '../fixtures'
- Reuse ConfigurationPage, BudgetPage, AccountPage, Navigation
- Extend BudgetPage helpers in interview/budget-helpers.ts if needed
- No toMatchThemeScreenshots (not VRT)
- Match existing test style (browser.newPage, beforeEach/afterEach)
```

---

## Agent decisions

### Helper: `interview/budget-helpers.ts`

Extracted desktop-specific budget interactions not in upstream `BudgetPage`:

- `setBudgetAmountForRow(page, rowIndex, amount)` — click `data-testid="budget"`, type amount, Tab to save
- `getSpentCentsForCategory(page, categoryName)` — filter rows by `category-name`, parse `category-month-spent`
- `goToBudgetPage(page)` — sidebar link with `{ exact: true }` to avoid matching "On budget"

### Selector strategy

| Element | Locator |
|---------|---------|
| Budget cell | `row.getByTestId('budget')` |
| Spent cell | `row.getByTestId('category-month-spent')` |
| Budget nav | `getByRole('link', { name: 'Budget' })` |

### Flake avoidance

- Call `budgetPage.waitFor()` after navigation
- Use `navigation.createAccount()` (React-safe fill helpers) instead of raw `.fill()`
- Filter category rows with `.filter({ has: category-name })` — group header rows lack that test id
- Spent column values are negative for outflows; assert `spentAfter === spentBefore - expenseCents`

---

## Verification command

```bash
yarn workspace @actual-app/web run playwright test e2e/interview/ --reporter=list
```

---

## Files created

- `packages/desktop-client/e2e/interview/budget-helpers.ts`
- `packages/desktop-client/e2e/interview/envelope-budgeting.test.ts`
- `packages/desktop-client/e2e/interview/transaction-budget-flow.test.ts`
