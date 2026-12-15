const MAX_SIDE = 1600;

/**
 * Reduce la imagen en el navegador (lado mayor de 1600 px) antes de subirla. Las portadas van en
 * JPEG porque LinkedIn no muestra WebP en la vista previa.
 */
export async function resizeImage(file: File, type: 'image/webp' | 'image/jpeg' = 'image/webp'): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d')!;
  // JPEG no tiene transparencia: sin fondo saldría negro.
  if (type === 'image/jpeg') {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvasToBlob(canvas, type);
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se ha podido leer la imagen'))), type, 0.85),
  );
}
