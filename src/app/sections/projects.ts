import { Component, inject } from '@angular/core';
import { PortfolioStore } from '../shared/portfolio.store';
import { LensService } from '../shared/lens.service';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-projects',
  imports: [RevealDirective],
  template: `
    <section class="section" id="projets" [class.dimmed-section]="!lens.shows('pro')">
      <div class="container">
        <span class="eyebrow" reveal>Projets</span>
        <h2 class="display" reveal>Ce que je <em>construis.</em></h2>

        <div class="pin">
        <div class="list">
          @for (pr of data().projects; track pr.name; let i = $index) {
            <article class="project" [style.--c]="pr.accent" (pointermove)="spot($event)" [reveal]="i * 120">
              <span class="num">0{{ i + 1 }}</span>
              <div class="body">
                <p class="kind">{{ pr.kind }}</p>
                <h3>{{ pr.name }}</h3>
                <p class="pitch">{{ pr.pitch }}</p>
                <p class="role">{{ pr.role }}</p>
                <ul class="stack">
                  @for (s of pr.stack; track s) { <li>{{ s }}</li> }
                </ul>
              </div>
              @if (pr.url) {
                <a class="visit" [href]="pr.url" target="_blank" rel="noopener" [attr.aria-label]="'Visiter ' + pr.name">↗</a>
              }
            </article>
          }
        </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .dimmed-section .list { opacity: .2; filter: grayscale(1); }
    .pin { margin-top: 4rem; }
    .list { display: grid; gap: 1.5rem; transition: opacity .6s, filter .6s; }
    @media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
      #projets { min-height: 100vh; padding-block: 6rem 3rem; box-sizing: border-box; display: flex; align-items: center; }
      .pin { overflow: hidden; padding: 1rem var(--pad); margin-inline: calc(50% - 50vw); margin-top: 3rem; }
      .list { display: flex; width: max-content; gap: 2rem; }
      .project { width: min(78vw, 980px); min-height: 52vh; align-content: center; }
    }
    .project {
      --mx: 50%; --my: 50%;
      position: relative; display: grid; grid-template-columns: auto 1fr auto; gap: clamp(1.5rem, 4vw, 4rem); align-items: start;
      padding: clamp(2rem, 4vw, 3.5rem); border: 1px solid var(--line); border-radius: 28px; overflow: hidden;
      background: radial-gradient(600px circle at var(--mx) var(--my), color-mix(in srgb, var(--c) 16%, transparent), transparent 45%), var(--bg-soft);
      transition: border-color .4s, opacity 1.1s var(--ease), transform 1.1s var(--ease);
    }
    .project:hover { border-color: color-mix(in srgb, var(--c) 60%, transparent); }
    .num { font-family: var(--serif); font-size: clamp(3rem, 7vw, 6rem); font-weight: 300; line-height: .8; color: var(--c); }
    .kind { margin: 0; font-size: .75rem; letter-spacing: .2em; text-transform: uppercase; color: var(--muted); }
    h3 { font-family: var(--serif); font-weight: 400; font-size: clamp(2rem, 4.5vw, 3.6rem); margin: .4rem 0 1rem; letter-spacing: -.02em; line-height: 1; }
    .pitch { margin: 0; max-width: 40rem; font-size: 1.15rem; }
    .role { color: var(--c); font-size: .9rem; margin: 1.2rem 0 0; }
    .stack { list-style: none; padding: 0; margin: 1.2rem 0 0; display: flex; flex-wrap: wrap; gap: .5rem; }
    .stack li { font-size: .78rem; padding: .35rem .85rem; border-radius: 99px; background: color-mix(in srgb, var(--ink) 6%, transparent); color: var(--muted); }
    .visit {
      width: 64px; height: 64px; display: grid; place-items: center; border-radius: 50%; border: 1px solid var(--line);
      text-decoration: none; font-size: 1.4rem; transition: background .4s, color .4s, transform .5s var(--ease);
    }
    .project:hover .visit { background: var(--c); color: #fff; transform: rotate(45deg); }
    @media (max-width: 700px) {
      .project { grid-template-columns: 1fr; }
      .visit { position: absolute; top: 1.5rem; right: 1.5rem; width: 48px; height: 48px; }
    }
  `,
})
export class Projects {
  protected readonly lens = inject(LensService);
  protected readonly data = inject(PortfolioStore).data;

  /** Halo lumineux qui suit le curseur sur la carte. */
  protected spot(e: PointerEvent): void {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }
}
