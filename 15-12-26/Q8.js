/*
const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const LOG_FILE = path.join(__dirname, 'requests.log');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function renderFallbackHTML(title, heading, message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
</head>
<body>
  <h1>${heading}</h1>
  <p>${message}</p>
</body>
</html>`;
}

function sendNotFound(res) {
  const custom404Path = path.join(PUBLIC_DIR, '404.html');
  fs.stat(custom404Path, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(
        renderFallbackHTML('404 Not Found', '404 - Page Not Found', 'The requested resource does not exist.')
      );
    }

    const stream = fs.createReadStream(custom404Path);
    stream.on('open', () => {
      res.writeHead(404, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': stats.size
      });
      stream.pipe(res);
    });
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      }
      res.end(
        renderFallbackHTML('404 Not Found', '404 - Page Not Found', 'The requested resource does not exist.')
      );
    });
  });
}

function logRequest(startTime, timestamp, method, url, statusCode) {
  const elapsedNs = process.hrtime.bigint() - startTime;
  const durationMs = (Number(elapsedNs) / 1e6).toFixed(2);
  const logEntry = `[${timestamp}] ${method} ${url} | Status: ${statusCode} | Time: ${durationMs} ms\n`;
  fs.appendFile(LOG_FILE, logEntry, (err) => {
    if (err) {
      console.error('Failed to write request log:', err.message);
    }
  });
}

const server = http.createServer((req, res) => {
  const startTime = process.hrtime.bigint();
  const requestTimestamp = new Date().toISOString();
  res.on('finish', () => {
    logRequest(startTime, requestTimestamp, req.method, req.url, res.statusCode);
  });

  console.log(`Method: ${req.method} | URL: ${req.url}`);
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(
      renderFallbackHTML('405 Method Not Allowed', '405 - Method Not Allowed', 'Only GET requests are supported.')
    );
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderFallbackHTML('400 Bad Request', '400 - Bad Request', 'Malformed URL.'));
  }

  let decodedPathname;
  try {
    decodedPathname = decodeURIComponent(parsedUrl.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderFallbackHTML('400 Bad Request', '400 - Bad Request', 'Invalid URL encoding.'));
  }

  if (decodedPathname.includes('\0')) {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderFallbackHTML('400 Bad Request', '400 - Bad Request', 'Invalid characters in path.'));
  }

  const relativeRequestPath = decodedPathname === '/' ? 'index.html' : decodedPathname.replace(/^\/+/, '');
  const resolvedFilePath = path.resolve(PUBLIC_DIR, relativeRequestPath);
  const relativeFromPublic = path.relative(PUBLIC_DIR, resolvedFilePath);
  if (
    relativeFromPublic === '..' ||
    relativeFromPublic.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativeFromPublic)
  ) {
    res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(
      renderFallbackHTML('403 Forbidden', '403 - Access Denied', 'Access outside the public directory is forbidden.')
    );
  }
  fs.stat(resolvedFilePath, (err, stats) => {
    if (err || !stats.isFile()) {
      return sendNotFound(res);
    }

    const ext = path.extname(resolvedFilePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const fileStream = fs.createReadStream(resolvedFilePath);
    fileStream.on('open', () => {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': stats.size
      });
      fileStream.pipe(res);
    });
    fileStream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(
          renderFallbackHTML('500 Server Error', '500 - Internal Server Error', 'Unable to read requested file.')
        );
      }
      res.end();
    });
  });
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Static File Server running on http://localhost:${PORT}`);
});
*/

const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const LOG_FILE = path.join(__dirname, 'requests.log');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function renderFallbackHTML(title, heading, message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
</head>
<body>
  <h1>${heading}</h1>
  <p>${message}</p>
</body>
</html>`;
}

function sendNotFound(res) {
  const custom404Path = path.join(PUBLIC_DIR, '404.html');
  fs.stat(custom404Path, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(
        renderFallbackHTML('404 Not Found', '404 - Page Not Found', 'The requested resource does not exist.')
      );
    }

    const stream = fs.createReadStream(custom404Path);
    stream.on('open', () => {
      res.writeHead(404, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': stats.size
      });
      stream.pipe(res);
    });
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      }
      res.end(
        renderFallbackHTML('404 Not Found', '404 - Page Not Found', 'The requested resource does not exist.')
      );
    });
  });
}

function logRequest(startTime, timestamp, method, url, statusCode) {
  const elapsedNs = process.hrtime.bigint() - startTime;
  const durationMs = (Number(elapsedNs) / 1e6).toFixed(2);
  const logEntry = `[${timestamp}] ${method} ${url} | Status: ${statusCode} | Time: ${durationMs} ms\n`;
  fs.appendFile(LOG_FILE, logEntry, (err) => {
    if (err) {
      console.error('Failed to write request log:', err.message);
    }
  });
}

const server = http.createServer((req, res) => {
  const startTime = process.hrtime.bigint();
  const requestTimestamp = new Date().toISOString();
  res.on('finish', () => {
    logRequest(startTime, requestTimestamp, req.method, req.url, res.statusCode);
  });

  console.log(`Method: ${req.method} | URL: ${req.url}`);
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(
      renderFallbackHTML('405 Method Not Allowed', '405 - Method Not Allowed', 'Only GET requests are supported.')
    );
  }

  // NEW 403 TRAVERSAL--->
  const rawPathname = req.url.split('?')[0];
  let decodedRawPath;
  try {
    decodedRawPath = decodeURIComponent(rawPathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderFallbackHTML('400 Bad Request', '400 - Bad Request', 'Invalid URL encoding.'));
  }

  if (decodedRawPath.split(/[\\/]/).includes('..')) {
    res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(
      renderFallbackHTML('403 Forbidden', '403 - Access Denied', 'Access outside the public directory is forbidden.')
    );
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderFallbackHTML('400 Bad Request', '400 - Bad Request', 'Malformed URL.'));
  }
  let decodedPathname;
  try {
    decodedPathname = decodeURIComponent(parsedUrl.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderFallbackHTML('400 Bad Request', '400 - Bad Request', 'Invalid URL encoding.'));
  }
  if (decodedPathname.includes('\0')) {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderFallbackHTML('400 Bad Request', '400 - Bad Request', 'Invalid characters in path.'));
  }

  const relativeRequestPath = decodedPathname === '/' ? 'index.html' : decodedPathname.replace(/^\/+/, '');
  const resolvedFilePath = path.resolve(PUBLIC_DIR, relativeRequestPath);
  const relativeFromPublic = path.relative(PUBLIC_DIR, resolvedFilePath);
  if (
    relativeFromPublic === '..' ||
    relativeFromPublic.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativeFromPublic)
  ) {
    res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(
      renderFallbackHTML('403 Forbidden', '403 - Access Denied', 'Access outside the public directory is forbidden.')
    );
  }
  fs.stat(resolvedFilePath, (err, stats) => {
    if (err || !stats.isFile()) {
      return sendNotFound(res);
    }

    const ext = path.extname(resolvedFilePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const fileStream = fs.createReadStream(resolvedFilePath);
    fileStream.on('open', () => {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': stats.size
      });
      fileStream.pipe(res);
    });
    fileStream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(
          renderFallbackHTML('500 Server Error', '500 - Internal Server Error', 'Unable to read requested file.')
        );
      }
      res.end();
    });
  });
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Static File Server running on http://localhost:${PORT}`);
});