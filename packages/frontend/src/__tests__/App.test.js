import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import App from '../App';

const initialTasks = [
  {
    id: 1,
    name: 'Prepare release',
    dueDate: '2020-01-02',
    isCompleted: false,
    createdAt: '2026-08-20T10:00:00.000Z',
    updatedAt: '2026-08-20T10:00:00.000Z',
  },
  {
    id: 2,
    name: 'Review notes',
    dueDate: null,
    isCompleted: false,
    createdAt: '2026-08-19T10:00:00.000Z',
    updatedAt: '2026-08-19T10:00:00.000Z',
  },
];

let tasks;
let requestedSortOrder;

const server = setupServer(
  rest.get('/api/tasks', (request, response, context) => {
    requestedSortOrder = request.url.searchParams.get('sort');
    return response(context.status(200), context.json(tasks));
  }),
  rest.post('/api/tasks', (request, response, context) => {
    const createdTask = {
      id: Math.max(0, ...tasks.map(({ id }) => id)) + 1,
      name: request.body.name,
      dueDate: request.body.dueDate,
      isCompleted: false,
      createdAt: '2026-08-22T10:00:00.000Z',
      updatedAt: '2026-08-22T10:00:00.000Z',
    };
    tasks.push(createdTask);
    return response(context.status(201), context.json(createdTask));
  }),
  rest.patch('/api/tasks/:taskId', (request, response, context) => {
    const taskId = Number(request.params.taskId);
    const taskIndex = tasks.findIndex(({ id }) => id === taskId);
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      ...request.body,
      updatedAt: '2026-08-22T11:00:00.000Z',
    };
    return response(context.status(200), context.json(tasks[taskIndex]));
  }),
  rest.delete('/api/tasks/:taskId', (request, response, context) => {
    const taskId = Number(request.params.taskId);
    tasks = tasks.filter(({ id }) => id !== taskId);
    return response(context.status(204));
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

beforeEach(() => {
  tasks = initialTasks.map((task) => ({ ...task }));
  requestedSortOrder = null;
});

afterEach(() => server.resetHandlers());
afterAll(() => server.close());

async function renderLoadedApp() {
  render(<App />);
  await screen.findByText('Prepare release');
}

describe('task list', () => {
  test('loads tasks and communicates due and overdue status', async () => {
    render(<App />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading tasks');
    expect(await screen.findByRole('heading', { name: 'Task list' })).toBeInTheDocument();
    expect(await screen.findByText('Prepare release')).toBeInTheDocument();
    expect(screen.getByText(/Due Jan 2, 2020/)).toBeInTheDocument();
    expect(screen.getByText('Overdue')).toBeInTheDocument();
    expect(requestedSortOrder).toBe('dueDate');
  });

  test('adds a task and clears the form', async () => {
    await renderLoadedApp();

    const nameInput = screen.getByLabelText(/Task name/);
    fireEvent.change(nameInput, { target: { value: 'Schedule retrospective' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }));

    expect(await screen.findByText('Schedule retrospective')).toBeInTheDocument();
    expect(nameInput).toHaveValue('');
    expect(screen.getByText('Task added')).toBeInTheDocument();
  });

  test('retains form values when adding fails', async () => {
    server.use(
      rest.post('/api/tasks', (request, response, context) => response(
        context.status(500),
        context.json({ error: { message: 'Database unavailable' } })
      ))
    );
    await renderLoadedApp();

    const nameInput = screen.getByLabelText(/Task name/);
    fireEvent.change(nameInput, { target: { value: 'Keep this value' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }));

    expect(await screen.findByText(/Task could not be added.*Database unavailable/)).toBeInTheDocument();
    expect(nameInput).toHaveValue('Keep this value');
  });

  test('edits a task without losing its existing values', async () => {
    await renderLoadedApp();

    fireEvent.click(screen.getByRole('button', { name: 'Edit: Prepare release' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit task' });
    const nameInput = within(dialog).getByLabelText(/Task name/);
    expect(nameInput).toHaveValue('Prepare release');

    fireEvent.change(nameInput, { target: { value: 'Publish release' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Publish release')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit task' })).not.toBeInTheDocument());
  });

  test('marks a task complete', async () => {
    await renderLoadedApp();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Mark complete: Prepare release' }));

    expect(await screen.findByRole('checkbox', { name: 'Mark incomplete: Prepare release' })).toBeChecked();
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  test('requests the selected sort order', async () => {
    await renderLoadedApp();

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Sort tasks' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Newest' }));

    await waitFor(() => expect(requestedSortOrder).toBe('newest'));
  });

  test('confirms before deleting a task', async () => {
    await renderLoadedApp();

    fireEvent.click(screen.getByRole('button', { name: 'Delete: Prepare release' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete task?' });
    expect(within(dialog).getByText(/Prepare release/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete task' }));

    await waitFor(() => expect(screen.queryByText('Prepare release')).not.toBeInTheDocument());
    expect(screen.getByText('Task deleted')).toBeInTheDocument();
  });

  test('shows an empty state', async () => {
    tasks = [];
    render(<App />);

    expect(await screen.findByText('No tasks yet')).toBeInTheDocument();
    expect(screen.getByText('Add your first task above.')).toBeInTheDocument();
  });

  test('retries after a loading error', async () => {
    let requestCount = 0;
    server.use(
      rest.get('/api/tasks', (request, response, context) => {
        requestCount += 1;
        if (requestCount === 1) {
          return response(
            context.status(500),
            context.json({ error: { message: 'Database unavailable' } })
          );
        }
        return response(context.status(200), context.json(tasks));
      })
    );
    render(<App />);

    expect(await screen.findByText(/Tasks could not be loaded.*Database unavailable/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Prepare release')).toBeInTheDocument();
  });
});