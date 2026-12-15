/** El teléfono del panel, listo para llamar, para WhatsApp y para leerlo. null si está vacío. */
export function phone(telefono = '') {
  let digits = telefono.replace(/\D/g, '');
  if (!digits) return null;
  // Sin prefijo, se entiende que es de España.
  if (digits.length === 9) digits = '34' + digits;
  const local = digits.startsWith('34') ? digits.slice(2) : digits;
  return { link: '+' + digits, whatsapp: 'https://wa.me/' + digits, text: local.replace(/(\d{3})(?=\d)/g, '$1 ') };
}
