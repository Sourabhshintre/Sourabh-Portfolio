import { NgOptimizedImage } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { LucideBox } from '@lucide/angular';
import { SITE_CONFIG } from '../../core/config/site.config';
import { DeviceCapabilityService } from '../../core/services/device-capability.service';

/**
 * 2D hero visual: the portrait behind faceted, bevelled glass.
 * Used on phones by default, when WebGL is unavailable, in Lite mode,
 * and as the placeholder while the 3D scene is being built.
 */
@Component({
  selector: 'app-hero-portrait',
  imports: [NgOptimizedImage, LucideBox],
  host: { class: 'hero-portrait' },
  template: `
    <figure class="portrait">
      <div class="portrait__glow" aria-hidden="true"></div>
      <div class="portrait__frame">
        <img
          [ngSrc]="portrait.src"
          [alt]="portrait.alt"
          fill
          priority
          sizes="(max-width: 767px) 80vw, 36vw"
        />
        <div class="portrait__tint" aria-hidden="true"></div>
        <svg class="portrait__shards" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="shard-edge" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#3fd8f2" stop-opacity="0.9" />
              <stop offset="0.55" stop-color="#3d7bff" stop-opacity="0.45" />
              <stop offset="1" stop-color="#8a6cff" stop-opacity="0.7" />
            </linearGradient>
            <linearGradient id="shard-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#0a1020" stop-opacity="0.82" />
              <stop offset="1" stop-color="#04060b" stop-opacity="0.92" />
            </linearGradient>
          </defs>
          <g fill="url(#shard-fill)" stroke="url(#shard-edge)" stroke-width="1.5" stroke-linejoin="round">
            <path d="M0 0 H158 L96 176 L0 236 Z" />
            <path d="M400 0 H262 L318 150 L400 206 Z" />
            <path d="M0 500 V338 L118 386 L176 500 Z" />
            <path d="M400 500 V306 L292 392 L236 500 Z" />
          </g>
          <!-- Bevel highlights along the inner edges -->
          <g fill="none" stroke="rgba(233,238,247,0.22)" stroke-width="1">
            <path d="M158 0 L96 176 L0 236" />
            <path d="M262 0 L318 150 L400 206" />
          </g>
        </svg>
      </div>
      <figcaption class="portrait__caption eyebrow">Software Engineer · Hyderabad, India</figcaption>
      @if (offer3d()) {
        <button type="button" class="chip portrait__opt-in" (click)="device.enablePhone3d()">
          <svg lucideBox size="14"></svg>
          View 3D workspace
        </button>
      }
    </figure>
  `,
  styles: `
    @use 'mixins' as *;

    :host {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;

      @include up(md) {
        place-items: center end;
        padding-inline: max(var(--gutter), calc((100vw - var(--container)) / 2));
      }
    }

    .portrait {
      position: relative;
      width: min(78vw, 22rem);
      animation: portrait-in 1200ms var(--ease-out) 200ms both;

      @include up(md) {
        width: min(38vw, 30rem);
        margin-top: var(--nav-height);
      }
    }

    @keyframes portrait-in {
      from {
        opacity: 0;
        transform: translateY(20px) scale(0.98);
      }
    }

    .portrait__glow {
      position: absolute;
      inset: -18%;
      z-index: -1;
      background:
        radial-gradient(50% 45% at 50% 45%, rgba(61, 123, 255, 0.35), transparent 70%),
        radial-gradient(30% 30% at 75% 80%, rgba(138, 108, 255, 0.22), transparent 70%);
      filter: blur(10px);
    }

    .portrait__frame {
      position: relative;
      aspect-ratio: 4 / 5;
      overflow: hidden;
      border-radius: var(--radius-lg);
      border: 1px solid var(--line-strong);
      box-shadow: var(--shadow-2), 0 0 0 1px rgba(63, 216, 242, 0.06);
      background: var(--navy-900);

      img {
        object-fit: cover;
        object-position: 46% 28%;
      }
    }

    .portrait__tint {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(180deg, rgba(61, 123, 255, 0.14), transparent 35%),
        linear-gradient(0deg, rgba(4, 6, 11, 0.9), transparent 38%);
      mix-blend-mode: normal;
    }

    .portrait__shards {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .portrait__caption {
      position: absolute;
      left: var(--space-5);
      bottom: var(--space-5);
      color: var(--text-300);
    }

    .portrait__opt-in {
      position: absolute;
      top: var(--space-4);
      right: var(--space-4);
      height: 2.25rem;
      background: rgba(10, 16, 32, 0.7);
      backdrop-filter: blur(10px);
      color: var(--text-100);
      cursor: pointer;
    }

    @media (prefers-reduced-motion: reduce) {
      .portrait {
        animation: none;
      }
    }
  `,
})
export class HeroPortrait {
  /** Show the "View 3D workspace" opt-in (phones that can run the scene). */
  readonly offer3d = input(false);
  protected readonly device = inject(DeviceCapabilityService);
  protected readonly portrait = SITE_CONFIG.portrait;
}
