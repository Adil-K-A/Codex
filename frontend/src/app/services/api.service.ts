import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getFaqs(): Observable<any> {
    return this.http.get('/api/faqs').pipe(
      catchError(this.handleError)
    );
  }

  postContact(payload: any): Observable<any> {
    return this.http.post('/api/contacts', payload).pipe(
      catchError(this.handleError)
    );
  }

  getContacts(): Observable<any> {
    return this.http.get('/api/contacts').pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let message: string;
    if (error.status === 0) {
      message = 'Unable to reach the server. Please check your connection.';
    } else if (error.error?.error) {
      message = error.error.error;
    } else {
      message = `Server error (${error.status}): ${error.statusText}`;
    }
    console.error('ApiService error:', message, error);
    return throwError(() => new Error(message));
  }
}
