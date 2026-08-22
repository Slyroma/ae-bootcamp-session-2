const { spawn } = require('child_process');
const path = require('path');

const backendRoot = path.resolve(__dirname, '..', '..');
const serverPath = path.join(backendRoot, 'src', 'index.js');
const port = 3131;
const baseUrl = `http://127.0.0.1:${port}`;

let serverProcess;
let serverOutput = '';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForServer = async () => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) {
        return;
      }
    } catch (error) {
      // Server is still starting.
    }

    await wait(500);
  }

  throw new Error(`Backend server did not start on ${baseUrl}\n${serverOutput}`);
};

beforeAll(async () => {
  serverProcess = spawn(process.execPath, [serverPath], {
    cwd: backendRoot,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  serverProcess.stdout.on('data', (chunk) => {
    serverOutput += chunk.toString();
  });

  serverProcess.stderr.on('data', (chunk) => {
    serverOutput += chunk.toString();
  });

  await waitForServer();
}, 35000);

afterAll(async () => {
  if (!serverProcess || serverProcess.killed) {
    return;
  }

  await new Promise((resolve) => {
    serverProcess.once('exit', resolve);
    serverProcess.kill('SIGTERM');
  });
});

describe('Items API integration', () => {
  it('creates, lists, and deletes an item through HTTP', async () => {
    const createResponse = await fetch(`${baseUrl}/api/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Integration Test Item' }),
    });

    expect(createResponse.status).toBe(201);
    const createdItem = await createResponse.json();
    expect(createdItem).toMatchObject({ name: 'Integration Test Item' });

    const listResponse = await fetch(`${baseUrl}/api/items`);
    expect(listResponse.status).toBe(200);
    const items = await listResponse.json();
    expect(items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: createdItem.id, name: 'Integration Test Item' }),
      ])
    );

    const deleteResponse = await fetch(`${baseUrl}/api/items/${createdItem.id}`, {
      method: 'DELETE',
    });
    expect(deleteResponse.status).toBe(200);
    await expect(deleteResponse.json()).resolves.toEqual({
      message: 'Item deleted successfully',
      id: createdItem.id,
    });

    const missingResponse = await fetch(`${baseUrl}/api/items/${createdItem.id}`, {
      method: 'DELETE',
    });
    expect(missingResponse.status).toBe(404);
  });
});
