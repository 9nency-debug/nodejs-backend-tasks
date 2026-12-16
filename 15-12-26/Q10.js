const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 3000;
const UNAUTHORIZED_LOG_FILE = path.join(__dirname, 'unauthorized.log');
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const users = [
  { 
    id: 1, 
    name: 'Nency Parmar', 
    role: 'admin', 
    apiKey: 'admin-key-999' 
  },
  { 
    id: 2, 
    name: 'Aman Antil', 
    role: 'user', 
    apiKey: 'user-key-101' 
  },
  { 
    id: 3, 
    name: 'Rudra Ahluwaliya', 
    role: 'user', 
    apiKey: 'user-key-102' 
  }
];

const rateLimitStore = new Map();
function sendJSON(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload, null, 2));
}
function maskApiKey(apiKey) {
  if (!apiKey) {
    return 'none';
  }
  if (apiKey.length <= 6) {
    return '***';
  }
  return `${apiKey.slice(0, 6)}***`;
}
function logUnauthorizedAttempt(req, statusCode, reason, apiKey) {
  const timestamp = new Date().toISOString();
  const clientIp = req.socket.remoteAddress || 'unknown';
  const logEntry = `[${timestamp}] IP: ${clientIp} | Method: ${req.method} | URL: ${req.url} | Status: ${statusCode} | Key: ${maskApiKey(apiKey)} | Reason: ${reason}\n`;
  fs.appendFile(UNAUTHORIZED_LOG_FILE, logEntry, (err) => {
    if (err) {
      console.error('Failed to write unauthorized access log:', err.message);
    }
  });
}
function extractApiKey(req) {
  const headerKey = req.headers['x-api-key'];
  if (typeof headerKey === 'string' && headerKey.trim() !== '') {
    return headerKey.trim();
  }

  const authHeader = req.headers['authorization'];
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token !== '') {
      return token;
    }
  }
  return null;
}

function checkRateLimit(apiKey) {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const existingTimestamps = rateLimitStore.get(apiKey) || [];
  const recentTimestamps = existingTimestamps.filter((ts) => ts > windowStart);
  if (recentTimestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(apiKey, recentTimestamps);
    const oldestTimestamp = recentTimestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldestTimestamp + RATE_LIMIT_WINDOW_MS - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds
    };
  }
  recentTimestamps.push(now);
  rateLimitStore.set(apiKey, recentTimestamps);
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX_REQUESTS - recentTimestamps.length,
    retryAfterSeconds: 0
  };
}

function formatUptime(uptimeSeconds) {
  const totalSeconds = Math.floor(uptimeSeconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h ${minutes}m ${seconds}s`;
}
function formatBytesToMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
const server = http.createServer((req, res) => {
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
  const validRoutes = ['/public', '/profile', '/admin', '/health'];
  if (!validRoutes.includes(pathname)) {
    return sendJSON(res, 404, { error: 'Route Not Found' });
  }
  if (req.method !== 'GET') {
    return sendJSON(res, 405, { error: 'Method Not Allowed' });
  }
  if (pathname === '/public') {
    return sendJSON(res, 200, {
      message: 'Welcome to the public endpoint. No authentication required.',
      timestamp: new Date().toISOString()
    });
  }
  if (pathname === '/health') {
    const uptimeSeconds = process.uptime();
    const memory = process.memoryUsage();
    return sendJSON(res, 200, {
      status: 'healthy',
      uptime: {
        seconds: Number(uptimeSeconds.toFixed(2)),
        formatted: formatUptime(uptimeSeconds)
      },
      memoryUsage: {
        rss: formatBytesToMB(memory.rss),
        heapTotal: formatBytesToMB(memory.heapTotal),
        heapUsed: formatBytesToMB(memory.heapUsed),
        external: formatBytesToMB(memory.external)
      },
      timestamp: new Date().toISOString()
    });
  }
  const apiKey = extractApiKey(req);
  if (!apiKey) {
    logUnauthorizedAttempt(req, 401, 'Missing API key', null);
    return sendJSON(res, 401, {
      error: 'Unauthorized',
      message: 'API key is required in the x-api-key header.'
    });
  }
  const user = users.find((entry) => entry.apiKey === apiKey);
  if (!user) {
    logUnauthorizedAttempt(req, 401, 'Invalid API key', apiKey);
    return sendJSON(res, 401, {
      error: 'Unauthorized',
      message: 'Invalid API key.'
    });
  }
  const rateLimit = checkRateLimit(user.apiKey);
  const rateLimitHeaders = {
    'X-RateLimit-Limit': String(RATE_LIMIT_MAX_REQUESTS),
    'X-RateLimit-Remaining': String(rateLimit.remaining)
  };
  if (!rateLimit.allowed) {
    return sendJSON(
      res,
      429,
      {
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Maximum 5 requests per minute per API key.',
        retryAfterSeconds: rateLimit.retryAfterSeconds
      },
      {
        ...rateLimitHeaders,
        'Retry-After': String(rateLimit.retryAfterSeconds)
      }
    );
  }
  if (pathname === '/profile') {
    return sendJSON(
      res,
      200,
      {
        message: 'Authenticated profile data retrieved successfully.',
        user: {
          id: user.id,
          name: user.name,
          role: user.role
        },
        rateLimitRemaining: rateLimit.remaining
      },
      rateLimitHeaders
    );
  }
  if (pathname === '/admin') {
    if (user.role !== 'admin') {
      logUnauthorizedAttempt(req, 403, `Insufficient permissions (role: ${user.role})`, apiKey);
      return sendJSON(
        res,
        403,
        {
          error: 'Forbidden',
          message: 'Administrator privileges are required to access this endpoint.'
        },
        rateLimitHeaders
      );
    }
    return sendJSON(
      res,
      200,
      {
        message: 'Administrator access granted.',
        admin: {
          id: user.id,
          name: user.name,
          role: user.role
        },
        totalRegisteredUsers: users.length,
        rateLimitRemaining: rateLimit.remaining
      },
      rateLimitHeaders
    );
  }
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});
server.listen(PORT, () => {
  console.log(`Secure API Server running on http://localhost:${PORT}`);
});