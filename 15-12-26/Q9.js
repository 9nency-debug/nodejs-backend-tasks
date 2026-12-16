const http = require('http');

const PORT = 3000;

const books = [
  { 
    id: 1, 
    title: 'Clean Code', 
    author: 'Robert C. Martin', 
    totalCopies: 3, 
    availableCopies: 3 
  },
  { 
    id: 2, 
    title: 'Designing Data-Intensive Applications', 
    author: 'Martin Kleppmann', 
    totalCopies: 2, 
    availableCopies: 2 
  },
  { 
    id: 3, 
    title: 'Introduction to Algorithms', 
    author: 'Thomas H. Cormen', 
    totalCopies: 4, 
    availableCopies: 4 
  },
  { 
    id: 4, 
    title: 'The Pragmatic Programmer', 
    author: 'Andrew Hunt', 
    totalCopies: 1, 
    availableCopies: 1 
  },
  { 
    id: 5, 
    title: 'Node.js Design Patterns', 
    author: 'Mario Casciaro', 
    totalCopies: 2, 
    availableCopies: 2 
  }
];

const members = [
  { id: 1, 
    name: 'Nency Parmar', 
    borrowedBooks: [] 
  },
  { id: 2, name: 'Garima Mam', 
    borrowedBooks: [] 
  }
];

const transactions = [];
let nextBookId = 6;
let nextMemberId = 3;
let nextTransactionId = 1;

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

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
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
  if (pathname === '/books') {
    if (req.method === 'GET') {
      return sendJSON(res, 200, books);
    }
    if (req.method === 'POST') {
      try {
        const body = await parseJSONBody(req);
        if (typeof body.title !== 'string' || body.title.trim() === '') {
          return sendJSON(res, 400, { error: 'Field "title" is required and must be a non-empty string' });
        }
        if (typeof body.author !== 'string' || body.author.trim() === '') {
          return sendJSON(res, 400, { error: 'Field "author" is required and must be a non-empty string' });
        }
        if (!isPositiveInteger(body.totalCopies)) {
          return sendJSON(res, 400, { error: 'Field "totalCopies" must be a positive integer' });
        }
        let availableCopies = body.totalCopies;
        if (body.availableCopies !== undefined) {
          if (!Number.isInteger(body.availableCopies) || body.availableCopies < 0 || body.availableCopies > body.totalCopies) {
            return sendJSON(res, 400, {
              error: 'Field "availableCopies" must be an integer between 0 and totalCopies'
            });
          }
          availableCopies = body.availableCopies;
        }
        const newBook = {
          id: nextBookId++,
          title: body.title.trim(),
          author: body.author.trim(),
          totalCopies: body.totalCopies,
          availableCopies
        };
        books.push(newBook);
        return sendJSON(res, 201, {
          message: 'Book added successfully',
          book: newBook
        });
      } catch (err) {
        return sendJSON(res, err.statusCode || 400, { error: err.message });
      }
    }
    return sendJSON(res, 405, { error: 'Method Not Allowed' });
  }
  if (pathname === '/books/available') {
    if (req.method !== 'GET') {
      return sendJSON(res, 405, { error: 'Method Not Allowed' });
    }
    const availableBooks = books.filter((book) => book.availableCopies > 0);
    return sendJSON(res, 200, {
      count: availableBooks.length,
      books: availableBooks
    });
  }
  if (pathname === '/members') {
    if (req.method === 'GET') {
      return sendJSON(res, 200, members);
    }
    if (req.method === 'POST') {
      try {
        const body = await parseJSONBody(req);
        if (typeof body.name !== 'string' || body.name.trim() === '') {
          return sendJSON(res, 400, { error: 'Field "name" is required and must be a non-empty string' });
        }
        const newMember = {
          id: nextMemberId++,
          name: body.name.trim(),
          borrowedBooks: []
        };
        members.push(newMember);
        return sendJSON(res, 201, {
          message: 'Member registered successfully',
          member: newMember
        });
      } catch (err) {
        return sendJSON(res, err.statusCode || 400, { error: err.message });
      }
    }
    return sendJSON(res, 405, { error: 'Method Not Allowed' });
  }
  const memberBooksMatch = pathname.match(/^\/members\/([^/]+)\/books$/);
  if (memberBooksMatch) {
    if (req.method !== 'GET') {
      return sendJSON(res, 405, { error: 'Method Not Allowed' });
    }
    const rawMemberId = memberBooksMatch[1];
    if (!/^[1-9]\d*$/.test(rawMemberId)) {
      return sendJSON(res, 400, { error: 'Invalid member ID. Expected a positive integer.' });
    }
    const memberId = Number(rawMemberId);
    const member = members.find((item) => item.id === memberId);
    if (!member) {
      return sendJSON(res, 404, { error: `Member with ID ${memberId} not found` });
    }
    return sendJSON(res, 200, {
      memberId: member.id,
      memberName: member.name,
      borrowedCount: member.borrowedBooks.length,
      borrowedBooks: member.borrowedBooks
    });
  }
  if (pathname === '/borrow') {
    if (req.method !== 'POST') {
      return sendJSON(res, 405, { error: 'Method Not Allowed' });
    }
    try {
      const body = await parseJSONBody(req);
      if (!isPositiveInteger(body.memberId) || !isPositiveInteger(body.bookId)) {
        return sendJSON(res, 400, { error: 'Both "memberId" and "bookId" must be positive integers' });
      }
      const member = members.find((item) => item.id === body.memberId);
      if (!member) {
        return sendJSON(res, 404, { error: `Member with ID ${body.memberId} not found` });
      }
      const book = books.find((item) => item.id === body.bookId);
      if (!book) {
        return sendJSON(res, 404, { error: `Book with ID ${body.bookId} not found` });
      }
      if (member.borrowedBooks.length >= 3) {
        return sendJSON(res, 400, {
          error: `Borrow limit reached: ${member.name} already has 3 borrowed books`
        });
      }
      const alreadyBorrowed = member.borrowedBooks.some((item) => item.bookId === book.id);
      if (alreadyBorrowed) {
        return sendJSON(res, 400, {
          error: `${member.name} has already borrowed "${book.title}" and must return it first`
        });
      }
      if (book.availableCopies <= 0) {
        return sendJSON(res, 400, {
          error: `No copies of "${book.title}" are currently available`
        });
      }
      const timestamp = new Date().toISOString();
      book.availableCopies -= 1;
      member.borrowedBooks.push({
        bookId: book.id,
        title: book.title,
        author: book.author,
        borrowedAt: timestamp
      });
      const transaction = {
        transactionId: nextTransactionId++,
        type: 'BORROW',
        memberId: member.id,
        memberName: member.name,
        bookId: book.id,
        bookTitle: book.title,
        timestamp
      };
      transactions.push(transaction);
      return sendJSON(res, 200, {
        message: 'Book borrowed successfully',
        book: {
          id: book.id,
          title: book.title,
          availableCopies: book.availableCopies,
          totalCopies: book.totalCopies
        },
        borrowedBooksCount: member.borrowedBooks.length,
        transaction
      });
    } catch (err) {
      return sendJSON(res, err.statusCode || 400, { error: err.message });
    }
  }
  if (pathname === '/return') {
    if (req.method !== 'POST') {
      return sendJSON(res, 405, { error: 'Method Not Allowed' });
    }
    try {
      const body = await parseJSONBody(req);
      if (!isPositiveInteger(body.memberId) || !isPositiveInteger(body.bookId)) {
        return sendJSON(res, 400, { error: 'Both "memberId" and "bookId" must be positive integers' });
      }
      const member = members.find((item) => item.id === body.memberId);
      if (!member) {
        return sendJSON(res, 404, { error: `Member with ID ${body.memberId} not found` });
      }
      const book = books.find((item) => item.id === body.bookId);
      if (!book) {
        return sendJSON(res, 404, { error: `Book with ID ${body.bookId} not found` });
      }
      const borrowedIndex = member.borrowedBooks.findIndex((item) => item.bookId === book.id);
      if (borrowedIndex === -1) {
        return sendJSON(res, 400, {
          error: `${member.name} has not borrowed "${book.title}"`
        });
      }
      member.borrowedBooks.splice(borrowedIndex, 1);
      book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
      const transaction = {
        transactionId: nextTransactionId++,
        type: 'RETURN',
        memberId: member.id,
        memberName: member.name,
        bookId: book.id,
        bookTitle: book.title,
        timestamp: new Date().toISOString()
      };
      transactions.push(transaction);
      return sendJSON(res, 200, {
        message: 'Book returned successfully',
        book: {
          id: book.id,
          title: book.title,
          availableCopies: book.availableCopies,
          totalCopies: book.totalCopies
        },
        borrowedBooksCount: member.borrowedBooks.length,
        transaction
      });
    } catch (err) {
      return sendJSON(res, err.statusCode || 400, { error: err.message });
    }
  }
  if (pathname === '/transactions') {
    if (req.method !== 'GET') {
      return sendJSON(res, 405, { error: 'Method Not Allowed' });
    }
    return sendJSON(res, 200, {
      count: transactions.length,
      transactions
    });
  }
  sendJSON(res, 404, { error: 'Route Not Found' });
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Library Management Server running on http://localhost:${PORT}`);
});