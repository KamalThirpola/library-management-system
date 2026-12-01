const books = [
  { id: "B001", title: "The Alchemist", author: "Paulo Coelho", totalCopies: 3 },
  { id: "B002", title: "Atomic Habits", author: "James Clear", totalCopies: 2 },
  { id: "B003", title: "Clean Code", author: "Robert C. Martin", totalCopies: 1 },
  { id: "B004", title: "The Pragmatic Programmer", author: "Andrew Hunt", totalCopies: 2 },
  { id: "B005", title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", totalCopies: 3 },
  { id: "B006", title: "Deep Work", author: "Cal Newport", totalCopies: 1 },
  { id: "B007", title: "Think and Grow Rich", author: "Napoleon Hill", totalCopies: 2 },
  { id: "B008", title: "The Lean Startup", author: "Eric Ries", totalCopies: 2 },
  { id: "B009", title: "Introduction to Algorithms", author: "Thomas H. Cormen", totalCopies: 1 },
  { id: "B010", title: "You Don't Know JS", author: "Kyle Simpson", totalCopies: 2 }
];

const users = [
  { id: "U001", name: "Library Admin", role: "librarian" },
  { id: "U002", name: "Alex Member", role: "member" },
  { id: "U003", name: "Sam Member", role: "member" }
];

// Keep fixtures separate from mutable runtime state so seed.js can reset the store.
const seedLoans = [];
const loans = [];

function resetStore() {
  loans.splice(0, loans.length, ...seedLoans.map((loan) => ({ ...loan })));
  return { books: books.length, users: users.length, loans: loans.length };
}

module.exports = { books, users, loans, resetStore };
