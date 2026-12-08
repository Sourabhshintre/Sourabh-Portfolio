import { Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { FieldTree, FormField, email, form, maxLength, minLength, required, submit } from '@angular/forms/signals';
import {
  LucideArrowUpRight,
  LucideCheck,
  LucideCircleCheck,
  LucideCopy,
  LucideDownload,
  LucideInfo,
  LucideLoaderCircle,
  LucideMail,
  LucideMapPin,
  LucideSend,
} from '@lucide/angular';
import { SITE_CONFIG } from '../../core/config/site.config';
import { ContactMessage, ContactService } from '../../core/services/contact.service';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { copyText } from '../../core/utils/clipboard';
import { BrandIcon } from '../../shared/components/brand-icon/brand-icon';
import { SectionFrame, SectionVariant } from '../../shared/components/section-frame/section-frame';
import { RevealDirective } from '../../shared/directives/reveal.directive';

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'not-configured';

export const MESSAGE_MAX = 2000;

@Component({
  selector: 'app-contact',
  imports: [
    SectionFrame,
    RevealDirective,
    BrandIcon,
    FormField,
    LucideMail,
    LucideCopy,
    LucideCheck,
    LucideMapPin,
    LucideSend,
    LucideLoaderCircle,
    LucideInfo,
    LucideCircleCheck,
    LucideArrowUpRight,
    LucideDownload,
  ],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  readonly variant = input<SectionVariant>('page');
  protected readonly isPanel = computed(() => this.variant() === 'panel');
  /** Unique ids, since the page and the panel can both render this form. */
  protected readonly ids = computed(() => (this.isPanel() ? 'panel-contact' : 'contact'));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly contact = inject(ContactService);
  protected readonly location = inject(PortfolioDataService).profile().location;
  protected readonly email = SITE_CONFIG.email;
  protected readonly links = SITE_CONFIG.social.filter((s) => s.id !== 'email');
  protected readonly resume = SITE_CONFIG.resume;
  protected readonly maxMessage = MESSAGE_MAX;

  protected readonly model = signal<ContactMessage>({ name: '', email: '', subject: '', message: '' });
  protected readonly contactForm = form(this.model, (path) => {
    required(path.name, { message: 'Please add your name.' });
    maxLength(path.name, 80, { message: 'Please keep your name under 80 characters.' });
    required(path.email, { message: 'Please add your email so I can reply.' });
    email(path.email, { message: "That email address doesn't look quite right." });
    maxLength(path.subject, 120, { message: 'Please keep the subject under 120 characters.' });
    required(path.message, { message: 'Please write a short message.' });
    minLength(path.message, 20, { message: 'A little more detail helps: at least 20 characters.' });
    maxLength(path.message, MESSAGE_MAX, { message: 'Please keep it under 2,000 characters.' });
  });

  protected readonly status = signal<Status>('idle');
  protected readonly messageLength = computed(() => this.model().message.length);
  protected readonly mailto = computed(() => this.contact.mailtoLink(this.model()));
  protected readonly emailCopied = signal(false);
  protected readonly messageCopied = signal(false);

  protected showError(field: FieldTree<string>): boolean {
    const state = field();
    return state.touched() && state.invalid();
  }

  protected errorText(field: FieldTree<string>): string {
    return field().errors()[0]?.message ?? 'Please check this field.';
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.status() === 'sending') return;
    await submit(this.contactForm, {
      action: async () => {
        if (!this.contact.isConfigured) {
          this.status.set('not-configured');
          return undefined;
        }
        this.status.set('sending');
        try {
          await this.contact.send(this.model());
          this.status.set('sent');
        } catch {
          this.status.set('error');
        }
        return undefined;
      },
      onInvalid: () => {
        const f = this.contactForm;
        const fields = { name: f.name, email: f.email, subject: f.subject, message: f.message };
        Object.values(fields).forEach((field) => field().markAsTouched());
        // Move focus to the first field that needs attention (decided from form state, not the DOM).
        const first = Object.entries(fields).find(([, field]) => field().invalid())?.[0];
        if (first) this.host.querySelector<HTMLElement>(`#${this.ids()}-${first}`)?.focus();
      },
    });
  }

  protected editAgain(): void {
    this.status.set('idle');
  }

  protected startOver(): void {
    this.model.set({ name: '', email: '', subject: '', message: '' });
    this.contactForm().reset();
    this.status.set('idle');
  }

  protected async copyEmail(): Promise<void> {
    if (await copyText(this.email)) this.flash(this.emailCopied);
  }

  protected async copyMessage(): Promise<void> {
    const m = this.model();
    const text = `To: ${this.email}\nSubject: ${m.subject || '(no subject)'}\n\n${m.message}\n\n${m.name}\n${m.email}`;
    if (await copyText(text)) this.flash(this.messageCopied);
  }

  private flash(flag: { set(v: boolean): void }): void {
    flag.set(true);
    setTimeout(() => flag.set(false), 2000);
  }
}
