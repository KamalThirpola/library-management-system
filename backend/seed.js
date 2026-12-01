const { resetStore } = require("./src/data/store");

const counts = resetStore();
console.log("In-memory seed data loaded.");
console.log(`Books: ${counts.books}`);
console.log(`Users: ${counts.users}`);
console.log(`Librarians: 1`);
console.log(`Members: 2`);
console.log(`Initial loans: ${counts.loans}`);
