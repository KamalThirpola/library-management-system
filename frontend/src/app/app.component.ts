import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { HttpErrorResponse } from "@angular/common/http";
import { LibraryApiService, Book, Loan, MockUser } from "./library-api.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="page">
      <header class="hero">
        <div>
          <p class="eyebrow">NEIGHBOURHOOD LIBRARY</p>
          <h1>Library Management</h1>
          <p class="subtitle">Find a book, borrow it, and keep track of your loans.</p>
        </div>
        <div class="user-picker">
          <label for="mock-user">Current mock user</label>
          <select id="mock-user" [ngModel]="selectedUserId" (ngModelChange)="onUserChange($event)">
            <option *ngFor="let user of users" [value]="user.id">{{ user.name }} — {{ user.role }}</option>
          </select>
        </div>
      </header>

      <div class="notice success" *ngIf="message">{{ message }}</div>
      <div class="notice error" *ngIf="error">{{ error }}</div>

      <section class="panel">
        <div class="section-head">
          <div>
            <p class="eyebrow">CATALOGUE</p>
            <h2>Browse books</h2>
            <p class="muted">Search by book title or author.</p>
          </div>
          <form class="search" (ngSubmit)="searchBooks()">
            <input name="search" [(ngModel)]="searchTerm" placeholder="Search title or author" aria-label="Search title or author">
            <button type="submit" class="button secondary">Search</button>
          </form>
        </div>

        <div class="book-grid" *ngIf="books.length; else emptyBooks">
          <article class="book-card" *ngFor="let book of books">
            <div class="book-mark">BOOK</div>
            <h3>{{ book.title }}</h3>
            <p class="muted">{{ book.author }}</p>
            <div class="availability">
              <span>{{ book.availableCopies }} of {{ book.totalCopies }} available</span>
              <span class="stock" [class.out]="book.availableCopies === 0">
                {{ book.availableCopies > 0 ? 'Available' : 'Unavailable' }}
              </span>
            </div>
            <button class="button" type="button"
              [disabled]="!selectedUser || selectedUser.role !== 'member' || book.availableCopies < 1"
              (click)="borrow(book)">
              {{ book.availableCopies > 0 ? 'Borrow book' : 'No copies available' }}
            </button>
          </article>
        </div>
        <ng-template #emptyBooks><p class="empty">No books match your search.</p></ng-template>
      </section>

      <section class="panel" *ngIf="selectedUser?.role === 'member'">
        <div class="section-head">
          <div>
            <p class="eyebrow">MEMBER AREA</p>
            <h2>My borrowed books</h2>
            <p class="muted">You can have up to three active loans. Books are due 14 days after borrowing.</p>
          </div>
          <span class="count">{{ loans.length }} active loans</span>
        </div>
        <div class="table-wrap" *ngIf="loans.length; else noLoans">
          <table>
            <thead><tr><th>Book</th><th>Borrowed</th><th>Due date</th><th>Status</th><th></th></tr></thead>
            <tbody>
              <tr *ngFor="let loan of loans">
                <td><strong>{{ loan.book?.title || loan.bookId }}</strong><small>{{ loan.book?.author }}</small></td>
                <td>{{ loan.borrowedAt | date:'mediumDate' }}</td>
                <td>{{ loan.dueDate | date:'mediumDate' }}</td>
                <td><span class="status" [class.overdue]="loan.overdue">{{ loan.overdue ? 'Overdue' : 'On time' }}</span></td>
                <td><button class="button small secondary" type="button" (click)="returnBook(loan)">Return</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #noLoans><p class="empty">You have no active loans.</p></ng-template>
      </section>

      <section class="panel" *ngIf="selectedUser?.role === 'librarian'">
        <div class="section-head">
          <div>
            <p class="eyebrow">LIBRARIAN AREA</p>
            <h2>All active loans</h2>
            <p class="muted">Review current borrowers and mark books as returned.</p>
          </div>
          <span class="count">{{ loans.length }} active loans</span>
        </div>
        <div class="table-wrap" *ngIf="loans.length; else noActiveLoans">
          <table>
            <thead><tr><th>Member</th><th>Book</th><th>Due date</th><th>Status</th><th></th></tr></thead>
            <tbody>
              <tr *ngFor="let loan of loans">
                <td>{{ loan.member?.name || loan.memberId }}</td>
                <td><strong>{{ loan.book?.title || loan.bookId }}</strong></td>
                <td>{{ loan.dueDate | date:'mediumDate' }}</td>
                <td><span class="status" [class.overdue]="loan.overdue">{{ loan.overdue ? 'Overdue' : 'On time' }}</span></td>
                <td><button class="button small secondary" type="button" (click)="returnBook(loan)">Mark returned</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #noActiveLoans><p class="empty">There are no active loans.</p></ng-template>
      </section>

      <footer>Library Management System · Mock users only · Data resets when the backend restarts</footer>
    </main>
  `
})
export class AppComponent implements OnInit {
  private readonly api = inject(LibraryApiService);

  users: MockUser[] = [];
  books: Book[] = [];
  loans: Loan[] = [];
  selectedUserId = "";
  searchTerm = "";
  message = "";
  error = "";

  get selectedUser(): MockUser | undefined {
    return this.users.find((user) => user.id === this.selectedUserId);
  }

  ngOnInit(): void {
    this.api.getUsers().subscribe({
      next: ({ users }) => {
        this.users = users;
        this.selectedUserId = users.find((user) => user.role === "member")?.id ?? users[0]?.id ?? "";
        this.loadBooks();
        this.loadLoans();
      },
      error: (error: HttpErrorResponse) => this.showError(error)
    });
  }

  onUserChange(userId: string): void {
    this.selectedUserId = userId;
    this.message = "";
    this.error = "";
    this.loadLoans();
  }

  searchBooks(): void {
    this.loadBooks();
  }

  borrow(book: Book): void {
    const user = this.selectedUser;
    if (!user || user.role !== "member") return;

    this.api.borrowBook(user.id, book.id).subscribe({
      next: ({ message }) => {
        this.message = message;
        this.error = "";
        this.loadBooks();
        this.loadLoans();
      },
      error: (error: HttpErrorResponse) => this.showError(error)
    });
  }

  returnBook(loan: Loan): void {
    const user = this.selectedUser;
    if (!user) return;

    this.api.returnLoan(loan.id, user.id).subscribe({
      next: ({ message }) => {
        this.message = message;
        this.error = "";
        this.loadBooks();
        this.loadLoans();
      },
      error: (error: HttpErrorResponse) => this.showError(error)
    });
  }

  private loadBooks(): void {
    this.api.getBooks(this.searchTerm).subscribe({
      next: ({ books }) => this.books = books,
      error: (error: HttpErrorResponse) => this.showError(error)
    });
  }

  private loadLoans(): void {
    const user = this.selectedUser;
    if (!user) {
      this.loans = [];
      return;
    }

    const request = user.role === "librarian"
      ? this.api.getActiveLoans(user.id)
      : this.api.getMemberLoans(user.id);

    request.subscribe({
      next: ({ loans }) => this.loans = loans,
      error: (error: HttpErrorResponse) => this.showError(error)
    });
  }

  private showError(error: HttpErrorResponse): void {
    this.error = error.error?.error || error.message || "Something went wrong.";
    this.message = "";
  }
}
