import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GithubRepo } from '../models/home.model';

@Injectable({ providedIn: 'root' })
export class GithubService {
  private http = inject(HttpClient);

  getRepos(): Observable<{ username: string; repos: GithubRepo[] }> {
    return this.http.get<{ username: string; repos: GithubRepo[] }>(`${environment.apiUrl}/github/repos/`);
  }
}
