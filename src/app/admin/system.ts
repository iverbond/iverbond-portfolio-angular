import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Toast } from './api';
import { AuthService, apiError } from './auth';

interface Backups { enabled: boolean; cron: string; retention: number; items: { name: string; size: number; createdAt: string }[] }
interface MailInfo { enabled: boolean; host: string | null; from: string; notifyEmail: string | null }

@Component({
  selector: 'admin-system',
  imports: [DatePipe, DecimalPipe, FormsModule],
  template: `
    <div class="a-page">
      <header class="a-head"><div><p class="kicker">Système</p><h1>Base de données <em>&amp; emails</em></h1></div></header>

      <div class="a-split">
        <section class="a-card main">
          <div class="row">
            <h2>Sauvegardes de la base</h2>
            <button class="a-btn primary" (click)="backupNow()" [disabled]="busy()">{{ busy() ? 'Sauvegarde…' : 'Sauvegarder maintenant' }}</button>
          </div>
          @if (backups(); as b) {
            <p class="a-hint">
              @if (b.enabled) { Automatique : <code>{{ b.cron }}</code> · les {{ b.retention }} plus récentes sont gardées. }
              @else { Sauvegarde automatique désactivée (BACKUP_ENABLED=false). }
            </p>
            <div class="list">
              @for (f of b.items; track f.name) {
                <div class="line">
                  <span><b>{{ f.createdAt | date: 'd MMM y, HH:mm' : '' : 'fr' }}</b><small>{{ f.name }} · {{ f.size / 1024 | number: '1.0-0' }} Ko</small></span>
                  <a class="a-btn" [href]="'/api/admin/backups/' + f.name" download>Télécharger</a>
                </div>
              } @empty {
                <p class="a-empty">Aucune sauvegarde pour l’instant.</p>
              }
            </div>
          }
        </section>

        <aside class="a-card side a-form">
          <h2 style="margin: 0">Emails (SMTP)</h2>
          @if (mail(); as m) {
            <p class="status" [class.on]="m.enabled">{{ m.enabled ? 'Configuré · ' + m.host : 'Non configuré : les emails ne partent pas' }}</p>
            <p class="a-hint">Expéditeur : {{ m.from }}<br />Notifications envoyées à : {{ m.notifyEmail || '—' }}</p>
            <label class="a-field">Envoyer un email de test à<input type="email" name="to" [(ngModel)]="to" /></label>
            <button class="a-btn light" (click)="testMail()" [disabled]="!m.enabled || sending()">{{ sending() ? 'Envoi…' : 'Envoyer le test' }}</button>
            <p class="a-hint">Les réglages SMTP se modifient dans cPanel › Setup Node.js App › variables SMTP_*, puis Restart.</p>
          }
        </aside>
      </div>
    </div>
  `,
  styles: `
    .row { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
    .row h2 { margin: 0; }
    .list { display: flex; flex-direction: column; margin-top: 12px; }
    .line { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid var(--line); }
    .line span { display: flex; flex-direction: column; }
    .line small { font-size: 12px; color: var(--muted); }
    code { background: var(--hover); padding: 2px 6px; border-radius: 6px; font-size: 12px; }
    .status { margin: 0; font-size: 14px; color: #e5484d; }
    .status.on { color: var(--perso-ink); }
  `,
})
export default class System {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(Toast);
  protected readonly backups = signal<Backups | null>(null);
  protected readonly mail = signal<MailInfo | null>(null);
  protected readonly busy = signal(false);
  protected readonly sending = signal(false);
  protected to = inject(AuthService).email() ?? '';

  constructor() {
    this.load();
    firstValueFrom(this.http.get<MailInfo>('/api/admin/mail')).then((m) => this.mail.set(m));
  }

  private async load() {
    this.backups.set(await firstValueFrom(this.http.get<Backups>('/api/admin/backups')));
  }

  protected async backupNow() {
    this.busy.set(true);
    try {
      await firstValueFrom(this.http.post('/api/admin/backups', {}));
      await this.load();
      this.toast.show('Sauvegarde créée');
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    } finally {
      this.busy.set(false);
    }
  }

  protected async testMail() {
    this.sending.set(true);
    try {
      await firstValueFrom(this.http.post('/api/admin/mail/test', { to: this.to }));
      this.toast.show(`Email de test envoyé à ${this.to}`);
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    } finally {
      this.sending.set(false);
    }
  }
}
