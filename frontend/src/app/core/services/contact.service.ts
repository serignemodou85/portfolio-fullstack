import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ContactCreatePayload, ContactCreateResponse, ContactMessage } from '../models/contact.model';
import { PaginatedResponse } from '../models/paginated-response.model';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/contact`;

  sendMessage(payload: ContactCreatePayload): Observable<ContactCreateResponse> {
    return this.http.post<ContactCreateResponse>(`${this.apiUrl}/`, payload);
  }

  getMessages(options?: { page?: number; page_size?: number; status?: string }): Observable<ContactMessage[]> {
    let params = new HttpParams();
    if (options?.page) {
      params = params.set('page', String(options.page));
    }
    if (options?.page_size) {
      params = params.set('page_size', String(options.page_size));
    }
    if (options?.status) {
      params = params.set('status', options.status);
    }
    return this.http
      .get<ContactMessage[] | PaginatedResponse<ContactMessage>>(`${this.apiUrl}/`, { params })
      .pipe(map((res) => (Array.isArray(res) ? res : (res.results ?? []))));
  }

  markRead(id: number): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.apiUrl}/${id}/mark_read/`, {});
  }

  archive(id: number): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.apiUrl}/${id}/archive/`, {});
  }

  restore(id: number): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.apiUrl}/${id}/restore/`, {});
  }

  reply(id: number, replyMessage: string): Observable<{ status: string; detail: string }> {
    return this.http.post<{ status: string; detail: string }>(`${this.apiUrl}/${id}/reply/`, {
      reply_message: replyMessage
    });
  }

  deleteMessage(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}/`);
  }
}
