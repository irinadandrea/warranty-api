const MAX_CHARS = 85_000; // La API acepta hasta 100 KB por pedido.

/** Achica la foto del ticket en el navegador para poder guardarla. */
export async function shrinkImage(file: File): Promise<string> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('No se pudo abrir la foto. Usá un archivo JPG, PNG o WebP.');
  }
  const canvas = document.createElement('canvas');
  for (const side of [1100, 850, 650, 450]) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.75, 0.55, 0.4]) {
      const url = canvas.toDataURL('image/jpeg', quality);
      if (url.length <= MAX_CHARS) return url;
    }
  }
  throw new Error('La foto es muy pesada. Recortá el ticket y probá de nuevo.');
}

export const isShowable = (src: string | null): src is string =>
  !!src && /^(data:image\/|https:\/\/)/.test(src);
