import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';

function SortControl({ value, onChange }) {
  return (
    <FormControl size="small" className="sort-control">
      <InputLabel id="sort-tasks-label">Sort tasks</InputLabel>
      <Select
        labelId="sort-tasks-label"
        label="Sort tasks"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <MenuItem value="dueDate">Due date</MenuItem>
        <MenuItem value="newest">Newest</MenuItem>
        <MenuItem value="oldest">Oldest</MenuItem>
      </Select>
    </FormControl>
  );
}

export default SortControl;