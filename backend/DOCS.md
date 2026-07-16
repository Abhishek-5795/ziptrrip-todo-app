# Backend Documentation

## Architecture

```
src/
├── app.ts          → Express setup, middleware, routes, error handlers
├── config/
│   └── db.ts       → MongoDB connection using Mongoose
├── models/
│   └── todo.model.ts   → Todo schema with types and indexes
├── controllers/
│   └── todo.controller.ts  → All business logic (getAllTodos, createTodo, etc.)
├── routes/
│   └── todo.routes.ts  → Route definitions + express-validator rules
└── tests/
    └── todo.test.ts    → Jest + Supertest tests using in-memory MongoDB
```

## Design Decisions

### Why TypeScript?
- Catches type errors at compile time
- Better IDE support and autocomplete
- Makes the codebase easier to maintain as it grows

### Why Mongoose over raw MongoDB driver?
- Schema validation at the application level
- Cleaner query syntax
- Built-in timestamps (createdAt, updatedAt)

### Why separate controller from routes?
- Single responsibility principle
- Easier to test controllers in isolation
- Routes stay clean — only define HTTP method, path, and middleware

### Why express-validator for validation?
- Declarative validation rules on each route
- Returns structured error responses
- Prevents invalid data from ever reaching the database

## Error Handling Strategy

- 400: Validation errors (missing required fields, invalid values)
- 404: Resource not found
- 500: Unexpected server errors (caught by global error handler)

All responses follow the structure:
```json
{
  "success": true | false,
  "message": "...",
  "data": { ... }
}
```

## Testing Strategy

Uses `mongodb-memory-server` to spin up an in-memory MongoDB instance for tests.
This means:
- No external database needed to run tests
- Each test suite starts fresh
- Tests run fast and are completely isolated
