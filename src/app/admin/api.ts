import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Facet } from '../data/portfolio.model';

export interface ChapterRow { id: number; year: string; title: string; text: string; facet: Facet; position: number }
export interface ProjectRow {
  id: number; name: string; kind: string; pitch: string; role: string; stack: string[]; url: string | null; accent: string; position: number;
}
export interface MemoryRow {
  id: number; src: string; title: string; caption: string; date: string; place: string;
  facet: Facet; shape: 'square' | 'tall' | 'wide'; visible: 0 | 1; position: number;
}
export interface MessageRow { id: number; name: string; email: string; body: string; read_at: string | null; created_at: string }
export interface Stats {
  memories: { total: number; pro: number; perso: number };
  chapters: { total: number; pro: number; perso: number };
  projects: { total: number };
  messages: { total: number; unread: number };
}
export type Collection = 'chapters' | 'projects' | 'memories';

/** Accès au back office. Toutes les méthodes renvoient des promesses. */
@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/admin';

  stats() { return firstValueFrom(this.http.get<Stats>(`${this.base}/stats`)); }

  list<T>(c: Collection) { return firstValueFrom(this.http.get<T[]>(`${this.base}/${c}`)); }
  create<T>(c: Collection, body: Partial<T>) { return firstValueFrom(this.http.post<T>(`${this.base}/${c}`, body)); }
  update<T>(c: Collection, id: number, body: Partial<T>) { return firstValueFrom(this.http.patch<T>(`${this.base}/${c}/${id}`, body)); }
  remove(c: Collection, id: number) { return firstValueFrom(this.http.delete(`${this.base}/${c}/${id}`)); }
  reorder(c: Collection, ids: number[]) { return firstValueFrom(this.http.put(`${this.base}/${c}/order`, { ids })); }

  upload(files: File[], facet: Facet) {
    const fd = new FormData();
    files.forEach((f) => fd.append('photos', f));
    fd.append('facet', facet);
    return firstValueFrom(this.http.post<MemoryRow[]>(`${this.base}/memories/upload`, fd));
  }

  settings() { return firstValueFrom(this.http.get<Record<string, any>>(`${this.base}/settings`)); }
  saveSetting(key: string, value: unknown) { return firstValueFrom(this.http.put(`${this.base}/settings/${key}`, { value })); }

  messages() { return firstValueFrom(this.http.get<MessageRow[]>(`${this.base}/messages`)); }
  markMessage(id: number, read: boolean) { return firstValueFrom(this.http.patch(`${this.base}/messages/${id}`, { read })); }
  deleteMessage(id: number) { return firstValueFrom(this.http.delete(`${this.base}/messages/${id}`)); }

  changePassword(current: string, next: string) {
    return firstValueFrom(this.http.put('/api/auth/password', { current, next }));
  }
}

/** Notifications simples (« Enregistré », erreurs). */
@Injectable({ providedIn: 'root' })
export class Toast {
  readonly msg = signal<{ text: string; kind: 'ok' | 'err' } | null>(null);
  private t?: ReturnType<typeof setTimeout>;
  show(text: string, kind: 'ok' | 'err' = 'ok') {
    this.msg.set({ text, kind });
    clearTimeout(this.t);
    this.t = setTimeout(() => this.msg.set(null), 3200);
  }
}
