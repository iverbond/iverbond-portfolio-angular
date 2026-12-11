import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

/** Fait apparaître l'élément en douceur quand il entre dans l'écran. */
@Directive({ selector: '[reveal]', host: { class: 'reveal' } })
export class RevealDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  /** Délai en ms, pratique pour décaler les éléments d'une liste. */
  readonly reveal = input<number | ''>('');
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    const node = this.el.nativeElement as HTMLElement;
    const delay = this.reveal();
    if (typeof delay === 'number') node.style.transitionDelay = `${delay}ms`;

    if (typeof IntersectionObserver === 'undefined') {
      node.classList.add('is-in');
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            node.classList.add('is-in');
            this.observer?.disconnect();
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    this.observer.observe(node);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
