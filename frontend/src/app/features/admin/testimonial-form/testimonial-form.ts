import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Testimonial, TestimonialService } from '../../../core/services/testimonial.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { LanguageService } from '../../../core/services/language.service';
import { ToastService } from '../../../core/services/toast.service';

interface TestimonialFormModel {
  author_name: string;
  author_role: string;
  company: string;
  content: string;
  linkedin_url: string;
  is_published: boolean;
  order: number;
}

const EMPTY_FORM: TestimonialFormModel = {
  author_name: '',
  author_role: '',
  company: '',
  content: '',
  linkedin_url: '',
  is_published: false,
  order: 0,
};

@Component({
  selector: 'app-testimonial-form',
  standalone: true,
  imports: [FormsModule, AdminShell, IconComponent],
  templateUrl: './testimonial-form.html',
  styleUrl: './testimonial-form.scss'
})
export class TestimonialForm implements OnInit {
  private api = inject(TestimonialService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  lang = inject(LanguageService);

  readonly saving = signal(false);
  readonly loading = signal(false);
  readonly isEditMode = signal(false);
  private editId: number | null = null;

  form: TestimonialFormModel = { ...EMPTY_FORM };
  avatarFile: File | null = null;
  readonly maxLength = 700;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.editId = +id;
      this.loadTestimonial(+id);
    }
  }

  private loadTestimonial(id: number): void {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (items) => {
        const item = items.find(t => t.id === id);
        if (item) {
          this.form = {
            author_name: item.author_name,
            author_role: item.author_role,
            company: item.company,
            content: item.content,
            linkedin_url: item.linkedin_url,
            is_published: item.is_published,
            order: item.order,
          };
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onAvatar(event: Event): void {
    this.avatarFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  submit(): void {
    if (this.saving() || !this.form.author_name.trim() || !this.form.content.trim()) return;

    const payload = new FormData();
    Object.entries(this.form).forEach(([key, value]) => payload.append(key, String(value)));
    if (this.avatarFile) payload.append('avatar', this.avatarFile);

    const request = this.editId ? this.api.update(this.editId, payload) : this.api.create(payload);
    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.toast.success(this.lang.t(this.editId ? 'tst.saved' : 'tst.created'));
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
