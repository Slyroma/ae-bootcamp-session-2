const { expect } = require('@playwright/test');

/**
 * Page Object Model for the Items App
 */
class ItemsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'React Frontend with Node Backend' });
    this.itemInput = page.getByPlaceholder('Enter item name');
    this.addButton = page.getByRole('button', { name: 'Add Item' });
    this.itemList = page.locator('ul li');
  }

  async navigate() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async addItem(name) {
    await this.itemInput.fill(name);
    await this.addButton.click();
  }

  async deleteItem(name) {
    const item = this.page.locator('li', { hasText: name });
    await item.getByRole('button', { name: 'Delete' }).click();
  }

  async waitForItems() {
    await expect(this.page.locator('ul li').first()).toBeVisible({ timeout: 10000 });
  }
}

module.exports = { ItemsPage };
