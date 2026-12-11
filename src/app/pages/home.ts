import { Component, DestroyRef, ElementRef, Injector, afterNextRender, effect, inject, untracked } from '@angular/core';
import { Nav } from '../sections/nav';
import { Hero } from '../sections/hero';
import { Story } from '../sections/story';
import { Projects } from '../sections/projects';
import { Memories } from '../sections/memories';
import { Offscreen } from '../sections/offscreen';
import { Contact } from '../sections/contact';
import { PortfolioStore } from '../shared/portfolio.store';

@Component({
  selector: 'app-home',
  imports: [Nav, Hero, Story, Projects, Memories, Offscreen, Contact],
  template: `
    <app-nav />
    <main>
      <app-hero />
      <app-story />
      <app-projects />
      <app-memories />
      <app-offscreen />
      <app-contact />
    </main>
  `,
})
export default class Home {
  private readonly el = inject(ElementRef<HTMLElement>);
  private cleanup?: () => void;

  constructor() {
    const store = inject(PortfolioStore);
    store.load();
    inject(DestroyRef).onDestroy(() => this.cleanup?.());

    // Les animations se branchent une fois le contenu final affiché.
    let started = false;
    effect(() => {
      if (!store.ready() || started) return;
      started = true;
      untracked(() =>
        afterNextRender(async () => {
          const { initScrollFx } = await import('../shared/scroll-fx');
          this.cleanup = initScrollFx(this.el.nativeElement);
        }, { injector: this.injector }),
      );
    });
  }

  private readonly injector = inject(Injector);
}
