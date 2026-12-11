import { Component } from '@angular/core';
import { PORTFOLIO } from '../data/portfolio.data';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-contact',
  imports: [RevealDirective],
  template: `
    <section class="section contact" id="contact">
      <div class="container">
        <span class="eyebrow" reveal>Contact</span>
        <h2 reveal>Écrivons<br /><em>la suite.</em></h2>
        <p class="intro" reveal>Un projet, une collaboration, ou juste envie d’échanger : ma boîte est ouverte.</p>
        <a class="mail" [href]="'mailto:' + c.email" reveal>{{ c.email }} <span aria-hidden="true">→</span></a>
        <ul class="links" reveal>
          @for (l of c.links; track l.label) {
            <li><a [href]="l.url" target="_blank" rel="noopener">{{ l.label }}</a></li>
          }
        </ul>
      </div>
      <footer class="container foot">
        <span>© {{ year }} {{ name }}</span>
        <span>Fait avec soin, à la main.</span>
        <a href="#top">Haut de page ↑</a>
      </footer>
    </section>
  `,
  styles: `
    .contact { padding-bottom: 2rem; text-align: center; }
    .contact .eyebrow { justify-content: center; }
    h2 { font-family: var(--serif); font-weight: 300; font-size: clamp(3.5rem, 12vw, 10rem); line-height: .92; letter-spacing: -.04em; margin: 2rem 0; }
    h2 em { color: var(--accent); }
    .intro { color: var(--muted); max-width: 32rem; margin: 0 auto 3rem; }
    .mail {
      display: inline-flex; gap: 1rem; align-items: center; font-family: var(--serif); font-size: clamp(1.3rem, 3vw, 2.2rem);
      text-decoration: none; border-bottom: 1px solid var(--accent); padding-bottom: .3rem; transition: gap .4s var(--ease), color .3s;
    }
    .mail:hover { gap: 1.8rem; color: var(--accent); }
    .links { list-style: none; padding: 0; margin: 3rem 0 0; display: flex; justify-content: center; gap: 2rem; flex-wrap: wrap; }
    .links a { color: var(--muted); text-decoration: none; font-size: .9rem; letter-spacing: .08em; text-transform: uppercase; transition: color .3s; }
    .links a:hover { color: var(--accent); }
    .foot { margin-top: 8rem; padding-top: 2rem; border-top: 1px solid var(--line); display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; font-size: .8rem; color: var(--faint); }
    .foot a { text-decoration: none; }
  `,
})
export class Contact {
  protected readonly c = PORTFOLIO.contact;
  protected readonly name = PORTFOLIO.profile.name;
  protected readonly year = new Date().getFullYear();
}
