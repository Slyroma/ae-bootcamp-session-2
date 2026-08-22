const { spawn } = require('child_process');
const net = require('net');
const path = require('path');

const backendRoot = path.resolve(__dirname, '..', '..');
const serverPath = path.join(backendRoot, 'src', 'index.js');
const startupAttempts = 60;
const startupIntervalMs = 500;
const beforeAllTimeoutMs = startupAttempts * startupIntervalMs + 15000;

let serverProcess;
let serverOutput = '';
let baseUrl;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getAvailablePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer();

    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });

    server.on('error', reject);
  });

const waitForServer = async () => {
  for (let attempt = 0; attempt < startupAttempts; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) {
        return;
      }
    } catch (error) {
      // Server is still starting.
    }

    await wait(startupIntervalMs);
  }

  throw new Error(`Backend server did not start on ${baseUrl}\n${serverOutput}`);
};

beforeAll(async () => {
  const port = await getAvailablePort();
  baseUrl = `http://127.0.0.1:${port}`;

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
}, beforeAllTimeoutMs);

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
