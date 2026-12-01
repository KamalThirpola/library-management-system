const { books, users, loans, resetStore } = require("./src/data/store");

function validateSeedData() {
  const bookIds = new Set(books.map((book) => book.id));
  const userIds = new Set(users.map((user) => user.id));
  const librarians = users.filter((user) => user.role === "librarian");
  const members = users.filter((user) => user.role === "member");

  if (books.length < 10) throw new Error("Seed data must contain at least 10 books");
  if (bookIds.size !== books.length) throw new Error("Book IDs must be unique");
  if (users.length < 3 || userIds.size !== users.length) throw new Error("Seed users must have unique IDs");
  if (librarians.length < 1 || members.length < 2) throw new Error("Seed data needs a librarian and at least two members");
  if (!books.some((book) => book.totalCopies === 1)) throw new Error("Seed data needs a single-copy book");
  if (!books.some((book) => book.totalCopies > 1)) throw new Error("Seed data needs a multi-copy book");
  if (books.some((book) => !Number.isInteger(book.totalCopies) || book.totalCopies < 1)) {
    throw new Error("Every book must have at least one whole copy");
  }
}

validateSeedData();
const counts = resetStore();
console.log("In-memory seed fixtures loaded and validated.");
console.log(`Books: ${counts.books}`);
console.log(`Users: ${counts.users}`);
console.log(`Librarians: ${users.filter((user) => user.role === "librarian").length}`);
console.log(`Members: ${users.filter((user) => user.role === "member").length}`);
console.log(`Initial loans: ${counts.loans}`);
