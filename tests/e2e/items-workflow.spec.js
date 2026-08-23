const { test, expect } = require('@playwright/test');
const { ItemsPage } = require('./items-page');

test.describe('Items workflow', () => {
  test('should display the app header', async ({ page }) => {
    const itemsPage = new ItemsPage(page);
    await itemsPage.navigate();
    await expect(itemsPage.heading).toBeVisible();
  });

  test('should load and display existing items', async ({ page }) => {
    const itemsPage = new ItemsPage(page);
    await itemsPage.navigate();
    await itemsPage.waitForItems();
    const count = await itemsPage.itemList.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should add a new item', async ({ page }) => {
    const itemsPage = new ItemsPage(page);
    await itemsPage.navigate();
    await itemsPage.waitForItems();

    const itemName = `E2E Test Item ${Date.now()}`;
    await itemsPage.addItem(itemName);

    await expect(page.locator('li', { hasText: itemName })).toBeVisible({ timeout: 5000 });
  });

  test('should delete an item', async ({ page }) => {
    const itemsPage = new ItemsPage(page);
    await itemsPage.navigate();
    await itemsPage.waitForItems();

    const itemName = `Delete Me ${Date.now()}`;
    await itemsPage.addItem(itemName);
    await expect(page.locator('li', { hasText: itemName })).toBeVisible({ timeout: 5000 });

    await itemsPage.deleteItem(itemName);
    await expect(page.locator('li', { hasText: itemName })).not.toBeVisible({ timeout: 5000 });
  });

  test('should show empty state message when no items exist', async ({ page }) => {
    // Override the API to return empty list
    await page.route('**/api/items', route => {
      if (route.request().method() === 'GET') {
        route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
      } else {
        route.continue();
      }
    });

    const itemsPage = new ItemsPage(page);
    await itemsPage.navigate();
    await expect(page.getByText('No items found. Add some!')).toBeVisible({ timeout: 5000 });
  });
});
