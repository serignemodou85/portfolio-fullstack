import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home/home').then(m => m.Home),
    data: { seo: 'home' }
  },
  {
    path: 'projects',
    loadComponent: () => import('./features/projects/project-list/project-list').then(m => m.ProjectList),
    data: { seo: 'projects' }
  },
  {
    path: 'projects/:slug',
    loadComponent: () => import('./features/projects/project-detail/project-detail').then(m => m.ProjectDetail),
    data: { seo: 'projects' }
  },
  {
    path: 'experience',
    loadComponent: () => import('./features/experience/experience').then(m => m.Experience),
    data: { seo: 'experience' }
  },
  {
    path: 'skills',
    loadComponent: () => import('./features/skills/skills').then(m => m.Skills),
    data: { seo: 'skills' }
  },
  {
    path: 'blog',
    loadComponent: () => import('./features/blog/article-list/article-list').then(m => m.ArticleList),
    data: { seo: 'blog' }
  },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./features/blog/article-detail/article-detail').then(m => m.ArticleDetail),
    data: { seo: 'blog' }
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/contact/contact-form/contact-form').then(m => m.ContactForm),
    data: { seo: 'contact' }
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./features/admin/login/login').then(m => m.Login)
  },
  {
    path: 'admin/reset-password/confirm',
    loadComponent: () => import('./features/admin/password-reset-confirm/password-reset-confirm').then(m => m.PasswordResetConfirm)
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'projects',
        loadComponent: () => import('./features/admin/project-list-admin/project-list-admin').then(m => m.ProjectListAdmin)
      },
      {
        path: 'projects/new',
        loadComponent: () => import('./features/admin/project-form/project-form').then(m => m.ProjectForm)
      },
      {
        path: 'projects/edit/:slug',
        loadComponent: () => import('./features/admin/project-form/project-form').then(m => m.ProjectForm)
      },
      {
        path: 'projects/archives',
        loadComponent: () => import('./features/admin/project-archives/project-archives').then(m => m.ProjectArchives)
      },
      {
        path: 'messages/archives',
        loadComponent: () => import('./features/admin/message-archives/message-archives').then(m => m.MessageArchives)
      },
      {
        path: 'experiences',
        loadComponent: () => import('./features/admin/experience-admin/experience-admin').then(m => m.ExperienceAdmin)
      },
      {
        path: 'experiences/new',
        loadComponent: () => import('./features/admin/experience-form/experience-form').then(m => m.ExperienceForm)
      },
      {
        path: 'experiences/edit/:id',
        loadComponent: () => import('./features/admin/experience-form/experience-form').then(m => m.ExperienceForm)
      },
      {
        path: 'skills',
        loadComponent: () => import('./features/admin/skills-admin/skills-admin').then(m => m.SkillsAdmin)
      },
      {
        path: 'skills/new',
        loadComponent: () => import('./features/admin/skills-form/skills-form').then(m => m.SkillsForm)
      },
      {
        path: 'blog',
        loadComponent: () => import('./features/admin/blog-admin/blog-admin').then(m => m.BlogAdmin)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/admin/profile-admin/profile-admin').then(m => m.ProfileAdmin)
      },
      {
        path: 'testimonials',
        loadComponent: () => import('./features/admin/testimonials-admin/testimonials-admin').then(m => m.TestimonialsAdmin)
      },
      {
        path: 'testimonials/new',
        loadComponent: () => import('./features/admin/testimonial-form/testimonial-form').then(m => m.TestimonialForm)
      },
      {
        path: 'testimonials/edit/:id',
        loadComponent: () => import('./features/admin/testimonial-form/testimonial-form').then(m => m.TestimonialForm)
      },
      {
        path: 'audit',
        loadComponent: () => import('./features/admin/audit-log/audit-log').then(m => m.AuditLog)
      }
    ]
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then(m => m.NotFound),
    data: { seo: 'notFound' }
  }
];
