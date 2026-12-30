import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PaginatedResponse } from '../models/paginated-response.model';
import { Testimonial } from '../models/testimonial.model';

export type { Testimonial };

@Injectable({ providedIn: 'root' })
export class TestimonialService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/testimonials/`;

  list(): Observable<Testimonial[]> {
    return this.http
      .get<Testimonial[] | PaginatedResponse<Testimonial>>(this.url, { params: { page_size: 100 } })
      .pipe(map(res => (Array.isArray(res) ? res : res.results)));
  }

  create(payload: FormData): Observable<Testimonial> {
    return this.http.post<Testimonial>(this.url, payload);
  }

  update(id: number, payload: FormData | Partial<Testimonial>): Observable<Testimonial> {
    return this.http.patch<Testimonial>(`${this.url}${id}/`, payload);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }

  archive(id: number): Observable<Testimonial> {
    return this.http.post<Testimonial>(`${this.url}${id}/archive/`, {});
  }

  restore(id: number): Observable<Testimonial> {
    return this.http.post<Testimonial>(`${this.url}${id}/restore/`, {});
  }
}
