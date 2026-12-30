import { CARD_SIZES, SITE_LABEL, type CardSizeId } from '../config';
import { simulate } from '../engine/simulate';
import { getGrinder } from '../grinders/registry';
import { translate, type MessageKey } from '../i18n';
import type { Language } from '../storage/settings';
import { recipeToParams } from './schema';
import type { Recipe } from './types';

export interface CardText {
  text: string;
  x: number;
  y: number;
  size: number;
  align: CanvasTextAlign;
  font: 'sans' | 'serif';
  weight: 400 | 600;
  color: string;
}

export interface CardRect {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  radius?: number;
}

export interface RecipeCardPlan {
  width: number;
  height: number;
  background: string;
  rects: CardRect[];
  texts: CardText[];
  footer: { text: string; x: number; y: number; size: number };
  scale: {
    x: number;
    y: number;
    width: number;
    height: number;
    position: number;
    stops: Array<{ offset: number; color: string }>;
  };
}

export interface CardSource {
  name: string;
  coffeeName: string;
  notes: string;
  recipe: Recipe;
}

function clip(text: string, max: number): string {
  const value = text.trim();
  if (value.length <= max) return value;
  return `${value.slice(0, Math.max(0, max - 1))}…`;
}

function zoneKey(zone: string): MessageKey {
  return `zone.${zone}` as MessageKey;
}

export function planRecipeCard(
  source: CardSource,
  language: Language,
  sizeId: CardSizeId,
  includeNotes: boolean,
): RecipeCardPlan {
  const size = CARD_SIZES[sizeId];
  const params = recipeToParams(source.recipe);
  const unavailable = source.recipe.grinderUnavailable || !getGrinder(source.recipe.grinderId);
  const result = unavailable
    ? { scalePosition: 0.5, zone: 'golden' as const }
    : simulate(params);
  const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(language, key, vars);
  const compact = sizeId === 'square';
  const story = sizeId === 'story';
  const pad = 72;
  const titleSize = compact ? 54 : story ? 72 : 64;
  const bodySize = compact ? 30 : 34;
  const name = clip(source.name || t('app.name'), compact ? 28 : 36);
  const texts: CardText[] = [];
  const rects: CardRect[] = [];

  rects.push({ x: 0, y: 0, width: size.width, height: size.height, color: '#f6f0e6' });
  rects.push({ x: 0, y: 0, width: size.width, height: 18, color: '#3c2415' });

  let y = story ? 160 : compact ? 88 : 110;
  texts.push({ text: 'kafe', x: pad, y, size: 42, align: 'left', font: 'serif', weight: 600, color: '#3c2415' });
  y += story ? 110 : 86;
  texts.push({ text: name, x: pad, y, size: titleSize, align: 'left', font: 'serif', weight: 600, color: '#24180f' });

  if (source.coffeeName.trim()) {
    y += compact ? 52 : 64;
    texts.push({
      text: clip(source.coffeeName, 42),
      x: pad,
      y,
      size: bodySize,
      align: 'left',
      font: 'sans',
      weight: 400,
      color: '#6e5b4c',
    });
  }

  y += compact ? 64 : 78;
  const grinder = getGrinder(source.recipe.grinderId);
  const grindLabel =
    grinder?.grindUnit === 'dial'
      ? `${t('param.grind')}: ${source.recipe.grindClicks.toFixed(1)}`
      : t('image.clicks', { clicks: source.recipe.grindClicks });
  texts.push({
    text: `${t(`roast.${source.recipe.roast}` as MessageKey)}  ·  ${source.recipe.grinderModel || grinder?.name || source.recipe.grinderId}`,
    x: pad,
    y,
    size: bodySize,
    align: 'left',
    font: 'sans',
    weight: 400,
    color: '#3c2415',
  });
  y += compact ? 40 : 46;
  texts.push({
    text: grindLabel,
    x: pad,
    y,
    size: bodySize,
    align: 'left',
    font: 'sans',
    weight: 400,
    color: '#3c2415',
  });
  if (grinder?.motor.kind === 'variable' && source.recipe.rpm != null) {
    y += compact ? 40 : 46;
    texts.push({
      text: `${t('param.rpm')}: ${source.recipe.rpm} RPM`,
      x: pad,
      y,
      size: bodySize,
      align: 'left',
      font: 'sans',
      weight: 400,
      color: '#3c2415',
    });
  }
  if (source.recipe.burrId) {
    y += compact ? 40 : 46;
    const burrName =
      source.recipe.burrId === 'custom' && source.recipe.customBurr
        ? source.recipe.customBurr
        : t(`burr.${source.recipe.burrId}` as MessageKey);
    texts.push({
      text: `${t('param.burrs')}: ${burrName}`,
      x: pad,
      y,
      size: bodySize,
      align: 'left',
      font: 'sans',
      weight: 400,
      color: '#3c2415',
    });
  }

  y += compact ? 78 : 96;
  texts.push({
    text: t('image.doseYield', { dose: source.recipe.dose, yield: source.recipe.yield }),
    x: pad,
    y,
    size: compact ? 48 : 56,
    align: 'left',
    font: 'serif',
    weight: 600,
    color: '#24180f',
  });

  y += compact ? 58 : 70;
  const ratio = (source.recipe.yield / source.recipe.dose).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  texts.push({
    text: `${t('image.ratio')}  1:${ratio}`,
    x: pad,
    y,
    size: bodySize,
    align: 'left',
    font: 'sans',
    weight: 600,
    color: '#3c2415',
  });

  y += compact ? 52 : 62;
  const pressure = `${source.recipe.pressure} bar`;
  const pre = source.recipe.preinfusion > 0 ? `  ·  ${source.recipe.preinfusion} ${t('unit.s')}` : '';
  texts.push({
    text: `${source.recipe.temperature} ${t('unit.c')}  ·  ${source.recipe.time} ${t('unit.s')}  ·  ${pressure}${pre}`,
    x: pad,
    y,
    size: bodySize,
    align: 'left',
    font: 'sans',
    weight: 400,
    color: '#3c2415',
  });

  const scaleY = y + (story ? 90 : compact ? 56 : 72);
  const scale = {
    x: pad,
    y: scaleY,
    width: size.width - pad * 2,
    height: 28,
    position: result.scalePosition,
    stops: [
      { offset: 0, color: '#1b7a45' },
      { offset: 0.22, color: '#3f9a58' },
      { offset: 0.4, color: '#c9a227' },
      { offset: 0.5, color: '#e6c04a' },
      { offset: 0.6, color: '#c9a227' },
      { offset: 0.78, color: '#c45145' },
      { offset: 1, color: '#6e1c18' },
    ],
  };

  const zoneLabelY = scaleY + 78;
  texts.push({
    text: unavailable ? t('sim.grinderUnavailable') : result.zone === 'golden' ? t('image.balanced') : t(zoneKey(result.zone)),
    x: pad,
    y: zoneLabelY,
    size: bodySize,
    align: 'left',
    font: 'sans',
    weight: 600,
    color: result.zone === 'golden' ? '#8a6a12' : result.zone.includes('under') ? '#1b7a45' : '#8e2f2a',
  });

  if (includeNotes && source.notes.trim()) {
    texts.push({
      text: `${t('image.notes')}: ${clip(source.notes, compact ? 70 : 110)}`,
      x: pad,
      y: zoneLabelY + (story ? 90 : 64),
      size: 28,
      align: 'left',
      font: 'sans',
      weight: 400,
      color: '#6e5b4c',
    });
  }

  const footerBand = 132;
  rects.push({ x: 0, y: size.height - footerBand, width: size.width, height: footerBand, color: '#3c2415' });
  const footer = {
    text: SITE_LABEL,
    x: size.width / 2,
    y: size.height - 52,
    size: 32,
  };
  texts.push({
    text: footer.text,
    x: footer.x,
    y: footer.y,
    size: footer.size,
    align: 'center',
    font: 'sans',
    weight: 600,
    color: '#f4efe6',
  });

  return {
    width: size.width,
    height: size.height,
    background: '#f6f0e6',
    rects,
    texts,
    footer,
    scale,
  };
}

export interface DrawContext {
  fillStyle: string | CanvasGradient | CanvasPattern;
  font: string;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  fillRect(x: number, y: number, w: number, h: number): void;
  fillText(text: string, x: number, y: number): void;
  beginPath(): void;
  arc(x: number, y: number, r: number, start: number, end: number): void;
  fill(): void;
  createLinearGradient?(x0: number, y0: number, x1: number, y1: number): {
    addColorStop(offset: number, color: string): void;
  };
}

export function drawRecipeCard(ctx: DrawContext, plan: RecipeCardPlan): void {
  ctx.fillStyle = plan.background;
  ctx.fillRect(0, 0, plan.width, plan.height);
  for (const rect of plan.rects) {
    ctx.fillStyle = rect.color;
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  }
  if (ctx.createLinearGradient) {
    const gradient = ctx.createLinearGradient(plan.scale.x, plan.scale.y, plan.scale.x + plan.scale.width, plan.scale.y);
    plan.scale.stops.forEach((stop) => gradient.addColorStop(stop.offset, stop.color));
    ctx.fillStyle = gradient as CanvasGradient;
    ctx.fillRect(plan.scale.x, plan.scale.y, plan.scale.width, plan.scale.height);
  } else {
    const segment = plan.scale.width / Math.max(1, plan.scale.stops.length - 1);
    plan.scale.stops.forEach((stop, index) => {
      if (index === plan.scale.stops.length - 1) return;
      ctx.fillStyle = stop.color;
      ctx.fillRect(plan.scale.x + segment * index, plan.scale.y, segment + 0.5, plan.scale.height);
    });
  }
  const markerX = plan.scale.x + plan.scale.width * plan.scale.position;
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(markerX - 3, plan.scale.y - 8, 6, plan.scale.height + 16);
  ctx.fillStyle = '#3c2415';
  ctx.beginPath();
  ctx.arc(markerX, plan.scale.y + plan.scale.height / 2, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.textBaseline = 'alphabetic';
  for (const item of plan.texts) {
    const family = item.font === 'serif' ? 'Kafe Serif' : 'Kafe Sans';
    ctx.font = `${item.weight} ${item.size}px "${family}", sans-serif`;
    ctx.textAlign = item.align;
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, item.x, item.y);
  }
}

export function footerFits(plan: RecipeCardPlan): boolean {
  return (
    plan.footer.text === SITE_LABEL &&
    plan.footer.y < plan.height - 24 &&
    plan.footer.y > plan.height - 120 &&
    plan.footer.y + 8 < plan.height
  );
}
