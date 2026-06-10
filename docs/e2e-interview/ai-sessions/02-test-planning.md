# AI Session 2 — Test Plan Authoring

**Goal:** Turn feature selection into a structured test plan with IDs, priorities, and traceability.

---

## Prompt

```
Based on Actual Budget features "Envelope Budgeting" and "Transaction Management",
draft an E2E test plan with:

- Test case IDs (EB-xx, TX-xx)
- Preconditions using createTestFile()
- Step-by-step actions
- Expected results
- Priority (P0/P1/P2)
- Mapping to Playwright file names

Follow Playwright best practices: no arbitrary sleeps, use page models,
prefer getByRole/getByTestId. Keep scope to ~6 implementable P0 tests.
```

---

## Agent response (summary)

### Test plan structure

1. **Overview** — scope, environment, tools
2. **Per-feature tables** — ID, steps, expected results, priority
3. **Risk matrix** — virtualization, React Aria flakiness
4. **Traceability** — requirement → test file → test name
5. **Run instructions** — `yarn workspace @actual-app/web run playwright test e2e/interview/`

### Prioritization logic

| Priority | Criteria |
|----------|----------|
| P0 | Core happy path; must pass for submission |
| P1 | Important regression; covered upstream or deferred |
| P2 | Already covered in existing suites |

### Deferred items (with justification)

- **TX-05** filter by note — already in `transactions.test.ts`
- **EB-04** spent → transactions link — already in `budget.test.ts`
- Mobile flows — out of interview scope

---

## Output

Full plan: [`../TEST_PLAN.md`](../TEST_PLAN.md)
