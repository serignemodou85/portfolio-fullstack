import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ExperienceService } from '../../../core/services/experience.service';
import { ExperienceItem } from '../../../core/models/experience.model';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { LanguageService } from '../../../core/services/language.service';
import { ToastService } from '../../../core/services/toast.service';
import { apiErrorMessage } from '../../../core/utils/api-error';

const emptyForm = () => ({
  type: 'work' as ExperienceItem['type'],
  title: '',
  company: '',
  location: '',
  description: '',
  start_date: '',
  end_date: '',
  is_current: false,
  order: 0
});

@Component({
  selector: 'app-experience-form',
  standalone: true,
  imports: [FormsModule, AdminShell, IconComponent],
  templateUrl: './experience-form.html',
  styleUrl: './experience-form.scss'
})
export class ExperienceForm implements OnInit {
  private experienceService = inject(ExperienceService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastService = inject(ToastService);
  lang = inject(LanguageService);

  readonly saving = signal(false);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly isEditMode = signal(false);
  private editId: number | null = null;

  formData = emptyForm();
  companyLogo: File | null = null;
  certificateFile: File | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.editId = +id;
      this.loadExperience(+id);
    }
  }

  private loadExperience(id: number): void {
    this.loading.set(true);
    this.experienceService.getExperiences({ page_size: 100 }).subscribe({
      next: (items) => {
        const item = items.find(e => e.id === id);
        if (item) {
          this.formData = {
            type: item.type,
            title: item.title,
            company: item.company,
            location: item.location || '',
            description: item.description,
            start_date: item.start_date,
            end_date: item.end_date || '',
            is_current: item.is_current,
            order: item.order
          };
        }
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger l\'expérience.');
        this.loading.set(false);
      }
    });
  }

  onFileSelected(event: Event): void {
    this.companyLogo = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  onCertificateSelected(event: Event): void {
    this.certificateFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  onTypeChange(): void {
    if (this.formData.type === 'certification') {
      this.companyLogo = null;
    } else {
      this.certificateFile = null;
    }
  }

  submit(): void {
    const f = this.formData;
    if (!f.title || !f.company || !f.start_date || !f.description.trim()) {
      this.error.set('Titre, entreprise, date de début et description sont obligatoires.');
      return;
    }
    if (f.is_current) f.end_date = '';

    this.saving.set(true);
    this.error.set(null);
    const payload = new FormData();
    Object.entries(f).forEach(([key, value]) => {
      if (value !== null && value !== '') payload.append(key, String(value));
    });
    if (this.companyLogo) payload.append('company_logo', this.companyLogo);
    if (this.certificateFile) payload.append('certificate_file', this.certificateFile);

    const request$ = this.editId
      ? this.experienceService.updateExperience(this.editId, payload)
      : this.experienceService.createExperience(payload);

    request$.subscribe({
      next: () => {
        this.toastService.success(this.editId ? 'Expérience mise à jour.' : 'Expérience ajoutée.');
        this.router.navigate(['/admin/experiences']);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Erreur lors de la sauvegarde.'));
        this.saving.set(false);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/admin/experiences']);
  }
}
