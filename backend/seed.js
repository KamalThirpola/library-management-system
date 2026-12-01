const { books, users, loans } = require("./src/data/store");

console.log("In-memory seed data loaded.");
console.log(`Books: ${books.length}`);
console.log(`Users: ${users.length}`);
console.log(`Librarians: ${users.filter((user) => user.role === "librarian").length}`);
console.log(`Members: ${users.filter((user) => user.role === "member").length}`);
console.log(`Initial loans: ${loans.length}`);
