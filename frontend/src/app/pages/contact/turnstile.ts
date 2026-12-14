interface Turnstile {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading: Promise<Turnstile> | undefined;

/** Carga el script de Cloudflare solo cuando hace falta (en la página de contacto). */
export function loadTurnstile(document: Document): Promise<Turnstile> {
  return (loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.onload = () => resolve((window as unknown as { turnstile: Turnstile }).turnstile);
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error('No se ha podido cargar la comprobación antispam'));
    };
    document.head.appendChild(script);
  }));
}
