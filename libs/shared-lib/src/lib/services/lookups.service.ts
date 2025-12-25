import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, from, of } from 'rxjs';
import { map, tap, catchError, switchMap } from 'rxjs/operators';
import { UntilDestroy } from '@ngneat/until-destroy';

interface LookupCache {
  data: any[];
  timestamp: number;
}

@Injectable({
  providedIn: 'root',
})
@UntilDestroy({ checkProperties: true })
export class LookupService {
  private readonly DB_NAME = 'LookupsDB';
  private readonly STORE_NAME = 'lookups';
  private dbInitialized: Promise<IDBDatabase>;
  private db: IDBDatabase | null = null;

  constructor() {
    this.dbInitialized = this.initDB();
  }

  private initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (this.db) {
        resolve(this.db);
        return;
      }

      const request = indexedDB.open(this.DB_NAME, 1);

      request.onerror = () => {
        console.error('Error opening IndexedDB');
        reject(request.error);
      };

      request.onsuccess = (event: any) => {
        this.db = event.target.result;
        this.cleanExpiredCache();
        resolve(event.target.result);
      };

      request.onupgradeneeded = (event: any) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          db.createObjectStore(this.STORE_NAME);
        }
      };
    });
  }

  private async cleanExpiredCache(): Promise<void> {
    if (!this.db) return;

    const transaction = this.db.transaction([this.STORE_NAME], 'readwrite');
    const store = transaction.objectStore(this.STORE_NAME);
    const request = store.openCursor();

    request.onsuccess = (event: any) => {
      const cursor = event.target.result;
      if (cursor) {
        const cache = cursor.value as LookupCache;
        if (!this.isValidCache(cache.timestamp)) {
          cursor.delete();
        }
        cursor.continue();
      }
    };

    request.onerror = () => {
      console.error('Error cleaning expired cache');
    };
  }

  private isValidCache(timestamp: number): boolean {
    const cacheDate = new Date(timestamp);
    const now = new Date();

    return (
      cacheDate.getDate() === now.getDate() &&
      cacheDate.getMonth() === now.getMonth() &&
      cacheDate.getFullYear() === now.getFullYear()
    );
  }

  private async getFromDB(key: string): Promise<LookupCache | null> {
    await this.dbInitialized;

    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.STORE_NAME], 'readonly');
      const store = transaction.objectStore(this.STORE_NAME);
      const request = store.get(key);

      request.onerror = () => {
        reject('Error fetching from IndexedDB');
      };

      request.onsuccess = () => {
        const cache = request.result as LookupCache;
        if (cache && this.isValidCache(cache.timestamp)) {
          resolve(cache);
        } else {
          if (cache) {
            this.removeFromDB(key);
          }
          resolve(null);
        }
      };
    });
  }

  private async saveToDB(key: string, data: any[]): Promise<void> {
    await this.dbInitialized;

    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(this.STORE_NAME);
      const cache: LookupCache = {
        data,
        timestamp: Date.now(),
      };

      const request = store.put(cache, key);

      request.onerror = () => {
        reject('Error saving to IndexedDB');
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }

  private async removeFromDB(key: string): Promise<void> {
    await this.dbInitialized;

    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(this.STORE_NAME);
      const request = store.delete(key);

      request.onerror = () => {
        reject('Error removing from IndexedDB');
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }

  getLookup(lookupType: string, lookupObs: Observable<any>): Observable<any[]> {
    return from(this.getFromDB(lookupType)).pipe(
      switchMap((cache) => {
        if (cache?.data) {
          return of(cache.data);
        }

        return lookupObs.pipe(
          map((response) => {
            const data = response?.result || [];
            if (!data.length) return data;
            this.saveToDB(lookupType, data);
            return data;
          })
        );
      }),
      catchError(() => {
        console.log(`Cache error for ${lookupType}, fetching from API`);
        return lookupObs.pipe(map((response) => response?.result || []));
      })
    );
  }

  getSessionLookup(lookupType: string, lookupObs: Observable<any>): Observable<any[]> {
    const sessionKey = `session_${lookupType}`;
    return this.getLookup(sessionKey, lookupObs);
  }

  async clearLookup(lookupType: string): Promise<void> {
    return this.removeFromDB(lookupType);
  }

  async clearAllLookups(): Promise<void> {
    await this.dbInitialized;

    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(this.STORE_NAME);
      const request = store.clear();

      request.onerror = () => reject('Error clearing all lookups');
      request.onsuccess = () => resolve();
    });
  }

  async clearSessionLookups(): Promise<void> {
    await this.dbInitialized;

    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(this.STORE_NAME);
      const request = store.openCursor();

      request.onerror = () => {
        reject('Error clearing session lookups');
      };

      request.onsuccess = (event: any) => {
        const cursor = event.target.result;
        if (cursor) {
          if (cursor.key.toString().startsWith('session_')) {
            cursor.delete();
          }
          cursor.continue();
        } else {
          resolve();
        }
      };
    });
  }
}
