const http = require('http');
const PORT = 3000;
const students = [
  { 
    id: 1, 
    name: 'Ananya Sharma', 
    course: 'Node.js', 
    marks: 92 
  },
  { 
    id: 2, 
    name: 'Rohan Patel', 
    course: 'Python', 
    marks: 76 
  },
  { 
    id: 3, 
    name: 'Priya Nair', 
    course: 'Java', 
    marks: 88 
  },
  { 
    id: 4, 
    name: 'Karan Mehta', 
    course: 'C++', 
    marks: 64 
  },
  { 
    id: 5, 
    name: 'Sneha Verma', 
    course: 'Web Development', 
    marks: 95 
  }
];

function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload, null, 2));
}
const server = http.createServer((req, res) => {
  console.log(`Method: ${req.method} | URL: ${req.url}`);
  if (req.url === '/favicon.ico') {
    res.writeHead(204);
    return res.end();
  }
  if (req.method !== 'GET') {
    return sendJSON(res, 405, { error: 'Method Not Allowed' });
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  } catch {
    return sendJSON(res, 400, { error: 'Malformed URL' });
  }
  const pathname = parsedUrl.pathname;
  if (pathname === '/students') {
    return sendJSON(res, 200, students);
  }
  if (pathname === '/students/toppers') {
    const toppers = students.filter((student) => student.marks > 80);
    return sendJSON(res, 200, toppers);
  }
  if (pathname === '/students/count') {
    return sendJSON(res, 200, { count: students.length });
  }
  if (pathname.startsWith('/students/')) {
    const rawId = pathname.slice('/students/'.length);
    if (!/^\d+$/.test(rawId)) {
      return sendJSON(res, 400, { error: 'Invalid student ID. Expected a positive integer.' });
    }
    const id = Number(rawId);
    const student = students.find((item) => item.id === id);
    if (!student) {
      return sendJSON(res, 404, { error: `Student with ID ${id} not found` });
    }
    return sendJSON(res, 200, student);
  }
  sendJSON(res, 404, { error: 'Route Not Found' });
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});