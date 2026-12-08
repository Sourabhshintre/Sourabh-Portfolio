import { Service } from '@angular/core';
import { SITE_CONFIG } from '../config/site.config';

export interface ContactMessage {
  readonly name: string;
  readonly email: string;
  readonly subject: string;
  readonly message: string;
}

/** Thrown when no delivery backend is configured, so the UI can say so honestly. */
export class ContactNotConfiguredError extends Error {
  constructor() {
    super('No contact delivery endpoint is configured.');
    this.name = 'ContactNotConfiguredError';
  }
}

/**
 * Sends contact-form messages. Out of the box there is no backend
 * (SITE_CONFIG.contact.provider = 'none') and `send` refuses rather than
 * pretending. To go live, set provider 'endpoint' plus an `endpoint` URL that
 * accepts JSON { name, email, subject, message }: for example an API Gateway +
 * Lambda + SES function, or a form service such as Formspree.
 */
@Service()
export class ContactService {
  private readonly config = SITE_CONFIG.contact;

  get isConfigured(): boolean {
    return this.config.provider === 'endpoint' && Boolean(this.config.endpoint);
  }

  async send(message: ContactMessage): Promise<void> {
    if (!this.isConfigured || !this.config.endpoint) throw new ContactNotConfiguredError();
    const response = await fetch(this.config.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(message),
    });
    if (!response.ok) throw new Error(`Contact endpoint responded with ${response.status}`);
  }

  /** A mailto: link with the visitor's message pre-filled, for when nothing can be sent from the site. */
  mailtoLink(message: ContactMessage): string {
    const subject = message.subject.trim() || `Hello from ${message.name.trim() || 'your portfolio'}`;
    const body = `${message.message.trim()}\n\n${message.name.trim()}\n${message.email.trim()}`;
    return `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}
