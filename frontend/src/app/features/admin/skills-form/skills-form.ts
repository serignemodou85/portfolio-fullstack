import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SkillService } from '../../../core/services/skill.service';
import { SkillCategory, SkillItem } from '../../../core/models/skill.model';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ICON_SUGGESTIONS, resolveIconFromKeyword } from '../../../shared/utils/icon-keyword';
import { AdminShell } from '../../../shared/components/admin-shell/admin-shell';
import { ToastService } from '../../../core/services/toast.service';
import { LanguageService } from '../../../core/services/language.service';
import { apiErrorMessage } from '../../../core/utils/api-error';

interface SkillFormModel {
  name: string;
  category: number | null;
  proficiency: 1 | 2 | 3 | 4;
  percentage: number;
  icon: string;
  years_of_experience: number;
  order: number;
}

@Component({
  selector: 'app-skills-form',
  standalone: true,
  imports: [FormsModule, AdminShell, IconComponent],
  templateUrl: './skills-form.html',
  styleUrl: './skills-form.scss'
})
export class SkillsForm implements OnInit {
  private skillService = inject(SkillService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  lang = inject(LanguageService);

  readonly iconSuggestions = ICON_SUGGESTIONS;
  readonly levels = [1, 2, 3, 4] as const;
  readonly categories = signal<SkillCategory[]>([]);
  readonly error = signal<string | null>(null);
  readonly editingCategoryId = signal<number | null>(null);
  readonly editingSkillId = signal<number | null>(null);

  categoryForm = { name: '', icon: '', order: 0 };
  skillForm: SkillFormModel = this.emptySkill();

  ngOnInit(): void {
    this.loadCategories();
  }

  private loadCategories(): void {
    this.skillService.getCategories({ page_size: 100 }).subscribe({
      next: (items) => {
        this.categories.set(items);
        if (!this.skillForm.category && items[0]?.id) {
          this.skillForm.category = items[0].id;
        }
      },
      error: () => this.error.set('Erreur de chargement des catégories.')
    });
  }

  submitCategory(): void {
    if (!this.categoryForm.icon.trim()) {
      this.categoryForm.icon = resolveIconFromKeyword(this.categoryForm.name);
    }
    const id = this.editingCategoryId();
    const payload: Partial<SkillCategory> = { ...this.categoryForm };
    const request$ = id ? this.skillService.updateCategory(id, payload) : this.skillService.createCategory(payload);

    request$.subscribe({
      next: () => {
        this.toastService.success(id ? 'Catégorie mise à jour.' : 'Catégorie créée.');
        this.resetCategory();
        this.loadCategories();
      },
      error: (err) => this.error.set(apiErrorMessage(err, 'Erreur lors de la sauvegarde de la catégorie.'))
    });
  }

  submitSkill(): void {
    if (!this.skillForm.category) {
      this.error.set('Sélectionnez une catégorie.');
      return;
    }
    const id = this.editingSkillId();
    const payload = { ...this.skillForm, category: this.skillForm.category } as Partial<SkillItem>;
    const request$ = id ? this.skillService.updateSkill(id, payload) : this.skillService.createSkill(payload);

    request$.subscribe({
      next: () => {
        this.toastService.success(id ? 'Compétence mise à jour.' : 'Compétence ajoutée.');
        this.resetSkill();
      },
      error: (err) => this.error.set(apiErrorMessage(err, 'Erreur lors de la sauvegarde.'))
    });
  }

  resetCategory(): void {
    this.editingCategoryId.set(null);
    this.categoryForm = { name: '', icon: '', order: 0 };
  }

  resetSkill(): void {
    this.editingSkillId.set(null);
    this.skillForm = this.emptySkill();
  }

  onCategoryNameInput(): void {
    if (!this.categoryForm.icon.trim()) {
      this.categoryForm.icon = resolveIconFromKeyword(this.categoryForm.name);
    }
  }

  normalizeCategoryIcon(): void {
    this.categoryForm.icon = resolveIconFromKeyword(this.categoryForm.icon || this.categoryForm.name);
  }

  iconPreview(value?: string, fallback?: string): string {
    return resolveIconFromKeyword(value || fallback || '');
  }

  onCancel(): void {
    this.router.navigate(['/admin/skills']);
  }

  private emptySkill(): SkillFormModel {
    return {
      name: '',
      category: this.categories()[0]?.id ?? null,
      proficiency: 2,
      percentage: 50,
      icon: '',
      years_of_experience: 0,
      order: 0
    };
  }
}
