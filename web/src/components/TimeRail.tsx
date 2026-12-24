import { type Status, elapsed } from '../lib/warranty';

export const STATUS = {
  soon: { label: 'Vence pronto', text: 'text-soon', bg: 'bg-soon' },
  ok: { label: 'Vigente', text: 'text-ok', bg: 'bg-ok' },
  expired: { label: 'Vencida', text: 'text-expired', bg: 'bg-expired' },
} satisfies Record<Status, unknown>;

/** El plazo de compra a vencimiento: lo que queda es la parte pintada. */
export function TimeRail({ purchase, expires, status }: { purchase: string; expires: string; status: Status }) {
  const used = elapsed(purchase, expires) * 100;
  return (
    <div className="relative h-3 bg-enamel" aria-hidden="true">
      <div className={`absolute inset-y-0 right-0 transition-[left] duration-500 ${STATUS[status].bg}`} style={{ left: `${used}%` }} />
      <div className="absolute -inset-y-1 w-0.75 bg-ink transition-[left] duration-500" style={{ left: `calc(${used}% - 1.5px)` }} />
    </div>
  );
}
