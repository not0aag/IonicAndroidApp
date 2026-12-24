import { DistancePipe } from './distance.pipe';

describe('DistancePipe', () => {
  it('formats distances', () => {
    const pipe = new DistancePipe();
    expect(pipe.transform(2.34, 'km')).toBe('2.3 km');
    expect(pipe.transform(null, 'km')).toBe('—');
  });
});
