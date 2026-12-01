const { books, loans } = require("../data/store");

function getAvailableCopies(bookId) {
  const book = books.find((item) => item.id === bookId);
  if (!book) return null;
  const activeLoans = loans.filter((loan) => loan.bookId === bookId && !loan.returnedAt).length;
  return book.totalCopies - activeLoans;
}

function listBooks(search = "") {
  const query = String(search).trim().toLowerCase();
  return books.map((book) => ({
    ...book,
    availableCopies: getAvailableCopies(book.id)
  })).filter((book) => !query ||
    book.title.toLowerCase().includes(query) ||
    book.author.toLowerCase().includes(query));
}

module.exports = { getAvailableCopies, listBooks };
