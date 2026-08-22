const {
  TaskValidationError,
  validateDueDate,
  validateName,
  validateSortOrder,
  validateTaskId,
} = require('../src/tasks/taskValidation');

describe('task validation', () => {
  test('normalizes a valid task name', () => {
    expect(validateName('  Prepare demo  ')).toBe('Prepare demo');
  });

  test.each(['', '   ', null, 42])('rejects invalid task name %p', (name) => {
    expect(() => validateName(name)).toThrow(TaskValidationError);
  });

  test.each(['2026-02-30', '08/20/2026', 'tomorrow'])('rejects invalid date %s', (date) => {
    expect(() => validateDueDate(date)).toThrow(TaskValidationError);
  });

  test('allows a task without a due date', () => {
    expect(validateDueDate(null)).toBeNull();
  });

  test.each(['dueDate', 'newest', 'oldest'])('accepts sort order %s', (sortOrder) => {
    expect(validateSortOrder(sortOrder)).toBe(sortOrder);
  });

  test('rejects an unsupported sort order', () => {
    expect(() => validateSortOrder('name')).toThrow(TaskValidationError);
  });

  test('rejects a non-positive task ID', () => {
    expect(() => validateTaskId('0')).toThrow(TaskValidationError);
  });
});