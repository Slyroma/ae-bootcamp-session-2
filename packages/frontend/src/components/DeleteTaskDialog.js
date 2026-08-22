import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

function DeleteTaskDialog({ task, isDeleting, onClose, onConfirm }) {
  return (
    <Dialog open={Boolean(task)} onClose={isDeleting ? undefined : onClose}>
      <DialogTitle>Delete task?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {task ? `“${task.name}” will be permanently deleted.` : ''}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isDeleting}>Cancel</Button>
        <Button
          color="error"
          variant="contained"
          onClick={onConfirm}
          disabled={isDeleting}
          startIcon={isDeleting
            ? <CircularProgress size={20} color="inherit" aria-label="Deleting task" />
            : null}
        >
          Delete task
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DeleteTaskDialog;