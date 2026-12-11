import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { AdminApi, ChapterRow, Toast } from './api';
import { apiError } from './auth';
import { Icon } from './icons';

type Draft = Omit<ChapterRow, 'id' | 'position'> & { id?: number };
const EMPTY: Draft = { year: '', title: '', text: '', facet: 'pro' };

@Component({
  selector: 'admin-chapters',
  imports: [FormsModule, CdkDropList, CdkDrag, CdkDragHandle, Icon],
  template: `
    <div class="a-page">
      <header class="a-head">
        <div><p class="kicker">Histoire</p><h1>Les chapitres <em>qui m’ont fait</em></h1></div>
        <button class="a-btn primary" (click)="startNew()"><a-icon name="plus" />Nouveau chapitre</button>
      </header>
      <div class="a-split">
        <section class="main">
          <p class="a-hint" style="margin-bottom: 12px">Fais glisser pour réordonner. L’ordre ici est celui de la frise sur le site.</p>
          <div class="a-list" cdkDropList (cdkDropListDropped)="reorder($event)">
            @for (c of items(); track c.id) {
              <div class="a-item" cdkDrag [class.on]="c.id === draft()?.id" (click)="select(c)" role="button" tabindex="0" (keydown.enter)="select(c)">
                <span class="grip" cdkDragHandle aria-label="Déplacer"><a-icon name="grip" [size]="16" /></span>
                <span class="year">{{ c.year }}</span>
                <span class="txt"><b>{{ c.title }}</b><small>{{ c.text }}</small></span>
                <span class="a-tag" [class]="c.facet">{{ c.facet }}</span>
              </div>
            } @empty { <p class="a-empty">Aucun chapitre. Commence par « Nouveau chapitre ».</p> }
          </div>
        </section>
        <aside class="side a-card">
          @if (draft(); as d) {
            <form class="a-form" (ngSubmit)="save()">
              <h2 style="margin: 0">{{ d.id ? 'Modifier le chapitre' : 'Nouveau chapitre' }}</h2>
              <div class="a-row">
                <label class="a-field">Année<input name="year" [(ngModel)]="d.year" required maxlength="40" placeholder="2021, Aujourd’hui…" /></label>
                <div class="a-field">Facette
                  <div class="a-facet">
                    <button type="button" class="pro" [class.on]="d.facet === 'pro'" (click)="d.facet = 'pro'">Pro</button>
                    <button type="button" class="perso" [class.on]="d.facet === 'perso'" (click)="d.facet = 'perso'">Perso</button>
                  </div>
                </div>
              </div>
              <label class="a-field">Titre<input name="title" [(ngModel)]="d.title" required maxlength="190" /></label>
              <label class="a-field">Récit<textarea name="text" rows="7" [(ngModel)]="d.text" required maxlength="3000"></textarea></label>
              <div style="display: flex; gap: 10px">
                <button class="a-btn light" style="flex: 1" type="submit" [disabled]="busy()">Enregistrer</button>
                @if (d.id) { <button class="a-btn danger icon" type="button" (click)="remove()" aria-label="Supprimer"><a-icon name="trash" /></button> }
              </div>
            </form>
          } @else {
            <p class="a-empty">Sélectionne un chapitre, ou crée-en un nouveau.</p>
          }
        </aside>
      </div>
    </div>
  `,
  styles: `
    .year { font-family: var(--serif); font-size: 22px; font-weight: 300; color: var(--pro-ink); min-width: 110px; }
    .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .txt b { font-size: 15px; font-weight: 500; }
    .txt small { font-size: 13px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    @media (max-width: 560px) { .year { min-width: 0; font-size: 18px; } }
  `,
})
export default class AdminChapters {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(Toast);
  protected readonly items = signal<ChapterRow[]>([]);
  protected readonly draft = signal<Draft | null>(null);
  protected readonly busy = signal(false);

  constructor() { this.load(); }
  private async load() { this.items.set(await this.api.list<ChapterRow>('chapters')); }

  protected select(c: ChapterRow) { this.draft.set({ ...c }); }
  protected startNew() { this.draft.set({ ...EMPTY }); }

  protected async save() {
    const d = this.draft();
    if (!d) return;
    this.busy.set(true);
    const body = { year: d.year, title: d.title, text: d.text, facet: d.facet };
    try {
      if (d.id) {
        const row = await this.api.update<ChapterRow>('chapters', d.id, body);
        this.items.update((l) => l.map((x) => (x.id === row.id ? row : x)));
      } else {
        const row = await this.api.create<ChapterRow>('chapters', body);
        this.items.update((l) => [...l, row]);
        this.draft.set({ ...row });
      }
      this.toast.show('Chapitre enregistré');
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    } finally {
      this.busy.set(false);
    }
  }

  protected async remove() {
    const d = this.draft();
    if (!d?.id || !confirm(`Supprimer le chapitre « ${d.title} » ?`)) return;
    try {
      await this.api.remove('chapters', d.id);
      this.items.update((l) => l.filter((x) => x.id !== d.id));
      this.draft.set(null);
      this.toast.show('Chapitre supprimé');
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    }
  }

  protected async reorder(ev: CdkDragDrop<unknown>) {
    const list = [...this.items()];
    moveItemInArray(list, ev.previousIndex, ev.currentIndex);
    this.items.set(list);
    await this.api.reorder('chapters', list.map((c) => c.id)).catch((e) => { this.toast.show(apiError(e), 'err'); this.load(); });
  }
}
