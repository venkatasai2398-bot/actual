import type { Page } from '@playwright/test';

import { expect, test } from '../fixtures';
import type { AccountPage } from '../page-models/account-page';
import { ConfigurationPage } from '../page-models/configuration-page';
import { Navigation } from '../page-models/navigation';
import { getSpentCentsForCategory, goToBudgetPage } from './budget-helpers';

test.describe('Interview — Transaction to Budget Flow', () => {
  let page: Page;
  let navigation: Navigation;
  let configurationPage: ConfigurationPage;
  let accountPage: AccountPage;

  const accountName = 'Interview Checking';
  const expenseAmount = '42.50';
  const expenseCategory = 'Food';
  const expensePayee = 'Interview Grocery';

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    navigation = new Navigation(page);
    configurationPage = new ConfigurationPage(page);

    await page.goto('/');
    await configurationPage.createTestFile();
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('creates an account and records an expense transaction (TX-01, TX-02)', async () => {
    accountPage = await navigation.createAccount({
      name: accountName,
      offBudget: false,
      balance: 500,
    });

    await expect(accountPage.accountName).toHaveText(accountName);
    await expect(accountPage.accountBalance).toHaveText('500.00');

    const startingBalance = accountPage.getNthTransaction(0);
    await expect(startingBalance.payee).toHaveText('Starting Balance');
    await expect(startingBalance.credit).toHaveText('500.00');

    await accountPage.createSingleTransaction({
      payee: expensePayee,
      notes: 'Interview E2E expense',
      category: expenseCategory,
      debit: expenseAmount,
    });

    const expense = accountPage.getNthTransaction(0);
    await expect(expense.payee).toHaveText(expensePayee);
    await expect(expense.category).toHaveText(expenseCategory);
    await expect(expense.debit).toHaveText(expenseAmount);

    await expect(accountPage.accountBalance).toHaveText('457.50');
  });

  test('shows new spending in the budget category spent column (TX-03)', async () => {
    accountPage = await navigation.createAccount({
      name: accountName,
      offBudget: false,
      balance: 500,
    });

    await goToBudgetPage(page);
    const spentBefore = await getSpentCentsForCategory(page, expenseCategory);

    accountPage = await navigation.goToAccountPage(accountName);
    await accountPage.createSingleTransaction({
      payee: expensePayee,
      category: expenseCategory,
      debit: expenseAmount,
    });

    await goToBudgetPage(page);

    // Spent is shown as negative for outflows; a new $42.50 expense decreases it further.
    await expect
      .poll(() => getSpentCentsForCategory(page, expenseCategory))
      .toBe(spentBefore - 4250);
  });
});
