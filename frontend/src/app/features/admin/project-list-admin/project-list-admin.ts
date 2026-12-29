import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../projects/services/project';
import { ProjectList } from '../../../core/models/project.model';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { PagerComponent } from '../../../shared/components/pager/pager.component';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { LanguageService } from '../../../core/services/language.service';
import { byDate, byText, tableState } from '../../../core/utils/table-state';

type ProjectSort = 'updated_desc' | 'updated_asc' | 'title_asc' | 'title_desc' | 'status_asc';

@Component({
  selector: 'app-project-list-admin',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, IconComponent, AdminShell, PagerComponent],
  templateUrl: './project-list-admin.html',
  styleUrl: './project-list-admin.scss'
})
export class ProjectListAdmin implements OnInit {
  private projectService = inject(ProjectService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  lang = inject(LanguageService);

  readonly placeholderImage = 'assets/placeholders/project.svg';
  readonly projects = signal<ProjectList[]>([]);
  readonly loading = signal(false);

  readonly stats = {
    total: () => this.projects().length,
    active: () => this.projects().filter(p => p.status !== 'archived').length,
    archived: () => this.projects().filter(p => p.status === 'archived').length
  };

  readonly table = tableState<ProjectList, ProjectSort>(this.projects, {
    sort: 'updated_desc',
    searchIn: p => [p.title, p.description, p.technologies],
    compare: sort => ({
      updated_desc: byDate<ProjectList>(p => p.updated_at, -1),
      updated_asc: byDate<ProjectList>(p => p.updated_at, 1),
      title_asc: byText<ProjectList>(p => p.title, 1),
      title_desc: byText<ProjectList>(p => p.title, -1),
      status_asc: byText<ProjectList>(p => p.status, 1),
    })[sort],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.projectService.getProjects({ page_size: 100 }).subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error(this.lang.t('admin.messages.error'));
        this.loading.set(false);
      }
    });
  }

  archiveProject(project: ProjectList): void {
    this.confirmService.confirm({
      title: this.lang.t('admin.project.archive.title'),
      message: `${this.lang.t('admin.project.archive.message')} "${project.title}" ?`,
      confirmLabel: this.lang.t('admin.btn.archives'),
      danger: false
    }).subscribe(confirmed => {
      if (!confirmed) return;
      const payload = new FormData();
      payload.append('status', 'archived');
      this.projectService.partialUpdateProject(project.slug, payload).subscribe({
        next: () => {
          this.projects.update(list => list.map(p =>
            p.slug === project.slug ? { ...p, status: 'archived' as const } : p
          ));
          this.toastService.success(this.lang.t('admin.project.success.archived'));
        },
        error: () => this.toastService.error(this.lang.t('admin.project.error.archive'))
      });
    });
  }

  deleteProject(project: ProjectList): void {
    this.confirmService.confirm({
      title: this.lang.t('admin.project.delete.title'),
      message: `${this.lang.t('admin.project.delete.message')} "${project.title}" ?`,
      confirmLabel: this.lang.t('admin.action.delete'),
      danger: true
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.projectService.deleteProject(project.slug).subscribe({
        next: () => {
          this.projects.update(list => list.filter(p => p.slug !== project.slug));
          this.toastService.success(this.lang.t('admin.project.success.deleted'));
        },
        error: () => this.toastService.error(this.lang.t('admin.project.error.delete'))
      });
    });
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith(this.placeholderImage)) {
      img.src = this.placeholderImage;
    }
  }
}
