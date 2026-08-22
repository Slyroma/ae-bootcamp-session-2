import { useEffect, useState } from 'react';
import ChecklistRoundedIcon from '@mui/icons-material/ChecklistRounded';
import {
  Alert,
  AppBar,
  Box,
  Button,
  CircularProgress,
  Container,
  CssBaseline,
  Snackbar,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import DeleteTaskDialog from './components/DeleteTaskDialog';
import EditTaskDialog from './components/EditTaskDialog';
import SortControl from './components/SortControl';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from './api/tasksApi';
import theme from './theme';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [sortOrder, setSortOrder] = useState('dueDate');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [pendingTaskIds, setPendingTaskIds] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTasks() {
      setIsLoading(true);
      setLoadError('');

      try {
        setTasks(await listTasks(sortOrder, controller.signal));
      } catch (error) {
        if (error.name !== 'AbortError') {
          setLoadError(`Tasks could not be loaded. ${error.message}`);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadTasks();
    return () => controller.abort();
  }, [reloadKey, sortOrder]);

  const refreshTasks = async () => {
    try {
      setTasks(await listTasks(sortOrder));
    } catch (error) {
      setActionError(`The task was saved, but the list could not be refreshed. ${error.message}`);
    }
  };

  const markTaskPending = (taskId, isPending) => {
    setPendingTaskIds((currentIds) => isPending
      ? [...currentIds, taskId]
      : currentIds.filter((id) => id !== taskId));
  };

  const handleAdd = async (task) => {
    setIsAdding(true);
    setActionError('');

    try {
      const createdTask = await createTask(task);
      setTasks((currentTasks) => [...currentTasks, createdTask]);
      setSuccessMessage('Task added');
      await refreshTasks();
      return true;
    } catch (error) {
      setActionError(`Task could not be added. ${error.message}`);
      return false;
    } finally {
      setIsAdding(false);
    }
  };

  const handleEdit = async (taskId, changes) => {
    markTaskPending(taskId, true);
    setActionError('');

    try {
      const savedTask = await updateTask(taskId, changes);
      setTasks((currentTasks) => currentTasks.map((task) => (
        task.id === taskId ? savedTask : task
      )));
      setSuccessMessage('Task updated');
      await refreshTasks();
      return true;
    } catch (error) {
      setActionError(`Task could not be updated. ${error.message}`);
      return false;
    } finally {
      markTaskPending(taskId, false);
    }
  };

  const handleToggle = async (task, isCompleted) => {
    markTaskPending(task.id, true);
    setActionError('');

    try {
      const savedTask = await updateTask(task.id, { isCompleted });
      setTasks((currentTasks) => currentTasks.map((currentTask) => (
        currentTask.id === task.id ? savedTask : currentTask
      )));
      setSuccessMessage(isCompleted ? 'Task completed' : 'Task marked incomplete');
      await refreshTasks();
    } catch (error) {
      setActionError(`Completion status could not be changed. ${error.message}`);
    } finally {
      markTaskPending(task.id, false);
    }
  };

  const handleDelete = async () => {
    const task = deletingTask;
    markTaskPending(task.id, true);
    setActionError('');

    try {
      await deleteTask(task.id);
      setTasks((currentTasks) => currentTasks.filter(({ id }) => id !== task.id));
      setDeletingTask(null);
      setSuccessMessage('Task deleted');
    } catch (error) {
      setActionError(`Task could not be deleted. ${error.message}`);
    } finally {
      markTaskPending(task.id, false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <CssBaseline />
        <Box className="app-shell">
          <AppBar position="static" elevation={0} component="header">
            <Toolbar className="app-header__toolbar">
              <ChecklistRoundedIcon aria-hidden="true" className="app-header__icon" />
              <Box>
                <Typography variant="h5" component="h1">Task list</Typography>
                <Typography variant="body2">Keep track of what matters next</Typography>
              </Box>
            </Toolbar>
          </AppBar>

          <Container component="main" maxWidth="md" className="app-main">
            <TaskForm isSubmitting={isAdding} onAdd={handleAdd} />

            <Box component="section" aria-labelledby="tasks-heading" className="tasks-section">
              <Box className="tasks-header">
                <Box>
                  <Typography variant="h5" component="h2" id="tasks-heading">Your tasks</Typography>
                  <Typography color="text.secondary" variant="body2">
                    {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                  </Typography>
                </Box>
                <SortControl value={sortOrder} onChange={setSortOrder} />
              </Box>

              {actionError && (
                <Alert severity="error" onClose={() => setActionError('')} className="status-alert">
                  {actionError}
                </Alert>
              )}

              {isLoading && (
                <Box className="loading-state" role="status">
                  <CircularProgress size={32} />
                  <Typography>Loading tasks…</Typography>
                </Box>
              )}

              {!isLoading && loadError && (
                <Alert
                  severity="error"
                  className="status-alert"
                  action={<Button color="inherit" onClick={() => setReloadKey((key) => key + 1)}>Retry</Button>}
                >
                  {loadError}
                </Alert>
              )}

              {!isLoading && !loadError && (
                <TaskList
                  tasks={tasks}
                  pendingTaskIds={pendingTaskIds}
                  onToggle={handleToggle}
                  onEdit={setEditingTask}
                  onDelete={setDeletingTask}
                />
              )}
            </Box>
          </Container>
        </Box>

        <EditTaskDialog
          task={editingTask}
          isSaving={Boolean(editingTask && pendingTaskIds.includes(editingTask.id))}
          onClose={() => setEditingTask(null)}
          onSave={handleEdit}
        />
        <DeleteTaskDialog
          task={deletingTask}
          isDeleting={Boolean(deletingTask && pendingTaskIds.includes(deletingTask.id))}
          onClose={() => setDeletingTask(null)}
          onConfirm={handleDelete}
        />
        <Snackbar
          open={Boolean(successMessage)}
          autoHideDuration={4000}
          onClose={() => setSuccessMessage('')}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert severity="success" variant="filled" onClose={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        </Snackbar>
      </LocalizationProvider>
    </ThemeProvider>
  );
}

export default App;