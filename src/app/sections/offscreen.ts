import { Component, inject } from '@angular/core';
import { PortfolioStore } from '../shared/portfolio.store';
import { LensService } from '../shared/lens.service';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-offscreen',
  imports: [RevealDirective],
  template: `
    <section class="section" id="hors-ecran" [class.dim]="!lens.shows('perso')">
      <div class="container">
        <span class="eyebrow" reveal>Hors écran</span>
        <h2 class="display" reveal>Quand l’ordinateur <em>est fermé.</em></h2>

        <div class="layout">
          <ul class="passions">
            @for (p of data().passions; track p.title; let i = $index) {
              <li [reveal]="i * 100">
                <span class="icon" aria-hidden="true">{{ p.icon }}</span>
                <h3>{{ p.title }}</h3>
                <p>{{ p.text }}</p>
              </li>
            }
          </ul>

          <aside class="now" reveal>
            <p class="label"><span class="live"></span> En ce moment</p>
            <dl>
              @for (n of data().now; track n.label) {
                <div><dt>{{ n.label }}</dt><dd>{{ n.value }}</dd></div>
              }
            </dl>
            <p class="label values-label">Ce qui me guide</p>
            <ul class="values">
              @for (v of data().values; track v) { <li>{{ v }}</li> }
            </ul>
          </aside>
        </div>
      </div>
    </section>
  `,
  styles: `
    .layout { margin-top: 4rem; display: grid; grid-template-columns: 1.6fr 1fr; gap: 1.5rem; transition: opacity .6s, filter .6s; }
    .dim .layout { opacity: .2; filter: grayscale(1); }
    .passions { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .passions li { border: 1px solid var(--line); border-radius: 24px; padding: 2rem; transition: border-color .4s, background .4s, opacity 1.1s var(--ease), transform 1.1s var(--ease); }
    .passions li:hover { border-color: var(--perso); background: color-mix(in srgb, var(--perso) 7%, transparent); }
    .icon { font-size: 2rem; color: var(--perso-ink); }
    h3 { font-family: var(--serif); font-weight: 400; font-size: 1.5rem; margin: 1rem 0 .3rem; }
    .passions p { margin: 0; color: var(--muted); }
    .now { border-radius: 24px; padding: 2.2rem; background: var(--ink); color: var(--bg); }
    .label { font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; margin: 0 0 1.4rem; display: flex; align-items: center; gap: .6rem; opacity: .7; }
    .live { width: 8px; height: 8px; border-radius: 50%; background: #3fb950; box-shadow: 0 0 0 0 #3fb950; animation: ping 2s infinite; }
    @keyframes ping { 70% { box-shadow: 0 0 0 10px transparent; } }
    dl { margin: 0; }
    dl div { padding: .9rem 0; border-top: 1px solid color-mix(in srgb, var(--bg) 15%, transparent); }
    dt { font-size: .8rem; opacity: .6; }
    dd { margin: .2rem 0 0; font-family: var(--serif); font-size: 1.25rem; }
    .values-label { margin-top: 2.2rem; }
    .values { list-style: none; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: .5rem; }
    .values li { border: 1px solid color-mix(in srgb, var(--bg) 30%, transparent); border-radius: 99px; padding: .4rem .9rem; font-size: .85rem; }
    @media (max-width: 900px) {
      .layout { grid-template-columns: 1fr; }
    }
    @media (max-width: 560px) {
      .passions { grid-template-columns: 1fr; }
    }
  `,
})
export class Offscreen {
  protected readonly lens = inject(LensService);
  protected readonly data = inject(PortfolioStore).data;
}
