const { books, users, loans } = require("../data/store");
const { getAvailableCopies } = require("./bookService");

const LOAN_PERIOD_DAYS = 14;
const MAX_ACTIVE_LOANS = 3;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function requireMember(userId) {
  const user = users.find((item) => item.id === userId);
  if (!user) throw new HttpError(404, "User not found");
  if (user.role !== "member") throw new HttpError(403, "Only members can borrow books");
  return user;
}

function loanView(loan) {
  const book = books.find((item) => item.id === loan.bookId);
  const member = users.find((item) => item.id === loan.memberId);
  const dueDate = new Date(loan.dueDate);
  return {
    ...loan,
    book: book ? { id: book.id, title: book.title, author: book.author } : null,
    member: member ? { id: member.id, name: member.name } : null,
    overdue: !loan.returnedAt && dueDate.getTime() < Date.now()
  };
}

function borrowBook(memberId, bookId) {
  requireMember(memberId);
  const book = books.find((item) => item.id === bookId);
  if (!book) throw new HttpError(404, "Book not found");

  const activeForMember = loans.filter((loan) => loan.memberId === memberId && !loan.returnedAt);
  if (activeForMember.length >= MAX_ACTIVE_LOANS) {
    throw new HttpError(400, "A member can have at most 3 active loans");
  }
  if (getAvailableCopies(bookId) <= 0) {
    throw new HttpError(409, "This book is no longer available");
  }

  const borrowedAt = new Date();
  const dueDate = new Date(borrowedAt);
  dueDate.setDate(dueDate.getDate() + LOAN_PERIOD_DAYS);
  const loan = {
    id: `L${String(loans.length + 1).padStart(4, "0")}`,
    memberId,
    bookId,
    borrowedAt: borrowedAt.toISOString(),
    dueDate: dueDate.toISOString(),
    returnedAt: null
  };
  loans.push(loan);
  return loanView(loan);
}

function returnBook(loanId, actorId) {
  const actor = users.find((item) => item.id === actorId);
  if (!actor) throw new HttpError(404, "User not found");
  if (!["member", "librarian"].includes(actor.role)) throw new HttpError(403, "Not allowed");

  const loan = loans.find((item) => item.id === loanId);
  if (!loan) throw new HttpError(404, "Loan not found");
  if (loan.returnedAt) throw new HttpError(400, "This loan has already been returned");
  if (actor.role === "member" && loan.memberId !== actor.id) {
    throw new HttpError(403, "Members can only return their own books");
  }

  loan.returnedAt = new Date().toISOString();
  return loanView(loan);
}

function getMemberLoans(memberId) {
  requireMember(memberId);
  return loans.filter((loan) => loan.memberId === memberId && !loan.returnedAt).map(loanView);
}

function getActiveLoans(actorId) {
  const actor = users.find((item) => item.id === actorId);
  if (!actor) throw new HttpError(404, "User not found");
  if (actor.role !== "librarian") throw new HttpError(403, "Librarian access required");
  return loans.filter((loan) => !loan.returnedAt).map(loanView);
}

module.exports = { borrowBook, returnBook, getMemberLoans, getActiveLoans, HttpError };
