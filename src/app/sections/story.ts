import { Component, inject } from '@angular/core';
import { PortfolioStore } from '../shared/portfolio.store';
import { LensService } from '../shared/lens.service';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-story',
  imports: [RevealDirective],
  template: `
    @let p = data().profile;
    <section class="section manifesto">
      <div class="container narrow">
        <span class="eyebrow" reveal>Pourquoi ce portfolio</span>
        @for (line of p.manifesto; track $index) {
          @if ($first) {
            <p class="lead">@for (w of words(line); track $index) {<span class="w">{{ w }} </span>}</p>
          } @else {
            <p [reveal]="$index * 120">{{ line }}</p>
          }
        }
        <p class="sign" reveal>— {{ p.signature }}</p>
      </div>
    </section>

    <section class="section" id="histoire">
      <div class="container">
        <span class="eyebrow" reveal>Histoire</span>
        <h2 class="display" reveal>Les chapitres <em>qui m’ont fait.</em></h2>

        <ol class="timeline">
          <span class="line-fill" aria-hidden="true"></span>
          @for (c of data().chapters; track $index) {
            <li [class.right]="$odd" [class.dimmed]="!lens.shows(c.facet)" reveal>
              <span class="dot" [class]="c.facet"></span>
              <div class="card">
                <div class="head">
                  <span class="year">{{ c.year }}</span>
                  <span class="tag" [class]="c.facet">{{ c.facet === 'pro' ? 'Pro' : 'Perso' }}</span>
                </div>
                <h3>{{ c.title }}</h3>
                <p>{{ c.text }}</p>
              </div>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
  styles: `
    .narrow { max-width: 920px; }
    .manifesto p { font-family: var(--serif); font-weight: 300; font-size: clamp(1.25rem, 2.4vw, 1.8rem); line-height: 1.45; color: var(--muted); margin: 1.6rem 0 0; }
    .manifesto p.lead { font-size: clamp(2rem, 4.6vw, 3.6rem); line-height: 1.12; color: var(--ink); margin-top: 2rem; letter-spacing: -.01em; }
    .manifesto .sign { font-style: italic; color: var(--accent-ink); font-size: 1.4rem; }

    .timeline { list-style: none; padding: 0; margin: 5rem 0 0; position: relative; }
    .timeline::before, .line-fill { content: ''; position: absolute; left: 50%; top: 0; bottom: 0; width: 1px; background: var(--line); }
    .line-fill { width: 2px; margin-left: -.5px; background: linear-gradient(var(--navy), var(--brand) 50%, var(--teal)); transform-origin: top; }
    li { position: relative; width: 50%; padding: 0 4rem 4rem 0; transition: opacity .6s, filter .6s, transform 1.1s var(--ease); }
    li.right { margin-left: 50%; padding: 0 0 4rem 4rem; }
    .dot { position: absolute; top: .6rem; right: -7px; width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--bg); box-shadow: 0 0 0 1px currentColor; background: currentColor; }
    .dot.pro { color: var(--pro); } .dot.perso { color: var(--perso); }
    li.right .dot { right: auto; left: -7px; }
    .card { background: linear-gradient(160deg, var(--bg-soft), transparent); border: 1px solid var(--line); border-radius: 20px; padding: 2rem; transition: border-color .4s, transform .5s var(--ease); }
    .card:hover { border-color: color-mix(in srgb, var(--accent) 50%, transparent); transform: translateY(-4px); }
    .head { display: flex; align-items: center; justify-content: space-between; }
    .year { font-family: var(--serif); font-size: 2.4rem; font-weight: 300; color: var(--accent-ink); line-height: 1; }
    h3 { font-family: var(--serif); font-weight: 400; font-size: 1.6rem; margin: 1rem 0 .4rem; }
    .card p { margin: 0; color: var(--muted); }
    @media (max-width: 800px) {
      .timeline::before, .line-fill { left: 7px; }
      li, li.right { width: 100%; margin: 0; padding: 0 0 2.5rem 2.6rem; }
      .dot, li.right .dot { left: 0; right: auto; }
    }
  `,
})
export class Story {
  protected words(s: string): string[] {
    return s.split(/\s+/).filter(Boolean);
  }
  protected readonly lens = inject(LensService);
  protected readonly data = inject(PortfolioStore).data;
}
