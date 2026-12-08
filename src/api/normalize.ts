import type {
  ApiOption,
  ApiProductDetail,
  ApiProductSummary,
  ApiText,
  ProductDetail,
  ProductOption,
  ProductSummary,
} from './types';

const EMPTY_MARKERS = new Set(['', '-', 'n/a']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Collapses whitespace and maps empty markers ("", "-") to null. */
function cleanText(value: string): string | null {
  const text = value.replace(/\s+/g, ' ').trim();
  return EMPTY_MARKERS.has(text.toLowerCase()) ? null : text;
}

/** Turns a string or list of strings into one display string, or null. */
export function toText(value: ApiText | null | undefined): string | null {
  if (typeof value === 'string') return cleanText(value);
  if (!Array.isArray(value)) return null;
  const parts = value
    .filter((part): part is string => typeof part === 'string')
    .map(cleanText)
    .filter((part): part is string => part !== null);
  return parts.length > 0 ? parts.join(', ') : null;
}

export function toPrice(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  if (typeof value !== 'string' || value.trim() === '') return null;
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 ? price : null;
}

function toWeight(value: ApiText | undefined): string | null {
  const text = toText(value);
  if (text === null) return null;
  // The API sends grams as a bare number.
  return /^\d+(\.\d+)?$/.test(text) ? `${text} g` : text;
}

function toOptions(value: unknown): ProductOption[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (option): option is ApiOption =>
        isRecord(option) && typeof option.code === 'number' && typeof option.name === 'string',
    )
    .map((option) => ({ code: option.code, name: cleanText(option.name) ?? String(option.code) }));
}

export function isApiProductSummary(value: unknown): value is ApiProductSummary {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id !== '' &&
    typeof value.brand === 'string' &&
    typeof value.model === 'string'
  );
}

export function toProductSummary(raw: ApiProductSummary): ProductSummary {
  return {
    id: raw.id,
    brand: cleanText(raw.brand) ?? '',
    model: cleanText(raw.model) ?? '',
    price: toPrice(raw.price),
    imageUrl: typeof raw.imgUrl === 'string' ? raw.imgUrl : '',
  };
}

/** Drops malformed entries instead of failing the whole list. */
export function toProductList(raw: unknown): ProductSummary[] {
  if (!Array.isArray(raw)) throw new TypeError('Product list response is not an array');
  return raw.filter(isApiProductSummary).map(toProductSummary);
}

export function toProductDetail(raw: unknown): ProductDetail {
  if (!isApiProductSummary(raw)) throw new TypeError('Product detail response is malformed');
  const detail = raw as Partial<ApiProductDetail> & ApiProductSummary;
  const options: Record<string, unknown> = isRecord(detail.options) ? detail.options : {};

  return {
    ...toProductSummary(detail),
    specs: {
      cpu: toText(detail.cpu),
      ram: toText(detail.ram),
      os: toText(detail.os),
      // The API swaps these two fields; see types.ts.
      screenResolution: toText(detail.displaySize),
      screenSize: toText(detail.displayResolution),
      battery: toText(detail.battery),
      primaryCamera: toText(detail.primaryCamera),
      secondaryCamera: toText(detail.secondaryCmera),
      dimensions: toText(detail.dimentions),
      weight: toWeight(detail.weight),
    },
    colors: toOptions(options.colors),
    storages: toOptions(options.storages),
  };
}
