import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { AdminApi, MemoryRow, Toast } from './api';
import { apiError } from './auth';
import { Icon } from './icons';
import { Facet, Lens } from '../data/portfolio.model';

@Component({
  selector: 'admin-memories',
  imports: [FormsModule, CdkDropList, CdkDrag, Icon],
  template: `
    <div class="a-page">
      <header class="a-head">
        <div>
          <p class="kicker">Album</p>
          <h1>Memories, <em>pro &amp; perso</em></h1>
        </div>
        <div class="a-seg" role="group" aria-label="Filtrer">
          @for (t of tabs; track t.value) {
            <button [class.on]="tab() === t.value" (click)="tab.set(t.value)">{{ t.label }} · {{ count(t.value) }}</button>
          }
        </div>
      </header>

      <div class="drop" [class.over]="dragOver()" [class.busy]="uploading()" role="button" tabindex="0"
           aria-label="Ajouter des photos" (click)="picker.click()" (keydown.enter)="picker.click()" (keydown.space)="$event.preventDefault(); picker.click()"
           (dragover)="$event.preventDefault(); dragOver.set(true)" (dragleave)="dragOver.set(false)" (drop)="onDrop($event)">
        <a-icon name="upload" [size]="34" />
        <span class="txt">
          <strong>{{ uploading() ? 'Envoi en cours…' : 'Glisse tes photos ici, ou clique pour choisir' }}</strong>
          <small>JPG, PNG, WebP ou GIF · 8 Mo max par photo</small>
        </span>
        <div class="opts" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()">
          <span class="lbl">Ajouter comme</span>
          <div class="a-facet" role="group" aria-label="Facette des nouvelles photos">
            <button type="button" class="pro" [class.on]="uploadFacet() === 'pro'" (click)="uploadFacet.set('pro')">Pro</button>
            <button type="button" class="perso" [class.on]="uploadFacet() === 'perso'" (click)="uploadFacet.set('perso')">Perso</button>
          </div>
          <button type="button" class="a-btn primary" [disabled]="uploading()" (click)="picker.click()">
            <a-icon name="upload" [size]="16" /> Choisir des photos
          </button>
        </div>
        <input #picker type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple (change)="onPick($event)" hidden />
      </div>

      <div class="a-split">
        <section class="main">
          @if (tab() === 'all') { <p class="a-hint" style="margin-bottom: 12px">Fais glisser les vignettes pour changer l’ordre dans l’album.</p> }
          <div class="grid" cdkDropList cdkDropListOrientation="mixed" [cdkDropListDisabled]="tab() !== 'all'" (cdkDropListDropped)="reorder($event)">
            @for (m of shown(); track m.id) {
              <button class="tile" cdkDrag [class.on]="m.id === selId()" [class.hidden]="!m.visible" (click)="select(m)">
                <span class="img"><img [src]="'/' + m.src" [alt]="m.title" loading="lazy" />
                  <span class="a-tag badge" [class]="m.facet">{{ m.facet }}</span>
                  @if (!m.visible) { <span class="eye" title="Masquée sur le site"><a-icon name="eyeoff" [size]="14" /></span> }
                </span>
                <span class="meta"><b>{{ m.title }}</b><small>{{ m.place || '—' }} · {{ m.date || '—' }}</small></span>
              </button>
            } @empty {
              <p class="a-empty">Aucune photo ici pour l’instant.</p>
            }
          </div>
        </section>

        <aside class="side a-card">
          @if (edit(); as e) {
            <form class="a-form" (ngSubmit)="save()">
              <img class="preview" [src]="'/' + e.src" [alt]="e.title" />
              <h2 style="margin: 0">Modifier la photo</h2>
              <label class="a-field">Titre<input name="title" [(ngModel)]="e.title" required maxlength="190" /></label>
              <label class="a-field">Légende<textarea name="caption" rows="3" [(ngModel)]="e.caption" maxlength="2000"></textarea></label>
              <div class="a-row">
                <label class="a-field">Date<input name="date" [(ngModel)]="e.date" placeholder="2024 ou Mars 2024" maxlength="40" /></label>
                <label class="a-field">Lieu<input name="place" [(ngModel)]="e.place" maxlength="190" /></label>
              </div>
              <div class="a-field">Facette
                <div class="a-facet">
                  <button type="button" class="pro" [class.on]="e.facet === 'pro'" (click)="e.facet = 'pro'">Pro</button>
                  <button type="button" class="perso" [class.on]="e.facet === 'perso'" (click)="e.facet = 'perso'">Perso</button>
                </div>
              </div>
              <label class="a-field">Format dans la mosaïque
                <select name="shape" [(ngModel)]="e.shape">
                  <option value="square">Carré</option><option value="tall">Portrait (haut)</option><option value="wide">Paysage (large)</option>
                </select>
              </label>
              <label class="a-switch">Visible sur le site<input type="checkbox" name="visible" [(ngModel)]="e.visibleBool" /></label>
              <div style="display: flex; gap: 10px">
                <button class="a-btn light" style="flex: 1" type="submit" [disabled]="busy()">Enregistrer</button>
                <button class="a-btn danger icon" type="button" (click)="remove()" aria-label="Supprimer la photo"><a-icon name="trash" /></button>
              </div>
            </form>
          } @else {
            <p class="a-empty">Sélectionne une photo pour modifier son titre, sa légende, sa date, son lieu ou sa facette.</p>
          }
        </aside>
      </div>
    </div>
  `,
  styles: `
    .drop {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 18px; text-align: center;
      border: 1.5px dashed var(--line-strong); border-radius: 20px; padding: 30px; background: var(--bg-soft); cursor: pointer; color: var(--pro); transition: border-color .2s, background .2s;
    }
    .drop.over { border-color: var(--pro); background: var(--hover); }
    .drop strong { display: block; font-weight: 500; color: var(--ink); }
    .drop small { font-size: 13px; color: var(--muted); }
    .drop.busy { opacity: .7; pointer-events: none; }
    .drop:focus-visible { outline: 2px solid var(--pro); outline-offset: 3px; }
    .drop .txt { text-align: left; }
    .drop .opts { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; cursor: default; }
    .drop .lbl { font-size: 13px; color: var(--muted); }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 14px; }
    .tile { padding: 0; border: 2px solid var(--line); border-radius: 16px; overflow: hidden; background: var(--bg-soft); cursor: pointer; text-align: left; color: var(--ink); font: inherit; }
    .tile.on { border-color: var(--pro); }
    .tile.hidden img { opacity: .4; }
    .img { display: block; position: relative; aspect-ratio: 4 / 3; }
    .img img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .badge { position: absolute; top: 10px; left: 10px; padding: 4px 9px; border-radius: 99px; background: rgba(8,11,18,.72); }
    .eye { position: absolute; top: 10px; right: 10px; width: 26px; height: 26px; border-radius: 8px; background: rgba(8,11,18,.72); display: grid; place-items: center; }
    .meta { display: flex; flex-direction: column; padding: 12px 14px; }
    .meta b { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta small { font-size: 12px; color: var(--muted); }
    .preview { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px; }
  `,
})
export default class AdminMemories {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(Toast);
  protected readonly items = signal<MemoryRow[]>([]);
  protected readonly tab = signal<Lens>('all');
  protected readonly selId = signal<number | null>(null);
  protected readonly edit = signal<(MemoryRow & { visibleBool: boolean }) | null>(null);
  protected readonly busy = signal(false);
  protected readonly uploading = signal(false);
  protected readonly dragOver = signal(false);
  protected readonly uploadFacet = signal<Facet>('perso');
  protected readonly tabs: { value: Lens; label: string }[] = [
    { value: 'all', label: 'Tout' }, { value: 'pro', label: 'Pro' }, { value: 'perso', label: 'Perso' },
  ];
  protected readonly shown = computed(() => this.items().filter((m) => this.tab() === 'all' || m.facet === this.tab()));

  constructor() {
    this.load();
  }

  private async load() {
    this.items.set(await this.api.list<MemoryRow>('memories'));
  }

  protected count(l: Lens) {
    return this.items().filter((m) => l === 'all' || m.facet === l).length;
  }

  protected select(m: MemoryRow) {
    this.selId.set(m.id);
    this.edit.set({ ...m, visibleBool: !!m.visible });
  }

  protected onPick(e: Event) {
    const input = e.target as HTMLInputElement;
    this.upload([...(input.files ?? [])]);
    input.value = '';
  }

  protected onDrop(e: DragEvent) {
    e.preventDefault();
    this.dragOver.set(false);
    this.upload([...(e.dataTransfer?.files ?? [])].filter((f) => f.type.startsWith('image/')));
  }

  private async upload(files: File[]) {
    if (!files.length) return;
    this.uploading.set(true);
    try {
      const created = await this.api.upload(files, this.uploadFacet());
      this.items.update((l) => [...l, ...created]);
      this.toast.show(`${created.length} photo(s) ajoutée(s)`);
      if (created[0]) this.select(created[0]);
    } catch (e) {
      this.toast.show(apiError(e), 'err');
    } finally {
      this.uploading.set(false);
    }
  }

  protected async save() {
    const e = this.edit();
    if (!e) return;
    this.busy.set(true);
    try {
      const row = await this.api.update<MemoryRow>('memories', e.id, {
        title: e.title, caption: e.caption, date: e.date, place: e.place, facet: e.facet, shape: e.shape,
        visible: (e.visibleBool ? 1 : 0) as 0 | 1,
      });
      this.items.update((l) => l.map((x) => (x.id === row.id ? row : x)));
      this.toast.show('Photo enregistrée');
    } catch (err) {
      this.toast.show(apiError(err), 'err');
    } finally {
      this.busy.set(false);
    }
  }

  protected async remove() {
    const e = this.edit();
    if (!e || !confirm(`Supprimer « ${e.title} » définitivement ?`)) return;
    try {
      await this.api.remove('memories', e.id);
      this.items.update((l) => l.filter((x) => x.id !== e.id));
      this.edit.set(null);
      this.selId.set(null);
      this.toast.show('Photo supprimée');
    } catch (err) {
      this.toast.show(apiError(err), 'err');
    }
  }

  protected async reorder(ev: CdkDragDrop<unknown>) {
    const list = [...this.items()];
    moveItemInArray(list, ev.previousIndex, ev.currentIndex);
    this.items.set(list);
    try {
      await this.api.reorder('memories', list.map((m) => m.id));
    } catch (err) {
      this.toast.show(apiError(err), 'err');
      this.load();
    }
  }
}
