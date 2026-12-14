import { Component } from '@angular/core';

/**
 * Describe lo que la web hace de verdad con los datos. Si cambia eso (analítica, cookies,
 * servicios externos, plazo de las copias), hay que actualizar este texto.
 */
@Component({
  selector: 'app-privacy',
  template: `
    <h1>Privacidad</h1>
    <p class="muted">Última actualización: 14 de diciembre de 2026</p>

    <h2>Quién es el responsable</h2>
    <p>
      Esta es la web personal de Arkaitz Galisteo (Huarte, Navarra). Para cualquier cosa sobre tus datos puedes escribir a
      <a href="mailto:arkaitz.galisteo@gmail.com">arkaitz.galisteo&#64;gmail.com</a>.
    </p>

    <h2>Qué datos se recogen</h2>
    <ul>
      <li><strong>Formulario de contacto:</strong> tu nombre, tu correo y el mensaje que escribas.</li>
      <li>
        <strong>Datos técnicos:</strong> tu dirección IP y datos del navegador, que hacen falta para servir la web y para
        frenar el spam en el formulario.
      </li>
    </ul>

    <h2>Para qué se usan</h2>
    <p>
      Los datos del formulario solo sirven para leer tu mensaje y responderte, porque tú me lo pides al enviarlo. No hay
      boletines ni publicidad. Los datos técnicos se usan para que la web funcione y esté protegida.
    </p>

    <h2>Cuánto tiempo se guardan</h2>
    <p>
      Los mensajes se guardan en mi propio servidor hasta que los borro. Puedes pedirme que borre el tuyo; en las copias
      de seguridad puede seguir unas dos semanas más.
    </p>

    <h2>Con quién se comparten</h2>
    <p>No vendo ni cedo tus datos. Solo intervienen los servicios necesarios para que la web funcione:</p>
    <ul>
      <li>
        <strong>Cloudflare:</strong> el tráfico de la web pasa por su red, y el formulario puede usar su comprobación
        antispam (Turnstile).
      </li>
      <li><strong>Correo:</strong> el aviso de un mensaje nuevo puede llegarme a través de mi proveedor de correo.</li>
      <li><strong>WhatsApp:</strong> si me escribes por ahí, la conversación pasa por WhatsApp, con sus condiciones.</li>
    </ul>

    <h2>Cookies</h2>
    <p>
      La web no usa analítica ni cookies publicitarias. Si cambias entre tema claro y oscuro, tu navegador recuerda la
      elección. Cloudflare puede usar cookies técnicas de seguridad.
    </p>

    <h2>Tus derechos</h2>
    <p>
      Puedes pedirme ver, corregir o borrar tus datos, u oponerte a que los use. Si crees que no los trato bien, puedes
      reclamar ante la <a href="https://www.aepd.es" target="_blank" rel="noopener">Agencia Española de Protección de Datos</a>.
    </p>

    <h2>Cambios</h2>
    <p>Si algo de esto cambia, lo publicaré en esta página.</p>
  `,
  styles: `
    :host {
      display: block;
      max-width: 65ch;
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
    }
    h2 {
      margin: 2rem 0 0.6rem;
      font-size: 1.3rem;
    }
    li + li {
      margin-top: 0.5rem;
    }
    .muted {
      color: var(--muted);
    }
  `,
})
export class PrivacyComponent {}
