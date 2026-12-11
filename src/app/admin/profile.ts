import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminApi, MemoryRow, Toast } from './api';
import { apiError } from './auth';
import { Icon } from './icons';
import { Contact, NowItem, Passion, Profile } from '../data/portfolio.model';

interface Form {
  profile: Profile & { rolesText: string; manifestoText: string };
  valuesText: string;
  passions: Passion[];
  now: NowItem[];
  contact: Contact;
}

@Component({
  selector: 'admin-profile',
  imports: [FormsModule, Icon],
  template: `
    <div class="a-page">
      <header class="a-head">
        <div><p class="kicker">Profil</p><h1>Qui je suis, <em>en quelques mots</em></h1></div>
        <button class="a-btn primary" (click)="save()" [disabled]="busy() || !f()">{{ busy() ? 'Enregistrement…' : 'Enregistrer tout' }}</button>
      </header>

      @if (f(); as f) {
        <div class="cols">
          <section class="a-card a-form">
            <h2>Accueil</h2>
            <div class="a-row">
              <label class="a-field">Nom affiché<input [(ngModel)]="f.profile.name" name="name" /></label>
              <label class="a-field">Prénom (tableau de bord)<input [(ngModel)]="f.profile.firstName" name="firstName" /></label>
            </div>
            <label class="a-field">Rôles qui défilent (séparés par des virgules)<input [(ngModel)]="f.profile.rolesText" name="roles" /></label>
            <label class="a-field">Phrase d’accroche<textarea rows="3" [(ngModel)]="f.profile.tagline" name="tagline"></textarea></label>
            <label class="a-field">Ville, pays<input [(ngModel)]="f.profile.location" name="location" /></label>
            <label class="a-field">Portrait (choisi dans l’album)
              <select [(ngModel)]="f.profile.portrait" name="portrait">
                <option [value]="f.profile.portrait">Actuel : {{ f.profile.portrait }}</option>
                @for (m of photos(); track m.id) { <option [value]="m.src">{{ m.title }}</option> }
              </select>
            </label>
            @if (f.profile.portrait) { <img class="portrait" [src]="'/' + f.profile.portrait" alt="Aperçu du portrait" /> }
          </section>

          <section class="a-card a-form">
            <h2>Pourquoi ce portfolio</h2>
            <label class="a-field">Manifeste (un paragraphe par bloc, séparés par une ligne vide)
              <textarea rows="10" [(ngModel)]="f.profile.manifestoText" name="manifesto"></textarea></label>
            <label class="a-field">Signature<input [(ngModel)]="f.profile.signature" name="signature" /></label>
            <label class="a-field">Mes valeurs (séparées par des virgules)<input [(ngModel)]="f.valuesText" name="values" /></label>
          </section>

          <section class="a-card a-form">
            <div class="row"><h2>Passions (hors écran)</h2><button class="a-btn" type="button" (click)="f.passions.push({ icon: '✦', title: '', text: '' })"><a-icon name="plus" />Ajouter</button></div>
            @for (p of f.passions; track $index; let i = $index) {
              <div class="block">
                <div class="line">
                  <label class="a-field ico">Symbole<input [(ngModel)]="p.icon" [name]="'pi' + i" maxlength="3" /></label>
                  <label class="a-field grow">Titre<input [(ngModel)]="p.title" [name]="'pt' + i" /></label>
                  <button class="a-btn danger icon" type="button" (click)="f.passions.splice(i, 1)" aria-label="Retirer"><a-icon name="trash" /></button>
                </div>
                <label class="a-field">Texte<input [(ngModel)]="p.text" [name]="'px' + i" /></label>
              </div>
            }
          </section>

          <section class="a-card a-form">
            <div class="row"><h2>En ce moment</h2><button class="a-btn" type="button" (click)="f.now.push({ label: '', value: '' })"><a-icon name="plus" />Ajouter</button></div>
            @for (n of f.now; track $index; let i = $index) {
              <div class="line">
                <label class="a-field">Libellé<input [(ngModel)]="n.label" [name]="'nl' + i" placeholder="Je lis" /></label>
                <label class="a-field grow">Valeur<input [(ngModel)]="n.value" [name]="'nv' + i" /></label>
                <button class="a-btn danger icon" type="button" (click)="f.now.splice(i, 1)" aria-label="Retirer"><a-icon name="trash" /></button>
              </div>
            }
          </section>

          <section class="a-card a-form">
            <div class="row"><h2>Contact &amp; réseaux</h2><button class="a-btn" type="button" (click)="f.contact.links.push({ label: '', url: '' })"><a-icon name="plus" />Ajouter</button></div>
            <label class="a-field">Email public<input type="email" [(ngModel)]="f.contact.email" name="email" /></label>
            @for (l of f.contact.links; track $index; let i = $index) {
              <div class="line">
                <label class="a-field">Réseau<input [(ngModel)]="l.label" [name]="'ll' + i" placeholder="LinkedIn" /></label>
                <label class="a-field grow">Lien<input type="url" [(ngModel)]="l.url" [name]="'lu' + i" /></label>
                <button class="a-btn danger icon" type="button" (click)="f.contact.links.splice(i, 1)" aria-label="Retirer"><a-icon name="trash" /></button>
              </div>
            }
          </section>
        </div>
      }
    </div>
  `,
  styles: `
    .cols { columns: 2 460px; column-gap: 20px; }
    .cols > section { break-inside: avoid; margin-bottom: 20px; }
    .cols h2 { margin: 0; }
    .row { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .line { display: flex; gap: 10px; align-items: flex-end; }
    .grow { flex: 1; min-width: 0; }
    .ico { width: 80px; }
    .block { display: flex; flex-direction: column; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line); }
    .portrait { width: 140px; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 70px 70px 12px 12px; }
  `,
})
export default class AdminProfile {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(Toast);
  protected readonly f = signal<Form | null>(null);
  protected readonly photos = signal<MemoryRow[]>([]);
  protected readonly busy = signal(false);

  constructor() {
    this.api.list<MemoryRow>('memories').then((m) => this.photos.set(m));
    this.api.settings().then((s) => {
      const p: Profile = s['profile'];
      this.f.set({
        profile: { ...p, rolesText: p.roles.join(', '), manifestoText: p.manifesto.join('\n\n') },
        valuesText: (s['values'] ?? []).join(', '),
        passions: structuredClone(s['passions'] ?? []),
        now: structuredClone(s['now'] ?? []),
        contact: structuredClone(s['contact'] ?? { email: '', links: [] }),
      });
    });
  }

  protected async save() {
    const f = this.f();
    if (!f) return;
    const split = (t: string) => t.split(',').map((x) => x.trim()).filter(Boolean);
    const { rolesText, manifestoText, ...rest } = f.profile;
    const profile: Profile = {
      ...rest,
      roles: split(rolesText),
      manifesto: manifestoText.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean),
    };
    this.busy.set(true);
    try {
      await Promise.all([
        this.api.saveSetting('profile', profile),
        this.api.saveSetting('values', split(f.valuesText)),
        this.api.saveSetting('passions', f.passions.filter((p) => p.title.trim())),
        this.api.saveSetting('now', f.now.filter((n) => n.label.trim() || n.value.trim())),
        this.api.saveSetting('contact', { ...f.contact, links: f.contact.links.filter((l) => l.label.trim() && l.url.trim()) }),
      ]);
      this.toast.show('Profil enregistré');
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    } finally {
      this.busy.set(false);
    }
  }
}
