import { fixtures } from '../test/server';
import { toPrice, toProductDetail, toProductList, toText } from './normalize';

const { ids, details, list } = fixtures;

describe('toText', () => {
  it('joins lists, collapses whitespace and maps empty markers to null', () => {
    expect(toText(['5 MP', ' autofocus '])).toBe('5 MP, autofocus');
    expect(toText('2014  January')).toBe('2014 January');
    expect(toText('')).toBeNull();
    expect(toText('-')).toBeNull();
    expect(toText(['', '-'])).toBeNull();
    expect(toText(undefined)).toBeNull();
  });
});

describe('toPrice', () => {
  it('parses numeric strings and rejects empty or invalid values', () => {
    expect(toPrice('170')).toBe(170);
    expect(toPrice('')).toBeNull();
    expect(toPrice('abc')).toBeNull();
    expect(toPrice('-5')).toBeNull();
  });
});

describe('toProductList', () => {
  it('maps every valid entry and keeps a null price for products without one', () => {
    const products = toProductList(list);
    expect(products).toHaveLength(list.length);
    expect(products.find((p) => p.id === ids.talkS)).toEqual({
      id: ids.talkS,
      brand: 'Acer',
      model: 'Iconia Talk S',
      price: 170,
      imageUrl: `https://itx-frontend-test.onrender.com/images/${ids.talkS}.jpg`,
    });
    expect(products.find((p) => p.id === ids.flash)?.price).toBeNull();
  });

  it('skips malformed entries and rejects a non-array response', () => {
    expect(
      toProductList([{ id: 'x', brand: 'A', model: 'B', price: '1', imgUrl: '' }, null, {}]),
    ).toHaveLength(1);
    expect(() => toProductList({ message: 'error' })).toThrow(TypeError);
  });
});

describe('toProductDetail', () => {
  it('fixes the swapped display fields and the misspelled keys', () => {
    const detail = toProductDetail(details[ids.talkS]);
    expect(detail.specs.screenResolution).toMatch(/pixels/);
    expect(detail.specs.screenSize).toMatch(/inches/);
    expect(detail.specs.dimensions).toMatch(/mm/);
    expect(detail.specs.secondaryCamera).not.toBeNull();
    expect(detail.specs.weight).toBe('260 g');
  });

  it('turns list fields into one string', () => {
    const detail = toProductDetail(details[ids.flash]);
    expect(detail.specs.cpu).toContain(', ');
  });

  it('returns null for empty values instead of blank strings', () => {
    const detail = toProductDetail(details[ids.jade2]);
    expect(detail.price).toBeNull();
    expect(detail.specs.weight).toBeNull();
    expect(detail.specs.battery).toBeNull();
    expect(detail.specs.dimensions).toBeNull();
  });

  it('keeps colour and storage options with their numeric codes', () => {
    const detail = toProductDetail(details[ids.tabA700]);
    expect(detail.colors).toHaveLength(2);
    expect(detail.storages).toHaveLength(3);
    expect(detail.colors[0]).toEqual({ code: 1000, name: expect.any(String) as string });
    expect(detail.storages.map((s) => s.code)).toEqual([2000, 2001, 2002]);
  });

  it('copes with missing options and rejects malformed responses', () => {
    const detail = toProductDetail({ id: 'x', brand: 'A', model: 'B', price: '' });
    expect(detail.colors).toEqual([]);
    expect(detail.specs.cpu).toBeNull();
    expect(() => toProductDetail({ message: 'An Unexpected Error Occurred' })).toThrow(TypeError);
  });
});
