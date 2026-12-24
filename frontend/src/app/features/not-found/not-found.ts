import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/services/language.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <section class="not-found">
      <div class="container">
        <span class="not-found-code">404</span>
        <h1>{{ t('notFound.title') }}</h1>
        <p>{{ t('notFound.text') }}</p>
        <a routerLink="/" class="btn btn-primary">
          <app-icon name="arrow-left" [size]="16"></app-icon>
          {{ t('notFound.back') }}
        </a>
      </div>
    </section>
  `,
  styles: [`
    .not-found {
      min-height: 60vh;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
    }
    .container {
      max-width: 480px;
    }
    .not-found-code {
      font-size: clamp(5rem, 15vw, 10rem);
      font-weight: 900;
      line-height: 1;
      opacity: .12;
      display: block;
    }
    h1 {
      margin: .5rem 0;
      font-size: 1.5rem;
    }
    p {
      opacity: .7;
      margin-bottom: 2rem;
    }
  `]
})
export class NotFound {
  private lang = inject(LanguageService);
  t(key: string): string { return this.lang.t(key); }
}
