import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { defaultParams } from '../src/engine/defaults';
import { applyRecipeImport, exportBackup, parseBackup, withConflicts } from '../src/recipes/backup';
import { createRecipe, duplicateRecipe } from '../src/recipes/schema';
import { IndexedDbStore, MemoryStore } from '../src/storage/db';

function sample(name: string) {
  return createRecipe({
    name,
    coffeeName: 'House blend',
    notes: 'Private note',
    rating: 4,
    favourite: true,
    machineName: null,
    tasting: null,
    params: defaultParams(),
  });
}

describe('recipe management', () => {
  it('creates, edits, duplicates and deletes recipes in memory', async () => {
    const store = new MemoryStore();
    const recipe = sample('Morning');
    await store.putRecipe(recipe);
    const edited = { ...recipe, name: 'Morning edited', dose: 18.5, updatedAt: new Date().toISOString() };
    await store.putRecipe(edited);
    const copy = duplicateRecipe(edited, '(copy)');
    await store.putRecipe(copy);
    const listed = await store.listRecipes();
    expect(listed).toHaveLength(2);
    expect(listed.find((item) => item.id === recipe.id)?.name).toBe('Morning edited');
    expect(copy.id).not.toBe(recipe.id);
    expect(copy.name).toContain('(copy)');
    await store.deleteRecipe(recipe.id);
    expect(await store.listRecipes()).toHaveLength(1);
  });

  it('persists recipes in IndexedDB across store instances', async () => {
    const first = new IndexedDbStore();
    await first.clear();
    const recipe = sample('Persisted');
    await first.putRecipe(recipe);
    const second = new IndexedDbStore();
    const listed = await second.listRecipes();
    expect(listed.some((item) => item.id === recipe.id && item.name === 'Persisted')).toBe(true);
    await second.deleteRecipe(recipe.id);
  });

  it('exports, previews and imports without silently overwriting', async () => {
    const existing = sample('Existing');
    const backup = exportBackup([existing], [], { language: 'bg', sound: false });
    const parsed = parseBackup(JSON.parse(JSON.stringify(backup)));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const preview = withConflicts(parsed.preview, [existing], []);
    expect(preview.conflicts).toEqual([existing.id]);
    const kept = applyRecipeImport([existing], preview.recipes, 'keep-both');
    expect(kept).toHaveLength(2);
    expect(kept.filter((item) => item.id === existing.id)).toHaveLength(1);
    const skipped = applyRecipeImport([existing], preview.recipes, 'skip');
    expect(skipped).toHaveLength(1);
    const replaced = applyRecipeImport([existing], [{ ...existing, name: 'Replaced' }], 'replace', [existing.id]);
    expect(replaced[0].name).toBe('Replaced');
    const untouched = applyRecipeImport([existing], [{ ...existing, name: 'Replaced' }], 'replace', []);
    expect(untouched.find((item) => item.id === existing.id)?.name).toBe('Existing');
    expect(untouched).toHaveLength(2);
  });

  it('rejects a malformed backup', () => {
    expect(parseBackup({ format: 'nope' }).ok).toBe(false);
    expect(parseBackup({ format: 'kafe-backup', version: 1, recipes: [{ name: 'x' }] }).ok).toBe(true);
    const parsed = parseBackup({ format: 'kafe-backup', version: 1, recipes: [{ name: 'x' }] });
    if (parsed.ok) expect(parsed.preview.invalid).toHaveLength(1);
  });
});
