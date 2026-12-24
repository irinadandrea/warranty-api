import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Brand } from '../components/Brand';
import { DemoButton } from '../components/DemoButton';
import { STATUS, TimeRail } from '../components/TimeRail';
import { addDays, addMonths, formatDay, statusOf, timeLeft, today } from '../lib/warranty';

const TERMS = [6, 12, 24];

function Calculator() {
  const [product, setProduct] = useState('Heladera con freezer');
  const [purchase, setPurchase] = useState(addDays(today(), -200));
  const [months, setMonths] = useState(12);
  const expires = purchase ? addMonths(purchase, months) : '';
  const status = expires ? statusOf(expires) : 'ok';

  return (
    <div className="ticket print w-full max-w-md px-6 pt-6 font-ticket sm:px-8">
      <h2 className="font-sans text-2xl">¿Hasta cuándo tenés garantía?</h2>
      <div className="mt-5 grid gap-4 font-sans">
        <label className="grid gap-1 font-medium">
          Producto
          <input className="field font-normal" value={product} maxLength={40} onChange={(e) => setProduct(e.target.value)} />
        </label>
        <label className="grid gap-1 font-medium">
          Fecha de compra
          <input type="date" className="field font-normal" value={purchase} max={today()} onChange={(e) => setPurchase(e.target.value)} />
        </label>
        <fieldset>
          <legend className="font-medium">Duración</legend>
          <div className="mt-1 grid grid-cols-3">
            {TERMS.map((term) => (
              <label key={term} className="-ml-0.5 flex min-h-11 cursor-pointer items-center justify-center border-2 border-ink first:ml-0 has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
                <input type="radio" name="term" className="sr-only" checked={months === term} onChange={() => setMonths(term)} />
                {term} meses
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="cut mt-6 pt-5" aria-live="polite">
        {expires ? (
          <>
            <p className="truncate">{product || 'Tu producto'}</p>
            <p className="mt-1 text-4xl font-semibold tracking-tighter">{formatDay(expires)}</p>
            <p className={`mt-1 mb-4 font-semibold ${STATUS[status].text}`}>{timeLeft(expires)}</p>
            <TimeRail purchase={purchase} expires={expires} status={status} />
          </>
        ) : (
          <p>Elegí la fecha de compra para ver el vencimiento.</p>
        )}
      </div>
    </div>
  );
}

export function HomePage({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <header className="flex items-center justify-between py-5">
        <Brand />
        <Link className="btn btn-line" to={signedIn ? '/panel' : '/ingresar'}>
          {signedIn ? 'Ir a mis garantías' : 'Ingresar'}
        </Link>
      </header>

      <main>
        <section className="grid items-start gap-12 pt-8 pb-20 lg:grid-cols-[1fr_auto] lg:gap-16 lg:pt-16">
          <div>
            <h1 className="max-w-[12ch] text-5xl leading-[0.95] sm:text-7xl">El ticket se borra. La garantía no.</h1>
            <p className="mt-6 max-w-[46ch] text-lg text-ink-soft sm:text-xl">
              Anotá lo que comprás, sacale una foto al ticket y mirá cuánto tiempo le queda a cada garantía antes de que se te pase.
            </p>
            <div className="mt-8 flex flex-wrap items-start gap-3">
              {signedIn ? (
                <Link className="btn btn-main" to="/panel">Ir a mis garantías</Link>
              ) : (
                <>
                  <DemoButton />
                  <Link className="btn btn-line" to="/registro">Crear cuenta</Link>
                </>
              )}
            </div>
            {!signedIn && (
              <p className="mt-4 max-w-[46ch] text-ink-soft">
                La demo crea una cuenta de prueba solo para vos, con ejemplos cargados. No pide datos.
              </p>
            )}
          </div>
          <Calculator />
        </section>

        <section className="grid gap-x-12 gap-y-8 border-t-2 border-ink py-14 md:grid-cols-3">
          <div>
            <h2 className="text-2xl">Lo urgente, arriba</h2>
            <p className="mt-2 text-ink-soft">Las que vencen en los próximos 30 días aparecen primero, para que llegues a reclamar.</p>
          </div>
          <div>
            <h2 className="text-2xl">El ticket, a mano</h2>
            <p className="mt-2 text-ink-soft">La foto queda guardada junto al producto. La abrís desde el celular en el local.</p>
          </div>
          <div>
            <h2 className="text-2xl">Solo tuyas</h2>
            <p className="mt-2 text-ink-soft">Cada cuenta ve únicamente sus garantías. La contraseña se guarda cifrada.</p>
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap justify-between gap-4 border-t-2 border-ink py-6">
        <p>Hecho por <a className="underline underline-offset-4" href="https://irina-dandrea.vercel.app">Irina D'Andrea</a></p>
        <nav className="flex gap-5" aria-label="Proyecto">
          <a className="underline underline-offset-4" href="https://github.com/irinadandrea/warranty-api">Código</a>
          <a className="underline underline-offset-4" href="https://warranty-api-delta.vercel.app/docs">Documentación de la API</a>
        </nav>
      </footer>
    </div>
  );
}
