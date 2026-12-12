import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, apiError } from './auth';

@Component({
  selector: 'admin-login',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="wrap">
      <section class="art">
        <span class="logo">I<span>.</span></span>
        <p>Ton histoire, <em>mise à jour en quelques clics.</em></p>
      </section>
      <section class="panel">
        <form (ngSubmit)="submit()" class="a-form">
          <p class="kicker">Espace d’administration</p>
          <h1>Connexion</h1>
          <label class="a-field">Email<input name="email" type="email" [(ngModel)]="email" required autocomplete="username" /></label>
          <label class="a-field">Mot de passe<input name="password" type="password" [(ngModel)]="password" required autocomplete="current-password" /></label>
          @if (resetOk()) { <p class="ok" role="status">Mot de passe modifié : tu peux te connecter.</p> }
          @if (error()) { <p class="err" role="alert">{{ error() }}</p> }
          <button class="a-btn light" type="submit" [disabled]="busy()">{{ busy() ? 'Connexion…' : 'Se connecter' }}</button>
          <a routerLink="/admin/forgot" class="forgot">Mot de passe oublié ?</a>
          <p class="a-hint">Accès réservé. Après 5 essais ratés, la connexion est bloquée 15 minutes.</p>
        </form>
      </section>
    </div>
  `,
  styles: `
    .wrap { min-height: 100vh; display: flex; flex-wrap: wrap; font-family: var(--sans); }
    .art {
      flex: 1 1 520px; min-height: 360px; box-sizing: border-box; padding: 56px; display: flex; flex-direction: column; justify-content: flex-end;
      background: radial-gradient(circle at 25% 25%, var(--brand) 0%, transparent 55%), radial-gradient(circle at 85% 85%, var(--teal) 0%, transparent 45%), var(--navy); color: #fff;
    }
    .logo { font-family: var(--serif); font-size: 40px; font-weight: 500; }
    .logo span { color: #7fe3d8; }
    .art p { margin: 18px 0 0; font-family: var(--serif); font-weight: 300; font-size: clamp(32px, 4vw, 48px); line-height: 1.05; max-width: 520px; }
    .panel { flex: 1 1 440px; display: flex; align-items: center; justify-content: center; padding: 56px 24px; box-sizing: border-box; }
    form { width: 100%; max-width: 380px; }
    .kicker { margin: 0; font-size: 12px; letter-spacing: .2em; text-transform: uppercase; color: var(--muted); }
    h1 { margin: 0 0 8px; font-family: var(--serif); font-weight: 300; font-size: 40px; }
    .err { margin: 0; color: #e5484d; font-size: 14px; }
    .ok { margin: 0; color: var(--perso-ink); font-size: 14px; }
    .forgot { font-size: 13px; color: var(--pro-ink); text-decoration: none; align-self: flex-start; }
  `,
})
export default class Login {
  readonly reset = input<string>();
  protected readonly resetOk = computed(() => !!this.reset());
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected email = '';
  protected password = '';
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected async submit() {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.email, this.password);
      this.router.navigate(['/admin']);
    } catch (e) {
      this.error.set(apiError(e));
    } finally {
      this.busy.set(false);
    }
  }
}
