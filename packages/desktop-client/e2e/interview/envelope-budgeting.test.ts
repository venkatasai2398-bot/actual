import type { Page } from '@playwright/test';

import { expect, test } from '../fixtures';
import type { BudgetPage } from '../page-models/budget-page';
import { ConfigurationPage } from '../page-models/configuration-page';
import {
  getBudgetedTextForRow,
  setBudgetAmountForRow,
} from './budget-helpers';

test.describe('Interview — Envelope Budgeting', () => {
  let page: Page;
  let configurationPage: ConfigurationPage;
  let budgetPage: BudgetPage;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    configurationPage = new ConfigurationPage(page);

    await page.goto('/');
    budgetPage = await configurationPage.createTestFile();
    await page.mouse.move(0, 0);
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('loads the budget page with summary information (EB-01)', async () => {
    const summary = budgetPage.budgetSummary.first();

    await expect(summary.getByText('Available funds')).toBeVisible({
      timeout: 10_000,
    });
    await expect(summary.getByText(/^Overspent in /)).toBeVisible();
    await expect(summary.getByText('Budgeted')).toBeVisible();
    await expect(summary.getByText('For next month')).toBeVisible();
    await expect(budgetPage.budgetTable).toBeVisible();
  });

  test('assigns a budget amount to a category (EB-02)', async () => {
    await setBudgetAmountForRow(page, 1, '75.00');

    await expect.poll(() => getBudgetedTextForRow(page, 1)).toBe('75.00');
  });

  test('transfers surplus from one category to another (EB-03)', async () => {
    const balanceBeforeA = await budgetPage.getBalanceForRow(1);
    const balanceBeforeB = await budgetPage.getBalanceForRow(2);

    await budgetPage.transferAllBalance(1, 2);

    await expect
      .poll(() => budgetPage.getBalanceForRow(2))
      .toBe(balanceBeforeA + balanceBeforeB);
  });

  test('reports numeric budget table totals (EB-05)', async () => {
    const totals = await budgetPage.getTableTotals();

    expect(totals.budgeted).toEqual(expect.any(Number));
    expect(totals.spent).toEqual(expect.any(Number));
    expect(totals.balance).toEqual(expect.any(Number));
  });
});
