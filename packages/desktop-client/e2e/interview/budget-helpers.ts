import type { Locator, Page } from '@playwright/test';

import { BudgetPage } from '../page-models/budget-page';

/** Navigate to the desktop budget view from any page. */
export async function goToBudgetPage(page: Page): Promise<BudgetPage> {
  await page.getByRole('link', { name: 'Budget', exact: true }).click();
  const budgetPage = new BudgetPage(page);
  await budgetPage.waitFor();
  return budgetPage;
}

function budgetRow(page: Page, rowIndex: number) {
  return page.getByTestId('budget-table').getByTestId('row').nth(rowIndex);
}

function categoryRow(page: Page, categoryName: string): Locator {
  return page
    .getByTestId('budget-table')
    .getByTestId('row')
    .filter({
      has: page.getByTestId('category-name').getByText(categoryName, {
        exact: true,
      }),
    });
}

/** Inline-edit the budgeted amount for a category row (desktop envelope view). */
export async function setBudgetAmountForRow(
  page: Page,
  rowIndex: number,
  amount: string,
): Promise<void> {
  const budgetCell = budgetRow(page, rowIndex).getByTestId('budget');
  await budgetCell.click();

  const input = budgetCell.getByRole('textbox');
  await input.selectText();
  await input.pressSequentially(amount);
  await page.keyboard.press('Tab');
}

/** Read the budgeted cell display text for a category row. */
export async function getBudgetedTextForRow(
  page: Page,
  rowIndex: number,
): Promise<string> {
  const text = await budgetRow(page, rowIndex).getByTestId('budget').textContent();
  if (!text) {
    throw new Error(`Failed to read budgeted amount for row ${rowIndex}.`);
  }
  return text.trim();
}

/** Parse the spent column for a category into cents (expenses are negative). */
export async function getSpentCentsForCategory(
  page: Page,
  categoryName: string,
): Promise<number> {
  const row = categoryRow(page, categoryName);
  const spentText = await row.getByTestId('category-month-spent').textContent();

  if (!spentText) {
    throw new Error(`Failed to read spent amount for category ${categoryName}.`);
  }

  return Math.round(parseFloat(spentText.replace(/,/g, '')) * 100);
}
