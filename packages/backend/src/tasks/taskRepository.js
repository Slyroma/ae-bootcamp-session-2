const SORT_ORDERS = {
  dueDate: `
    is_completed ASC,
    due_date IS NULL ASC,
    due_date ASC,
    created_at DESC,
    id DESC
  `,
  newest: 'is_completed ASC, created_at DESC, id DESC',
  oldest: 'is_completed ASC, created_at ASC, id ASC',
};

function mapTask(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    dueDate: row.due_date,
    isCompleted: Boolean(row.is_completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function createTaskRepository(database) {
  const findByIdStatement = database.prepare('SELECT * FROM tasks WHERE id = ?');
  const insertStatement = database.prepare(`
    INSERT INTO tasks (name, due_date)
    VALUES (@name, @dueDate)
  `);
  const updateStatement = database.prepare(`
    UPDATE tasks
    SET
      name = @name,
      due_date = @dueDate,
      is_completed = @isCompleted,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE id = @id
  `);
  const deleteStatement = database.prepare('DELETE FROM tasks WHERE id = ?');

  return {
    list(sortOrder) {
      const orderBy = SORT_ORDERS[sortOrder];
      return database.prepare(`SELECT * FROM tasks ORDER BY ${orderBy}`).all().map(mapTask);
    },

    findById(id) {
      return mapTask(findByIdStatement.get(id));
    },

    create(task) {
      const result = insertStatement.run(task);
      return this.findById(Number(result.lastInsertRowid));
    },

    update(task) {
      updateStatement.run({
        ...task,
        isCompleted: task.isCompleted ? 1 : 0,
      });
      return this.findById(task.id);
    },

    delete(id) {
      return deleteStatement.run(id).changes > 0;
    },
  };
}

module.exports = { SORT_ORDERS, createTaskRepository };