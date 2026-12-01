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
    const { memberId, bookId } = req.body || {};
    if (typeof memberId !== "string" || !memberId.trim() ||
        typeof bookId !== "string" || !bookId.trim()) {
      return res.status(400).json({ error: "memberId and bookId are required as non-empty strings" });
    }
    const loan = borrowBook(memberId.trim(), bookId.trim());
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
    if (typeof req.query.userId !== "string" || !req.query.userId.trim()) {
      return res.status(400).json({ error: "userId query parameter is required" });
    }
    res.json({ loans: getActiveLoans(req.query.userId.trim()) });
  } catch (error) {
    next(error);
  }
});

router.patch("/:loanId/return", (req, res, next) => {
  try {
    const { actorId } = req.body || {};
    if (typeof actorId !== "string" || !actorId.trim()) {
      return res.status(400).json({ error: "actorId is required as a non-empty string" });
    }
    res.json({ message: "Book returned successfully", loan: returnBook(req.params.loanId, actorId.trim()) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
