import { STORAGE } from '../config';
import { parseEquipment, parseRecipe } from '../recipes/schema';
import type { EquipmentProfile, Recipe } from '../recipes/types';

export interface KafeStore {
  listRecipes(): Promise<Recipe[]>;
  putRecipe(recipe: Recipe): Promise<void>;
  deleteRecipe(id: string): Promise<void>;
  listEquipment(): Promise<EquipmentProfile[]>;
  putEquipment(item: EquipmentProfile): Promise<void>;
  deleteEquipment(id: string): Promise<void>;
  clear(): Promise<void>;
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(STORAGE.dbName, STORAGE.dbVersion);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('recipes')) db.createObjectStore('recipes', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('equipment')) db.createObjectStore('equipment', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open kafe database'));
  });
}

export class IndexedDbStore implements KafeStore {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private db(): Promise<IDBDatabase> {
    if (!this.dbPromise) this.dbPromise = openDatabase();
    return this.dbPromise;
  }

  private async all<T>(storeName: string): Promise<T[]> {
    const db = await this.db();
    const tx = db.transaction(storeName, 'readonly');
    return requestToPromise(tx.objectStore(storeName).getAll() as IDBRequest<T[]>);
  }

  private async put(storeName: string, value: unknown): Promise<void> {
    const db = await this.db();
    const tx = db.transaction(storeName, 'readwrite');
    await requestToPromise(tx.objectStore(storeName).put(value));
  }

  private async remove(storeName: string, id: string): Promise<void> {
    const db = await this.db();
    const tx = db.transaction(storeName, 'readwrite');
    await requestToPromise(tx.objectStore(storeName).delete(id));
  }

  async listRecipes(): Promise<Recipe[]> {
    const rows = await this.all<unknown>('recipes');
    return rows.flatMap((row) => {
      const parsed = parseRecipe(row);
      return parsed.ok ? [parsed.value] : [];
    });
  }

  async putRecipe(recipe: Recipe): Promise<void> {
    await this.put('recipes', recipe);
  }

  async deleteRecipe(id: string): Promise<void> {
    await this.remove('recipes', id);
  }

  async listEquipment(): Promise<EquipmentProfile[]> {
    const rows = await this.all<unknown>('equipment');
    return rows.flatMap((row) => {
      const parsed = parseEquipment(row);
      return parsed.ok ? [parsed.value] : [];
    });
  }

  async putEquipment(item: EquipmentProfile): Promise<void> {
    await this.put('equipment', item);
  }

  async deleteEquipment(id: string): Promise<void> {
    await this.remove('equipment', id);
  }

  async clear(): Promise<void> {
    const db = await this.db();
    const tx = db.transaction(['recipes', 'equipment'], 'readwrite');
    await Promise.all([
      requestToPromise(tx.objectStore('recipes').clear()),
      requestToPromise(tx.objectStore('equipment').clear()),
    ]);
  }
}

export class MemoryStore implements KafeStore {
  private recipes = new Map<string, Recipe>();
  private equipment = new Map<string, EquipmentProfile>();

  async listRecipes(): Promise<Recipe[]> {
    return [...this.recipes.values()].map((recipe) => ({ ...recipe }));
  }

  async putRecipe(recipe: Recipe): Promise<void> {
    this.recipes.set(recipe.id, { ...recipe });
  }

  async deleteRecipe(id: string): Promise<void> {
    this.recipes.delete(id);
  }

  async listEquipment(): Promise<EquipmentProfile[]> {
    return [...this.equipment.values()].map((item) => ({ ...item }));
  }

  async putEquipment(item: EquipmentProfile): Promise<void> {
    this.equipment.set(item.id, { ...item });
  }

  async deleteEquipment(id: string): Promise<void> {
    this.equipment.delete(id);
  }

  async clear(): Promise<void> {
    this.recipes.clear();
    this.equipment.clear();
  }
}

export async function deleteKafeDatabase(): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(STORAGE.dbName);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error('Could not delete kafe database'));
    request.onblocked = () => resolve();
  });
}
