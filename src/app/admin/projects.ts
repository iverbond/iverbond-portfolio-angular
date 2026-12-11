import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { AdminApi, ProjectRow, Toast } from './api';
import { apiError } from './auth';
import { Icon } from './icons';

type Draft = { id?: number; name: string; kind: string; pitch: string; role: string; stackText: string; url: string; accent: string };
const EMPTY: Draft = { name: '', kind: '', pitch: '', role: '', stackText: '', url: '', accent: '#1e7fcb' };

@Component({
  selector: 'admin-projects',
  imports: [FormsModule, CdkDropList, CdkDrag, CdkDragHandle, Icon],
  template: `
    <div class="a-page">
      <header class="a-head">
        <div><p class="kicker">Projets</p><h1>Ce que je <em>construis</em></h1></div>
        <button class="a-btn primary" (click)="startNew()"><a-icon name="plus" />Nouveau projet</button>
      </header>
      <div class="a-split">
        <section class="main">
          <div class="a-list" cdkDropList (cdkDropListDropped)="reorder($event)">
            @for (p of items(); track p.id; let i = $index) {
              <div class="a-item" cdkDrag [class.on]="p.id === draft()?.id" (click)="select(p)" role="button" tabindex="0" (keydown.enter)="select(p)">
                <span class="grip" cdkDragHandle aria-label="Déplacer"><a-icon name="grip" [size]="16" /></span>
                <span class="num" [style.color]="p.accent">0{{ i + 1 }}</span>
                <span class="txt"><b>{{ p.name }}</b><small>{{ p.kind }} · {{ p.role }}</small></span>
              </div>
            } @empty { <p class="a-empty">Aucun projet pour l’instant.</p> }
          </div>
        </section>
        <aside class="side a-card">
          @if (draft(); as d) {
            <form class="a-form" (ngSubmit)="save()">
              <h2 style="margin: 0">{{ d.id ? 'Modifier le projet' : 'Nouveau projet' }}</h2>
              <label class="a-field">Nom<input name="name" [(ngModel)]="d.name" required maxlength="190" /></label>
              <div class="a-row">
                <label class="a-field">Type<input name="kind" [(ngModel)]="d.kind" maxlength="190" placeholder="Plateforme, média…" /></label>
                <label class="a-field">Couleur<input name="accent" type="color" [(ngModel)]="d.accent" /></label>
              </div>
              <label class="a-field">Description<textarea name="pitch" rows="4" [(ngModel)]="d.pitch" required maxlength="3000"></textarea></label>
              <label class="a-field">Ton rôle<input name="role" [(ngModel)]="d.role" maxlength="190" /></label>
              <label class="a-field">Technologies (séparées par des virgules)<input name="stack" [(ngModel)]="d.stackText" /></label>
              <label class="a-field">Lien (optionnel)<input name="url" type="url" [(ngModel)]="d.url" placeholder="https://…" /></label>
              <div style="display: flex; gap: 10px">
                <button class="a-btn light" style="flex: 1" type="submit" [disabled]="busy()">Enregistrer</button>
                @if (d.id) { <button class="a-btn danger icon" type="button" (click)="remove()" aria-label="Supprimer"><a-icon name="trash" /></button> }
              </div>
            </form>
          } @else {
            <p class="a-empty">Sélectionne un projet, ou crée-en un nouveau.</p>
          }
        </aside>
      </div>
    </div>
  `,
  styles: `
    .num { font-family: var(--serif); font-size: 28px; font-weight: 300; min-width: 44px; }
    .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .txt b { font-size: 16px; font-weight: 500; }
    .txt small { font-size: 13px; color: var(--muted); }
  `,
})
export default class AdminProjects {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(Toast);
  protected readonly items = signal<ProjectRow[]>([]);
  protected readonly draft = signal<Draft | null>(null);
  protected readonly busy = signal(false);

  constructor() { this.load(); }
  private async load() { this.items.set(await this.api.list<ProjectRow>('projects')); }

  protected select(p: ProjectRow) {
    this.draft.set({ id: p.id, name: p.name, kind: p.kind, pitch: p.pitch, role: p.role, stackText: p.stack.join(', '), url: p.url ?? '', accent: p.accent });
  }
  protected startNew() { this.draft.set({ ...EMPTY }); }

  protected async save() {
    const d = this.draft();
    if (!d) return;
    this.busy.set(true);
    const body = {
      name: d.name, kind: d.kind, pitch: d.pitch, role: d.role, accent: d.accent,
      stack: d.stackText.split(',').map((s) => s.trim()).filter(Boolean),
      url: d.url.trim() || null,
    };
    try {
      if (d.id) {
        const row = await this.api.update<ProjectRow>('projects', d.id, body);
        this.items.update((l) => l.map((x) => (x.id === row.id ? row : x)));
      } else {
        const row = await this.api.create<ProjectRow>('projects', body);
        this.items.update((l) => [...l, row]);
        this.select(row);
      }
      this.toast.show('Projet enregistré');
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    } finally {
      this.busy.set(false);
    }
  }

  protected async remove() {
    const d = this.draft();
    if (!d?.id || !confirm(`Supprimer le projet « ${d.name} » ?`)) return;
    try {
      await this.api.remove('projects', d.id);
      this.items.update((l) => l.filter((x) => x.id !== d.id));
      this.draft.set(null);
      this.toast.show('Projet supprimé');
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    }
  }

  protected async reorder(ev: CdkDragDrop<unknown>) {
    const list = [...this.items()];
    moveItemInArray(list, ev.previousIndex, ev.currentIndex);
    this.items.set(list);
    await this.api.reorder('projects', list.map((p) => p.id)).catch((e) => { this.toast.show(apiError(e), 'err'); this.load(); });
  }
}
