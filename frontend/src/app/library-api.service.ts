import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

export interface Book {
  id: string;
  title: string;
  author: string;
  totalCopies: number;
  availableCopies: number;
}

export interface MockUser {
  id: string;
  name: string;
  role: "member" | "librarian";
}

export interface Loan {
  id: string;
  memberId: string;
  bookId: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt: string | null;
  overdue: boolean;
  book: { id: string; title: string; author: string } | null;
  member: { id: string; name: string } | null;
}

@Injectable({ providedIn: "root" })
export class LibraryApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = "http://localhost:5000/api";

  getBooks(search = ""): Observable<{ books: Book[] }> {
    let params = new HttpParams();
    if (search.trim()) params = params.set("search", search.trim());
    return this.http.get<{ books: Book[] }>(`${this.baseUrl}/books`, { params });
  }

  getUsers(): Observable<{ users: MockUser[] }> {
    return this.http.get<{ users: MockUser[] }>(`${this.baseUrl}/users`);
  }

  borrowBook(memberId: string, bookId: string): Observable<{ message: string; loan: Loan }> {
    return this.http.post<{ message: string; loan: Loan }>(`${this.baseUrl}/loans`, {
      memberId,
      bookId
    });
  }

  getMemberLoans(memberId: string): Observable<{ loans: Loan[] }> {
    return this.http.get<{ loans: Loan[] }>(`${this.baseUrl}/loans/member/${encodeURIComponent(memberId)}`);
  }

  getActiveLoans(userId: string): Observable<{ loans: Loan[] }> {
    const params = new HttpParams().set("userId", userId);
    return this.http.get<{ loans: Loan[] }>(`${this.baseUrl}/loans/active`, { params });
  }

  returnLoan(loanId: string, actorId: string): Observable<{ message: string; loan: Loan }> {
    return this.http.patch<{ message: string; loan: Loan }>(
      `${this.baseUrl}/loans/${encodeURIComponent(loanId)}/return`,
      { actorId }
    );
  }
}
