const { expect } = require('@playwright/test');

class TodoAppPage {
  constructor(page) {
    this.page = page;
    this.itemInput = page.getByPlaceholder('Enter item name');
    this.addButton = page.getByRole('button', { name: 'Add Item' });
  }

  async goto() {
    await this.page.goto('/');
    await expect(this.page.getByRole('heading', { name: 'To Do App' })).toBeVisible();
  }

  async waitForItemsToLoad() {
    await expect(this.page.getByRole('button', { name: 'Delete' }).first()).toBeVisible();
  }

  async addItem(name) {
    await this.itemInput.fill(name);
    await this.addButton.click();
    await expect(this.page.getByText(name)).toBeVisible();
  }

  async deleteItem(name) {
    const itemRow = this.page.locator('li').filter({ hasText: name });
    await itemRow.getByRole('button', { name: 'Delete' }).click();
    await expect(this.page.getByText(name)).toHaveCount(0);
  }
}

module.exports = { TodoAppPage };
