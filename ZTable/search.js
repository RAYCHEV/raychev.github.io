/* Search in Bulgarian, English, and common Latin spellings of Bulgarian. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ZSearch = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const GROUPS = {
    protein: 'protein',
    proteins: 'protein',
    протеин: 'protein',
    протеини: 'protein',
    carbohydrate: 'carbohydrate',
    carbohydrates: 'carbohydrate',
    carb: 'carbohydrate',
    carbs: 'carbohydrate',
    въглехидрат: 'carbohydrate',
    въглехидрати: 'carbohydrate',
    fat: 'fat',
    fats: 'fat',
    мазнина: 'fat',
    мазнини: 'fat',
    combined: 'combined',
    комбиниран: 'combined',
    комбинирани: 'combined',
  };

  const UNITS = {
    g: 'g',
    gr: 'g',
    gram: 'g',
    grams: 'g',
    г: 'g',
    гр: 'g',
    ml: 'ml',
    mls: 'ml',
    milliliter: 'ml',
    milliliters: 'ml',
    мл: 'ml',
    pcs: 'pcs',
    pc: 'pcs',
    piece: 'pcs',
    pieces: 'pcs',
    бр: 'pcs',
    tsp: 'tsp',
    'ч.л': 'tsp',
    'ч л': 'tsp',
  };

  const COLORS = {
    green: 'green',
    зелен: 'green',
    зелена: 'green',
    orange: 'orange',
    оранжев: 'orange',
    оранжева: 'orange',
    red: 'red',
    червен: 'red',
    червена: 'red',
  };

  const BASE_MAP = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'g',
    д: 'd',
    е: 'e',
    з: 'z',
    и: 'i',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    ч: 'ch',
    ш: 'sh',
    щ: 'sht',
    ь: '',
  };

  /* Complete spellings, not a single canonical form. й/ж/ц/ъ/я vary by habit. */
  const SCHEMES = [
    { ж: 'zh', й: 'y', х: 'h', ц: 'ts', ъ: 'a', ю: 'yu', я: 'ya' },
    { ж: 'j', й: 'i', х: 'h', ц: 'c', ъ: 'a', ю: 'ju', я: 'ja' },
    { ж: 'j', й: 'i', х: 'h', ц: 'c', ъ: 'a', ю: 'yu', я: 'ya' },
    { ж: 'j', й: 'y', х: 'h', ц: 'c', ъ: 'y', ю: 'yu', я: 'q' },
    { ж: 'j', й: 'i', х: 'x', ц: 'c', ъ: 'u', ю: 'u', я: 'q' },
    { ж: 'j', й: 'j', х: 'h', ц: 'c', ъ: 'a', ю: 'ju', я: 'ja' },
    { ж: 'zh', й: 'y', х: 'x', ц: 'ts', ъ: 'u', ю: 'yu', я: 'ya' },
    { ж: 'zh', й: 'y', х: 'h', ц: 'ts', ъ: 'y', ю: 'yu', я: 'ya' },
    { ж: 'j', й: 'i', х: 'h', ц: 'ts', ъ: 'a', ю: 'iu', я: 'ia' },
    { ж: 'zh', й: 'y', х: 'h', ц: 'ts', ъ: 'a', ю: 'yu', я: 'ya', ь: 'y' },
    { ж: 'j', й: 'i', х: 'h', ц: 'c', ъ: 'a', ю: 'ju', я: 'ja', ь: 'y' },
    { ж: 'zh', й: 'y', х: 'h', ц: 'ts', ъ: 'a', ю: 'yu', я: 'ya', ь: 'i' },
  ].map((overrides) => Object.assign({}, BASE_MAP, overrides));

  const LATIN_TO_BG = {
    a: 'а',
    b: 'б',
    c: 'ц',
    d: 'д',
    e: 'е',
    f: 'ф',
    g: 'г',
    h: 'х',
    i: 'и',
    j: 'ж',
    k: 'к',
    l: 'л',
    m: 'м',
    n: 'н',
    o: 'о',
    p: 'п',
    q: 'я',
    r: 'р',
    s: 'с',
    t: 'т',
    u: 'у',
    v: 'в',
    w: 'в',
    x: 'х',
    y: 'й',
    z: 'з',
  };

  const DIGRAPHS = [
    ['sht', 'щ'],
    ['sch', 'щ'],
    ['zh', 'ж'],
    ['sh', 'ш'],
    ['ch', 'ч'],
    ['ts', 'ц'],
    ['yu', 'ю'],
    ['ju', 'ю'],
    ['iu', 'ю'],
    ['ya', 'я'],
    ['ja', 'я'],
    ['ia', 'я'],
    ['kh', 'х'],
  ];

  function clean(value) {
    return String(value || '')
      .toLocaleLowerCase('bg')
      .replace(/['’`".\-_/,;:()]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function display(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function translit(text, map) {
    let out = '';
    for (const ch of text) out += Object.prototype.hasOwnProperty.call(map, ch) ? map[ch] : ch;
    return out;
  }

  function latinToBg(text) {
    let value = text;
    DIGRAPHS.forEach((pair) => {
      value = value.split(pair[0]).join(pair[1]);
    });
    let out = '';
    for (const ch of value) out += LATIN_TO_BG[ch] || ch;
    return out;
  }

  function soft(text) {
    return clean(text).replace(/й/g, 'и').replace(/ъ/g, 'а').replace(/ь/g, '');
  }

  function numberOrNull(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
    return null;
  }

  function optionalNumber(value) {
    const number = numberOrNull(value);
    return number === null || number < 0 ? null : number;
  }

  function readColor(raw) {
    const value = Object.prototype.hasOwnProperty.call(raw, 'zone') ? raw.zone : raw.color;
    if (value == null || String(value).trim() === '') return null;
    const color = COLORS[clean(value)];
    return color || undefined;
  }

  function readQuantity(raw) {
    const value = raw.quantity !== undefined ? raw.quantity : raw.grams;
    if (value == null || value === '') return null;
    const number = numberOrNull(value);
    if (number === null || number < 0) return undefined;
    return number;
  }

  function prepare(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const nameBg = display(raw.nameBg || raw.bg);
    const nameEn = display(raw.nameEn || raw.en);
    const group = GROUPS[clean(raw.group || raw.category)];
    const color = readColor(raw);
    const quantity = readQuantity(raw);
    const unit = raw.unit == null || String(raw.unit).trim() === '' ? 'g' : UNITS[clean(raw.unit)];
    if (!nameBg || !nameEn || !group || color === undefined || quantity === undefined || !unit) return null;

    const bg = clean(nameBg);
    const en = clean(nameEn);
    const variants = [bg, en];
    SCHEMES.forEach((map) => variants.push(clean(translit(bg, map))));

    return {
      id: display(raw.id),
      nameBg,
      nameEn,
      group,
      color,
      quantity,
      unit,
      line: display(raw.line),
      notCounted: raw.notCounted === true,
      status: display(raw.status),
      note: display(raw.note),
      noteEn: display(raw.noteEn),
      protein: optionalNumber(raw.protein),
      carbs: optionalNumber(raw.carbs != null ? raw.carbs : raw.carbohydrates),
      fat: optionalNumber(raw.fat),
      hay: ' ' + variants.join(' ') + ' ',
      soft: soft(nameBg) + ' ' + soft(nameEn),
    };
  }

  /* Merge only an explicit line with the same group, amount, unit, color and counted state. */
  function groupProducts(list) {
    const rows = [];
    const index = new Map();
    list.forEach((product) => {
      const merge = product.line && (product.quantity != null || product.notCounted);
      const key = merge
        ? [product.group, product.line, product.quantity ?? '', product.unit, product.color || '', product.notCounted ? '1' : '0'].join('\n')
        : '';
      if (key && index.has(key)) {
        index.get(key).push(product);
        return;
      }
      const row = [product];
      rows.push(row);
      if (key) index.set(key, row);
    });
    return rows;
  }

  function matches(product, query) {
    const q = clean(query);
    if (!q) return true;
    if (product.hay.includes(q)) return true;
    const folded = soft(latinToBg(q));
    return folded.length > 0 && product.soft.includes(folded);
  }

  return { prepare, matches, clean, groupProducts };
});
