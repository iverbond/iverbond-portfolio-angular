import { Component, inject } from '@angular/core';
import { ThemeService } from './theme.service';

@Component({
  selector: 'theme-toggle',
  template: `
    <button class="skin" (click)="theme.toggleSkin()" [attr.aria-label]="theme.skin() === 'gx' ? 'Passer au style élégant' : 'Passer au style gaming'"
            [attr.title]="theme.skin() === 'gx' ? 'Style élégant' : 'Style gaming'">
      {{ theme.skin() === 'gx' ? 'Aa' : 'GX' }}
    </button>
    <button (click)="theme.toggle()" [attr.aria-label]="theme.theme() === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'"
            [attr.title]="theme.theme() === 'dark' ? 'Mode clair' : 'Mode sombre'">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
        @if (theme.theme() === 'dark') {
          <circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        } @else {
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        }
      </svg>
    </button>
  `,
  host: { style: 'display:inline-flex;gap:8px' },
  styles: `
    .skin { font: 600 12px/1 'JetBrains Mono', monospace; letter-spacing: .04em; }
    button {
      width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; cursor: pointer;
      background: none; border: 1px solid var(--line); color: var(--ink); transition: border-color .3s, transform .5s var(--ease);
    }
    button:hover { border-color: var(--accent); transform: rotate(25deg); }
  `,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);
}
