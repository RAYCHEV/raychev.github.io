import { describe, expect, it } from 'vitest';
import { SITE_LABEL } from '../src/config';
import { defaultParams } from '../src/engine/defaults';
import { createRecipe } from '../src/recipes/schema';
import { drawRecipeCard, footerFits, planRecipeCard, type DrawContext } from '../src/recipes/image';

function recipe() {
  return createRecipe({
    name: 'Morning Espresso',
    coffeeName: 'Кисело кафе',
    notes: 'Лична бележка',
    rating: 0,
    favourite: false,
    machineName: null,
    tasting: null,
    params: defaultParams(),
  });
}

function mockContext() {
  const texts: string[] = [];
  const ctx: DrawContext = {
    fillStyle: '',
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    fillRect() {},
    fillText(text: string) {
      texts.push(text);
    },
    beginPath() {},
    arc() {},
    fill() {},
  };
  return { ctx, texts };
}

describe('recipe image generation', () => {
  it('keeps the required footer readable inside every card size', () => {
    for (const size of ['card', 'square', 'story'] as const) {
      const plan = planRecipeCard({ name: 'Morning Espresso', coffeeName: '', notes: 'secret', recipe: recipe() }, 'en', size, false);
      expect(plan.footer.text).toBe(SITE_LABEL);
      expect(footerFits(plan)).toBe(true);
      expect(plan.texts.some((item) => item.text === SITE_LABEL)).toBe(true);
      expect(plan.texts.some((item) => item.text.includes('secret'))).toBe(false);
    }
  });

  it('renders Bulgarian labels and leaves user recipe names untranslated', () => {
    const plan = planRecipeCard(
      { name: 'Morning Espresso', coffeeName: 'Кисело кафе', notes: 'Лична бележка', recipe: recipe() },
      'bg',
      'card',
      true,
    );
    const { ctx, texts } = mockContext();
    drawRecipeCard(ctx, plan);
    expect(texts).toContain('Morning Espresso');
    expect(texts).toContain('Кисело кафе');
    expect(texts.some((text) => text.includes('щраквания'))).toBe(true);
    expect(texts.some((text) => text.includes('Лична бележка'))).toBe(true);
    expect(texts).toContain('theXcoder.com/kafe');
  });
});
