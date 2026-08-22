const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { TaskValidationError } = require('./tasks/taskValidation');
const { createTaskRouter } = require('./tasks/taskRoutes');

function createApp({ database, enableRequestLogging = process.env.NODE_ENV !== 'test' }) {
  if (!database) {
    throw new Error('A database is required to create the application');
  }

  const app = express();

  app.use(cors());
  app.use(express.json());
  if (enableRequestLogging) {
    app.use(morgan('dev'));
  }

  app.get('/', (request, response) => {
    response.status(200).json({ status: 'ok', message: 'Backend server is running' });
  });

  app.use('/api/tasks', createTaskRouter(database));

  app.use((error, request, response, next) => {
    if (error instanceof TaskValidationError) {
      return response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
          ...(Object.keys(error.fields).length > 0 && { fields: error.fields }),
        },
      });
    }

    console.error('Unexpected request failure:', error);
    return response.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'The request could not be completed' },
    });
  });

  return app;
}

module.exports = { createApp };