import { describe, expect, it } from 'vitest';
import { decimalYear, innerYears, periodLabel, position, spanOf, yearOf } from './chrono';

describe('chrono', () => {
  it('lit une date ISO', () => {
    expect(yearOf('1981-05-21')).toBe(1981);
    expect(decimalYear('2000-01-01')).toBe(2000);
    expect(decimalYear('2000-07-01')).toBeCloseTo(2000.5, 5);
    expect(() => yearOf('21/05/1981')).toThrow();
  });

  it('borne une période en cours à sa durée maximale', () => {
    expect(spanOf('2017-01-01', null, 10)).toEqual({ start: 2017, end: 2027, ongoing: true });
    expect(spanOf('1995-01-01', '2007-01-01', 10)).toEqual({ start: 1995, end: 2007, ongoing: false });
  });

  it('exclut les années de passation', () => {
    expect(innerYears(spanOf('1969-06-20', '1974-04-02', 10))).toEqual([1970, 1971, 1972, 1973]);
    expect(innerYears(spanOf('2017-05-14', null, 10))).toEqual([2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]);
  });

  it('écrit une période et place une année', () => {
    expect(periodLabel('1959-01-08', '1969-04-28')).toBe('1959 – 1969');
    expect(periodLabel('2017-05-14', null)).toBe('depuis 2017');
    expect(position(1990, { start: 1980, end: 2000 })).toBe(0.5);
  });
});
