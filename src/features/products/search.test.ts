import type { ProductSummary } from '../../api/types';
import { buildSearchIndex, filterProducts, normalizeSearchText } from './search';

const product = (brand: string, model: string): ProductSummary => ({
  id: `${brand}-${model}`,
  brand,
  model,
  price: 100,
  imageUrl: '',
});

const index = buildSearchIndex([
  product('Acer', 'Liquid Jade 2'),
  product('Acer', 'Iconia Talk S'),
  product('alcatel', 'Flash (2017)'),
  product('Café', 'Élan'),
]);
const models = (query: string) => filterProducts(index, query).map((p) => p.model);

describe('normalizeSearchText', () => {
  it('lower-cases, strips accents and collapses spaces', () => {
    expect(normalizeSearchText('  Álcatel   ONE ')).toBe('alcatel one');
  });
});

describe('filterProducts', () => {
  it('returns everything for an empty or blank query', () => {
    expect(models('')).toHaveLength(4);
    expect(models('   ')).toHaveLength(4);
  });

  it('matches brand or model, ignoring case and accents', () => {
    expect(models('ALCATEL')).toEqual(['Flash (2017)']);
    expect(models('jade')).toEqual(['Liquid Jade 2']);
    expect(models('elan')).toEqual(['Élan']);
    expect(models('cafe')).toEqual(['Élan']);
  });

  it('requires every word to match, across brand and model', () => {
    expect(models('acer jade')).toEqual(['Liquid Jade 2']);
    expect(models('talk acer')).toEqual(['Iconia Talk S']);
    expect(models('acer flash')).toEqual([]);
  });

  it('matches partial words and punctuation', () => {
    expect(models('(2017')).toEqual(['Flash (2017)']);
    expect(models('ico')).toEqual(['Iconia Talk S']);
  });
});
