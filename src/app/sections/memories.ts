import { Component, computed, effect, inject, signal } from '@angular/core';
import { PortfolioStore } from '../shared/portfolio.store';
import { Lens, Memory } from '../data/portfolio.model';
import { LensService } from '../shared/lens.service';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-memories',
  imports: [RevealDirective],
  host: { '(document:keydown)': 'onKey($event)' },
  template: `
    <section class="section" id="memories">
      <div class="container">
        <div class="top">
          <div>
            <span class="eyebrow" reveal>Album</span>
            <h2 class="display" reveal>Memories, <em>pro &amp; perso.</em></h2>
          </div>
          <div class="filters" reveal>
            @for (f of filters; track f.value) {
              <button [class.active]="lens.lens() === f.value" (click)="lens.set(f.value)">
                {{ f.label }} <sup>{{ count(f.value) }}</sup>
              </button>
            }
          </div>
        </div>

        <ul class="grid">
          @for (m of visible(); track m.src; let i = $index) {
            <li [class]="m.shape ?? 'square'" [style.--r]="tilt(i)">
              <button class="photo" (click)="open(i)" [attr.aria-label]="'Agrandir : ' + m.title">
                <img [src]="m.src" [alt]="m.title" loading="lazy" />
                <span class="overlay">
                  <span class="tag" [class]="m.facet">{{ m.facet === 'pro' ? 'Pro' : 'Perso' }}</span>
                  <strong>{{ m.title }}</strong>
                  <small>{{ m.place }} · {{ m.date }}</small>
                </span>
              </button>
            </li>
          }
        </ul>
      </div>
    </section>

    @if (current(); as m) {
      <div class="lightbox" data-lenis-prevent role="dialog" aria-modal="true" [attr.aria-label]="m.title" (click)="close()">
        <button class="lb-close" (click)="close()" aria-label="Fermer">✕</button>
        <button class="lb-nav prev" (click)="step(-1, $event)" aria-label="Précédente">←</button>
        <figure (click)="$event.stopPropagation()">
          @for (k of [active()]; track k) {
            <img [src]="m.src" [alt]="m.title" />
          }
          <figcaption>
            <span class="tag" [class]="m.facet">{{ m.facet === 'pro' ? 'Pro' : 'Perso' }}</span>
            <h3>{{ m.title }}</h3>
            <p>{{ m.caption }}</p>
            <small>{{ m.place }} · {{ m.date }} — {{ (active() ?? 0) + 1 }} / {{ visible().length }}</small>
          </figcaption>
        </figure>
        <button class="lb-nav next" (click)="step(1, $event)" aria-label="Suivante">→</button>
      </div>
    }
  `,
  styles: `
    .top { display: flex; justify-content: space-between; align-items: end; gap: 2rem; flex-wrap: wrap; }
    .filters { display: flex; gap: .5rem; }
    .filters button {
      background: none; border: 1px solid var(--line); border-radius: 99px; padding: .55rem 1.2rem; cursor: pointer;
      color: var(--muted); font-size: .85rem; transition: all .3s;
    }
    .filters button:hover { color: var(--ink); border-color: var(--faint); }
    .filters button.active { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
    sup { font-size: .65em; opacity: .7; }

    .grid {
      list-style: none; padding: 0; margin: 4rem 0 0; display: grid; gap: 1.1rem;
      grid-template-columns: repeat(4, 1fr); grid-auto-rows: 220px; grid-auto-flow: dense;
    }
    li { animation: pop .8s var(--ease) both; }
    @keyframes pop { from { opacity: 0; transform: scale(.94) translateY(20px); } }
    .wide { grid-column: span 2; }
    .tall { grid-row: span 2; }
    .photo {
      position: relative; width: 100%; height: 100%; padding: 0; border: 0; cursor: zoom-in; border-radius: 16px; overflow: hidden;
      background: var(--bg-soft); transform: rotate(var(--r)); transition: transform .6s var(--ease), box-shadow .6s;
    }
    .photo img { width: 100%; height: 100%; object-fit: cover; transition: scale 1.2s var(--ease), filter .6s; filter: saturate(.9);
      translate: 0 var(--py, 0%); scale: var(--s, 1.18); }
    .photo:hover { transform: rotate(0) scale(1.02); box-shadow: 0 30px 60px -20px rgba(0,0,0,.8); z-index: 2; }
    .photo:hover img { --s: 1.26; filter: saturate(1.05); }
    .overlay {
      position: absolute; inset: auto 0 0 0; padding: 1.2rem; display: flex; flex-direction: column; align-items: flex-start; gap: .3rem; text-align: left;
      background: linear-gradient(transparent, rgba(0,0,0,.75)); opacity: 0; transform: translateY(10px); transition: all .5s var(--ease);
    }
    .photo:hover .overlay, .photo:focus-visible .overlay { opacity: 1; transform: none; }
    .overlay { color: #fff; }
    .overlay small { color: rgba(255,255,255,.75) !important; }
    .overlay strong { font-family: var(--serif); font-weight: 400; font-size: 1.25rem; }
    .overlay small { color: var(--muted); font-size: .75rem; }

    .lightbox {
      position: fixed; inset: 0; z-index: 200; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 1rem;
      padding: 2rem; background: color-mix(in srgb, var(--bg) 95%, transparent); backdrop-filter: blur(10px); animation: fadein .4s both;
    }
    @keyframes fadein { from { opacity: 0; } }
    figure { margin: 0 auto; display: grid; grid-template-columns: minmax(0, auto) 320px; gap: 2.5rem; align-items: end; max-height: 100%; }
    figure img { max-height: 82vh; max-width: 100%; border-radius: 12px; animation: zoomin .6s var(--ease) both; }
    @keyframes zoomin { from { opacity: 0; transform: scale(.96); } }
    figcaption h3 { font-family: var(--serif); font-weight: 300; font-size: 2.4rem; margin: 1rem 0 .5rem; line-height: 1.05; }
    figcaption p { color: var(--muted); margin: 0 0 1.5rem; font-size: 1.1rem; }
    figcaption small { color: var(--faint); }
    .lb-nav, .lb-close {
      background: none; border: 1px solid var(--line); border-radius: 50%; width: 56px; height: 56px; cursor: pointer; font-size: 1.2rem;
      transition: background .3s, color .3s;
    }
    .lb-nav:hover, .lb-close:hover { background: var(--accent); color: var(--on-accent); }
    .lb-close { position: absolute; top: 1.5rem; right: 1.5rem; width: 48px; height: 48px; }

    @media (max-width: 900px) {
      .grid { grid-template-columns: repeat(2, 1fr); grid-auto-rows: 170px; }
      .overlay { opacity: 1; transform: none; }
      .lightbox { grid-template-columns: 1fr 1fr; padding: 4.5rem 1rem 1rem; align-content: center; }
      figure { grid-column: 1 / -1; grid-row: 1; grid-template-columns: 1fr; gap: 1rem; }
      figure img { max-height: 60vh; margin: 0 auto; }
      figcaption h3 { font-size: 1.7rem; }
      .lb-nav.prev { justify-self: start; } .lb-nav.next { justify-self: end; }
    }
  `,
})
export class Memories {
  protected readonly lens = inject(LensService);
  private readonly store = inject(PortfolioStore);
  private readonly all = computed(() => this.store.data().memories);

  protected readonly filters: { value: Lens; label: string }[] = [
    { value: 'all', label: 'Tout' },
    { value: 'pro', label: 'Pro' },
    { value: 'perso', label: 'Perso' },
  ];

  protected readonly visible = computed<Memory[]>(() => this.all().filter((m) => this.lens.shows(m.facet)));
  protected readonly active = signal<number | null>(null);
  protected readonly current = computed(() => {
    const i = this.active();
    return i === null ? null : (this.visible()[i] ?? null);
  });

  constructor() {
    // Bloque le scroll de la page quand la visionneuse est ouverte.
    effect(() => {
      document.body.style.overflow = this.active() === null ? '' : 'hidden';
    });
  }

  protected count(l: Lens): number {
    return l === 'all' ? this.all().length : this.all().filter((m) => m.facet === l).length;
  }

  /** Légère inclinaison « polaroid » différente pour chaque photo. */
  protected tilt(i: number): string {
    return `${[-1.2, 0.8, -0.4, 1.1, -0.9, 0.5][i % 6]}deg`;
  }

  protected open(i: number): void {
    this.active.set(i);
  }
  protected close(): void {
    this.active.set(null);
  }
  protected step(dir: number, e?: Event): void {
    e?.stopPropagation();
    const n = this.visible().length;
    this.active.update((i) => (i === null ? null : (i + dir + n) % n));
  }
  protected onKey(e: KeyboardEvent): void {
    if (this.active() === null) return;
    if (e.key === 'Escape') this.close();
    if (e.key === 'ArrowRight') this.step(1);
    if (e.key === 'ArrowLeft') this.step(-1);
  }
}
