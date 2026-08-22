const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { TaskListPage } = require('./pages/TaskListPage');

function uniqueTaskName(label) {
  return `${label} ${Date.now()} ${Math.random().toString(16).slice(2)}`;
}

async function cleanE2eTasks(request) {
  const response = await request.get('/api/tasks');
  if (!response.ok()) {
    return;
  }

  const tasks = await response.json();
  await Promise.all(tasks
    .filter(({ name }) => name.startsWith('E2E '))
    .map(({ id }) => request.delete(`/api/tasks/${id}`)));
}

test.beforeEach(async ({ request }) => cleanE2eTasks(request));
test.afterEach(async ({ request }) => cleanE2eTasks(request));

test('adds a task with a due date', async ({ page }) => {
  const taskList = new TaskListPage(page);
  const taskName = uniqueTaskName('E2E dated task');
  await taskList.open();

  await taskList.addTask(taskName, '01/02/2020');

  await expect(taskList.taskRow(taskName)).toContainText('Due Jan 2, 2020');
  await expect(taskList.taskRow(taskName)).toContainText('Overdue');
  await expect(page.getByText('Task added')).toBeVisible();
  const accessibilityResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(accessibilityResults.violations).toEqual([]);
});

test('edits a task while preserving its due date', async ({ page }) => {
  const taskList = new TaskListPage(page);
  const originalName = uniqueTaskName('E2E original task');
  const updatedName = uniqueTaskName('E2E updated task');
  await taskList.open();
  await taskList.addTask(originalName, '09/05/2026');

  await taskList.editTask(originalName, updatedName);

  await expect(taskList.taskRow(updatedName)).toContainText('Due Sep 5, 2026');
  await expect(page.getByText('Task updated')).toBeVisible();
});

test('marks a task complete', async ({ page }) => {
  const taskList = new TaskListPage(page);
  const taskName = uniqueTaskName('E2E completion task');
  await taskList.open();
  await taskList.addTask(taskName);

  await taskList.completeTask(taskName);

  await expect(taskList.taskRow(taskName)).toContainText('Completed');
  await expect(page.getByText('Task completed')).toBeVisible();
});

test('sorts tasks and identifies an overdue task', async ({ page }) => {
  const taskList = new TaskListPage(page);
  const overdueTask = uniqueTaskName('E2E overdue task');
  const newerTask = uniqueTaskName('E2E newer task');
  await taskList.open();
  await taskList.addTask(overdueTask, '01/02/2020');
  await taskList.addTask(newerTask);

  await expect(taskList.taskRow(overdueTask)).toContainText('Overdue');
  await taskList.selectSortOrder('Newest');

  await expect(taskList.sortControl).toHaveText('Newest');
  const taskNames = await page.getByRole('listitem').evaluateAll((rows) => (
    rows.map((row) => row.textContent)
  ));
  expect(taskNames.findIndex((text) => text.includes(newerTask)))
    .toBeLessThan(taskNames.findIndex((text) => text.includes(overdueTask)));
});

test('cancels and then confirms task deletion', async ({ page }) => {
  const taskList = new TaskListPage(page);
  const taskName = uniqueTaskName('E2E deletion task');
  await taskList.open();
  await taskList.addTask(taskName);

  await page.getByRole('button', { name: `Delete: ${taskName}` }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete task?' });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(taskList.taskRow(taskName)).toBeVisible();

  await taskList.deleteTask(taskName);
  await expect(page.getByText('Task deleted')).toBeVisible();
});