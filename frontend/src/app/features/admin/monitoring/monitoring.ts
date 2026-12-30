import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe, KeyValuePipe } from '@angular/common';
import { timer } from 'rxjs';
import { MonitoringService, MonitoringData, ServiceStatus } from '../../../core/services/monitoring.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-monitoring',
  standalone: true,
  imports: [DatePipe, KeyValuePipe, IconComponent, AdminShell],
  templateUrl: './monitoring.html',
  styleUrl: './monitoring.scss'
})
export class Monitoring implements OnInit {
  private monitoringService = inject(MonitoringService);
  private destroyRef = inject(DestroyRef);
  lang = inject(LanguageService);

  readonly data = signal<MonitoringData | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly lastRefresh = signal<Date>(new Date());

  ngOnInit(): void {
    this.load();
    timer(30_000, 30_000).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.load());
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.monitoringService.getData().subscribe({
      next: (data) => {
        this.data.set(data);
        this.loading.set(false);
        this.lastRefresh.set(new Date());
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  serviceIcon(s: ServiceStatus): string {
    return s.status === 'ok' ? 'check-circle' : 'alert';
  }

  serviceLabel(key: string): string {
    const labels: Record<string, string> = {
      database: 'Base de données',
      cache_default: 'Cache (défaut)',
      cache_security: 'Cache (sécurité)',
      cloudinary: 'Cloudinary',
    };
    return labels[key] ?? key;
  }

  countLabel(key: string): string {
    const labels: Record<string, string> = {
      projects: 'Projets',
      experiences: 'Expériences',
      skill_categories: 'Catégories',
      skills: 'Compétences',
      articles: 'Articles',
      messages: 'Messages',
      testimonials: 'Témoignages',
      audit_logs: 'Logs d\'audit',
    };
    return labels[key] ?? key;
  }

  countIcon(key: string): string {
    const icons: Record<string, string> = {
      projects: 'folder',
      experiences: 'briefcase',
      skill_categories: 'settings',
      skills: 'code',
      articles: 'edit',
      messages: 'mail',
      testimonials: 'quote',
      audit_logs: 'history',
    };
    return icons[key] ?? 'file';
  }

  actionClass(action: string): string {
    if (action === 'delete') return 'action-delete';
    if (action === 'create') return 'action-create';
    return 'action-update';
  }
}
