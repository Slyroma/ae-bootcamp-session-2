import dayjs from 'dayjs';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Box,
  Checkbox,
  Chip,
  IconButton,
  ListItem,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

function formatDueDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
    .format(new Date(year, month - 1, day));
}

function TaskRow({ task, isBusy, onToggle, onEdit, onDelete }) {
  const isOverdue = Boolean(
    task.dueDate
    && !task.isCompleted
    && task.dueDate < dayjs().format('YYYY-MM-DD')
  );

  return (
    <ListItem disableGutters className={`task-row${task.isCompleted ? ' task-row--completed' : ''}`}>
      <Checkbox
        checked={task.isCompleted}
        onChange={(event) => onToggle(task, event.target.checked)}
        disabled={isBusy}
        inputProps={{
          'aria-label': `${task.isCompleted ? 'Mark incomplete' : 'Mark complete'}: ${task.name}`,
        }}
      />
      <Box className="task-row__content">
        <Typography className="task-row__name">{task.name}</Typography>
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
          {task.dueDate && (
            <Typography variant="body2" className="task-row__date">
              <CalendarTodayOutlinedIcon aria-hidden="true" fontSize="inherit" />
              Due {formatDueDate(task.dueDate)}
            </Typography>
          )}
          {isOverdue && (
            <Chip
              label="Overdue"
              variant="outlined"
              size="small"
              sx={{
                backgroundColor: 'warning.light',
                borderColor: 'warning.main',
                color: 'warning.dark',
              }}
            />
          )}
          {task.isCompleted && <Chip label="Completed" color="success" variant="outlined" size="small" />}
        </Stack>
      </Box>
      <Stack direction="row" className="task-row__actions">
        <Tooltip title="Edit task">
          <span>
            <IconButton
              aria-label={`Edit: ${task.name}`}
              onClick={() => onEdit(task)}
              disabled={isBusy}
            >
              <EditOutlinedIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Delete task">
          <span>
            <IconButton
              aria-label={`Delete: ${task.name}`}
              onClick={() => onDelete(task)}
              disabled={isBusy}
              color="error"
            >
              <DeleteOutlineIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
    </ListItem>
  );
}

export default TaskRow;