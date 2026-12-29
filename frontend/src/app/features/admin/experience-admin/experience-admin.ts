import { Component, OnInit, computed, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { ExperienceService } from '../../../core/services/experience.service';
import { ExperienceItem } from '../../../core/models/experience.model';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { PagerComponent } from '../../../shared/components/pager/pager.component';
import { EditModalComponent } from '../../../shared/components/edit-modal/edit-modal.component';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { LanguageService } from '../../../core/services/language.service';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { byDate, byText, tableState } from '../../../core/utils/table-state';

type SortKey = 'start_date_desc' | 'start_date_asc' | 'title_asc' | 'title_desc' | 'order_asc';

@Component({
  selector: 'app-experience-admin',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, IconComponent, AdminShell, PagerComponent, EditModalComponent],
  templateUrl: './experience-admin.html',
  styleUrl: './experience-admin.scss'
})
export class ExperienceAdmin implements OnInit {
  private experienceService = inject(ExperienceService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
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

  // ── Modal d'édition ──
  readonly editModalOpen = signal(false);
  readonly editSaving = signal(false);
  private editId: number | null = null;
  editForm = this.emptyForm();
  editLogo: File | null = null;
  editCertificate: File | null = null;

  ngOnInit(): void {
    this.load();
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      if (event instanceof NavigationEnd && event.urlAfterRedirects === '/admin/experiences') {
        this.load();
      }
    });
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

  openEdit(exp: ExperienceItem): void {
    this.editId = exp.id;
    this.editForm = {
      type: exp.type,
      title: exp.title,
      company: exp.company,
      location: exp.location || '',
      description: exp.description,
      start_date: exp.start_date,
      end_date: exp.end_date || '',
      is_current: exp.is_current,
      order: exp.order
    };
    this.editLogo = null;
    this.editCertificate = null;
    this.error.set(null);
    this.editModalOpen.set(true);
  }

  closeEdit(): void {
    this.editModalOpen.set(false);
    this.editId = null;
  }

  onEditFileSelected(event: Event): void {
    this.editLogo = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  onEditCertificateSelected(event: Event): void {
    this.editCertificate = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  submitEdit(): void {
    const f = this.editForm;
    if (!f.title || !f.company || !f.start_date || !f.description.trim()) {
      this.error.set('Titre, entreprise, date de début et description sont obligatoires.');
      return;
    }
    if (f.is_current) f.end_date = '';

    this.editSaving.set(true);
    this.error.set(null);
    const payload = new FormData();
    Object.entries(f).forEach(([key, value]) => {
      if (value !== null && value !== '') payload.append(key, String(value));
    });
    if (this.editLogo) payload.append('company_logo', this.editLogo);
    if (this.editCertificate) payload.append('certificate_file', this.editCertificate);

    this.experienceService.updateExperience(this.editId!, payload).subscribe({
      next: () => {
        this.toastService.success('Expérience mise à jour.');
        this.editSaving.set(false);
        this.closeEdit();
        this.load();
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Erreur lors de la sauvegarde.'));
        this.editSaving.set(false);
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

  private emptyForm() {
    return {
      type: 'work' as ExperienceItem['type'],
      title: '',
      company: '',
      location: '',
      description: '',
      start_date: '',
      end_date: '',
      is_current: false,
      order: 0
    };
  }
}
