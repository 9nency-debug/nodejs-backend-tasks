const http = require('http');
const PORT = 3000;

function renderHTML(title, bodyContent) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
</head>
<body>
  ${bodyContent}
</body>
</html>`;
}
function generateTableHTML(num) {
  let items = '';
  for (let i = 1; i <= 10; i++) {
    items += `    <li>${num} &times; ${i} = ${num * i}</li>\n`;
  }
  return renderHTML(
    `Multiplication Table of ${num}`,
    `<h1>Multiplication Table of ${num}</h1>\n  <ul>\n${items}  </ul>`
  );
}
const server = http.createServer((req, res) => {
  console.log(`Method: ${req.method} | URL: ${req.url}`);
  if (req.url === '/favicon.ico') {
    res.writeHead(204);
    return res.end();
  }
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderHTML('405 Method Not Allowed', '<h1>405 - Method Not Allowed</h1>'));
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderHTML('400 Bad Request', '<h1>400 - Malformed URL</h1>'));
  }
  const pathname = parsedUrl.pathname;
  if (pathname === '/table' || pathname === '/table/') {
    res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(
      renderHTML(
        '400 Bad Request',
        '<h1>400 - Invalid Input</h1><p>Please provide a number in the URL (e.g., /table/5).</p>'
      )
    );
  }
  if (pathname.startsWith('/table/')) {
    const rawValue = pathname.slice('/table/'.length);

    if (rawValue.includes('/') || rawValue.trim() === '') {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(
        renderHTML(
          '400 Bad Request',
          '<h1>400 - Invalid URL Format</h1><p>Use /table/&lt;number&gt; (e.g., /table/5).</p>'
        )
      );
    }
    const number = Number(rawValue);
    if (!Number.isFinite(number)){
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(
        renderHTML(
          '400 Bad Request',
          `<h1>400 - Invalid Number</h1><p>"${rawValue}" is not a valid finite number.</p>`
        )
      );
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(generateTableHTML(number));
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(
    renderHTML(
      '404 Not Found',
      '<h1>404 - Page Not Found</h1><p>Try visiting /table/5</p>'
    )
  );
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});