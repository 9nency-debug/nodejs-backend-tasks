# Node.js Core Modules & Event-Driven Architecture

A collection of modular Node.js implementations demonstrating asynchronous non-blocking file system operations, cross-platform path resolution, OS-level telemetry, custom CommonJS utilities, and event-driven architecture using native Node.js core modules (`fs`, `os`, `path`, `events`) with zero external dependencies.

---

## Engineering Highlights

- **Asynchronous Non-Blocking I/O:** Strictly uses asynchronous `fs` APIs with deterministic callback chaining to guarantee sequential execution order.
- **Error-First Callback Convention:** Follows standard Node.js error propagation (`(err, data) => ...`) and handles expected runtime edge cases (such as `ENOENT` on duplicate file deletion).
- **Cross-Platform Path Resolution:** Eliminates OS path-separator discrepancies using `path.join(__dirname, ...)`.
- **Decoupled Event Architecture:** Uses `EventEmitter` to separate event producers from multiple synchronous listeners, including single-execution (`.once`) and persistent (`.on`) bindings.

---

## Repository Structure

```text
├── screenshots/                 # Terminal execution screenshots
├── day-01-core-modules/
│   ├── task1.js                 # Create and read student.txt
│   ├── task2.js                 # Update, rename, and inspect path metadata
│   ├── task3.js                 # OS telemetry report & ENOENT unlink handling
│   ├── fileUtils.js             # Custom reusable CommonJS file utility module
│   ├── app.js                   # Consumer script demonstrating fileUtils
│   └── task5.js                 # Non-destructive activity logger via fs.appendFile
├── day-02-events/
│   ├── question1.js             # User registration multi-listener emitter
│   ├── question2.js             # Stateful Pokémon battle event pipeline
│   ├── question3.js             # Async fs + EventEmitter integration (fileCreated)
│   └── question4.js             # Persistent (.on) vs. one-time (.once) login listeners
└── README.md