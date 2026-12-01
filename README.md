# Library Management System

A library management application assignment. This branch implements the Node.js + Express backend using an in-memory store. The required Angular + TypeScript frontend is not included yet.

## Requirements

- Node.js 18 or newer
- npm

## Install and run

```bash
cd backend
npm install
npm run seed
npm run dev
```

The API listens at `http://localhost:5000`.

Run automated API tests:

```bash
cd backend
npm test
```

Seed data is defined in `src/data/store.js` and loaded into memory when the server starts. The `npm run seed` command verifies and reports the fixture counts. Data changes are lost when the Node.js process restarts.

## Mock users

| ID | Display name | Role |
|---|---|---|
| U001 | Library Admin | librarian |
| U002 | Alex Member | member |
| U003 | Sam Member | member |

These are fictional test users. No password login or real authentication is implemented, as specified in the assignment.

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
| GET | `/api/users` | List mock users for the user selector |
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
- Availability is checked and the loan is recorded synchronously in one Node.js process. This protects the last copy from two interleaved requests in that process, but is not a distributed lock and does not protect a multi-process deployment.

## AI usage note

Complete this note truthfully before submitting. State which AI tools you actually used, what you used them for, and one real suggestion you changed or rejected with your reason. For example, describe your actual review or modification rather than copying a made-up example.
