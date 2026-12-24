import { zodResolver } from '@hookform/resolvers/zod';
import { type ChangeEvent, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { WarrantyInput } from '../lib/api';
import { isShowable, shrinkImage } from '../lib/image';
import { type Warranty, addMonths, toDay, today } from '../lib/warranty';
import { Field } from './Field';

const schema = z
  .object({
    productName: z.string().trim().min(1, 'Escribí el nombre del producto.').max(80, 'Usá hasta 80 caracteres.'),
    purchaseDate: z.string().min(1, 'Elegí la fecha de compra.'),
    expiresAt: z.string().min(1, 'Elegí la fecha de vencimiento.'),
  })
  .refine((v) => !v.purchaseDate || !v.expiresAt || v.expiresAt > v.purchaseDate, {
    path: ['expiresAt'],
    message: 'El vencimiento tiene que ser posterior a la compra.',
  });
type Values = z.infer<typeof schema>;

export function WarrantyForm({ warranty, onSave }: { warranty?: Warranty; onSave: (input: WarrantyInput) => Promise<void> }) {
  const [receipt, setReceipt] = useState(warranty?.receiptImage ?? null);
  const [reading, setReading] = useState(false);
  const [imageError, setImageError] = useState('');
  const [error, setError] = useState('');
  const { register, handleSubmit, setValue, watch, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      productName: warranty?.productName ?? '',
      purchaseDate: warranty ? toDay(warranty.purchaseDate) : today(),
      expiresAt: warranty ? toDay(warranty.expiresAt) : addMonths(today(), 6),
    },
  });
  const purchase = watch('purchaseDate');

  async function pickImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReading(true);
    setImageError('');
    try {
      setReceipt(await shrinkImage(file));
    } catch (err) {
      setImageError((err as Error).message);
    } finally {
      setReading(false);
    }
  }

  async function submit(values: Values) {
    setError('');
    try {
      await onSave({ ...values, receiptImage: receipt });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit(submit)} noValidate>
      <Field label="Producto" autoFocus error={formState.errors.productName?.message} {...register('productName')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Fecha de compra" type="date" error={formState.errors.purchaseDate?.message} {...register('purchaseDate')} />
        <Field label="Vencimiento" type="date" error={formState.errors.expiresAt?.message} {...register('expiresAt')} />
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Calcular vencimiento desde la compra">
        <span className="text-ink-soft">Dura</span>
        {[6, 12, 24].map((m) => (
          <button
            key={m}
            type="button"
            disabled={!purchase}
            className="btn btn-line px-3"
            onClick={() => setValue('expiresAt', addMonths(purchase, m), { shouldValidate: true, shouldDirty: true })}
          >
            {m} meses
          </button>
        ))}
      </div>

      <div>
        <p className="font-medium">Foto del ticket (opcional)</p>
        {isShowable(receipt) && <img src={receipt} alt="Ticket guardado" className="mt-2 max-h-52 border-2 border-ink object-contain" />}
        <div className="mt-2 flex flex-wrap gap-2">
          <label className="btn btn-line has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
            <input type="file" accept="image/*" className="sr-only" onChange={pickImage} />
            {reading ? 'Leyendo la foto…' : receipt ? 'Cambiar foto' : 'Subir foto'}
          </label>
          {receipt && <button type="button" className="btn btn-line" onClick={() => setReceipt(null)}>Quitar foto</button>}
        </div>
        {imageError && <p role="alert" className="mt-2 font-medium text-expired">{imageError}</p>}
      </div>

      {error && <p role="alert" className="font-medium text-expired">{error}</p>}
      <button className="btn btn-main mt-2" disabled={formState.isSubmitting || reading}>
        {formState.isSubmitting ? 'Guardando…' : 'Guardar garantía'}
      </button>
    </form>
  );
}
