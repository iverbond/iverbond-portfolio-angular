import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { PortfolioStore } from '../shared/portfolio.store';

@Component({
  selector: 'app-hero',
  template: `
    @let p = data().profile;
    <header class="hero" id="top">
      <div class="glow" aria-hidden="true"></div>
      <div class="container grid">
        <div class="copy">
          <p class="hello">Bonjour, je suis</p>
          <h1 class="name" [attr.aria-label]="p.name">
            @for (ch of letters(); track $index) {
              <span class="l" aria-hidden="true"><span class="in" [style.animation-delay.ms]="200 + $index * 70">{{ ch }}</span></span>
            }
          </h1>
          <p class="roles" aria-live="polite">
            <span class="static">Et je suis</span>
            <span class="rotator">
              @for (r of p.roles; track r; let i = $index) {
                <em [class.on]="i === roleIndex()">{{ r }}</em>
              }
            </span>
          </p>
          <p class="tagline">{{ p.tagline }}</p>
          <p class="term" aria-hidden="true"><span class="prompt">&gt;</span> status --now <span class="out">building_products · {{ p.roles.length }} roles · online</span><span class="caret"></span></p>
          <div class="meta">
            <span>◎ {{ p.location }}</span>
            <a href="#memories" class="cta">Ouvrir l’album <span aria-hidden="true">↘</span></a>
          </div>
        </div>
        <figure class="portrait">
          <img [src]="p.portrait" [alt]="'Portrait de ' + p.name" fetchpriority="high" />
          <figcaption>Pro <i>&</i> perso — une seule histoire</figcaption>
        </figure>
      </div>
      <a href="#histoire" class="scroll" aria-label="Descendre"><span></span></a>
    </header>

    <div class="marquee" aria-hidden="true">
      <div class="track">
        @for (_ of [0, 1]; track $index) {
          @for (v of words(); track $index) {
            <span>{{ v }}</span><i>✦</i>
          }
        }
      </div>
    </div>
  `,
  styles: `
    .hero { position: relative; min-height: 100svh; display: flex; align-items: center; padding: 8rem 0 5rem; overflow: hidden; }
    .glow {
      position: absolute; width: 70vw; height: 70vw; right: -20vw; top: -20vw; border-radius: 50%;
      background: radial-gradient(circle, color-mix(in srgb, var(--accent) 22%, transparent), transparent 65%);
      filter: blur(40px); animation: float 14s ease-in-out infinite alternate;
    }
    @keyframes float { to { transform: translate(-8vw, 10vw) scale(1.1); } }
    .grid { position: relative; display: grid; grid-template-columns: 1.35fr 1fr; gap: clamp(2rem, 6vw, 6rem); align-items: center; }
    .hello { margin: 0; color: var(--muted); letter-spacing: .1em; animation: fade 1s .1s both; }
    .name { font-family: var(--serif); font-weight: 300; font-size: clamp(4rem, 13vw, 11.5rem); line-height: .9; letter-spacing: -.045em; margin: .5rem 0 1.5rem; }
    .name .l, .name .in { display: inline-block; }
    .name .in { animation: rise 1.1s var(--ease) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(60%) rotate(6deg); filter: blur(8px); } }
    @keyframes fade { from { opacity: 0; transform: translateY(14px); } }
    .roles { display: flex; gap: .6rem; font-size: clamp(1.2rem, 2.4vw, 1.9rem); font-family: var(--serif); margin: 0; animation: fade 1s .9s both; }
    .static { color: var(--muted); }
    .rotator { position: relative; display: inline-grid; }
    .rotator em { grid-area: 1 / 1; color: var(--accent); opacity: 0; transform: translateY(70%); transition: opacity .6s, transform .8s var(--ease); white-space: nowrap; }
    .rotator em.on { opacity: 1; transform: none; }
    .term { display: none; }
    .tagline { max-width: 34rem; color: var(--muted); margin: 1.6rem 0 2.2rem; animation: fade 1s 1.1s both; }
    .meta { display: flex; align-items: center; gap: 2rem; flex-wrap: wrap; font-size: .85rem; color: var(--muted); animation: fade 1s 1.3s both; }
    .cta {
      text-decoration: none; color: var(--bg); background: var(--ink); padding: .9rem 1.6rem; border-radius: 99px; font-weight: 500;
      transition: background .4s, transform .4s var(--ease);
    }
    .cta:hover { background: var(--accent); color: var(--on-accent); transform: translateY(-2px); }
    .portrait { margin: 0; position: relative; }
    .portrait img { animation: fade 1.4s .5s both; }
    .portrait img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 999px 999px 18px 18px; box-shadow: 0 40px 80px -30px rgba(0,0,0,.45); }
    .portrait::before {
      content: ''; position: absolute; inset: -14px; border: 1px solid var(--line);
      border-radius: 999px 999px 26px 26px; pointer-events: none;
    }
    figcaption {
      position: absolute; left: -2rem; bottom: 2rem; background: var(--bg-soft); border: 1px solid var(--line);
      padding: .7rem 1.1rem; border-radius: 99px; font-size: .8rem; font-family: var(--serif);
    }
    figcaption i { color: var(--accent); }
    .scroll { position: absolute; left: 50%; bottom: 2rem; width: 22px; height: 36px; border: 1px solid var(--faint); border-radius: 12px; }
    .scroll span { position: absolute; left: 50%; top: 7px; width: 2px; height: 7px; margin-left: -1px; background: var(--ink); border-radius: 2px; animation: wheel 1.8s infinite; }
    @keyframes wheel { 60% { transform: translateY(10px); opacity: 0; } 100% { opacity: 0; } }
    .marquee { border-block: 1px solid var(--line); overflow: hidden; padding: 1.4rem 0; }
    .track { display: flex; gap: 2.5rem; width: max-content; animation: slide 40s linear infinite; font-family: var(--serif); font-size: clamp(1.6rem, 3.6vw, 3rem); font-style: italic; font-weight: 300; }
    .track i { color: var(--accent); font-style: normal; font-size: .6em; align-self: center; }
    @keyframes slide { to { transform: translateX(-50%); } }
    @media (max-width: 900px) {
      .grid { grid-template-columns: 1fr; }
      .portrait { max-width: min(280px, 72%); order: -1; margin: 0 auto 1rem; }
      figcaption { left: 50%; transform: translateX(-50%); white-space: nowrap; bottom: -1rem; }
      .scroll { display: none; }
    }
  `,
})
export class Hero {
  private readonly store = inject(PortfolioStore);
  protected readonly data = this.store.data;
  protected readonly letters = computed(() => [...this.data().profile.name]);
  protected readonly words = computed(() => [...this.data().values, ...this.data().profile.roles]);
  protected readonly roleIndex = signal(0);

  constructor() {
    const id = setInterval(() => this.roleIndex.update((i) => (i + 1) % Math.max(1, this.data().profile.roles.length)), 2600);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
