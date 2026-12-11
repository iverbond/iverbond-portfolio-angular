import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PORTFOLIO } from '../data/portfolio.data';
import { Portfolio } from '../data/portfolio.model';

/**
 * Contenu du site public. Démarre avec les données locales (affichage
 * immédiat, et repli si l'API est injoignable), puis charge la version
 * administrée depuis le back office.
 */
@Injectable({ providedIn: 'root' })
export class PortfolioStore {
  private readonly http = inject(HttpClient);
  readonly data = signal<Portfolio>(PORTFOLIO);
  /** Passe à true dès que l'API a répondu (ou échoué). */
  readonly ready = signal(false);
  private loaded = false;

  load(): void {
    if (this.loaded) return;
    this.loaded = true;
    this.http.get<Portfolio>('/api/portfolio').subscribe({
      next: (p) => {
        if (p?.profile) this.data.set(p);
        this.ready.set(true);
      },
      error: () => {
        console.info('API indisponible : contenu local affiché');
        this.ready.set(true);
      },
    });
  }
}
