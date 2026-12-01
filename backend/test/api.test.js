const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server");
const { loans } = require("../src/data/store");

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

async function request(path, options = {}) {
  const response = await fetch(baseUrl + path, options);
  return { status: response.status, body: await response.json() };
}

function json(method, body) {
  return {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  };
}

test("health endpoint responds and unknown routes return JSON 404", async () => {
  const result = await request("/");
  assert.equal(result.status, 200);
  const missing = await request("/not-a-route");
  assert.equal(missing.status, 404);
  assert.match(missing.body.error, /Route not found/);
});

test("catalogue contains at least 10 books with availability", async () => {
  const result = await request("/api/books");
  assert.equal(result.status, 200);
  assert.ok(result.body.books.length >= 10);
  assert.ok(result.body.books.every((book) => Number.isInteger(book.availableCopies)));
});

test("search matches title or author and is case-insensitive", async () => {
  const byAuthor = await request("/api/books?search=paulo");
  assert.equal(byAuthor.status, 200);
  assert.equal(byAuthor.body.books.length, 1);
  assert.equal(byAuthor.body.books[0].id, "B001");
  const byTitle = await request("/api/books?search=ATOMIC");
  assert.equal(byTitle.body.books[0].id, "B002");
});

test("book detail returns availability and unknown IDs return 404", async () => {
  const found = await request("/api/books/B001");
  assert.equal(found.status, 200);
  assert.equal(found.body.book.availableCopies, 3);
  const missing = await request("/api/books/unknown");
  assert.equal(missing.status, 404);
});

test("mock users endpoint returns one librarian and two members", async () => {
  const result = await request("/api/users");
  assert.equal(result.status, 200);
  assert.equal(result.body.users.filter((user) => user.role === "librarian").length, 1);
  assert.equal(result.body.users.filter((user) => user.role === "member").length, 2);
});

test("invalid borrow payloads are rejected", async () => {
  for (const body of [{}, { memberId: "", bookId: "B001" }, { memberId: 4, bookId: "B001" }]) {
    const result = await request("/api/loans", json("POST", body));
    assert.equal(result.status, 400);
  }
});

test("only a member can borrow; due date is 14 days and overdue loans are marked", async () => {
  const librarian = await request("/api/loans", json("POST", { memberId: "U001", bookId: "B003" }));
  assert.equal(librarian.status, 403);

  const borrowed = await request("/api/loans", json("POST", { memberId: "U002", bookId: "B003" }));
  assert.equal(borrowed.status, 201);
  const loan = borrowed.body.loan;
  assert.equal(new Date(loan.dueDate).getTime() - new Date(loan.borrowedAt).getTime(), 14 * 24 * 60 * 60 * 1000);

  const storedLoan = loans.find((item) => item.id === loan.id);
  const originalDueDate = storedLoan.dueDate;
  storedLoan.dueDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const overdue = await request("/api/loans/member/U002");
  assert.equal(overdue.body.loans.find((item) => item.id === loan.id).overdue, true);
  storedLoan.dueDate = originalDueDate;

  const returned = await request(`/api/loans/${loan.id}/return`, json("PATCH", { actorId: "U002" }));
  assert.equal(returned.status, 200);
  assert.ok(returned.body.loan.returnedAt);
  assert.equal(returned.body.loan.overdue, false);
});

test("simultaneous attempts for the last available copy allow exactly one borrower", async () => {
  const attempts = await Promise.all([
    request("/api/loans", json("POST", { memberId: "U002", bookId: "B006" })),
    request("/api/loans", json("POST", { memberId: "U003", bookId: "B006" }))
  ]);
  assert.deepEqual(attempts.map((item) => item.status).sort(), [201, 409]);
  const loser = attempts.find((item) => item.status === 409);
  assert.match(loser.body.error, /no longer available/i);
});

test("member cannot exceed three active loans", async () => {
  for (const bookId of ["B001", "B002", "B003"]) {
    const result = await request("/api/loans", json("POST", { memberId: "U003", bookId }));
    assert.equal(result.status, 201);
  }
  const denied = await request("/api/loans", json("POST", { memberId: "U003", bookId: "B004" }));
  assert.equal(denied.status, 400);
});

test("members cannot return another member's loan; librarian can return on their behalf", async () => {
  const borrowed = await request("/api/loans", json("POST", { memberId: "U002", bookId: "B008" }));
  assert.equal(borrowed.status, 201);
  const denied = await request(`/api/loans/${borrowed.body.loan.id}/return`, json("PATCH", { actorId: "U003" }));
  assert.equal(denied.status, 403);
  const returned = await request(`/api/loans/${borrowed.body.loan.id}/return`, json("PATCH", { actorId: "U001" }));
  assert.equal(returned.status, 200);
});

test("active loan list requires a librarian user ID", async () => {
  assert.equal((await request("/api/loans/active")).status, 400);
  assert.equal((await request("/api/loans/active?userId=U002")).status, 403);
  assert.equal((await request("/api/loans/active?userId=U001")).status, 200);
});

test("cannot return a loan twice", async () => {
  const borrowed = await request("/api/loans", json("POST", { memberId: "U002", bookId: "B010" }));
  assert.equal(borrowed.status, 201);
  const path = `/api/loans/${borrowed.body.loan.id}/return`;
  assert.equal((await request(path, json("PATCH", { actorId: "U002" }))).status, 200);
  assert.equal((await request(path, json("PATCH", { actorId: "U002" }))).status, 400);
});
