const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server");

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

test("health endpoint responds", async () => {
  const result = await request("/");
  assert.equal(result.status, 200);
});

test("catalogue contains at least 10 books with availability", async () => {
  const result = await request("/api/books");
  assert.equal(result.status, 200);
  assert.ok(result.body.books.length >= 10);
  assert.ok(result.body.books.every((book) => Number.isInteger(book.availableCopies)));
});

test("search matches title or author", async () => {
  const result = await request("/api/books?search=paulo");
  assert.equal(result.status, 200);
  assert.equal(result.body.books.length, 1);
  assert.equal(result.body.books[0].id, "B001");
});

test("mock users endpoint returns one librarian and two members", async () => {
  const result = await request("/api/users");
  assert.equal(result.status, 200);
  assert.equal(result.body.users.filter((user) => user.role === "librarian").length, 1);
  assert.equal(result.body.users.filter((user) => user.role === "member").length, 2);
});

test("member can borrow and return a book", async () => {
  const borrowed = await request("/api/loans", json("POST", { memberId: "U002", bookId: "B003" }));
  assert.equal(borrowed.status, 201);
  const loan = borrowed.body.loan;
  assert.equal(new Date(loan.dueDate).getTime() - new Date(loan.borrowedAt).getTime(), 14 * 24 * 60 * 60 * 1000);

  const memberLoans = await request("/api/loans/member/U002");
  assert.ok(memberLoans.body.loans.some((item) => item.id === loan.id));

  const returned = await request(`/api/loans/${loan.id}/return`, json("PATCH", { actorId: "U002" }));
  assert.equal(returned.status, 200);
  assert.ok(returned.body.loan.returnedAt);
});

test("last available copy cannot be borrowed twice", async () => {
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


test("only librarian can view every active loan", async () => {
  const forbidden = await request("/api/loans/active?userId=U002");
  assert.equal(forbidden.status, 403);

  const allowed = await request("/api/loans/active?userId=U001");
  assert.equal(allowed.status, 200);
  assert.ok(allowed.body.loans.length >= 3);
});

