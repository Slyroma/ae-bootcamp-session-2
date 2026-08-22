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
    await expect(this.page.getByText('Loading data...')).toHaveCount(0);
    await expect(this.page.getByRole('heading', { name: 'Items from Database' })).toBeVisible();
  }

  async addItem(name) {
    await this.itemInput.fill(name);
    await this.addButton.click();
    await expect(this.page.getByText(name)).toBeVisible();
  }

  async deleteItem(name) {
    const itemRow = this.getItemRow(name);
    await itemRow.getByRole('button', { name: 'Delete' }).click();
    await expect(this.page.getByText(name)).toHaveCount(0);
  }

  getItemRow(name) {
    return this.page.locator('li').filter({ hasText: name });
  }
}

module.exports = { TodoAppPage };
