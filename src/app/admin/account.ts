import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminApi, Toast } from './api';
import { AuthService, apiError } from './auth';

@Component({
  selector: 'admin-account',
  imports: [FormsModule],
  template: `
    <div class="a-page">
      <header class="a-head"><div><p class="kicker">Mon compte</p><h1>Sécurité</h1></div></header>
      <form class="a-card a-form" style="max-width: 480px" (ngSubmit)="save()">
        <p class="a-hint">Connecté en tant que <b>{{ auth.email() }}</b></p>
        <label class="a-field">Mot de passe actuel<input type="password" name="cur" [(ngModel)]="current" autocomplete="current-password" required /></label>
        <label class="a-field">Nouveau mot de passe (10 caractères minimum)<input type="password" name="next" [(ngModel)]="next" autocomplete="new-password" minlength="10" required /></label>
        <label class="a-field">Confirmer<input type="password" name="confirm" [(ngModel)]="confirm" autocomplete="new-password" required /></label>
        <button class="a-btn light" type="submit" [disabled]="busy()">Changer le mot de passe</button>
      </form>
    </div>
  `,
})
export default class Account {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(AdminApi);
  private readonly toast = inject(Toast);
  protected current = '';
  protected next = '';
  protected confirm = '';
  protected readonly busy = signal(false);

  protected async save() {
    if (this.next !== this.confirm) return this.toast.show('Les deux mots de passe ne correspondent pas', 'err');
    this.busy.set(true);
    try {
      await this.api.changePassword(this.current, this.next);
      this.current = this.next = this.confirm = '';
      this.toast.show('Mot de passe modifié');
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    } finally {
      this.busy.set(false);
    }
  }
}
