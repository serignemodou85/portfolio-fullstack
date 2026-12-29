import { Component, OnInit, computed, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PagerComponent } from '../../../shared/components/pager/pager.component';
import { EditModalComponent } from '../../../shared/components/edit-modal/edit-modal.component';
import { Testimonial, TestimonialService } from '../../../core/services/testimonial.service';
import { LanguageService } from '../../../core/services/language.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { byText, tableState } from '../../../core/utils/table-state';

type TstSort = 'name_asc' | 'name_desc' | 'order_asc' | 'company_asc';

@Component({
  selector: 'app-testimonials-admin',
  standalone: true,
  imports: [AdminShell, IconComponent, FormsModule, PagerComponent, RouterLink, EditModalComponent],
  templateUrl: './testimonials-admin.html',
  styleUrl: './testimonials-admin.scss'
})
export class TestimonialsAdmin implements OnInit {
  private api = inject(TestimonialService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  lang = inject(LanguageService);

  readonly items = signal<Testimonial[]>([]);
  readonly loading = signal(true);

  readonly stats = {
    total: computed(() => this.items().length),
    published: computed(() => this.items().filter(t => t.is_published).length),
    archived: computed(() => this.items().filter(t => t.is_archived).length),
  };

  readonly table = tableState<Testimonial, TstSort>(this.items, {
    sort: 'order_asc',
    searchIn: t => [t.author_name, t.author_role, t.company, t.content],
    compare: sort => ({
      name_asc: byText<Testimonial>(t => t.author_name, 1),
      name_desc: byText<Testimonial>(t => t.author_name, -1),
      order_asc: (a: Testimonial, b: Testimonial) => a.order - b.order,
      company_asc: byText<Testimonial>(t => t.company, 1),
    })[sort],
  });

  // ── Modal d'édition ──
  readonly editModalOpen = signal(false);
  readonly editSaving = signal(false);
  private editId: number | null = null;
  editForm = this.emptyForm();
  editAvatar: File | null = null;
  readonly maxLength = 700;

  ngOnInit(): void {
    this.load();
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      if (event instanceof NavigationEnd && event.urlAfterRedirects === '/admin/testimonials') {
        this.load();
      }
    });
  }

  load(): void {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (items) => {
        this.items.set(items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openEdit(item: Testimonial): void {
    this.editId = item.id;
    this.editForm = {
      author_name: item.author_name,
      author_role: item.author_role,
      company: item.company,
      content: item.content,
      linkedin_url: item.linkedin_url,
      is_published: item.is_published,
      order: item.order,
    };
    this.editAvatar = null;
    this.editModalOpen.set(true);
  }

  closeEdit(): void {
    this.editModalOpen.set(false);
    this.editId = null;
  }

  onEditAvatar(event: Event): void {
    this.editAvatar = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  submitEdit(): void {
    if (this.editSaving() || !this.editForm.author_name.trim() || !this.editForm.content.trim()) return;

    const payload = new FormData();
    Object.entries(this.editForm).forEach(([key, value]) => payload.append(key, String(value)));
    if (this.editAvatar) payload.append('avatar', this.editAvatar);

    this.editSaving.set(true);
    this.api.update(this.editId!, payload).subscribe({
      next: () => {
        this.toast.success(this.lang.t('tst.saved'));
        this.editSaving.set(false);
        this.closeEdit();
        this.load();
      },
      error: () => {
        this.editSaving.set(false);
        this.toast.error(this.lang.t('tst.error'));
      },
    });
  }

  togglePublished(item: Testimonial): void {
    this.api.update(item.id, { is_published: !item.is_published }).subscribe({
      next: (updated) => this.items.update(list => list.map(t => (t.id === updated.id ? updated : t))),
      error: () => this.toast.error(this.lang.t('tst.error')),
    });
  }

  archiveItem(item: Testimonial): void {
    const restoring = item.is_archived;
    this.confirm.confirm({
      title: restoring ? 'Restaurer le témoignage' : 'Archiver le témoignage',
      message: restoring
        ? `Restaurer le témoignage de « ${item.author_name} » ?`
        : `Archiver le témoignage de « ${item.author_name} » ?`,
      confirmLabel: restoring ? 'Restaurer' : 'Archiver'
    }).subscribe(ok => {
      if (!ok) return;
      const req$ = restoring ? this.api.restore(item.id) : this.api.archive(item.id);
      req$.subscribe({
        next: () => { this.toast.success(restoring ? 'Témoignage restauré.' : 'Témoignage archivé.'); this.load(); },
        error: () => this.toast.error(this.lang.t('tst.error')),
      });
    });
  }

  remove(item: Testimonial): void {
    this.confirm
      .confirm({ message: `${this.lang.t('tst.confirm_delete')} « ${item.author_name} » ?`, danger: true })
      .subscribe(ok => {
        if (!ok) return;
        this.api.remove(item.id).subscribe({
          next: () => this.items.update(list => list.filter(t => t.id !== item.id)),
          error: () => this.toast.error(this.lang.t('tst.error')),
        });
      });
  }

  initials(name: string): string {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  private emptyForm() {
    return {
      author_name: '',
      author_role: '',
      company: '',
      content: '',
      linkedin_url: '',
      is_published: false,
      order: 0,
    };
  }
}
