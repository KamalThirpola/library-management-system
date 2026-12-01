# Library Management System

A small Library Management web app built with Angular + TypeScript and a Node.js + Express API. The backend uses an in-memory store, which is permitted by the assignment.

## Requirements

- Node.js 20.19+ (Node.js 22 LTS recommended) and npm
- Two terminal windows to run the API and Angular app together

## Run locally

**Terminal 1 — backend API**

```bash
cd backend
npm install
npm run seed
npm run dev
```

The API listens at `http://localhost:5000`.

**Terminal 2 — Angular frontend**

```bash
cd frontend
npm install
npm start
```

Open the local URL printed by Angular CLI (normally `http://localhost:4200`).

**Verify the project**

```bash
# From backend/
npm test

# From frontend/
npm run build
```

The seed fixtures are imported automatically when the API starts. `npm run seed` validates the fixture requirements and reports their counts in a separate process. Because the database is in memory, restarting the backend resets its data to the fixtures; the standalone seed command cannot change a server process that is already running.

## Mock users

| ID | Display name | Role |
|---|---|---|
| U001 | Library Admin | librarian |
| U002 | Alex Member | member |
| U003 | Sam Member | member |

These are invented test identities. There is no password login or real authentication; the selected mock user's ID is included in role-specific API requests.

## Features and business rules

- Search the catalogue by title or author and view total and available copy counts.
- Members can borrow available books, view their active loans and due dates, see overdue status, and return their own books.
- Librarians can view every active loan and mark a book returned on behalf of a member.
- The backend enforces a 14-day loan period and a maximum of 3 active loans per member.
- The backend rejects borrowing when no copy is available. The availability check and loan insertion are synchronous in this single Node.js process.
- Input validation, not-found responses, permission checks, and JSON error messages are handled by the API.

## Data model

- **Book:** `id`, `title`, `author`, `totalCopies`. Available copies are calculated as total copies minus active loans.
- **User:** `id`, `name`, `role` (`member` or `librarian`).
- **Loan:** `id`, `memberId`, `bookId`, `borrowedAt`, `dueDate`, `returnedAt`.

Seed data includes 10 books with different copy counts, one librarian, and two members. All data is fictional.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API health check |
| GET | `/api/books` | List books; optional `?search=titleOrAuthor` |
| GET | `/api/books/:id` | Book details with current availability |
| GET | `/api/users` | Mock users for the selector |
| POST | `/api/loans` | Borrow; JSON body: `{ "memberId": "U002", "bookId": "B001" }` |
| GET | `/api/loans/member/:memberId` | Selected member's active loans |
| GET | `/api/loans/active?userId=U001` | All active loans; librarian role required |
| PATCH | `/api/loans/:loanId/return` | Return; JSON body: `{ "actorId": "U002" }`; librarian may return for any member |

## Design notes

The mock user selector is for this exercise only. It is not authentication or an authorization boundary suitable for production. The in-memory store is intentionally single-process and is not a distributed lock or durable database; a production version would use persistent storage and transactional/atomic inventory updates.

## AI usage note

This project was reviewed and updated with assistance from **ChatGPT**. It was used to inspect the existing implementation against the supplied assignment, improve validation and API error handling, and strengthen test coverage and documentation. Before submission, review each change and make sure you can explain the implementation.

One suggestion we changed during review was describing `npm run seed` as a way to reset an already-running API. That wording was rejected because the command runs in a separate process and cannot change another process's in-memory data; the README now explains that restarting the backend reloads the seed fixtures.
