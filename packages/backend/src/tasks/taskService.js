const {
  TaskValidationError,
  validateAllowedFields,
  validateDueDate,
  validateName,
  validateSortOrder,
  validateTaskId,
} = require('./taskValidation');

function createTaskService(repository) {
  return {
    list(sortOrder) {
      return repository.list(validateSortOrder(sortOrder));
    },

    create(body) {
      validateAllowedFields(body, ['name', 'dueDate']);

      return repository.create({
        name: validateName(body.name),
        dueDate: validateDueDate(body.dueDate),
      });
    },

    update(idValue, body) {
      const id = validateTaskId(idValue);
      validateAllowedFields(body, ['name', 'dueDate', 'isCompleted']);

      if (Object.keys(body).length === 0) {
        throw new TaskValidationError('Provide at least one field to update');
      }

      const existingTask = repository.findById(id);
      if (!existingTask) {
        return null;
      }

      if (body.isCompleted !== undefined && typeof body.isCompleted !== 'boolean') {
        throw new TaskValidationError('Completion status is invalid', {
          isCompleted: 'Use true or false',
        });
      }

      return repository.update({
        ...existingTask,
        name: body.name === undefined ? existingTask.name : validateName(body.name),
        dueDate: body.dueDate === undefined
          ? existingTask.dueDate
          : validateDueDate(body.dueDate),
        isCompleted: body.isCompleted === undefined
          ? existingTask.isCompleted
          : body.isCompleted,
      });
    },

    delete(idValue) {
      const id = validateTaskId(idValue);
      return repository.delete(id);
    },
  };
}

module.exports = { createTaskService };