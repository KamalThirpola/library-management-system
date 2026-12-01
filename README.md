# Library Management System

A full-stack Library Management System built using **Angular, TypeScript, Node.js, and Express.js**. The application allows library members to browse books, borrow and return books, and track their active loans. Librarians can manage and monitor all active loans.

The project uses an in-memory data store and mock users, as required by the Software Engineer Intern assignment.

## Features

### 1. User Management
- Select a mock user from a dropdown.
- Supports two roles: Member and Librarian.
- Role-based screens and actions.
- No real authentication or password required.

### 2. Book Catalogue
- Browse all available books.
- Search books by title or author.
- View total copies and currently available copies.
- Display book availability status.

### 3. Member Features
- Borrow available books.
- View My Borrowed Books.
- Check borrowing and due dates.
- Identify overdue books.
- Return borrowed books.
- Maximum of 3 active loans per member.

### 4. Librarian Features
- View all active loans.
- See which member borrowed each book.
- View loan due dates and overdue status.
- Mark books as returned on behalf of members.

### 5. Business Rules
- Every borrowed book has a 14-day loan period.
- A member can have a maximum of 3 active loans.
- Members cannot borrow unavailable books.
- Members can only return their own books.
- Librarians can return books on behalf of any member.
- Overdue loans are clearly identified.
- The backend prevents two simultaneous borrowing requests from taking the last available copy in its single-process in-memory implementation.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Angular |
| Programming Language | TypeScript |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | In-memory data store |
| API | REST API |
| Testing | Node.js Test Runner |
| Version Control | Git and GitHub |

## Project Structure

```text
library-management-system/
│
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   └── store.js
│   │   ├── routes/
│   │   │   ├── bookRoutes.js
│   │   │   ├── loanRoutes.js
│   │   │   └── userRoutes.js
│   │   └── services/
│   │       ├── bookService.js
│   │       └── loanService.js
│   │
│   ├── test/
│   │   └── api.test.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── app.component.ts
│   │   │   ├── app.config.ts
│   │   │   └── library-api.service.ts
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── package.json
│   └── tsconfig.json
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:
- Node.js 20.19 or later (Node.js 22 LTS recommended)
- npm
- Visual Studio Code
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/KamalThirpola/library-management-system.git
```

Navigate into the project:

```bash
cd library-management-system
```

### Step 2: Start the Backend

Open a terminal:

```bash
cd backend
npm install
```

Validate the seed data:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Step 3: Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Start Angular:

```bash
npm start
```

Open the application in your browser:

```text
http://localhost:4200
```

**Note:** The backend and frontend must run simultaneously.

## Mock Users

The application provides the following fictional users:

| User ID | Name | Role |
|---|---|---|
| U001 | Library Admin | Librarian |
| U002 | Alex Member | Member |
| U003 | Sam Member | Member |

Select a user from the dropdown to access the corresponding functionality.

## Data Model

### Book
- id
- title
- author
- totalCopies

Available copies are calculated using the total copies minus active loans.

### User
- id
- name
- role

Supported roles:
- member
- librarian

### Loan
- id
- memberId
- bookId
- borrowedAt
- dueDate
- returnedAt

The loan status is determined using the return date and due date.

## Seed Data

The application includes:
- 10 sample books.
- Books with multiple copies.
- Books with exactly one copy.
- 1 librarian.
- 2 members.

All seed data uses fictional information.

The application initializes its in-memory data when the backend starts. Restarting the backend resets the data to the initial fixtures.

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

| Method | Endpoint | Description |
|---|---|---|
| GET | `/books` | Get all books |
| GET | `/books?search=title` | Search books by title or author |
| GET | `/books/:id` | Get book details |
| GET | `/users` | Get mock users |
| POST | `/loans` | Borrow a book |
| GET | `/loans/member/:memberId` | Get member's active loans |
| GET | `/loans/active?userId=U001` | Get all active loans (librarian only) |
| PATCH | `/loans/:loanId/return` | Return a borrowed book |

### Example: Borrow a Book

**POST** `/api/loans`

Request body:

```json
{
  "memberId": "U002",
  "bookId": "B001"
}
```

### Example: Return a Book

**PATCH** `/api/loans/L0001/return`

Request body:

```json
{
  "actorId": "U002"
}
```

## Testing

Run backend automated tests:

```bash
cd backend
npm test
```

Build the Angular frontend:

```bash
cd frontend
npm run build
```

The backend tests cover:
- API health check.
- Book catalogue and searching.
- Mock user roles.
- Borrowing and returning books.
- 14-day loan period.
- Three-book borrowing limit.
- Overdue loan detection.
- Role-based permissions.
- Simultaneous attempts to borrow the last copy.

## GitHub Actions

The repository includes a GitHub Actions workflow that automatically:
- Installs backend dependencies.
- Validates seed data.
- Runs backend tests.
- Installs frontend dependencies.
- Builds the Angular application.

View the workflow:

https://github.com/KamalThirpola/library-management-system/actions

## Design Decisions and Limitations

- The project uses an in-memory data store to keep setup simple.
- Data resets when the backend restarts.
- The mock user selector is not real authentication.
- The last-copy protection applies to the single-process Node.js implementation.
- A production application would require persistent storage, proper authentication, and transactional inventory updates.

## AI Usage Note

ChatGPT was used as an AI assistance tool during development and review.

It was used for:
- Reviewing the implementation against the assignment requirements.
- Improving backend validation and error handling.
- Reviewing business logic and API endpoints.
- Improving automated test coverage.
- Preparing project documentation.

One suggestion that was changed was the description of the seed command. The original wording implied that running `npm run seed` could reset an already-running backend. This was corrected because the command runs in a separate process and cannot modify another process's in-memory data.

All implementation decisions and changes should be reviewed and understood by the developer.

## Author

**Kamal Thirpola**

GitHub: https://github.com/KamalThirpola

Project Repository: https://github.com/KamalThirpola/library-management-system

---

**Library Management System – Software Engineer Intern Assignment**
