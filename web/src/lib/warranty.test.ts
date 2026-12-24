import { describe, expect, it } from 'vitest';
import { addMonths, elapsed, statusOf, timeLeft } from './warranty';

describe('garantías', () => {
  it('suma meses sin pasarse de mes', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-08-15', 6)).toBe('2027-02-15');
    expect(addMonths('2024-02-29', 12)).toBe('2025-02-28');
  });
  it('el día del vencimiento sigue vigente', () => {
    expect(statusOf('2026-12-23', '2026-12-23')).toBe('soon');
    expect(statusOf('2026-12-22', '2026-12-23')).toBe('expired');
    expect(statusOf('2027-01-23', '2026-12-23')).toBe('ok');
  });
  it('calcula el avance del plazo', () => {
    expect(elapsed('2026-01-01', '2026-01-11', '2026-01-06')).toBe(0.5);
    expect(elapsed('2026-01-01', '2026-01-11', '2027-01-06')).toBe(1);
  });
  it('describe el tiempo que queda', () => {
    expect(timeLeft('2026-12-24', '2026-12-23')).toBe('Queda 1 día');
    expect(timeLeft('2026-12-23', '2026-12-23')).toBe('Vence hoy');
    expect(timeLeft('2026-12-20', '2026-12-23')).toBe('Venció hace 3 días');
    expect(timeLeft('2027-12-23', '2026-12-23')).toBe('Quedan 11 meses');
  });
});
