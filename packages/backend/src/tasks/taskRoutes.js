const express = require('express');
const { createTaskRepository } = require('./taskRepository');
const { createTaskService } = require('./taskService');

function createTaskRouter(database) {
  const router = express.Router();
  const taskService = createTaskService(createTaskRepository(database));

  router.get('/', (request, response, next) => {
    try {
      response.json(taskService.list(request.query.sort));
    } catch (error) {
      next(error);
    }
  });

  router.post('/', (request, response, next) => {
    try {
      response.status(201).json(taskService.create(request.body));
    } catch (error) {
      next(error);
    }
  });

  router.patch('/:id', (request, response, next) => {
    try {
      const task = taskService.update(request.params.id, request.body);
      if (!task) {
        return response.status(404).json({
          error: { code: 'NOT_FOUND', message: 'Task not found' },
        });
      }

      return response.json(task);
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/:id', (request, response, next) => {
    try {
      const wasDeleted = taskService.delete(request.params.id);
      if (!wasDeleted) {
        return response.status(404).json({
          error: { code: 'NOT_FOUND', message: 'Task not found' },
        });
      }

      return response.status(204).send();
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createTaskRouter };