async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(path, options);
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }

    throw new Error('Unable to reach the server. Check your connection and try again.');
  }

  let payload = null;
  if (response.status !== 204) {
    try {
      payload = await response.json();
    } catch (error) {
      if (response.ok) {
        throw new Error('The server returned an invalid response. Try again.');
      }
    }
  }

  if (!response.ok) {
    throw new Error(payload?.error?.message || 'The request could not be completed. Try again.');
  }

  return payload;
}

export function listTasks(sortOrder, signal) {
  return request(`/api/tasks?sort=${encodeURIComponent(sortOrder)}`, { signal });
}

export function createTask(task) {
  return request('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
}

export function updateTask(taskId, changes) {
  return request(`/api/tasks/${taskId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });
}

export function deleteTask(taskId) {
  return request(`/api/tasks/${taskId}`, { method: 'DELETE' });
}