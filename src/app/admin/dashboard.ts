import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AdminApi, MemoryRow, MessageRow, Stats } from './api';
import { AuthService } from './auth';

@Component({
  selector: 'admin-dashboard',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="a-page">
      <header class="a-head">
        <div>
          <p class="kicker">{{ today | date: 'EEEE d MMMM' : '' : 'fr' }}</p>
          <h1>Bonjour <em>{{ name() }}</em></h1>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap">
          <a class="a-btn" href="/" target="_blank" rel="noopener">Voir le site</a>
          <a class="a-btn primary" routerLink="/admin/memories">+ Ajouter des photos</a>
        </div>
      </header>

      @if (stats(); as s) {
        <section class="stats">
          <a class="a-card stat" routerLink="/admin/memories">
            <span>Photos dans l’album</span><strong>{{ s.memories.total }}</strong>
            <small><b class="a-tag pro">{{ s.memories.pro }} pro</b> · <b class="a-tag perso">{{ s.memories.perso }} perso</b></small>
          </a>
          <a class="a-card stat" routerLink="/admin/histoire">
            <span>Chapitres de l’histoire</span><strong>{{ s.chapters.total }}</strong>
            <small>{{ s.chapters.pro }} pro · {{ s.chapters.perso }} perso</small>
          </a>
          <a class="a-card stat" routerLink="/admin/projets">
            <span>Projets</span><strong>{{ s.projects.total }}</strong><small>affichés sur le site</small>
          </a>
          <a class="a-card stat" routerLink="/admin/messages">
            <span>Messages non lus</span><strong>{{ s.messages.unread }}</strong><small>sur {{ s.messages.total }} reçus</small>
          </a>
        </section>
      }

      <section class="a-split">
        <div class="a-card main">
          <div class="row"><h2>Dernières photos</h2><a routerLink="/admin/memories">Gérer l’album →</a></div>
          @if (photos().length) {
            <div class="thumbs">
              @for (m of photos(); track m.id) {
                <img [src]="'/' + m.src" [alt]="m.title" loading="lazy" />
              }
            </div>
          } @else {
            <p class="a-empty">Aucune photo pour l’instant.</p>
          }
        </div>
        <div class="a-card side light">
          <h2>Raccourcis</h2>
          <a routerLink="/admin/histoire">Ajouter un chapitre →</a>
          <a routerLink="/admin/profil">Mettre à jour « En ce moment » →</a>
          <a routerLink="/admin/profil">Modifier le manifeste →</a>
          <a routerLink="/admin/compte">Changer mon mot de passe →</a>
        </div>
      </section>

      <section class="a-card">
        <div class="row"><h2>Messages récents</h2><a routerLink="/admin/messages">Tout voir →</a></div>
        @for (m of messages(); track m.id) {
          <a class="msg" routerLink="/admin/messages">
            @if (!m.read_at) { <span class="dot" aria-label="Non lu"></span> }
            <strong>{{ m.name }}</strong><span class="body">{{ m.body }}</span>
            <time>{{ m.created_at | date: 'd MMM' : '' : 'fr' }}</time>
          </a>
        } @empty {
          <p class="a-empty">Les messages envoyés depuis la section Contact apparaîtront ici.</p>
        }
      </section>
    </div>
  `,
  styles: `
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
    .stat { display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: inherit; transition: border-color .2s; }
    .stat:hover { border-color: var(--line-strong); }
    .stat span { font-size: 13px; color: var(--muted); }
    .stat strong { font-family: var(--serif); font-size: 40px; font-weight: 300; }
    .stat small { font-size: 13px; color: var(--muted); }
    .stat b { font-weight: 400; letter-spacing: 0; text-transform: none; font-size: 13px; }
    .row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .row a { color: var(--pro-ink); text-decoration: none; font-size: 13px; }
    .thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 12px; }
    .thumbs img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 12px; }
    .light { background: var(--ink); color: var(--bg); display: flex; flex-direction: column; }
    .light a { color: var(--bg); text-decoration: none; font-size: 14px; padding: 10px 0; border-bottom: 1px solid color-mix(in srgb, var(--bg) 18%, transparent); }
    .light a:last-child { border-bottom: 0; }
    .msg { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid var(--line); color: inherit; text-decoration: none; font-size: 14px; }
    .msg .body { flex: 1; min-width: 0; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .msg time { font-size: 12px; color: var(--faint); }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--pro); flex: none; }
  `,
})
export default class Dashboard {
  private readonly api = inject(AdminApi);
  private readonly auth = inject(AuthService);
  protected readonly today = new Date();
  protected readonly stats = signal<Stats | null>(null);
  protected readonly photos = signal<MemoryRow[]>([]);
  protected readonly messages = signal<MessageRow[]>([]);
  protected readonly name = signal('');

  constructor() {
    this.api.stats().then((s) => this.stats.set(s));
    this.api.list<MemoryRow>('memories').then((m) => this.photos.set(m.slice(-8).reverse()));
    this.api.messages().then((m) => this.messages.set(m.slice(0, 5)));
    this.api.settings().then((s) => this.name.set(s['profile']?.firstName ?? ''));
  }
}
