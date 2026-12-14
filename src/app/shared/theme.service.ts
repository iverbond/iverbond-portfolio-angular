import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';

export type Theme = 'light' | 'dark';
export type Skin = 'gx' | 'elegant';

/** Mode clair / sombre : suit l'appareil, puis retient le choix du visiteur. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  readonly theme = signal<Theme>((this.doc.documentElement.dataset['theme'] as Theme) || 'dark');
  /** Style visuel : « gx » (gaming / geek, par défaut) ou « elegant » (éditorial). */
  readonly skin = signal<Skin>((this.doc.documentElement.dataset['skin'] as Skin) || 'gx');

  constructor() {
    effect(() => {
      this.doc.documentElement.dataset['theme'] = this.theme();
      this.doc.documentElement.dataset['skin'] = this.skin();
    });
  }

  toggleSkin(): void {
    const next: Skin = this.skin() === 'gx' ? 'elegant' : 'gx';
    this.skin.set(next);
    try { localStorage.setItem('skin', next); } catch {}
  }

  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    try { localStorage.setItem('theme', next); } catch {}
  }
}
