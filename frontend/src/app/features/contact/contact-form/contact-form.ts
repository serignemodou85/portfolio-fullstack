import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { ContactService } from '../../../core/services/contact.service';
import { ContactCreatePayload, ContactCreateResponse } from '../../../core/models/contact.model';
import { LanguageService } from '../../../core/services/language.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './contact-form.html',
  styleUrl: './contact-form.scss'
})
export class ContactForm {
  private contactService = inject(ContactService);
  private destroyRef = inject(DestroyRef);
  readonly lang = inject(LanguageService);

  formData: ContactCreatePayload = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    mission_type: '',
    message: '',
    website: ''
  };

  readonly loading = signal(false);
  readonly success = signal(false);
  readonly error = signal(false);
  readonly warning = signal<string | null>(null);

  t(key: string): string {
    return this.lang.t(key);
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      Object.values(form.controls).forEach(control => control.markAsTouched());
      return;
    }

    this.loading.set(true);
    this.success.set(false);
    this.error.set(false);
    this.warning.set(null);

    this.contactService.sendMessage(this.formData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response) => {
        this.success.set(true);
        this.warning.set(response?.email_warning || null);
        this.loading.set(false);
        this.resetForm();
        form.resetForm();
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  resetForm(): void {
    this.formData = {
      name: '',
      email: '',
      phone: '',
      subject: '',
      mission_type: '',
      message: '',
      website: ''
    };
  }
}
