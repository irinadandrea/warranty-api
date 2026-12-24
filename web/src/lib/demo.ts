import { register, warranties } from './api';
import { addDays, addMonths, today } from './warranty';

/** Crea una cuenta nueva y privada con ejemplos, usando la API real. */
export async function startDemo() {
  const id = crypto.randomUUID();
  await register('Cuenta de prueba', `demo-${id}@vigente.example`, crypto.randomUUID(), 'Cuenta de prueba');

  const now = today();
  const items: [string, string, number][] = [
    ['Heladera con freezer', addDays(now, -350), 12],
    ['Notebook 15 pulgadas', addDays(now, -120), 12],
    ['Auriculares bluetooth', addDays(now, -160), 6],
    ['Pava eléctrica', addDays(now, -230), 6],
    ['Lavarropas automático', addDays(now, -90), 24],
    ['Bicicleta rodado 29', addDays(now, -20), 6],
  ];
  await Promise.all(
    items.map(([productName, purchaseDate, months]) =>
      warranties.create({
        productName,
        purchaseDate,
        expiresAt: addMonths(purchaseDate, months),
        receiptImage: null,
      }),
    ),
  );
}
