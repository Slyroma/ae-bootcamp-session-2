import { Box, List, Typography } from '@mui/material';
import TaskRow from './TaskRow';

function TaskList({ tasks, pendingTaskIds, onToggle, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return (
      <Box className="empty-state">
        <Typography variant="h6" component="p">No tasks yet</Typography>
        <Typography color="text.secondary">Add your first task above.</Typography>
      </Box>
    );
  }

  return (
    <List component="ul" disablePadding aria-label="Tasks">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          isBusy={pendingTaskIds.includes(task.id)}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </List>
  );
}

export default TaskList;