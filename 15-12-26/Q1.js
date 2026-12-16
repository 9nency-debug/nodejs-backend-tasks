const http = require('http');
const PORT = 3000;
const server = http.createServer((req, res) => {
  console.log(`Method: ${req.method} | URL: ${req.url}`);
  if (req.url === '/favicon.ico') {
    res.writeHead(204);
    return res.end();
  }
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/plain' });
    res.write('405 Method Not Allowed');
    return res.end();
  }
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.write('Welcome to my Node.js Server!');
    return res.end();
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.write('404 Route Not Found');
  res.end();
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});