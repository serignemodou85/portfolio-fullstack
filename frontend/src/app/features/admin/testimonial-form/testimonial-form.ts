import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TestimonialService } from '../../../core/services/testimonial.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { LanguageService } from '../../../core/services/language.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-testimonial-form',
  standalone: true,
  imports: [FormsModule, AdminShell, IconComponent],
  templateUrl: './testimonial-form.html',
  styleUrl: './testimonial-form.scss'
})
export class TestimonialForm {
  private api = inject(TestimonialService);
  private router = inject(Router);
  private toast = inject(ToastService);
  lang = inject(LanguageService);

  readonly saving = signal(false);

  form = {
    author_name: '',
    author_role: '',
    company: '',
    content: '',
    linkedin_url: '',
    is_published: false,
    order: 0,
  };
  avatarFile: File | null = null;
  readonly maxLength = 700;

  onAvatar(event: Event): void {
    this.avatarFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  submit(): void {
    if (this.saving() || !this.form.author_name.trim() || !this.form.content.trim()) return;

    const payload = new FormData();
    Object.entries(this.form).forEach(([key, value]) => payload.append(key, String(value)));
    if (this.avatarFile) payload.append('avatar', this.avatarFile);

    this.saving.set(true);
    this.api.create(payload).subscribe({
      next: () => {
        this.toast.success(this.lang.t('tst.created'));
        this.router.navigate(['/admin/testimonials']);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error(this.lang.t('tst.error'));
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/admin/testimonials']);
  }
}
