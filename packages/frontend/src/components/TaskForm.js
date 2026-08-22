import { useState } from 'react';
import AddTaskIcon from '@mui/icons-material/AddTask';
import { Box, Button, CircularProgress, TextField } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

function TaskForm({ isSubmitting, onAdd }) {
  const [name, setName] = useState('');
  const [dueDate, setDueDate] = useState(null);
  const [dateError, setDateError] = useState('');
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const nameError = wasSubmitted && name.trim() === '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setWasSubmitted(true);

    if (name.trim() === '' || (dueDate && !dueDate.isValid())) {
      return;
    }

    const wasAdded = await onAdd({
      name: name.trim(),
      dueDate: dueDate ? dueDate.format('YYYY-MM-DD') : null,
    });
    if (!wasAdded) {
      return;
    }

    setName('');
    setDueDate(null);
    setWasSubmitted(false);
  };

  return (
    <Box component="section" aria-labelledby="add-task-heading" className="task-entry">
      <h2 id="add-task-heading" className="section-heading">Add a task</h2>
      <Box component="form" className="task-form" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Task name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={nameError}
          helperText={nameError ? 'Enter a task name' : ' '}
          inputProps={{ maxLength: 200 }}
          required
          disabled={isSubmitting}
          autoComplete="off"
        />
        <DatePicker
          label="Due date"
          value={dueDate}
          onChange={setDueDate}
          onError={(reason) => setDateError(reason ? 'Enter a valid due date' : '')}
          disabled={isSubmitting}
          reduceAnimations
          slotProps={{
            textField: {
              helperText: dateError || 'Optional',
              error: Boolean(dateError),
            },
          }}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting
            ? <CircularProgress size={20} color="inherit" aria-label="Adding task" />
            : <AddTaskIcon />}
        >
          Add task
        </Button>
      </Box>
    </Box>
  );
}

export default TaskForm;