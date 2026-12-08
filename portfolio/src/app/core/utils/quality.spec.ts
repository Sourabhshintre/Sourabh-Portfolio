import { DeviceProfile, lowerTier, resolveQualityTier } from './quality';

const desktop: DeviceProfile = {
  webgl: true,
  liteMode: false,
  saveData: false,
  coarsePointer: false,
  viewportWidth: 1440,
  hardwareConcurrency: 12,
  deviceMemory: 16,
  phoneOptIn: false,
};

describe('resolveQualityTier', () => {
  it('gives a capable desktop the high tier', () => {
    expect(resolveQualityTier(desktop)).toBe('high');
  });

  it.each([
    ['no WebGL', { webgl: false }],
    ['Lite mode', { liteMode: true }],
    ['Save-Data', { saveData: true }],
  ])('falls back to static with %s', (_label, change) => {
    expect(resolveQualityTier({ ...desktop, ...change })).toBe('static');
  });

  it('uses medium for tablets and modest machines', () => {
    expect(resolveQualityTier({ ...desktop, coarsePointer: true, viewportWidth: 900 })).toBe('medium');
    expect(resolveQualityTier({ ...desktop, hardwareConcurrency: 4 })).toBe('medium');
    expect(resolveQualityTier({ ...desktop, deviceMemory: 4 })).toBe('medium');
  });

  it('shows phones the 2D hero unless they opt in', () => {
    const phone = { ...desktop, viewportWidth: 390, coarsePointer: true, deviceMemory: 6 };
    expect(resolveQualityTier(phone)).toBe('static');
    expect(resolveQualityTier({ ...phone, phoneOptIn: true })).toBe('low');
    expect(resolveQualityTier({ ...phone, phoneOptIn: true, deviceMemory: 2 })).toBe('static');
  });
});

describe('lowerTier', () => {
  it('steps down one level at a time', () => {
    expect(lowerTier('high')).toBe('medium');
    expect(lowerTier('medium')).toBe('low');
    expect(lowerTier('low')).toBe('static');
    expect(lowerTier('static')).toBe('static');
  });
});
