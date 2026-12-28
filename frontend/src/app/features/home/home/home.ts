import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ProjectList } from '../../../core/models/project.model';
import { ArticleList } from '../../../core/models/article.model';
import { ExperienceItem } from '../../../core/models/experience.model';
import { User } from '../../../core/models/auth.model';
import { HomePayload, GithubRepo, Testimonial } from '../../../core/models/home.model';
import { HomeService } from '../../../core/services/home.service';
import { environment } from '../../../../environments/environment';
import { LanguageService } from '../../../core/services/language.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { RevealDirective } from '../../../shared/directives/reveal.directive';

interface Stat {
  value: number;
  labelKey: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, IconComponent, RevealDirective],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  private homeService = inject(HomeService);
  private destroyRef = inject(DestroyRef);
  readonly lang = inject(LanguageService);

  readonly projects = signal<ProjectList[]>([]);
  readonly featuredArticles = signal<ArticleList[]>([]);
  readonly certifications = signal<ExperienceItem[]>([]);
  readonly current = signal<ExperienceItem | null>(null);
  readonly skillsCount = signal(0);
  readonly profile = signal<User | null>(null);
  readonly testimonials = signal<Testimonial[]>([]);
  readonly repos = signal<GithubRepo[]>([]);
  readonly ghUser = signal('');
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly placeholderImage = 'assets/placeholders/project.svg';
  readonly profileFallback = 'assets/images/cv.jpg';

  readonly pipeline = [
    { key: 'sources', icon: 'database' },
    { key: 'transform', icon: 'refresh' },
    { key: 'model', icon: 'cpu' },
    { key: 'serve', icon: 'chart' },
  ];

  readonly expertise: { key: string; icon: string; stack: string[] }[] = [
    { key: 'data', icon: 'database', stack: ['Python', 'SQL', 'Spark', 'Airflow', 'Pentaho', 'Jupyter'] },
    { key: 'ml', icon: 'cpu', stack: ['Python', 'Dataiku', 'Jupyter'] },
    { key: 'backend', icon: 'server', stack: ['Django', 'Laravel', 'MySQL', 'SQL Server'] },
    { key: 'frontend', icon: 'monitor', stack: ['Angular', 'Power BI', 'Tableau', 'Streamlit'] },
  ];

  readonly featured = computed(() => this.projects().find(p => p.is_featured) ?? this.projects()[0] ?? null);

  readonly otherProjects = computed(() => {
    const featured = this.featured();
    return this.projects().filter(p => p !== featured).slice(0, 3);
  });

  readonly hasCaseStudy = computed(() => {
    const f = this.featured();
    return !!(f && (f.problem || f.solution || f.impact));
  });

  readonly stats = computed<Stat[]>(() => [
    { value: this.projects().length, labelKey: 'home.stat.projects' },
    { value: this.certifications().length, labelKey: 'home.stat.certs' },
    { value: this.skillsCount(), labelKey: 'home.stat.skills' },
    { value: this.featuredArticles().length, labelKey: 'home.stat.articles' },
  ].filter(s => s.value > 0));

  readonly profileName = computed(() => {
    const p = this.profile();
    if (p?.first_name || p?.last_name) {
      return [p.first_name, p.last_name].filter(Boolean).join(' ');
    }
    return p?.username || '';
  });

  readonly issuers = computed(() => {
    const counts = new Map<string, number>();
    for (const c of this.certifications()) {
      counts.set(c.company, (counts.get(c.company) ?? 0) + 1);
    }
    return [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  });

  t(key: string): string {
    return this.lang.t(key);
  }

  ngOnInit(): void {
    this.homeService.getHomePayload().pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (data) => {
        const projectList = (data.projects || []).filter(p => p.status !== 'archived');
        const featured: ProjectList[] = [];
        const rest: ProjectList[] = [];
        for (const p of projectList) {
          (p.is_featured ? featured : rest).push(p);
        }
        this.projects.set([...featured, ...rest]);

        this.featuredArticles.set(data.articles || []);

        const experiences = data.experiences || [];
        this.certifications.set(
          experiences.filter(e => e.type === 'certification')
            .sort((a, b) => b.start_date.localeCompare(a.start_date))
        );
        this.current.set(
          experiences.filter(e => e.is_current && e.type !== 'certification')
            .sort((a, b) => b.start_date.localeCompare(a.start_date))[0] ?? null
        );

        this.skillsCount.set(data.skills_count || 0);
        this.profile.set(data.profile || null);
        this.testimonials.set(data.testimonials || []);
        this.ghUser.set(data.github?.username || '');
        this.repos.set(data.github?.repos || []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  techList(project: ProjectList, max = 5): string[] {
    return (project.technologies || '').split(',').map(t => t.trim()).filter(Boolean).slice(0, max);
  }

  monthYear(iso: string): string {
    return new Date(iso).toLocaleDateString(this.lang.lang() === 'fr' ? 'fr-FR' : 'en-US', { month: 'short', year: 'numeric' });
  }

  initials(name: string): string {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  getImageUrl(url?: string | null): string {
    return url || this.placeholderImage;
  }

  getProfileImageUrl(url?: string | null): string {
    if (!url) {
      return this.profileFallback;
    }
    if (/^(https?:\/\/|assets\/|\/)/.test(url)) {
      return url;
    }
    if (!url.includes('/')) {
      return this.profileFallback;
    }
    const base = environment.apiUrl.replace(/\/api\/?$/, '');
    const cleanPath = url.startsWith('media/') ? url : `media/${url}`;
    return `${base}/${cleanPath}`;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith(this.placeholderImage)) {
      img.src = this.placeholderImage;
    }
  }

  onProfileError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith(this.profileFallback)) {
      img.src = this.profileFallback;
    }
  }
}
