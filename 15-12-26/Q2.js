const http = require('http');
const PORT = 3000;
function renderHTML(title, heading) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
</head>
<body>
  <h1>${heading}</h1>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  console.log(`Method: ${req.method} | URL: ${req.url}`);
  if (req.url === '/favicon.ico') {
    res.writeHead(204);
    return res.end();
  }
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderHTML('405 Method Not Allowed', '405 - Method Not Allowed'));
  }
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderHTML('Home', 'Welcome to the Home Page'));
  }
  if (req.url === '/about') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderHTML('About', 'This is the About Page'));
  }
  if (req.url === '/contact') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderHTML('Contact', 'Contact us at support@example.com'));
  }
  if (req.url === '/services') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderHTML('Services', 'We provide web development services'));
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(renderHTML('404 Not Found', '404 - Page Not Found'));
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});