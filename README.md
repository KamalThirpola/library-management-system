# Library Management System

A small library management web app with an Angular + TypeScript frontend and a Node.js + Express backend. The backend uses an in-memory data store, as permitted by the assignment.

## Requirements

- Node.js **20.19 or newer** and npm
- Two terminal windows to run the frontend and backend together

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

Build the frontend:

```bash
cd frontend
npm run build
```

Run backend API tests:

```bash
cd backend
npm test
```

Seed records are defined in `backend/src/data/store.js` and loaded into memory whenever the API starts. The `npm run seed` command reports fixture counts. Data changes are lost when the backend process restarts.

## Mock users

| ID | Display name | Role |
|---|---|---|
| U001 | Library Admin | librarian |
| U002 | Alex Member | member |
| U003 | Sam Member | member |

All are fictional test identities. There is no password login or real authentication, as required by the assignment. The selected mock user's ID is sent with relevant API requests.

## Data model

- **Book:** `id`, `title`, `author`, `totalCopies`. Available copies are calculated as total copies minus active loans.
- **User:** `id`, `name`, `role` (`member` or `librarian`).
- **Loan:** `id`, `memberId`, `bookId`, `borrowedAt`, `dueDate`, `returnedAt`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Health check |
| GET | `/api/books` | List books; optional `?search=titleOrAuthor` |
| GET | `/api/books/:id` | Book details with current availability |
| GET | `/api/users` | List mock users for the selector |
| POST | `/api/loans` | Borrow; body: `{ "memberId": "U002", "bookId": "B001" }` |
| GET | `/api/loans/member/:memberId` | Selected member's active loans |
| GET | `/api/loans/active?userId=U001` | All active loans; librarian only |
| PATCH | `/api/loans/:loanId/return` | Return; body: `{ "actorId": "U002" }`; a librarian may return for any member |

## Business rules implemented

- A loan is due 14 days after borrowing.
- A member may have at most 3 active loans.
- Only members may borrow books.
- Members can return only their own loans; librarians can return any active loan.
- Active loan responses include an `overdue` boolean.
- Availability is checked and the loan is recorded synchronously in one Node.js process. This protects the last copy from interleaved requests in that process, but is not a distributed lock and does not protect a multi-process deployment.

## Current implementation notes

- The backend has API tests in `backend/test/api.test.js`.
- The Angular UI supports mock-user selection, catalogue search, borrowing, member loan history, librarian active-loan view, overdue labels and returns.
- This is a development assignment app: data is in memory and role selection is a mock, not production authentication or persistence.

## AI usage note

Complete this note truthfully before submitting. State which AI tools you actually used, what you used them for, and one real suggestion you changed or rejected with the reason. For example, describe your actual review or modification rather than copying a made-up example. You should run the app, inspect the code, and be able to explain the implementation yourself.
