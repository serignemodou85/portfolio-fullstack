import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HomePayload } from '../models/home.model';

@Injectable({ providedIn: 'root' })
export class HomeService {
  private http = inject(HttpClient);
  private cache: { ts: number; data: HomePayload } | null = null;
  private readonly cacheTtlMs = 120_000;

  getHomePayload(): Observable<HomePayload> {
    if (this.cache && Date.now() - this.cache.ts < this.cacheTtlMs) {
      return of(this.cache.data);
    }
    return this.http.get<HomePayload>(`${environment.apiUrl}/home/`).pipe(
      tap(data => { this.cache = { ts: Date.now(), data }; })
    );
  }
}
