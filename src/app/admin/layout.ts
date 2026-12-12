import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth';
import { Toast } from './api';
import { Icon } from './icons';
import { ThemeToggle } from '../shared/theme-toggle';

@Component({
  selector: 'admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, ThemeToggle],
  template: `
    <div class="shell">
      <aside [class.open]="menu()">
        <div class="brand">
          <span class="logo">I<span>.</span></span><span class="adm-tag">Admin</span>
          <theme-toggle class="tt" />
          <button class="burger" (click)="menu.update(v => !v)" [attr.aria-expanded]="menu()" aria-label="Menu">☰</button>
        </div>
        <nav (click)="menu.set(false)">
          @for (l of links; track l.path) {
            <a [routerLink]="l.path" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: l.path === '/admin' }">
              <a-icon [name]="l.icon" />{{ l.label }}
            </a>
          }
        </nav>
        <div class="bottom">
          <a href="/" target="_blank" rel="noopener"><a-icon name="external" />Voir le site</a>
          <button (click)="logout()"><a-icon name="logout" />Se déconnecter</button>
          <p class="who">{{ auth.email() }}</p>
        </div>
      </aside>
      <main><router-outlet /></main>
    </div>
    @if (toast.msg(); as t) {
      <div class="toast" [class.err]="t.kind === 'err'" role="status">{{ t.text }}</div>
    }
  `,
  styles: `
    .shell { min-height: 100vh; display: flex; flex-wrap: wrap; font-family: var(--sans); }
    aside { flex: 1 1 248px; max-width: 100%; border-right: 1px solid var(--line); padding: 28px 18px; box-sizing: border-box; display: flex; flex-direction: column; gap: 28px; }
    @media (min-width: 900px) { aside { flex: 0 0 248px; position: sticky; top: 0; height: 100vh; } }
    .brand { display: flex; align-items: baseline; gap: 10px; padding: 0 14px; }
    .logo { font-family: var(--serif); font-size: 30px; font-weight: 500; }
    .logo span { color: var(--pro); }
    .adm-tag { font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); }
    .tt { margin-left: auto; align-self: center; }
    .burger { display: none; background: none; border: 1px solid var(--line-strong); border-radius: 10px; color: var(--ink); width: 44px; height: 44px; font-size: 18px; cursor: pointer; }
    nav, .bottom { display: flex; flex-direction: column; gap: 2px; }
    nav a, .bottom a, .bottom button {
      display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 10px; color: var(--muted); font-size: 14px;
      text-decoration: none; background: none; border: 0; font-family: inherit; cursor: pointer; text-align: left;
    }
    nav a:hover, .bottom a:hover, .bottom button:hover { background: var(--hover); color: var(--ink); }
    nav a.on { background: var(--hover); color: var(--ink); }
    .bottom { margin-top: auto; }
    .who { margin: 8px 14px 0; font-size: 12px; color: var(--faint); overflow-wrap: anywhere; }
    main { flex: 999 1 560px; min-width: 0; padding: 40px clamp(20px, 4vw, 56px); box-sizing: border-box; }
    .toast { position: fixed; bottom: 24px; right: 24px; z-index: 300; background: var(--ink); color: var(--bg); padding: 14px 20px; border-radius: 14px; font-size: 14px; font-weight: 500; box-shadow: 0 20px 40px -12px rgba(0,0,0,.7); animation: up .3s ease both; }
    .toast.err { background: var(--perso); color: #fff; }
    @keyframes up { from { opacity: 0; transform: translateY(10px); } }
    @media (max-width: 899px) {
      aside { gap: 12px; padding: 16px; border-right: 0; border-bottom: 1px solid var(--line); }
      .burger { display: block; }
      nav, .bottom { display: none; }
      aside.open nav, aside.open .bottom { display: flex; }
      main { padding-top: 24px; }
    }
  `,
})
export default class AdminLayout {
  protected readonly auth = inject(AuthService);
  protected readonly toast = inject(Toast);
  private readonly router = inject(Router);
  protected readonly menu = signal(false);
  protected readonly links = [
    { path: '/admin', label: 'Tableau de bord', icon: 'dashboard' },
    { path: '/admin/memories', label: 'Memories', icon: 'photo' },
    { path: '/admin/histoire', label: 'Histoire', icon: 'story' },
    { path: '/admin/projets', label: 'Projets', icon: 'projects' },
    { path: '/admin/profil', label: 'Profil & passions', icon: 'profile' },
    { path: '/admin/messages', label: 'Messages', icon: 'mail' },
    { path: '/admin/compte', label: 'Mon compte', icon: 'key' },
    { path: '/admin/systeme', label: 'Base & emails', icon: 'database' },
  ];

  protected async logout() {
    await this.auth.logout();
    this.router.navigate(['/admin/login']);
  }
}
