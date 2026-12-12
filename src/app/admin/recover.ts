import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { apiError } from './auth';

/** « Mot de passe oublié » (sans token) et « Nouveau mot de passe » (avec ?token=…). */
@Component({
  selector: 'admin-recover',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="wrap">
      <form class="a-form card" (ngSubmit)="token() ? reset() : forgot()">
        <span class="logo">I<span>.</span></span>
        @if (!token()) {
          <h1>Mot de passe oublié</h1>
          @if (done()) {
            <p class="ok" role="status">Si un compte existe pour cette adresse, un email avec un lien vient de partir. Pense à regarder tes spams.</p>
          } @else {
            <p class="a-hint">Saisis ton email : tu recevras un lien pour choisir un nouveau mot de passe.</p>
            <label class="a-field">Email<input name="email" type="email" [(ngModel)]="email" required autocomplete="username" /></label>
          }
        } @else {
          <h1>Nouveau mot de passe</h1>
          <label class="a-field">Nouveau mot de passe (10 caractères minimum)<input name="p1" type="password" [(ngModel)]="p1" minlength="10" required autocomplete="new-password" /></label>
          <label class="a-field">Confirmer<input name="p2" type="password" [(ngModel)]="p2" required autocomplete="new-password" /></label>
        }
        @if (error()) { <p class="err" role="alert">{{ error() }}</p> }
        @if (!done()) {
          <button class="a-btn light" type="submit" [disabled]="busy()">{{ token() ? 'Enregistrer' : 'Envoyer le lien' }}</button>
        }
        <a routerLink="/admin/login" class="back">← Retour à la connexion</a>
      </form>
    </div>
  `,
  styles: `
    .wrap { min-height: 100vh; display: grid; place-items: center; padding: 24px; font-family: var(--sans); }
    .card { width: 100%; max-width: 400px; background: var(--bg-soft); border: 1px solid var(--line); border-radius: 24px; padding: 32px; }
    .logo { font-family: var(--serif); font-size: 34px; font-weight: 500; }
    .logo span { color: var(--brand); }
    h1 { margin: 0; font-family: var(--serif); font-weight: 300; font-size: 32px; }
    .ok { margin: 0; color: var(--perso-ink); line-height: 1.5; }
    .err { margin: 0; color: #e5484d; font-size: 14px; }
    .back { color: var(--muted); font-size: 13px; text-decoration: none; }
    .back:hover { color: var(--ink); }
  `,
})
export default class Recover {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly token = input<string>('');
  protected email = '';
  protected p1 = '';
  protected p2 = '';
  protected readonly busy = signal(false);
  protected readonly done = signal(false);
  protected readonly error = signal('');

  protected async forgot() {
    this.busy.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.http.post('/api/auth/forgot', { email: this.email }));
      this.done.set(true);
    } catch (e) {
      this.error.set(apiError(e));
    } finally {
      this.busy.set(false);
    }
  }

  protected async reset() {
    if (this.p1 !== this.p2) return this.error.set('Les deux mots de passe ne correspondent pas');
    this.busy.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.http.post('/api/auth/reset', { token: this.token(), password: this.p1 }));
      this.router.navigate(['/admin/login'], { queryParams: { reset: 1 } });
    } catch (e) {
      this.error.set(apiError(e));
    } finally {
      this.busy.set(false);
    }
  }
}
