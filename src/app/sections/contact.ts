import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { PortfolioStore } from '../shared/portfolio.store';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-contact',
  imports: [RevealDirective, FormsModule],
  template: `
    @let c = data().contact;
    <section class="section contact" id="contact">
      <div class="container">
        <span class="eyebrow" reveal>Contact</span>
        <h2 reveal>Écrivons<br /><em>la suite.</em></h2>
        <p class="intro" reveal>Un projet, une collaboration, ou juste envie d’échanger : ma boîte est ouverte.</p>

        @if (status() === 'sent') {
          <p class="thanks" role="status">Merci, ton message est bien arrivé. Je te réponds très vite.</p>
        } @else {
          <form class="form" (ngSubmit)="send()" reveal>
            <label>Ton nom<input name="name" [(ngModel)]="form.name" required maxlength="120" autocomplete="name" /></label>
            <label>Ton email<input name="email" type="email" [(ngModel)]="form.email" required maxlength="190" autocomplete="email" /></label>
            <label class="full">Ton message<textarea name="body" rows="5" [(ngModel)]="form.body" required maxlength="5000"></textarea></label>
            <!-- Piège à robots : invisible pour les humains -->
            <input class="hp" name="website" [(ngModel)]="form.website" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <div class="full actions">
              @if (status() === 'error') { <span class="err" role="alert">{{ error() }}</span> }
              <button type="submit" [disabled]="status() === 'sending'">
                {{ status() === 'sending' ? 'Envoi…' : 'Envoyer' }} <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        }

        <a class="mail" [href]="'mailto:' + c.email" reveal>{{ c.email }}</a>
        <ul class="links" reveal>
          @for (l of c.links; track l.label) {
            <li><a [href]="l.url" target="_blank" rel="noopener">{{ l.label }}</a></li>
          }
        </ul>
      </div>
      <footer class="container foot">
        <span>© {{ year }} {{ data().profile.name }}</span>
        <span>Fait avec soin, à la main.</span>
        <a href="#top">Haut de page ↑</a>
      </footer>
    </section>
  `,
  styles: `
    .contact { padding-bottom: 2rem; text-align: center; }
    .contact .eyebrow { justify-content: center; }
    h2 { font-family: var(--serif); font-weight: 300; font-size: clamp(3.5rem, 12vw, 10rem); line-height: .92; letter-spacing: -.04em; margin: 2rem 0; }
    h2 em { color: var(--accent-ink); }
    .intro { color: var(--muted); max-width: 32rem; margin: 0 auto 3rem; }
    .form { max-width: 720px; margin: 0 auto 3rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: left; }
    .form label { display: flex; flex-direction: column; gap: .4rem; font-size: .8rem; color: var(--muted); letter-spacing: .04em; }
    .full { grid-column: 1 / -1; }
    input, textarea {
      font: inherit; font-size: 1rem; color: var(--ink); background: var(--bg-soft); border: 1px solid var(--line);
      border-radius: 14px; padding: .9rem 1rem; transition: border-color .3s; resize: vertical;
    }
    input:focus, textarea:focus { outline: none; border-color: var(--accent); }
    .hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
    .actions { display: flex; justify-content: flex-end; align-items: center; gap: 1rem; }
    .err { color: var(--perso); font-size: .9rem; }
    button {
      border: 0; cursor: pointer; background: var(--ink); color: var(--bg); padding: 1rem 1.8rem; border-radius: 99px; font-weight: 500;
      transition: background .3s, transform .3s var(--ease);
    }
    button:hover:not(:disabled) { background: var(--accent); color: var(--on-accent); transform: translateY(-2px); }
    button:disabled { opacity: .6; cursor: wait; }
    .thanks { font-family: var(--serif); font-size: 1.6rem; color: var(--accent-ink); margin: 0 0 3rem; }
    .mail { color: var(--muted); text-decoration: none; border-bottom: 1px solid var(--line); }
    .mail:hover { color: var(--accent); }
    .links { list-style: none; padding: 0; margin: 2.5rem 0 0; display: flex; justify-content: center; gap: 2rem; flex-wrap: wrap; }
    .links a { color: var(--muted); text-decoration: none; font-size: .9rem; letter-spacing: .08em; text-transform: uppercase; transition: color .3s; }
    .links a:hover { color: var(--accent); }
    .foot { margin-top: 8rem; padding-top: 2rem; border-top: 1px solid var(--line); display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; font-size: .8rem; color: var(--faint); }
    .foot a { text-decoration: none; }
    @media (max-width: 600px) { .form { grid-template-columns: 1fr; } }
  `,
})
export class Contact {
  private readonly http = inject(HttpClient);
  protected readonly data = inject(PortfolioStore).data;
  protected readonly year = new Date().getFullYear();
  protected form = { name: '', email: '', body: '', website: '' };
  protected readonly status = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');
  protected readonly error = signal('');

  protected send(): void {
    if (!this.form.name.trim() || !this.form.email.trim() || !this.form.body.trim()) {
      this.error.set('Merci de remplir les trois champs.');
      this.status.set('error');
      return;
    }
    this.status.set('sending');
    this.http.post('/api/messages', this.form).subscribe({
      next: () => this.status.set('sent'),
      error: (e) => {
        this.error.set(e?.error?.error ?? 'Envoi impossible pour le moment. Écris-moi directement par email.');
        this.status.set('error');
      },
    });
  }
}
