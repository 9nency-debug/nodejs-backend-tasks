const http = require('http');
const PORT = 3000;
let tasks = [
  { 
    id: 1, 
    title: 'Learn Node.js HTTP module', 
    completed: true 
  },
  { 
    id: 2, 
    title: 'Build Task Management REST API', 
    completed: false 
  }
];

let nextId = 3;
function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload, null, 2));
}
function parseJSONBody(req) {
  return new Promise((resolve, reject) => {
    let rawBody = '';
    const maxBytes = 1024 * 1024;
    req.on('data', (chunk) => {
      rawBody += chunk.toString();
      if (rawBody.length > maxBytes) {
        const err = new Error('Payload too large');
        err.statusCode = 413;
        req.destroy();
        reject(err);
      }
    });
    req.on('end', () => {
      if (rawBody.trim() === '') {
        const err = new Error('Request body is required');
        err.statusCode = 400;
        return reject(err);
      }
      try {
        const parsed = JSON.parse(rawBody);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          const err = new Error('Request body must be a JSON object');
          err.statusCode = 400;
          return reject(err);
        }
        resolve(parsed);
      } catch {
        const err = new Error('Invalid JSON format');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', () => {
      const err = new Error('Error reading request stream');
      err.statusCode = 400;
      reject(err);
    });
  });
}

function extractTaskId(pathname) {
  const rawId = pathname.slice('/tasks/'.length);
  if (!/^[1-9]\d*$/.test(rawId)) {
    return null;
  }
  return Number(rawId);
}

const server = http.createServer(async (req, res) => {
  console.log(`Method: ${req.method} | URL: ${req.url}`);
  if (req.url === '/favicon.ico') {
    res.writeHead(204);
    return res.end();
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  } catch {
    return sendJSON(res, 400, { error: 'Malformed URL' });
  }
  const pathname = parsedUrl.pathname;
  if (pathname === '/tasks') {
    if (req.method === 'GET') {
      return sendJSON(res, 200, tasks);
    }
    if (req.method === 'POST') {
      try {
        const body = await parseJSONBody(req);
        if (typeof body.title !== 'string' || body.title.trim() === '') {
          return sendJSON(res, 400, { error: 'Field "title" is required and must be a non-empty string' });
        }
        if (body.completed !== undefined && typeof body.completed !== 'boolean') {
          return sendJSON(res, 400, { error: 'Field "completed" must be a boolean' });
        }
        const newTask = {
          id: nextId++,
          title: body.title.trim(),
          completed: body.completed ?? false
        };
        tasks.push(newTask);
        return sendJSON(res, 201, newTask);
      } catch (err) {
        return sendJSON(res, err.statusCode || 400, { error: err.message });
      }
    }
    return sendJSON(res, 405, { error: 'Method Not Allowed' });
  }
  if (pathname.startsWith('/tasks/')) {
    const id = extractTaskId(pathname);
    if (id === null) {
      return sendJSON(res, 400, { error: 'Invalid task ID. Expected a positive integer.' });
    }
    const allowedMethods = ['GET', 'PUT', 'DELETE'];
    if (!allowedMethods.includes(req.method)) {
      return sendJSON(res, 405, { error: 'Method Not Allowed' });
    }
    const taskIndex = tasks.findIndex((task) => task.id === id);
    if (taskIndex === -1) {
      return sendJSON(res, 404, { error: `Task with ID ${id} not found` });
    }
    if (req.method === 'GET') {
      return sendJSON(res, 200, tasks[taskIndex]);
    }
    if (req.method === 'PUT') {
      try {
        const body = await parseJSONBody(req);
        if (body.title === undefined && body.completed === undefined) {
          return sendJSON(res, 400, { error: 'Provide at least "title" or "completed" to update' });
        }
        if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim() === '')) {
          return sendJSON(res, 400, { error: 'Field "title" must be a non-empty string' });
        }
        if (body.completed !== undefined && typeof body.completed !== 'boolean') {
          return sendJSON(res, 400, { error: 'Field "completed" must be a boolean' });
        }
        if (body.title !== undefined) {
          tasks[taskIndex].title = body.title.trim();
        }
        if (body.completed !== undefined) {
          tasks[taskIndex].completed = body.completed;
        }
        return sendJSON(res, 200, tasks[taskIndex]);
      } catch (err) {
        return sendJSON(res, err.statusCode || 400, { error: err.message });
      }
    }
    if (req.method === 'DELETE') {
      const deletedTask = tasks.splice(taskIndex, 1)[0];
      return sendJSON(res, 200, {
        message: 'Task deleted successfully',
        task: deletedTask
      });
    }
  }
  sendJSON(res, 404, { error: 'Route Not Found' });
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});