import { pluralize } from './pluralize';

describe('pluralize', () => {
  it('uses the singular form for one item', () => {
    expect(pluralize(1, 'bike')).toBe('1 bike');
    expect(pluralize(0, 'dock')).toBe('0 docks');
    expect(pluralize(2, 'bike')).toBe('2 bikes');
  });
});
