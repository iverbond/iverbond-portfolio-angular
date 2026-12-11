import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { Facet, Lens } from '../data/portfolio.model';

/**
 * « La lentille » : l'état global qui bascule le portfolio entre
 * la facette pro, la facette perso, ou les deux.
 * Elle teinte tout le site (variable CSS --accent via data-lens).
 */
@Injectable({ providedIn: 'root' })
export class LensService {
  private readonly doc = inject(DOCUMENT);
  readonly lens = signal<Lens>('all');

  constructor() {
    effect(() => {
      this.doc.documentElement.dataset['lens'] = this.lens();
    });
  }

  set(lens: Lens): void {
    this.lens.set(lens);
  }

  /** Un élément de cette facette est-il mis en avant par la lentille actuelle ? */
  shows(facet: Facet): boolean {
    const l = this.lens();
    return l === 'all' || l === facet;
  }
}
