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

  categoryForm = { name: '', icon: '', order: 0 };
  skillForm = this.emptySkill();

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
    this.skillService.createCategory({ ...this.categoryForm }).subscribe({
      next: () => {
        this.toastService.success('Catégorie créée.');
        this.categoryForm = { name: '', icon: '', order: 0 };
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
    this.skillService.createSkill({ ...this.skillForm, category: this.skillForm.category } as Partial<SkillItem>).subscribe({
      next: () => {
        this.toastService.success('Compétence ajoutée.');
        this.skillForm = this.emptySkill();
      },
      error: (err) => this.error.set(apiErrorMessage(err, 'Erreur lors de la sauvegarde.'))
    });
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

  private emptySkill() {
    return {
      name: '',
      category: this.categories()[0]?.id ?? null,
      proficiency: 2 as 1 | 2 | 3 | 4,
      percentage: 50,
      icon: '',
      years_of_experience: 0,
      order: 0
    };
  }
}
