# NodeTasks_Mq — Core Node.js & Express.js Backend Labs

A collection of backend engineering exercises built with Node.js core modules (`http`, `fs`, `path`, `os`, `events`) and Express.js using CommonJS—covering file system operations, system telemetry, event-driven architecture, raw HTTP protocol handling, RESTful API design, stream-based static serving, concurrency-safe persistence, API security, and Express routing.

---

## Repository Structure

```text
NodeTasks_Mq/
├── 11-12-26/                  # Module 1: Core modules (fs, os, path) & custom modules
├── 12-12-26/                  # Module 2: Event-driven architecture (EventEmitter) & streams
├── 15-12-26/                  # Module 3: HTTP servers, REST APIs, static streaming & security
│   ├── Q1.js                  # Basic HTTP server & route/method validation
│   ├── Q2.js                  # Multi-page HTML server
│   ├── Q3.js                  # Dynamic URL parameter parsing (multiplication table)
│   ├── Q4.js                  # Student management JSON API
│   ├── Q5.js                  # Task management CRUD REST API
│   ├── Q6.js                  # E-commerce product search, filter, sort & pagination API
│   ├── Q7.js                  # File-based persistent notes API (notes.json)
│   ├── Q8.js                  # Static file server with readable streams & access logging
│   ├── Q9.js                  # Library management & book borrowing API
│   ├── Q10.js                 # API key authentication, RBAC & sliding-window rate limiter
│   ├── notes.json             # Persistent JSON datastore (Q7)
│   ├── requests.log           # HTTP access & latency log (Q8)
│   ├── unauthorized.log       # Security audit log for 401/403 attempts (Q10)
│   └── public/                # Static web assets served by Q8
│       ├── index.html
│       ├── 404.html
│       ├── style.css
│       ├── script.js
│       └── logo.svg
├── Express/                   # Module 4: Express.js routing & REST APIs
│   ├── pokemon.js             # Pokémon Management API (GET, POST, PUT, filter & search)
│   ├── package.json           # Package metadata & Express dependency manifest
│   └── package-lock.json      # Locked dependency versions (node_modules/ is gitignored)
├── screenshots/               # Execution & endpoint verification captures
│   ├── 11-12-26/
│   ├── 12-12-26/
│   └── 15-12-26/
│   |    ├── Q1/
│   |    ├── Q2/
│   |    ├── Q3/
│   |    ├── Q4/
│   |    ├── Q5/
│   |    ├── Q6/
│   |    ├── Q7/
│   |    ├── Q8/
│   |    ├── Q9/
│   |    └── Q10/
|   └── Express/                # Express Pokémon API verification captures
├── .gitignore
└── README.md
```

---

## Prerequisites & Execution

- **Runtime:** Node.js v26.5.0
- **Dependencies:** Modules 1–3 (`11-12-26/`, `12-12-26/`, `15-12-26/`) use zero third-party `npm` dependencies. Module 4 (`Express/`) requires installing `express` via `npm install` inside `Express/` (`node_modules/` is excluded via `.gitignore`).
- **Port:** All HTTP and Express servers bind to `http://localhost:3000`. Stop the active server (`Ctrl + C`) before starting the next one.

### Server Execution Matrix (`15-12-26/`)

Navigate into the HTTP module directory first:

```bash
cd 15-12-26
```

| Server File | Start Command | Sample Verification Request |
| :--- | :--- | :--- |
| `Q1.js` | `node Q1.js` | `curl -i http://localhost:3000/about` |
| `Q2.js` | `node Q2.js` | Open `http://localhost:3000/services` in browser |
| `Q3.js` | `node Q3.js` | Open `http://localhost:3000/table/5` in browser |
| `Q4.js` | `node Q4.js` | `curl -i http://localhost:3000/students/toppers` |
| `Q5.js` | `node Q5.js` | `curl -i http://localhost:3000/tasks` |
| `Q6.js` | `node Q6.js` | `curl -i "http://localhost:3000/products?category=electronics&sort=price&order=asc"` |
| `Q7.js` | `node Q7.js` | `curl -i http://localhost:3000/notes` (persists to `notes.json`) |
| `Q8.js` | `node Q8.js` | Open `http://localhost:3000/` in browser (streams `public/`, logs to `requests.log`) |
| `Q9.js` | `node Q9.js` | `curl -i http://localhost:3000/books/available` |
| `Q10.js` | `node Q10.js` | `curl -i -H "x-api-key: admin-key-999" http://localhost:3000/admin` |

---

## Module 3: HTTP Servers, REST APIs & Security (`15-12-26/`)

### Section A — Core HTTP & REST Fundamentals

#### Question 1: Basic HTTP Server (`Q1.js`)
- **Run:** `cd 15-12-26 && node Q1.js`
- **Implementation:** Listens on port `3000`, logs incoming methods and URLs, serves plain-text responses for `/`, `/about`, and `/contact`, rejects non-`GET` methods (`405 Method Not Allowed`), and returns `404 Not Found` for undefined routes.
- **Routes:** `GET /` (`200`), `GET /about` (`200`), `GET /contact` (`200`), `POST /` (`405`), `GET /unknown` (`404`).
- **Screenshots:** [screenshots/15-12-26/Q1/](./screenshots/15-12-26/Q1/)

#### Question 2: Multi-Page HTML Website (`Q2.js`)
- **Run:** `cd 15-12-26 && node Q2.js`
- **Implementation:** Serves semantic HTML documents across `/`, `/about`, `/contact`, and `/services` with `Content-Type: text/html; charset=utf-8` headers and a custom `404` HTML error response.
- **Routes:** `GET /`, `GET /about`, `GET /contact`, `GET /services`, `GET /invalid` (`404`).
- **Screenshots:** [screenshots/15-12-26/Q2/](./screenshots/15-12-26/Q2/)

#### Question 3: Dynamic Multiplication Table Generator (`Q3.js`)
- **Run:** `cd 15-12-26 && node Q3.js`
- **Implementation:** Parses numeric route segments dynamically from `/table/:number`, generates HTML tables from `1` to `10`, and rejects missing or non-finite inputs with `400 Bad Request`.
- **Routes:** `GET /table/5` (`200`), `GET /table/abc` (`400`), `GET /table/` (`400`).
- **Screenshots:** [screenshots/15-12-26/Q3/](./screenshots/15-12-26/Q3/)

#### Question 4: Student Management JSON API (`Q4.js`)
- **Run:** `cd 15-12-26 && node Q4.js`
- **Implementation:** Exposes student records over JSON endpoints using `JSON.stringify()` and `application/json` headers, supporting score filtering (`marks > 80`), total count aggregation, and positive-integer ID validation.
- **Routes:** `GET /students`, `GET /students/1`, `GET /students/toppers`, `GET /students/count`, `GET /students/99` (`404`).
- **Screenshots:** [screenshots/15-12-26/Q4/](./screenshots/15-12-26/Q4/)

#### Question 5: Task Management CRUD REST API (`Q5.js`)
- **Run:** `cd 15-12-26 && node Q5.js`
- **Implementation:** Implements full CRUD operations with asynchronous request stream body parsing (capped at 1 MB), strict payload validation, and standard HTTP status codes (`200`, `201`, `400`, `404`, `405`).
- **Routes:** `GET /tasks`, `GET /tasks/:id`, `POST /tasks` (`201`), `PUT /tasks/:id` (`200`), `DELETE /tasks/:id` (`200`).
- **Screenshots:** [screenshots/15-12-26/Q5/](./screenshots/15-12-26/Q5/)

---

### Section B — Advanced Practical APIs

#### Question 6: E-Commerce Product Search, Filtering & Pagination API (`Q6.js`)
- **Run:** `cd 15-12-26 && node Q6.js`
- **Implementation:** Queries a 16-item product catalog supporting composable query parameters: category filtering, `minPrice`/`maxPrice` range bounds, case-insensitive name search, ascending/descending sorting, and paginated metadata (`totalProducts`, `page`, `limit`, `totalPages`).
- **Routes:**
  - `GET /products?category=electronics`
  - `GET /products?minPrice=500&maxPrice=5000`
  - `GET /products?search=phone`
  - `GET /products?sort=price&order=asc`
  - `GET /products?page=1&limit=5`
- **Screenshots:** [screenshots/15-12-26/Q6/](./screenshots/15-12-26/Q6/)

#### Question 7: File-Based Persistent Notes API (`Q7.js`)
- **Run:** `cd 15-12-26 && node Q7.js`
- **Implementation:** Persists notes asynchronously to `notes.json` using `fs.promises`. Auto-initializes storage if missing, records `createdAt`/`updatedAt` ISO timestamps, blocks duplicate IDs (`409 Conflict`), handles malformed JSON safely, and serializes concurrent writes via a promise queue with atomic temporary-file renames (`notes.json.tmp` → `notes.json`).
- **Routes:** `GET /notes`, `GET /notes/:id`, `POST /notes`, `PUT /notes/:id`, `DELETE /notes/:id`.
- **Screenshots:** [screenshots/15-12-26/Q7/](./screenshots/15-12-26/Q7/)

#### Question 8: Static File Server with Streams & Request Logging (`Q8.js`)
- **Run:** `cd 15-12-26 && node Q8.js`
- **Implementation:** Streams HTML, CSS, JS, and SVG assets from `public/` via `fs.createReadStream()` with automatic MIME-type detection, custom `404.html` responses, directory traversal protection (`403 Forbidden`), and nanosecond-precision latency logging (`process.hrtime.bigint()`) to `requests.log`.
- **Routes:** `GET /`, `GET /style.css`, `GET /script.js`, `GET /logo.svg`, `GET /missing.html` (`404`), `GET /../Q8.js` (`403`).
- **Screenshots:** [screenshots/15-12-26/Q8/](./screenshots/15-12-26/Q8/)

#### Question 9: Library Management & Book Borrowing API (`Q9.js`)
- **Run:** `cd 15-12-26 && node Q9.js`
- **Implementation:** Manages relational `books` and `members` collections with real-time inventory tracking and a `transactions` ledger. Enforces max 3 borrowed books per member, stock availability checks, duplicate borrow prevention, and unborrowed return rejection.
- **Routes:** `GET/POST /books`, `GET /books/available`, `GET/POST /members`, `GET /members/:id/books`, `POST /borrow`, `POST /return`, `GET /transactions`.
- **Screenshots:** [screenshots/15-12-26/Q9/](./screenshots/15-12-26/Q9/)

#### Question 10: Secure API with Authentication & Rate Limiting (`Q10.js`)
- **Run:** `cd 15-12-26 && node Q10.js`
- **Implementation:** Enforces header-based API key authentication (`x-api-key`), role-based access control (`user` vs `admin`), sliding-window rate limiting (`5 requests/minute` per API key returning `429 Too Many Requests` + `Retry-After`), server health telemetry (`process.uptime()` and `process.memoryUsage()`), and masked unauthorized attempt logging to `unauthorized.log`.
- **Auth Keys:** `user-key-101` (`role: user`), `admin-key-999` (`role: admin`)
- **Routes:** `GET /public` (`200`), `GET /health` (`200`), `GET /profile` (`200` / `401`), `GET /admin` (`200` / `403` / `429`).
- **Screenshots:** [screenshots/15-12-26/Q10/](./screenshots/15-12-26/Q10/)

---

## Module 4: Express.js Routing & REST APIs (`Express/`)

#### Pokémon Management API (`pokemon.js`)
- **Setup & Run:** `cd Express && npm install && node pokemon.js`
- **Implementation:** Express.js server managing an in-memory array of Pokémon objects (no database or `fs` module; data resets on restart) with `express.json()` body parsing, explicit route ordering so static segments (`/count`, `/strongest`, `/strong`, `/weak`, `/type/:type`) resolve before `/pokemon/:id`, numeric ID/range validation, and standard HTTP status codes (`200`, `201`, `400`, `404`).
- **Routes:**
  - `GET /` (`200`) — Welcome message
  - `GET /pokemon` (`200`, `400`) — All Pokémon, with optional `?minPower=<n>&maxPower=<n>` filtering
  - `POST /pokemon` (`201`, `400`) — Add a new Pokémon (`name`, `type`, `power`)
  - `PUT /pokemon/:id` (`200`, `400`, `404`) — Replace an existing Pokémon record by ID
  - `GET /pokemon/count` (`200`) — Total count of Pokémon
  - `GET /pokemon/strongest` (`200`, `404`) — Pokémon with the highest power
  - `GET /pokemon/strong` (`200`) — Pokémon with `power >= 80`
  - `GET /pokemon/weak` (`200`) — Pokémon with `power < 80`
  - `GET /pokemon/type/:type` (`200`, `404`) — Filter by type (case-insensitive)
  - `GET /pokemon/:id` (`200`, `404`) — Lookup by integer ID
  - `GET /search?name=<query>` (`200`, `400`) — Partial, case-insensitive name search
- **Sample Verification:** `curl -i "http://localhost:3000/pokemon?minPower=70&maxPower=90"`
- - **Screenshots:** [screenshots/15-12-26/Q10/](./screenshots/Express/)

---

## Author

**Nency Parmar**