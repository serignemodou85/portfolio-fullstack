import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ServiceStatus {
  status: 'ok' | 'error';
  latency_ms?: number;
  detail?: string;
}

export interface MonitoringData {
  server: {
    uptime: string;
    started_at: string;
    python: string;
    django: string;
    platform: string;
    debug: boolean;
  };
  services: {
    database: ServiceStatus;
    cache_default: ServiceStatus;
    cache_security: ServiceStatus;
    cloudinary: ServiceStatus;
  };
  counts: Record<string, number>;
  recent_activity: {
    id: number;
    action: string;
    target: string;
    user: string;
    timestamp: string;
  }[];
}

@Injectable({ providedIn: 'root' })
export class MonitoringService {
  private http = inject(HttpClient);

  getData(): Observable<MonitoringData> {
    return this.http.get<MonitoringData>(`${environment.apiUrl}/monitoring/`);
  }
}
