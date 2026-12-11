import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AdminApi, MessageRow, Toast } from './api';
import { apiError } from './auth';
import { Icon } from './icons';

@Component({
  selector: 'admin-messages',
  imports: [DatePipe, Icon],
  template: `
    <div class="a-page">
      <header class="a-head"><div><p class="kicker">Messages</p><h1>Ce qu’on <em>m’écrit</em></h1></div></header>
      <div class="a-list">
        @for (m of items(); track m.id) {
          <article class="a-card msg" [class.unread]="!m.read_at">
            <header>
              <div><strong>{{ m.name }}</strong> <a [href]="'mailto:' + m.email">{{ m.email }}</a></div>
              <time>{{ m.created_at | date: 'd MMM y, HH:mm' : '' : 'fr' }}</time>
            </header>
            <p>{{ m.body }}</p>
            <footer>
              <a class="a-btn light" [href]="'mailto:' + m.email + '?subject=Re%20%3A%20ton%20message'" (click)="mark(m, true)">Répondre</a>
              <button class="a-btn" (click)="mark(m, !m.read_at)">{{ m.read_at ? 'Marquer non lu' : 'Marquer lu' }}</button>
              <button class="a-btn danger icon" (click)="remove(m)" aria-label="Supprimer"><a-icon name="trash" /></button>
            </footer>
          </article>
        } @empty {
          <p class="a-empty">Aucun message pour l’instant. Ceux envoyés depuis la section Contact du site arriveront ici.</p>
        }
      </div>
    </div>
  `,
  styles: `
    .msg { display: flex; flex-direction: column; gap: 12px; }
    .msg.unread { border-color: var(--pro); }
    .msg header { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 14px; }
    .msg header a { color: var(--pro-ink); margin-left: 8px; text-decoration: none; }
    .msg time { font-size: 12px; color: var(--muted); }
    .msg p { margin: 0; white-space: pre-wrap; color: var(--ink); }
    .msg footer { display: flex; gap: 10px; flex-wrap: wrap; }
  `,
})
export default class AdminMessages {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(Toast);
  protected readonly items = signal<MessageRow[]>([]);

  constructor() { this.api.messages().then((m) => this.items.set(m)); }

  protected async mark(m: MessageRow, read: boolean) {
    await this.api.markMessage(m.id, read);
    this.items.update((l) => l.map((x) => (x.id === m.id ? { ...x, read_at: read ? new Date().toISOString() : null } : x)));
  }

  protected async remove(m: MessageRow) {
    if (!confirm(`Supprimer le message de ${m.name} ?`)) return;
    try {
      await this.api.deleteMessage(m.id);
      this.items.update((l) => l.filter((x) => x.id !== m.id));
      this.toast.show('Message supprimé');
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    }
  }
}
