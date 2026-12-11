import { Component, inject, signal } from '@angular/core';
import { LensService } from '../shared/lens.service';
import { Lens } from '../data/portfolio.model';
import { ThemeToggle } from '../shared/theme-toggle';

@Component({
  selector: 'app-nav',
  imports: [ThemeToggle],
  host: { '(window:scroll)': 'onScroll()' },
  template: `
    <div class="progress" [style.transform]="'scaleX(' + progress() + ')'"></div>
    <nav class="nav" [class.scrolled]="scrolled()">
      <a href="#top" class="logo" aria-label="Retour en haut">I<span>.</span></a>

      <ul class="links" [class.open]="menuOpen()">
        @for (l of links; track l.href) {
          <li><a [href]="l.href" (click)="menuOpen.set(false)">{{ l.label }}</a></li>
        }
      </ul>

      <div class="lens" role="radiogroup" aria-label="Lentille : choisir la facette à mettre en avant">
        <span class="pill" [attr.data-pos]="lens.lens()"></span>
        @for (o of options; track o.value) {
          <button
            role="radio"
            [attr.aria-checked]="lens.lens() === o.value"
            [class.active]="lens.lens() === o.value"
            (click)="lens.set(o.value)"
          >{{ o.label }}</button>
        }
      </div>

      <theme-toggle />

      <button class="burger" (click)="menuOpen.update(v => !v)" [attr.aria-expanded]="menuOpen()" aria-label="Menu">
        <span></span><span></span>
      </button>
    </nav>
  `,
  styles: `
    .progress { position: fixed; top: 0; left: 0; right: 0; height: 2px; background: var(--signature); transform-origin: 0 50%; z-index: 60; }
    .nav {
      position: fixed; inset: 0 0 auto 0; z-index: 50; display: flex; align-items: center; gap: 2rem;
      padding: 1.4rem var(--pad); transition: padding .5s var(--ease), background .5s, backdrop-filter .5s;
    }
    .nav.scrolled { padding-block: .8rem; background: color-mix(in srgb, var(--bg) 75%, transparent); backdrop-filter: blur(14px); border-bottom: 1px solid var(--line); }
    .logo { font-family: var(--serif); font-size: 1.8rem; text-decoration: none; font-weight: 500; }
    .logo span { color: var(--accent); }
    .links { display: flex; gap: 2rem; list-style: none; margin: 0 auto; padding: 0; }
    .links a { text-decoration: none; font-size: .85rem; color: var(--muted); letter-spacing: .04em; position: relative; transition: color .3s; }
    .links a::after { content: ''; position: absolute; left: 0; right: 100%; bottom: -4px; height: 1px; background: var(--accent); transition: right .4s var(--ease); }
    .links a:hover { color: var(--ink); }
    .links a:hover::after { right: 0; }
    .lens { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid var(--line); border-radius: 99px; padding: 4px; }
    .lens button { position: relative; z-index: 1; background: none; border: 0; padding: .4rem 1rem; font-size: .78rem; cursor: pointer; color: var(--muted); transition: color .3s; }
    .lens button.active { color: var(--on-accent); font-weight: 500; }
    .pill { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / 3); border-radius: 99px; background: var(--accent); transition: transform .5s var(--ease); }
    .pill[data-pos='pro'] { transform: translateX(100%); }
    .pill[data-pos='perso'] { transform: translateX(200%); }
    .burger { display: none; background: none; border: 0; width: 32px; height: 32px; cursor: pointer; position: relative; }
    .burger span { position: absolute; left: 4px; right: 4px; height: 1px; background: var(--ink); transition: transform .3s; }
    .burger span:first-child { top: 12px; } .burger span:last-child { top: 20px; }
    .burger[aria-expanded='true'] span:first-child { transform: translateY(4px) rotate(45deg); }
    .burger[aria-expanded='true'] span:last-child { transform: translateY(-4px) rotate(-45deg); }
    @media (max-width: 900px) {
      .nav { gap: 1rem; }
      .lens { margin-left: auto; }
      .lens button { padding: .35rem .7rem; }
      .burger { display: block; }
      .links {
        position: fixed; inset: 0; flex-direction: column; align-items: center; justify-content: center; gap: 2.2rem;
        background: var(--bg); z-index: -1; opacity: 0; pointer-events: none; transition: opacity .4s;
      }
      .links.open { opacity: 1; pointer-events: auto; }
      .links a { font-family: var(--serif); font-size: 2rem; color: var(--ink); }
    }
  `,
})
export class Nav {
  protected readonly lens = inject(LensService);
  protected readonly scrolled = signal(false);
  protected readonly progress = signal(0);
  protected readonly menuOpen = signal(false);

  protected readonly links = [
    { href: '#histoire', label: 'Histoire' },
    { href: '#projets', label: 'Projets' },
    { href: '#memories', label: 'Memories' },
    { href: '#hors-ecran', label: 'Hors écran' },
    { href: '#contact', label: 'Contact' },
  ];
  protected readonly options: { value: Lens; label: string }[] = [
    { value: 'all', label: 'Tout' },
    { value: 'pro', label: 'Pro' },
    { value: 'perso', label: 'Perso' },
  ];

  protected onScroll(): void {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.scrolled.set(y > 40);
    this.progress.set(max > 0 ? y / max : 0);
  }
}
