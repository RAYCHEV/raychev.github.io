import { BASE_PATH, SHARE_VERSION } from '../config';
import { hydrateParams } from '../engine/hydrate';
import { validateParams } from '../engine/validate';
import type { EspressoParams } from '../engine/types';
import { isKnownGrinder } from '../grinders/registry';
import type { BurrId } from '../grinders/types';
import type { Recipe } from './types';

export interface SharePayload {
  v: 1;
  m: 'espresso';
  n: string;
  c: string;
  r: EspressoParams['roast'];
  g: string;
  k: number;
  z: number;
  d: number;
  y: number;
  t: number;
  s: number;
  p: number;
  i: number;
  b: number;
  bt: EspressoParams['basketType'];
  pk: EspressoParams['puckPrep'];
  a: number;
  va: EspressoParams['variety'];
  w: EspressoParams['water'];
  mn?: string;
  notes?: string;
  rpm?: number;
  burr?: string;
  cb?: string;
  rev?: string;
  ref?: number;
  model?: string;
  adj?: string;
}

export interface SharedRecipe {
  name: string;
  coffeeName: string;
  notes: string;
  machineName: string | null;
  params: EspressoParams;
  grinderUnavailable: boolean;
  storedGrinderId: string;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(text: string): string {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/');
  const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function payloadFromRecipe(recipe: Pick<Recipe, 'name' | 'coffeeName' | 'notes' | 'machineName'> & { params: EspressoParams }, includeNotes: boolean): SharePayload {
  const payload: SharePayload = {
    v: SHARE_VERSION,
    m: 'espresso',
    n: recipe.name.slice(0, 80),
    c: recipe.coffeeName.slice(0, 80),
    r: recipe.params.roast,
    g: recipe.params.grinderId,
    k: recipe.params.grindClicks,
    z: recipe.params.zeroClicks,
    d: recipe.params.dose,
    y: recipe.params.yield,
    t: recipe.params.temperature,
    s: recipe.params.time,
    p: recipe.params.pressure,
    i: recipe.params.preinfusion,
    b: recipe.params.basketCapacity,
    bt: recipe.params.basketType,
    pk: recipe.params.puckPrep,
    a: recipe.params.coffeeAgeDays,
    va: recipe.params.variety,
    w: recipe.params.water,
  };
  if (recipe.machineName) payload.mn = recipe.machineName.slice(0, 80);
  if (includeNotes && recipe.notes.trim()) payload.notes = recipe.notes.trim().slice(0, 600);
  if (recipe.params.rpm != null) payload.rpm = recipe.params.rpm;
  if (recipe.params.burrId) payload.burr = recipe.params.burrId;
  if (recipe.params.customBurr) payload.cb = recipe.params.customBurr.slice(0, 80);
  if (recipe.params.hardwareRevision) payload.rev = recipe.params.hardwareRevision.slice(0, 40);
  if (recipe.params.referenceDial != null) payload.ref = recipe.params.referenceDial;
  return payload;
}

export function encodeShare(payload: SharePayload): string {
  return toBase64Url(JSON.stringify(payload));
}

export function decodeShare(raw: string): { ok: true; value: SharedRecipe } | { ok: false; error: string } {
  if (!raw || raw.length > 6000) return { ok: false, error: 'share payload is missing or too large' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(fromBase64Url(raw));
  } catch {
    return { ok: false, error: 'share payload is not valid' };
  }
  if (!parsed || typeof parsed !== 'object') return { ok: false, error: 'share payload is not an object' };
  const value = parsed as Record<string, unknown>;
  if (value.v !== SHARE_VERSION) return { ok: false, error: 'unsupported share version' };
  if (value.m !== 'espresso') return { ok: false, error: 'unsupported brewing method' };
  const grinderId = typeof value.g === 'string' ? value.g : '';
  const name = typeof value.n === 'string' ? value.n.trim().slice(0, 80) : '';
  const coffeeName = typeof value.c === 'string' ? value.c.trim().slice(0, 80) : '';
  const notes = typeof value.notes === 'string' ? value.notes.trim().slice(0, 600) : '';
  const machineName = typeof value.mn === 'string' && value.mn.trim() ? value.mn.trim().slice(0, 80) : null;
  if (!isKnownGrinder(grinderId)) {
    if (typeof value.d !== 'number' || typeof value.y !== 'number' || typeof value.k !== 'number') {
      return { ok: false, error: 'share payload is incomplete' };
    }
    return {
      ok: true,
      value: {
        name,
        coffeeName,
        notes,
        machineName,
        params: hydrateParams({
          dose: value.d,
          yield: value.y,
          grindClicks: value.k,
          zeroClicks: value.z,
          temperature: value.t,
          time: value.s,
          roast: value.r,
          pressure: value.p,
          preinfusion: value.i,
          basketCapacity: value.b,
          basketType: value.bt,
          puckPrep: value.pk,
          coffeeAgeDays: value.a,
          variety: value.va,
          water: value.w,
        }),
        grinderUnavailable: true,
        storedGrinderId: grinderId || 'unknown',
      },
    };
  }
  const params = hydrateParams({
    grinderId,
    dose: value.d,
    yield: value.y,
    grindClicks: value.k,
    zeroClicks: value.z,
    temperature: value.t,
    time: value.s,
    roast: value.r,
    pressure: value.p,
    preinfusion: value.i,
    basketCapacity: value.b,
    basketType: value.bt,
    puckPrep: value.pk,
    coffeeAgeDays: value.a,
    variety: value.va,
    water: value.w,
    rpm: value.rpm,
    burrId: value.burr as BurrId | undefined,
    customBurr: value.cb,
    hardwareRevision: value.rev,
    referenceDial: value.ref,
  });
  const checked = validateParams(params);
  if (!checked.ok) return { ok: false, error: checked.issues.join('; ') };
  return {
    ok: true,
    value: {
      name,
      coffeeName,
      notes,
      machineName,
      params: checked.params,
      grinderUnavailable: false,
      storedGrinderId: checked.params.grinderId,
    },
  };
}

export function recipeShareUrl(origin: string, encoded: string): string {
  const root = origin.replace(/\/$/, '');
  return `${root}${BASE_PATH}?r=${encodeURIComponent(encoded)}`;
}
