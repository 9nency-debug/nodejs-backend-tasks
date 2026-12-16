const http = require('http');
const PORT = 3000;
const products = [
  { 
    id: 1, 
    name: 'Nova Smart Phone X1', 
    category: 'electronics', 
    price: 24999, 
    rating: 4.6, 
    stock: 18
  },
  { id: 2, 
    name: 'ProSound Wireless Headphones', 
    category: 'electronics', 
    price: 3499, 
    rating: 4.5, 
    stock: 32 
  },
  { 
    id: 3, 
    name: 'Aluminum Phone Stand', 
    category: 'accessories', 
    price: 699, 
    rating: 4.2, 
    stock: 50 
  },
  { 
    id: 4, 
    name: 'FastCharge 65W Phone Adapter', 
    category: 'electronics', 
    price: 1499, 
    rating: 4.4, 
    stock: 40 
  },
  { 
    id: 5, 
    name: 'Mechanical Gaming Keyboard', 
    category: 'electronics', 
    price: 4299, 
    rating: 4.7, 
    stock: 15 
  },
  { 
    id: 6, 
    name: 'Ergonomic Wireless Mouse', 
    category: 'electronics', 
    price: 1299, 
    rating: 4.3, 
    stock: 27 
  },
  { 
    id: 7, 
    name: 'Cotton Crewneck T-Shirt', 
    category: 'clothing', 
    price: 799, 
    rating: 4.1, 
    stock: 65 
  },
  { 
    id: 8, 
    name: 'Slim Fit Denim Jeans', 
    category: 'clothing', 
    price: 2199, 
    rating: 4.4, 
    stock: 24 
  },
  { 
    id: 9, 
    name: 'Running Sports Shoes', 
    category: 'footwear', 
    price: 3299, 
    rating: 4.6, 
    stock: 20 
  },
  { 
    id: 10, 
    name: 'Insulated Stainless Water Bottle', 
    category: 'home', 
    price: 899, 
    rating: 4.5, 
    stock: 45 
  },
  { 
    id: 11, 
    name: 'Ceramic Pour-Over Coffee Dripper', 
    category: 'home', 
    price: 1199, 
    rating: 4.3, 
    stock: 30 
  },
  { 
    id: 12, 
    name: 'Clean Code Handbook', 
    category: 'books', 
    price: 1899, 
    rating: 4.9, 
    stock: 12 
  },
  { 
    id: 13, 
    name: 'JavaScript Design Patterns Guide', 
    category: 'books', 
    price: 1599, 
    rating: 4.7, 
    stock: 19 
  },
  { 
    id: 14, 
    name: 'Laptop Backpack 15.6 Inch', 
    category: 'accessories', 
    price: 2499, 
    rating: 4.5, 
    stock: 28 
  },
  { 
    id: 15, 
    name: 'Smart Fitness Band Pro', 
    category: 'electronics', 
    price: 2999, 
    rating: 4.2, 
    stock: 35 
  },
  { 
    id: 16, 
    name: 'Minimalist Desk Lamp', 
    category: 'home', 
    price: 1799, 
    rating: 4.4, 
    stock: 22 
  }
];

const ALLOWED_SORT_FIELDS = ['id', 'name', 'price', 'rating', 'stock'];
function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload, null, 2));
}
function parseNonNegativeNumber(rawValue) {
  if (rawValue.trim() === '') {
    return null;
  }
  const num = Number(rawValue);
  if (!Number.isFinite(num) || num < 0) {
    return null;
  }
  return num;
}
function parsePositiveInteger(rawValue) {
  if (!/^[1-9]\d*$/.test(rawValue.trim())) {
    return null;
  }
  return Number(rawValue);
}
function validateQueryParams(searchParams) {
  const filters = {};
  if (searchParams.has('category')) {
    const category = searchParams.get('category').trim();
    if (category === '') {
      return { error: 'Query parameter "category" cannot be empty.' };
    }
    filters.category = category.toLowerCase();
  }
  if (searchParams.has('minPrice')) {
    const minPrice = parseNonNegativeNumber(searchParams.get('minPrice'));
    if (minPrice === null) {
      return { error: 'Query parameter "minPrice" must be a non-negative number.' };
    }
    filters.minPrice = minPrice;
  }
  if (searchParams.has('maxPrice')) {
    const maxPrice = parseNonNegativeNumber(searchParams.get('maxPrice'));
    if (maxPrice === null) {
      return { error: 'Query parameter "maxPrice" must be a non-negative number.' };
    }
    filters.maxPrice = maxPrice;
  }
  if (
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice
  ) {
    return { error: '"minPrice" cannot be greater than "maxPrice".' };
  }
  if (searchParams.has('search')) {
    const search = searchParams.get('search').trim();
    if (search === '') {
      return { error: 'Query parameter "search" cannot be empty.' };
    }
    filters.search = search.toLowerCase();
  }
  if (searchParams.has('sort')) {
    const sort = searchParams.get('sort').trim().toLowerCase();
    if (!ALLOWED_SORT_FIELDS.includes(sort)) {
      return {
        error: `Invalid "sort" field. Allowed values: ${ALLOWED_SORT_FIELDS.join(', ')}.`
      };
    }
    filters.sort = sort;
  }
  if (searchParams.has('order')) {
    const order = searchParams.get('order').trim().toLowerCase();
    if (order !== 'asc' && order !== 'desc') {
      return { error: 'Query parameter "order" must be either "asc" or "desc".' };
    }
    if (!filters.sort) {
      return { error: 'Query parameter "sort" is required when "order" is specified.' };
    }
    filters.order = order;
  } else if (filters.sort) {
    filters.order = 'asc';
  }
  if (searchParams.has('page')) {
    const page = parsePositiveInteger(searchParams.get('page'));
    if (page === null) {
      return { error: 'Query parameter "page" must be a positive integer.' };
    }
    filters.page = page;
  }
  if (searchParams.has('limit')) {
    const limit = parsePositiveInteger(searchParams.get('limit'));
    if (limit === null) {
      return { error: 'Query parameter "limit" must be a positive integer.' };
    }
    filters.limit = limit;
  }
  return { filters };
}
function queryProducts(productList, filters) {
  let result = [...productList];
  if (filters.category !== undefined) {
    result = result.filter((item) => item.category.toLowerCase() === filters.category);
  }
  if (filters.minPrice !== undefined) {
    result = result.filter((item) => item.price >= filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    result = result.filter((item) => item.price <= filters.maxPrice);
  }
  if (filters.search !== undefined) {
    result = result.filter((item) => item.name.toLowerCase().includes(filters.search));
  }
  if (filters.sort !== undefined) {
    const field = filters.sort;
    const multiplier = filters.order === 'desc' ? -1 : 1;
    result.sort((a, b) => {
      if (typeof a[field] === 'string') {
        return a[field].localeCompare(b[field]) * multiplier;
      }
      return (a[field] - b[field]) * multiplier;
    });
  }
  const totalProducts = result.length;
  const isPaginated = filters.page !== undefined || filters.limit !== undefined;
  if (!isPaginated) {
    return {
      totalProducts,
      page: 1,
      limit: totalProducts,
      totalPages: totalProducts > 0 ? 1 : 0,
      products: result
    };
  }
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 5;
  const totalPages = Math.ceil(totalProducts / limit);
  const startIndex = (page - 1) * limit;
  const paginatedProducts = result.slice(startIndex, startIndex + limit);
  return {
    totalProducts,
    page,
    limit,
    totalPages,
    products: paginatedProducts
  };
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
  if (parsedUrl.pathname !== '/products') {
    return sendJSON(res, 404, { error: 'Route Not Found' });
  }
  if (req.method !== 'GET') {
    return sendJSON(res, 405, { error: 'Method Not Allowed' });
  }
  const { filters, error } = validateQueryParams(parsedUrl.searchParams);
  if (error) {
    return sendJSON(res, 400, { error });
  }

  const responsePayload = queryProducts(products, filters);
  return sendJSON(res, 200, responsePayload);
});

server.on('error', (err) => {
  console.error('Server Error:', err.message);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});