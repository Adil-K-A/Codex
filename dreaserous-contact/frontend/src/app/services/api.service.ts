import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Contact, ContactResponse } from '../models/contact.model';
import { Faq } from '../models/faq.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getFaqs(): Observable<Faq[]> {
    return this.http.get<Faq[]>('/api/faqs');
  }

  postContact(payload: Partial<Contact>): Observable<ContactResponse> {
    return this.http.post<ContactResponse>('/api/contacts', payload);
  }

  getContacts(): Observable<Contact[]> {
    return this.http.get<Contact[]>('/api/contacts');
  }
}
