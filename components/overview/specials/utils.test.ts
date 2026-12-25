import { saleEndsLabel } from './utils';

describe('saleEndsLabel', () => {
  const now = new Date('2026-12-25T12:00:00Z');
  const inHours = (h: number) => now.getTime() / 1000 + h * 3600;

  it('returns undefined without an expiry', () => {
    expect(saleEndsLabel(undefined, now)).toBeUndefined();
  });

  it('returns undefined when the sale is over', () => {
    expect(saleEndsLabel(inHours(-1), now)).toBeUndefined();
  });

  it('says today when less than a day is left', () => {
    expect(saleEndsLabel(inHours(5), now)).toBe('Sale ends today');
  });

  it('says tomorrow for one full day', () => {
    expect(saleEndsLabel(inHours(30), now)).toBe('Sale ends tomorrow');
  });

  it('counts whole days beyond that', () => {
    expect(saleEndsLabel(inHours(24 * 4 + 2), now)).toBe('Sale ends in 4 days');
  });
});
