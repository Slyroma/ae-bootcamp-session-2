const MAX_TASK_NAME_LENGTH = 200;
const SUPPORTED_SORT_ORDERS = ['dueDate', 'newest', 'oldest'];

class TaskValidationError extends Error {
  constructor(message, fields = {}) {
    super(message);
    this.name = 'TaskValidationError';
    this.fields = fields;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateAllowedFields(body, allowedFields) {
  if (!isPlainObject(body)) {
    throw new TaskValidationError('Request body must be a JSON object');
  }

  const unsupportedFields = Object.keys(body).filter((field) => !allowedFields.includes(field));
  if (unsupportedFields.length > 0) {
    throw new TaskValidationError('Request contains unsupported fields', {
      body: `Unsupported fields: ${unsupportedFields.join(', ')}`,
    });
  }
}

function validateName(name) {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new TaskValidationError('Task name is required', {
      name: 'Enter a task name',
    });
  }

  const trimmedName = name.trim();
  if (trimmedName.length > MAX_TASK_NAME_LENGTH) {
    throw new TaskValidationError('Task name is too long', {
      name: `Use ${MAX_TASK_NAME_LENGTH} characters or fewer`,
    });
  }

  return trimmedName;
}

function validateDueDate(dueDate) {
  if (dueDate === null || dueDate === undefined || dueDate === '') {
    return null;
  }

  if (typeof dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    throw new TaskValidationError('Due date is invalid', {
      dueDate: 'Use a valid date in YYYY-MM-DD format',
    });
  }

  const [year, month, day] = dueDate.split('-').map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  const isValidDate = parsedDate.getUTCFullYear() === year
    && parsedDate.getUTCMonth() === month - 1
    && parsedDate.getUTCDate() === day;

  if (!isValidDate) {
    throw new TaskValidationError('Due date is invalid', {
      dueDate: 'Enter a valid calendar date',
    });
  }

  return dueDate;
}

function validateTaskId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new TaskValidationError('Task ID must be a positive integer');
  }

  return Number(value);
}

function validateSortOrder(value = 'dueDate') {
  if (!SUPPORTED_SORT_ORDERS.includes(value)) {
    throw new TaskValidationError('Sort order is invalid', {
      sort: `Choose one of: ${SUPPORTED_SORT_ORDERS.join(', ')}`,
    });
  }

  return value;
}

module.exports = {
  TaskValidationError,
  validateAllowedFields,
  validateDueDate,
  validateName,
  validateSortOrder,
  validateTaskId,
};