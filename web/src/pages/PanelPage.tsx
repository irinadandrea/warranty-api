import { Image, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Brand } from '../components/Brand';
import { Modal } from '../components/Modal';
import { STATUS, TimeRail } from '../components/TimeRail';
import { WarrantyForm } from '../components/WarrantyForm';
import { type WarrantyInput, logout, warranties as api } from '../lib/api';
import { isShowable } from '../lib/image';
import { type Status, type Warranty, formatDay, statusOf, timeLeft, toDay } from '../lib/warranty';

type Dialog =
  | { kind: 'new' }
  | { kind: 'edit' | 'delete' | 'receipt'; warranty: Warranty }
  | { kind: 'clean' }
  | null;

const ORDER: Record<Status, number> = { soon: 0, ok: 1, expired: 2 };
const FILTERS: [Status | 'all', string][] = [
  ['all', 'Todas'],
  ['soon', 'Vencen pronto'],
  ['ok', 'Vigentes'],
  ['expired', 'Vencidas'],
];

function summary(count: Record<Status, number>) {
  if (count.soon) return count.soon === 1 ? '1 vence en los próximos 30 días' : `${count.soon} vencen en los próximos 30 días`;
  if (count.ok) return 'Ninguna vence en los próximos 30 días';
  return count.expired ? 'Todas tus garantías vencieron' : 'Todavía no guardaste garantías';
}

export function PanelPage({ label }: { label: string }) {
  const [items, setItems] = useState<Warranty[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoadError('');
    try {
      setItems(await api.list());
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, []);
  useEffect(() => void load(), [load]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const rows = useMemo(
    () =>
      (items ?? [])
        .map((w) => {
          const expires = toDay(w.expiresAt);
          return { w, purchase: toDay(w.purchaseDate), expires, status: statusOf(expires) };
        })
        .sort((a, b) => {
          if (a.status !== b.status) return ORDER[a.status] - ORDER[b.status];
          const byDate = a.expires.localeCompare(b.expires);
          return a.status === 'expired' ? -byDate : byDate;
        }),
    [items],
  );
  const count = { soon: 0, ok: 0, expired: 0 };
  for (const r of rows) count[r.status]++;
  const visible = rows.filter(
    (r) => (filter === 'all' || r.status === filter) && r.w.productName.toLowerCase().includes(query.trim().toLowerCase()),
  );

  async function save(input: WarrantyInput, id?: string) {
    if (id) {
      const updated = await api.update(id, input);
      setItems((list) => list!.map((w) => (w.id === id ? updated : w)));
    } else {
      const created = await api.create(input);
      setItems((list) => [created, ...(list ?? [])]);
      setFilter('all');
      setQuery('');
    }
    setDialog(null);
    setNotice('Garantía guardada');
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 sm:px-8">
      <header className="flex items-center justify-between gap-4 py-5">
        <Brand />
        <div className="flex min-w-0 items-center gap-4">
          <span className="hidden truncate text-ink-soft sm:block">{label}</span>
          <button type="button" className="btn btn-line shrink-0" onClick={logout}>Cerrar sesión</button>
        </div>
      </header>

      <main className="pt-6">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h1 className="max-w-[17ch] text-4xl leading-none sm:text-5xl">{items ? summary(count) : 'Tus garantías'}</h1>
          <button type="button" className="btn btn-main" onClick={() => setDialog({ kind: 'new' })} disabled={!items}>
            <Plus size={20} aria-hidden="true" /> Agregar garantía
          </button>
        </div>

        <section className="ticket mt-8 px-4 pt-5 sm:px-8 sm:pt-7" aria-label="Lista de garantías">
          {loadError ? (
            <div role="alert" className="py-8">
              <p className="font-medium text-expired">{loadError}</p>
              <button type="button" className="btn btn-line mt-4" onClick={load}>Reintentar</button>
            </div>
          ) : !items ? (
            <p role="status" className="py-8">Cargando tus garantías…</p>
          ) : items.length === 0 ? (
            <div className="py-8">
              <h2 className="text-2xl">Empezá por lo último que compraste</h2>
              <p className="mt-2 text-ink-soft">Con el nombre y la fecha de compra alcanza. La foto del ticket la podés sumar después.</p>
              <button type="button" className="btn btn-main mt-5" onClick={() => setDialog({ kind: 'new' })}>Agregar garantía</button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input type="search" className="field sm:flex-1" placeholder="Buscar producto" aria-label="Buscar producto" value={query} onChange={(e) => setQuery(e.target.value)} />
                <select className="field sm:w-60" aria-label="Filtrar por estado" value={filter} onChange={(e) => setFilter(e.target.value as Status | 'all')}>
                  {FILTERS.map(([value, text]) => (
                    <option key={value} value={value}>{text} ({value === 'all' ? rows.length : count[value]})</option>
                  ))}
                </select>
              </div>

              {visible.length === 0 && <p className="py-8">Ninguna garantía coincide con la búsqueda. Probá con otro nombre o estado.</p>}
              <ul className="mt-5">
                {visible.map(({ w, purchase, expires, status }) => (
                  <li key={w.id} className="cut py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                      <h2 className="min-w-0 text-xl wrap-anywhere">{w.productName}</h2>
                      <p className={`font-semibold ${STATUS[status].text}`}>{timeLeft(expires)}</p>
                    </div>
                    <div className="my-4"><TimeRail purchase={purchase} expires={expires} status={status} /></div>
                    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
                      <p className="font-ticket text-sm text-ink-soft">
                        Compra {formatDay(purchase)}, vence {formatDay(expires)}
                      </p>
                      <div className="-mr-2 flex">
                        {isShowable(w.receiptImage) && (
                          <button type="button" className="grid size-11 place-items-center hover:bg-enamel" aria-label={`Ver ticket de ${w.productName}`} title="Ver ticket" onClick={() => setDialog({ kind: 'receipt', warranty: w })}>
                            <Image size={20} aria-hidden="true" />
                          </button>
                        )}
                        <button type="button" className="grid size-11 place-items-center hover:bg-enamel" aria-label={`Editar ${w.productName}`} title="Editar" onClick={() => setDialog({ kind: 'edit', warranty: w })}>
                          <Pencil size={20} aria-hidden="true" />
                        </button>
                        <button type="button" className="grid size-11 place-items-center hover:bg-enamel" aria-label={`Borrar ${w.productName}`} title="Borrar" onClick={() => setDialog({ kind: 'delete', warranty: w })}>
                          <Trash2 size={20} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              {count.expired > 0 && (
                <div className="cut pt-5">
                  <button type="button" className="btn btn-line" onClick={() => setDialog({ kind: 'clean' })}>
                    Borrar vencidas ({count.expired})
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-5 flex justify-center">
        {notice && <p className="rounded-[4px] bg-ink px-5 py-3 font-medium text-white">{notice}</p>}
      </div>

      {dialog?.kind === 'new' && (
        <Modal title="Agregar garantía" onClose={() => setDialog(null)}>
          <WarrantyForm onSave={(input) => save(input)} />
        </Modal>
      )}
      {dialog?.kind === 'edit' && (
        <Modal title="Editar garantía" onClose={() => setDialog(null)}>
          <WarrantyForm warranty={dialog.warranty} onSave={(input) => save(input, dialog.warranty.id)} />
        </Modal>
      )}
      {dialog?.kind === 'receipt' && (
        <Modal title={`Ticket de ${dialog.warranty.productName}`} onClose={() => setDialog(null)}>
          <img src={dialog.warranty.receiptImage!} alt={`Ticket de ${dialog.warranty.productName}`} className="mx-auto max-h-[70dvh]" />
        </Modal>
      )}
      {dialog?.kind === 'delete' && (
        <Confirm
          title="Borrar garantía"
          text={`Vas a borrar "${dialog.warranty.productName}" y su ticket. No se puede deshacer.`}
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await api.remove(dialog.warranty.id);
            setItems((list) => list!.filter((w) => w.id !== dialog.warranty.id));
            setNotice('Garantía borrada');
          }}
        />
      )}
      {dialog?.kind === 'clean' && (
        <Confirm
          title="Borrar vencidas"
          text="Vas a borrar todas las garantías vencidas y sus tickets. No se puede deshacer."
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            const { deletedCount } = await api.removeExpired();
            setItems(await api.list());
            setNotice(deletedCount === 1 ? '1 garantía borrada' : `${deletedCount} garantías borradas`);
          }}
        />
      )}
    </div>
  );
}

function Confirm({ title, text, onClose, onConfirm }: { title: string; text: string; onClose: () => void; onConfirm: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <Modal title={title} onClose={onClose}>
      <p>{text}</p>
      {error && <p role="alert" className="mt-3 font-medium text-expired">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError('');
            try {
              await onConfirm();
              onClose();
            } catch (e) {
              setError((e as Error).message);
              setBusy(false);
            }
          }}
        >
          {busy ? 'Borrando…' : 'Borrar'}
        </button>
        <button type="button" className="btn btn-line" onClick={onClose}>Cancelar</button>
      </div>
    </Modal>
  );
}
