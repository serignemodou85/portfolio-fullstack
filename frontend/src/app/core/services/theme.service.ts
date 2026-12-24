import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly KEY = 'theme';
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _dark = signal(this.initial());

  readonly isDark = this._dark.asReadonly();

  constructor() {
    if (this.isBrowser) {
      this.apply();
    }
  }

  toggle(): void {
    this._dark.update(dark => !dark);
    if (this.isBrowser) {
      try { localStorage.setItem(this.KEY, this._dark() ? 'dark' : 'light'); } catch {}
      this.apply();
    }
  }

  private apply(): void {
    document.documentElement.setAttribute('data-theme', this._dark() ? 'dark' : 'light');
  }

  private initial(): boolean {
    if (!this.isBrowser) return false;
    let saved: string | null = null;
    try { saved = localStorage.getItem('theme'); } catch {}
    return saved === 'dark' || (!saved && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  }
}
