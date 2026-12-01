const express = require("express");
const { listBooks, getAvailableCopies } = require("../services/bookService");
const { books } = require("../data/store");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({ books: listBooks(req.query.search || "") });
});

router.get("/:id", (req, res) => {
  const book = books.find((item) => item.id === req.params.id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json({ book: { ...book, availableCopies: getAvailableCopies(book.id) } });
});

module.exports = router;
