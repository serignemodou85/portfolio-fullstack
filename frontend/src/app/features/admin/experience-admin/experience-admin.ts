import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ExperienceService } from '../../../core/services/experience.service';
import { ExperienceItem } from '../../../core/models/experience.model';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { PagerComponent } from '../../../shared/components/pager/pager.component';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { LanguageService } from '../../../core/services/language.service';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { byDate, byText, tableState } from '../../../core/utils/table-state';

type SortKey = 'start_date_desc' | 'start_date_asc' | 'title_asc' | 'title_desc' | 'order_asc';

@Component({
  selector: 'app-experience-admin',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, IconComponent, AdminShell, PagerComponent],
  templateUrl: './experience-admin.html',
  styleUrl: './experience-admin.scss'
})
export class ExperienceAdmin implements OnInit {
  private experienceService = inject(ExperienceService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  lang = inject(LanguageService);

  readonly experiences = signal<ExperienceItem[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly stats = {
    total: computed(() => this.experiences().length),
    active: computed(() => this.experiences().filter(e => !e.is_archived).length),
    archived: computed(() => this.experiences().filter(e => e.is_archived).length),
  };

  readonly table = tableState<ExperienceItem, SortKey>(this.experiences, {
    sort: 'start_date_desc',
    searchIn: e => [e.title, e.company, e.location, e.description],
    compare: sort => ({
      start_date_desc: byDate<ExperienceItem>(e => e.start_date, -1),
      start_date_asc: byDate<ExperienceItem>(e => e.start_date, 1),
      title_asc: byText<ExperienceItem>(e => e.title, 1),
      title_desc: byText<ExperienceItem>(e => e.title, -1),
      order_asc: (a: ExperienceItem, b: ExperienceItem) => (a.order ?? 0) - (b.order ?? 0),
    })[sort],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.experienceService.getExperiences({ page_size: 100 }).subscribe({
      next: (items) => {
        this.experiences.set(items);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Impossible de charger les expériences.'));
        this.loading.set(false);
      }
    });
  }

  archiveExperience(exp: ExperienceItem): void {
    this.confirmService.confirm({
      title: exp.is_archived ? 'Restaurer l\'expérience' : 'Archiver l\'expérience',
      message: exp.is_archived
        ? `Restaurer "${exp.title}" ?`
        : `Archiver "${exp.title}" ? Elle ne sera plus visible publiquement.`,
      confirmLabel: exp.is_archived ? 'Restaurer' : 'Archiver'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      const req$ = exp.is_archived
        ? this.experienceService.restoreExperience(exp.id)
        : this.experienceService.archiveExperience(exp.id);
      req$.subscribe({
        next: () => {
          this.toastService.success(exp.is_archived ? 'Expérience restaurée.' : 'Expérience archivée.');
          this.load();
        },
        error: (err) => this.toastService.error(apiErrorMessage(err, 'Erreur lors de l\'opération.'))
      });
    });
  }

  deleteExperience(exp: ExperienceItem): void {
    this.confirmService.confirm({
      title: 'Supprimer l\'expérience',
      message: `Supprimer "${exp.title}" ? Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      danger: true
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.experienceService.deleteExperience(exp.id).subscribe({
        next: () => {
          this.toastService.success('Expérience supprimée.');
          this.experiences.update(list => list.filter(e => e.id !== exp.id));
        },
        error: (err) => this.toastService.error(apiErrorMessage(err, 'Erreur lors de la suppression.'))
      });
    });
  }
}
