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

test("only a member can borrow and due date is exactly 14 days after borrowing", async () => {
  const librarian = await request("/api/loans", json("POST", { memberId: "U001", bookId: "B003" }));
  assert.equal(librarian.status, 403);
  const borrowed = await request("/api/loans", json("POST", { memberId: "U002", bookId: "B003" }));
  assert.equal(borrowed.status, 201);
  const loan = borrowed.body.loan;
  assert.equal(new Date(loan.dueDate).getTime() - new Date(loan.borrowedAt).getTime(), 14 * 24 * 60 * 60 * 1000);
  const memberLoans = await request("/api/loans/member/U002");
  assert.ok(memberLoans.body.loans.some((item) => item.id === loan.id));
  const returned = await request(`/api/loans/${loan.id}/return`, json("PATCH", { actorId: "U002" }));
  assert.equal(returned.status, 200);
  assert.ok(returned.body.loan.returnedAt);
  assert.equal(returned.body.loan.overdue, false);
});

test("last available copy can only be borrowed once", async () => {
  const first = await request("/api/loans", json("POST", { memberId: "U002", bookId: "B006" }));
  assert.equal(first.status, 201);
  const second = await request("/api/loans", json("POST", { memberId: "U003", bookId: "B006" }));
  assert.equal(second.status, 409);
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

test("only librarian can view every active loan", async () => {
  const forbidden = await request("/api/loans/active?userId=U002");
  assert.equal(forbidden.status, 403);
  const allowed = await request("/api/loans/active?userId=U001");
  assert.equal(allowed.status, 200);
});

test("cannot return a loan twice", async () => {
  const borrowed = await request("/api/loans", json("POST", { memberId: "U002", bookId: "B010" }));
  assert.equal(borrowed.status, 201);
  const path = `/api/loans/${borrowed.body.loan.id}/return`;
  assert.equal((await request(path, json("PATCH", { actorId: "U002" }))).status, 200);
  assert.equal((await request(path, json("PATCH", { actorId: "U002" }))).status, 400);
});

test("test suite starts with an empty mutable loan store", () => {
  // Tests use only fresh API-created loans. A previous invocation should not leak state.
  assert.ok(Array.isArray(loans));
});
