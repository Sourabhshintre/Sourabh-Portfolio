import { Component, inject } from '@angular/core';
import { LucideArrowUp, LucideSparkles } from '@lucide/angular';
import { DeviceCapabilityService } from '../../../core/services/device-capability.service';

@Component({
  selector: 'app-site-footer',
  imports: [LucideArrowUp, LucideSparkles],
  template: `
    <footer class="footer">
      <div class="container footer__inner">
        <p class="t-small">© {{ year }} Sourabh Shintre · Designed &amp; built with Angular and Three.js</p>
        <div class="footer__actions">
          <button
            class="chip footer__toggle"
            type="button"
            [attr.aria-pressed]="device.liteMode()"
            (click)="device.toggleLiteMode()"
          >
            <svg lucideSparkles size="14"></svg>
            Lite mode: {{ device.liteMode() ? 'on' : 'off' }}
          </button>
          <a class="chip" href="#top">
            Back to top
            <svg lucideArrowUp size="14"></svg>
          </a>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .footer {
      position: relative;
      z-index: var(--z-content);
      border-top: 1px solid var(--line);
      padding-block: var(--space-6);
    }
    .footer__inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }
    .footer__actions {
      display: flex;
      gap: var(--space-2);
    }
    .footer__toggle {
      cursor: pointer;
    }
    .footer__toggle[aria-pressed='true'] {
      border-color: rgba(63, 216, 242, 0.5);
      color: var(--cyan-400);
    }
  `,
})
export class SiteFooter {
  protected readonly device = inject(DeviceCapabilityService);
  protected readonly year = new Date().getFullYear();
}
