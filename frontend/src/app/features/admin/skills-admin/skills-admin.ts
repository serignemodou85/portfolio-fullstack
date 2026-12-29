import { Component, OnInit, inject, signal, computed, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { SkillService } from '../../../core/services/skill.service';
import { SkillCategory, SkillItem } from '../../../core/models/skill.model';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ICON_SUGGESTIONS, resolveIconFromKeyword } from '../../../shared/utils/icon-keyword';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { PagerComponent } from '../../../shared/components/pager/pager.component';
import { EditModalComponent } from '../../../shared/components/edit-modal/edit-modal.component';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { LanguageService } from '../../../core/services/language.service';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { byText, tableState } from '../../../core/utils/table-state';

type CategorySort = 'name_asc' | 'name_desc' | 'order_asc';
type SkillSort = 'name_asc' | 'name_desc' | 'order_asc' | 'proficiency_desc';

const byOrder = (a: { order?: number }, b: { order?: number }) => (a.order ?? 0) - (b.order ?? 0);

@Component({
  selector: 'app-skills-admin',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent, AdminShell, PagerComponent, EditModalComponent],
  templateUrl: './skills-admin.html',
  styleUrl: './skills-admin.scss'
})
export class SkillsAdmin implements OnInit {
  private skillService = inject(SkillService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  lang = inject(LanguageService);

  readonly iconSuggestions = ICON_SUGGESTIONS;
  readonly levels = [1, 2, 3, 4] as const;
  readonly categories = signal<SkillCategory[]>([]);
  readonly skills = signal<SkillItem[]>([]);
  readonly error = signal<string | null>(null);

  readonly stats = computed(() => {
    const cats = this.categories();
    const sk = this.skills();
    return {
      totalCat: cats.length,
      activeCat: cats.filter(c => !c.is_archived).length,
      archivedCat: cats.filter(c => c.is_archived).length,
      totalSkill: sk.length,
      activeSkill: sk.filter(s => !s.is_archived).length,
      archivedSkill: sk.filter(s => s.is_archived).length,
    };
  });

  readonly categoryTable = tableState<SkillCategory, CategorySort>(this.categories, {
    sort: 'order_asc',
    searchIn: c => [c.name, c.icon],
    compare: sort => ({
      order_asc: byOrder,
      name_asc: byText<SkillCategory>(c => c.name, 1),
      name_desc: byText<SkillCategory>(c => c.name, -1),
    })[sort],
  });

  readonly skillTable = tableState<SkillItem, SkillSort>(this.skills, {
    sort: 'order_asc',
    searchIn: s => [s.name, s.icon, s.category_name],
    compare: sort => ({
      order_asc: byOrder,
      name_asc: byText<SkillItem>(s => s.name, 1),
      name_desc: byText<SkillItem>(s => s.name, -1),
      proficiency_desc: (a: SkillItem, b: SkillItem) => (b.proficiency ?? 0) - (a.proficiency ?? 0),
    })[sort],
  });

  // ── Modal édition catégorie ──
  readonly editCatModalOpen = signal(false);
  private editCatId: number | null = null;
  editCatForm = { name: '', icon: '', order: 0 };

  // ── Modal édition compétence ──
  readonly editSkillModalOpen = signal(false);
  private editSkillId: number | null = null;
  editSkillForm = this.emptySkillForm();

  ngOnInit(): void {
    this.loadAll();
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      if (event instanceof NavigationEnd && event.urlAfterRedirects === '/admin/skills') {
        this.loadAll();
      }
    });
  }

  loadAll(): void {
    this.skillService.getCategories({ page_size: 100 }).subscribe({
      next: (items) => this.categories.set(items),
      error: () => this.error.set('Erreur de chargement des catégories.')
    });
    this.skillService.getSkills({ page_size: 100 }).subscribe({
      next: (items) => this.skills.set(items),
      error: () => this.error.set('Erreur de chargement des compétences.')
    });
  }

  iconPreview(value?: string, fallback?: string): string {
    return resolveIconFromKeyword(value || fallback || '');
  }

  // ── Catégorie : modal ──

  openEditCat(cat: SkillCategory): void {
    this.editCatId = cat.id!;
    this.editCatForm = { name: cat.name, icon: cat.icon || '', order: cat.order };
    this.editCatModalOpen.set(true);
  }

  closeEditCat(): void {
    this.editCatModalOpen.set(false);
    this.editCatId = null;
  }

  onCatIconInput(): void {
    if (!this.editCatForm.icon.trim()) {
      this.editCatForm.icon = resolveIconFromKeyword(this.editCatForm.name);
    }
  }

  normalizeCatIcon(): void {
    this.editCatForm.icon = resolveIconFromKeyword(this.editCatForm.icon || this.editCatForm.name);
  }

  submitEditCat(): void {
    if (!this.editCatForm.icon.trim()) {
      this.editCatForm.icon = resolveIconFromKeyword(this.editCatForm.name);
    }
    this.skillService.updateCategory(this.editCatId!, { ...this.editCatForm }).subscribe({
      next: () => {
        this.toastService.success('Catégorie mise à jour.');
        this.closeEditCat();
        this.loadAll();
      },
      error: (err) => this.error.set(apiErrorMessage(err, 'Erreur lors de la sauvegarde.'))
    });
  }

  // ── Compétence : modal ──

  openEditSkill(skill: SkillItem): void {
    this.editSkillId = skill.id;
    this.editSkillForm = {
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
      percentage: skill.percentage,
      icon: skill.icon || '',
      years_of_experience: Number(skill.years_of_experience),
      order: skill.order,
    };
    this.editSkillModalOpen.set(true);
  }

  closeEditSkill(): void {
    this.editSkillModalOpen.set(false);
    this.editSkillId = null;
  }

  submitEditSkill(): void {
    if (!this.editSkillForm.category) {
      this.error.set('Sélectionnez une catégorie.');
      return;
    }
    this.skillService.updateSkill(this.editSkillId!, { ...this.editSkillForm } as Partial<SkillItem>).subscribe({
      next: () => {
        this.toastService.success('Compétence mise à jour.');
        this.closeEditSkill();
        this.loadAll();
      },
      error: (err) => this.error.set(apiErrorMessage(err, 'Erreur lors de la sauvegarde.'))
    });
  }

  // ── Actions ──

  archiveCategory(cat: SkillCategory): void {
    if (!cat.id) return;
    const restoring = cat.is_archived;
    this.confirmService.confirm({
      title: restoring ? 'Restaurer la catégorie' : 'Archiver la catégorie',
      message: restoring ? `Restaurer "${cat.name}" ?` : `Archiver "${cat.name}" ?`,
      confirmLabel: restoring ? 'Restaurer' : 'Archiver'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      const req$ = restoring
        ? this.skillService.restoreCategory(cat.id!)
        : this.skillService.archiveCategory(cat.id!);
      req$.subscribe({
        next: () => { this.toastService.success(restoring ? 'Catégorie restaurée.' : 'Catégorie archivée.'); this.loadAll(); },
        error: () => this.toastService.error('Erreur lors de l\'opération.')
      });
    });
  }

  deleteCategory(cat: SkillCategory): void {
    if (!cat.id) return;
    this.confirmService.confirm({
      title: 'Supprimer la catégorie',
      message: `Supprimer "${cat.name}" ? Les compétences associées seront aussi supprimées.`,
      confirmLabel: 'Supprimer'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.skillService.deleteCategory(cat.id!).subscribe({
        next: () => { this.toastService.success('Catégorie supprimée.'); this.loadAll(); },
        error: () => this.toastService.error('Erreur lors de la suppression de la catégorie.')
      });
    });
  }

  archiveSkill(skill: SkillItem): void {
    const restoring = skill.is_archived;
    this.confirmService.confirm({
      title: restoring ? 'Restaurer la compétence' : 'Archiver la compétence',
      message: restoring ? `Restaurer "${skill.name}" ?` : `Archiver "${skill.name}" ?`,
      confirmLabel: restoring ? 'Restaurer' : 'Archiver'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      const req$ = restoring
        ? this.skillService.restoreSkill(skill.id)
        : this.skillService.archiveSkill(skill.id);
      req$.subscribe({
        next: () => { this.toastService.success(restoring ? 'Compétence restaurée.' : 'Compétence archivée.'); this.loadAll(); },
        error: () => this.toastService.error('Erreur lors de l\'opération.')
      });
    });
  }

  deleteSkill(skill: SkillItem): void {
    this.confirmService.confirm({
      title: 'Supprimer la compétence',
      message: `Supprimer "${skill.name}" ?`,
      confirmLabel: 'Supprimer'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.skillService.deleteSkill(skill.id).subscribe({
        next: () => {
          this.toastService.success('Compétence supprimée.');
          this.skills.update(list => list.filter(s => s.id !== skill.id));
        },
        error: () => this.toastService.error('Erreur lors de la suppression de la compétence.')
      });
    });
  }

  private emptySkillForm() {
    return {
      name: '',
      category: null as number | null,
      proficiency: 2 as 1 | 2 | 3 | 4,
      percentage: 50,
      icon: '',
      years_of_experience: 0,
      order: 0,
    };
  }
}
