const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const PORT = 3000;
const NOTES_FILE = path.join(__dirname, 'notes.json');
const TEMP_FILE = path.join(__dirname, 'notes.json.tmp');

let writeQueue = Promise.resolve();

function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload, null, 2));
}

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function ensureNotesFile() {
  try {
    await fs.access(NOTES_FILE);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.writeFile(NOTES_FILE, '[]\n', 'utf8');
      return;
    }
    throw createHttpError(500, `Unable to access storage file: ${err.message}`);
  }
}

async function readNotesFromFile() {
  await ensureNotesFile();

  let rawData;
  try {
    rawData = await fs.readFile(NOTES_FILE, 'utf8');
  } catch (err) {
    throw createHttpError(500, `Failed to read notes file: ${err.message}`);
  }

  if (rawData.trim() === '') {
    return [];
  }

  let parsed;
  try {
    parsed = JSON.parse(rawData);
  } catch {
    throw createHttpError(500, 'Corrupted storage: notes.json contains malformed JSON');
  }

  if (!Array.isArray(parsed)) {
    throw createHttpError(500, 'Corrupted storage: notes.json must store a JSON array');
  }

  return parsed;
}

async function writeNotesToFile(notes) {
  try {
    const serialized = JSON.stringify(notes, null, 2) + '\n';
    await fs.writeFile(TEMP_FILE, serialized, 'utf8');
    await fs.rename(TEMP_FILE, NOTES_FILE);
  } catch (err) {
    throw createHttpError(500, `Failed to write notes file: ${err.message}`);
  }
}

function enqueueWrite(operation) {
  const nextOperation = writeQueue.then(() => operation());
  writeQueue = nextOperation.catch(() => {});
  return nextOperation;
}

function parseJSONBody(req) {
  return new Promise((resolve, reject) => {
    let rawBody = '';
    const maxBytes = 1024 * 1024;

    req.on('data', (chunk) => {
      rawBody += chunk.toString();
      if (rawBody.length > maxBytes) {
        req.destroy();
        reject(createHttpError(413, 'Payload too large'));
      }
    });

    req.on('end', () => {
      if (rawBody.trim() === '') {
        return reject(createHttpError(400, 'Request body is required'));
      }

      try {
        const parsed = JSON.parse(rawBody);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(createHttpError(400, 'Request body must be a JSON object'));
        }
        resolve(parsed);
      } catch {
        reject(createHttpError(400, 'Invalid JSON format'));
      }
    });

    req.on('error', () => {
      reject(createHttpError(400, 'Error reading request stream'));
    });
  });
}

function extractNoteId(pathname) {
  const rawId = pathname.slice('/notes/'.length);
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

  try {
    if (pathname === '/notes') {
      if (req.method === 'GET') {
        const notes = await readNotesFromFile();
        return sendJSON(res, 200, notes);
      }

      if (req.method === 'POST') {
        const body = await parseJSONBody(req);

        if (typeof body.title !== 'string' || body.title.trim() === '') {
          return sendJSON(res, 400, { error: 'Field "title" is required and must be a non-empty string' });
        }

        if (typeof body.content !== 'string' || body.content.trim() === '') {
          return sendJSON(res, 400, { error: 'Field "content" is required and must be a non-empty string' });
        }

        if (body.id !== undefined && (!Number.isInteger(body.id) || body.id <= 0)) {
          return sendJSON(res, 400, { error: 'Field "id" must be a positive integer' });
        }

        const createdNote = await enqueueWrite(async () => {
          const notes = await readNotesFromFile();

          let noteId;
          if (body.id !== undefined) {
            if (notes.some((note) => note.id === body.id)) {
              throw createHttpError(409, `Note with ID ${body.id} already exists`);
            }
            noteId = body.id;
          } else {
            const maxId = notes.reduce((max, note) => (note.id > max ? note.id : max), 0);
            noteId = maxId + 1;
          }

          const now = new Date().toISOString();
          const newNote = {
            id: noteId,
            title: body.title.trim(),
            content: body.content.trim(),
            createdAt: now,
            updatedAt: now
          };

          notes.push(newNote);
          await writeNotesToFile(notes);
          return newNote;
        });

        return sendJSON(res, 201, createdNote);
      }

      return sendJSON(res, 405, { error: 'Method Not Allowed' });
    }

    if (pathname.startsWith('/notes/')) {
      const id = extractNoteId(pathname);
      if (id === null) {
        return sendJSON(res, 400, { error: 'Invalid note ID. Expected a positive integer.' });
      }

      const allowedMethods = ['GET', 'PUT', 'DELETE'];
      if (!allowedMethods.includes(req.method)) {
        return sendJSON(res, 405, { error: 'Method Not Allowed' });
      }

      if (req.method === 'GET') {
        const notes = await readNotesFromFile();
        const note = notes.find((item) => item.id === id);

        if (!note) {
          return sendJSON(res, 404, { error: `Note with ID ${id} not found` });
        }

        return sendJSON(res, 200, note);
      }

      if (req.method === 'PUT') {
        const body = await parseJSONBody(req);

        if (body.title === undefined && body.content === undefined) {
          return sendJSON(res, 400, { error: 'Provide at least "title" or "content" to update' });
        }

        if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim() === '')) {
          return sendJSON(res, 400, { error: 'Field "title" must be a non-empty string' });
        }

        if (body.content !== undefined && (typeof body.content !== 'string' || body.content.trim() === '')) {
          return sendJSON(res, 400, { error: 'Field "content" must be a non-empty string' });
        }

        const updatedNote = await enqueueWrite(async () => {
          const notes = await readNotesFromFile();
          const noteIndex = notes.findIndex((item) => item.id === id);

          if (noteIndex === -1) {
            throw createHttpError(404, `Note with ID ${id} not found`);
          }

          if (body.title !== undefined) {
            notes[noteIndex].title = body.title.trim();
          }

          if (body.content !== undefined) {
            notes[noteIndex].content = body.content.trim();
          }

          notes[noteIndex].updatedAt = new Date().toISOString();
          await writeNotesToFile(notes);
          return notes[noteIndex];
        });

        return sendJSON(res, 200, updatedNote);
      }

      if (req.method === 'DELETE') {
        const deletedNote = await enqueueWrite(async () => {
          const notes = await readNotesFromFile();
          const noteIndex = notes.findIndex((item) => item.id === id);

          if (noteIndex === -1) {
            throw createHttpError(404, `Note with ID ${id} not found`);
          }

          const removed = notes.splice(noteIndex, 1)[0];
          await writeNotesToFile(notes);
          return removed;
        });

        return sendJSON(res, 200, {
          message: 'Note deleted successfully',
          note: deletedNote
        });
      }
    }

    return sendJSON(res, 404, { error: 'Route Not Found' });
  } catch (err) {
    return sendJSON(res, err.statusCode || 500, {
      error: err.message || 'Internal Server Error'
    });
  }
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

ensureNotesFile()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize notes.json:', err.message);
    process.exit(1);
  });