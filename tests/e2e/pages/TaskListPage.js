class TaskListPage {
  constructor(page) {
    this.page = page;
    this.taskNameInput = page.getByLabel('Task name').first();
    this.dueDateInput = page.getByLabel('Due date', { exact: true }).first();
    this.addTaskButton = page.getByRole('button', { name: 'Add task' });
    this.sortControl = page.getByRole('combobox', { name: 'Sort tasks' });
  }

  async open() {
    await this.page.goto('/');
    await this.page.getByRole('heading', { name: 'Your tasks' }).waitFor();
  }

  taskRow(name) {
    return this.page.getByRole('listitem').filter({ hasText: name });
  }

  async addTask(name, dueDate) {
    await this.taskNameInput.fill(name);
    if (dueDate) {
      await this.dueDateInput.fill(dueDate);
    }
    await this.addTaskButton.click();
    await this.taskRow(name).waitFor();
  }

  async editTask(currentName, nextName) {
    await this.page.getByRole('button', { name: `Edit: ${currentName}` }).click();
    const dialog = this.page.getByRole('dialog', { name: 'Edit task' });
    await dialog.getByLabel('Task name').fill(nextName);
    await dialog.getByRole('button', { name: 'Save' }).click();
    await this.taskRow(nextName).waitFor();
  }

  async completeTask(name) {
    await this.page.getByRole('checkbox', { name: `Mark complete: ${name}` }).check();
    await this.page.getByRole('checkbox', { name: `Mark incomplete: ${name}` }).waitFor();
  }

  async deleteTask(name) {
    await this.page.getByRole('button', { name: `Delete: ${name}` }).click();
    const dialog = this.page.getByRole('dialog', { name: 'Delete task?' });
    await dialog.getByRole('button', { name: 'Delete task' }).click();
    await this.taskRow(name).waitFor({ state: 'detached' });
  }

  async selectSortOrder(name) {
    await this.sortControl.click();
    await this.page.getByRole('option', { name }).click();
  }
}

module.exports = { TaskListPage };