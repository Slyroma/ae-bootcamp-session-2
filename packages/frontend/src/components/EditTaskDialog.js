import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

function EditTaskDialog({ task, isSaving, onClose, onSave }) {
  const [name, setName] = useState('');
  const [dueDate, setDueDate] = useState(null);
  const [dateError, setDateError] = useState('');
  const [wasSubmitted, setWasSubmitted] = useState(false);

  useEffect(() => {
    if (task) {
      setName(task.name);
      setDueDate(task.dueDate ? dayjs(task.dueDate) : null);
      setDateError('');
      setWasSubmitted(false);
    }
  }, [task]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setWasSubmitted(true);

    if (name.trim() === '' || (dueDate && !dueDate.isValid())) {
      return;
    }

    const wasSaved = await onSave(task.id, {
      name: name.trim(),
      dueDate: dueDate ? dueDate.format('YYYY-MM-DD') : null,
    });
    if (wasSaved) {
      onClose();
    }
  };

  return (
    <Dialog open={Boolean(task)} onClose={isSaving ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit task</DialogTitle>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogContent>
          <TextField
            label="Task name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={wasSubmitted && name.trim() === ''}
            helperText={wasSubmitted && name.trim() === '' ? 'Enter a task name' : ' '}
            inputProps={{ maxLength: 200 }}
            required
            fullWidth
            autoFocus
            disabled={isSaving}
            margin="dense"
          />
          <DatePicker
            label="Due date"
            value={dueDate}
            onChange={setDueDate}
            onError={(reason) => setDateError(reason ? 'Enter a valid due date' : '')}
            disabled={isSaving}
            reduceAnimations
            slotProps={{
              textField: {
                fullWidth: true,
                helperText: dateError || 'Optional',
                error: Boolean(dateError),
                margin: 'dense',
              },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={isSaving}>Cancel</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSaving}
            startIcon={isSaving
              ? <CircularProgress size={20} color="inherit" aria-label="Saving task" />
              : null}
          >
            Save
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default EditTaskDialog;