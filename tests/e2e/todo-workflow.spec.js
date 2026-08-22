const { expect, test } = require('@playwright/test');
const { TodoAppPage } = require('./pages/todo-app.page');

test('user can add and delete a todo item', async ({ page }) => {
  const todoAppPage = new TodoAppPage(page);
  const itemName = `Playwright Item ${Date.now()}`;

  await todoAppPage.goto();
  await todoAppPage.waitForItemsToLoad();
  await todoAppPage.addItem(itemName);
  await expect(todoAppPage.getItemRow(itemName)).toBeVisible();
  await todoAppPage.deleteItem(itemName);
  await expect(todoAppPage.getItemRow(itemName)).toHaveCount(0);
});
