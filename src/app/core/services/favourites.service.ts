import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';

export const FAVOURITES_STORAGE_KEY = 'bikeshare.favourites';

@Injectable({ providedIn: 'root' })
export class FavouritesService {
  private readonly idsSubject = new BehaviorSubject<string[]>([]);
  private initialized = false;

  readonly ids$: Observable<string[]> = this.idsSubject.asObservable();

  constructor(private readonly storage: StorageService) {}

  get snapshot(): string[] {
    return this.idsSubject.value;
  }

  get idSet(): Set<string> {
    return new Set(this.idsSubject.value);
  }

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }
    this.initialized = true;
    const stored = await this.storage.get<string[]>(FAVOURITES_STORAGE_KEY);
    this.idsSubject.next(Array.isArray(stored) ? stored : []);
  }

  isFavourite(id: string): boolean {
    return this.idsSubject.value.includes(id);
  }

  async toggle(id: string): Promise<boolean> {
    const current = this.idsSubject.value;
    const exists = current.includes(id);
    const next = exists ? current.filter((item) => item !== id) : [...current, id];
    this.idsSubject.next(next);
    await this.storage.set(FAVOURITES_STORAGE_KEY, next);
    return !exists;
  }

  async remove(id: string): Promise<void> {
    const next = this.idsSubject.value.filter((item) => item !== id);
    this.idsSubject.next(next);
    await this.storage.set(FAVOURITES_STORAGE_KEY, next);
  }

  async clear(): Promise<void> {
    this.idsSubject.next([]);
    await this.storage.remove(FAVOURITES_STORAGE_KEY);
  }
}
