const express = require("express");
const {
  borrowBook,
  returnBook,
  getMemberLoans,
  getActiveLoans
} = require("../services/loanService");

const router = express.Router();

router.post("/", (req, res, next) => {
  try {
    const { memberId, bookId } = req.body;
    if (!memberId || !bookId) return res.status(400).json({ error: "memberId and bookId are required" });
    const loan = borrowBook(memberId, bookId);
    res.status(201).json({ message: "Book borrowed successfully", loan });
  } catch (error) {
    next(error);
  }
});

router.get("/member/:memberId", (req, res, next) => {
  try {
    res.json({ loans: getMemberLoans(req.params.memberId) });
  } catch (error) {
    next(error);
  }
});

router.get("/active", (req, res, next) => {
  try {
    res.json({ loans: getActiveLoans(req.query.userId) });
  } catch (error) {
    next(error);
  }
});

router.patch("/:loanId/return", (req, res, next) => {
  try {
    const { actorId } = req.body;
    if (!actorId) return res.status(400).json({ error: "actorId is required" });
    res.json({ message: "Book returned successfully", loan: returnBook(req.params.loanId, actorId) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
