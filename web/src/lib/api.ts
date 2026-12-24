import type { Warranty } from './warranty';

type Session = { accessToken: string; refreshToken: string; label: string };
export type WarrantyInput = {
  productName: string;
  purchaseDate: string;
  expiresAt: string;
  receiptImage: string | null;
};

const KEY = 'vigente.session';
export const SESSION_EVENT = 'vigente:session';

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

let session: Session | null = read();
function read(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}
function save(next: Session | null) {
  session = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    // Sin almacenamiento la sesión dura hasta cerrar la pestaña.
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}
export const getSession = () => session;
export const logout = () => save(null);

const MESSAGES: Record<number, string> = {
  400: 'Hay un dato que no es válido. Revisá el formulario.',
  404: 'Esa garantía ya no existe. Actualizá la página.',
  409: 'Ya hay una cuenta con ese email. Iniciá sesión.',
  413: 'La foto del ticket es muy pesada. Probá con otra.',
  429: 'Hiciste muchos pedidos seguidos. Esperá un minuto y probá de nuevo.',
};

async function send(path: string, method: string, body?: unknown, token?: string) {
  try {
    return await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor. Revisá internet y probá de nuevo.');
  }
}

async function parse<T>(res: Response, unauthorized: string): Promise<T> {
  if (!res.ok) {
    throw new ApiError(
      res.status,
      res.status === 401
        ? unauthorized
        : (MESSAGES[res.status] ?? 'El servidor no pudo completar el pedido. Probá de nuevo en un rato.'),
    );
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// Si varios pedidos vencen a la vez, comparten una sola renovación.
let refreshing: Promise<boolean> | null = null;
function refresh(): Promise<boolean> {
  refreshing ??= (async () => {
    if (!session) return false;
    const res = await send('/auth/refresh', 'POST', { refreshToken: session.refreshToken });
    if (res.status === 401 || res.status === 400) return false;
    const { accessToken } = await parse<{ accessToken: string }>(res, '');
    if (session) save({ ...session, accessToken });
    return true;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function authed<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res = await send(path, method, body, session?.accessToken);
  if (res.status === 401 && (await refresh())) {
    res = await send(path, method, body, session?.accessToken);
  }
  if (res.status === 401) logout();
  return parse<T>(res, 'Tu sesión venció. Iniciá sesión de nuevo.');
}

export async function login(email: string, password: string, label = email) {
  const res = await send('/auth/login', 'POST', { email, password });
  const tokens = await parse<Omit<Session, 'label'>>(res, 'El email o la contraseña no coinciden.');
  save({ ...tokens, label });
}

export async function register(name: string, email: string, password: string, label?: string) {
  await parse(await send('/auth/register', 'POST', { name, email, password }), '');
  await login(email, password, label);
}

// La garantía vale hasta que termina el último día.
const body = (w: WarrantyInput) => ({ ...w, expiresAt: `${w.expiresAt}T23:59:59.000Z` });

export const warranties = {
  list: () => authed<Warranty[]>('/warranties'),
  create: (w: WarrantyInput) => authed<Warranty>('/warranties', 'POST', body(w)),
  update: (id: string, w: WarrantyInput) => authed<Warranty>(`/warranties/${id}`, 'PATCH', body(w)),
  remove: (id: string) => authed<void>(`/warranties/${id}`, 'DELETE'),
  removeExpired: () => authed<{ deletedCount: number }>('/warranties/expired/cleanup', 'DELETE'),
};
