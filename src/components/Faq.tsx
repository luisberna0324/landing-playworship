interface FaqItem {
  question: string;
  answer: React.ReactNode;
}

const ITEMS: FaqItem[] = [
  {
    question: '¿Dónde puedo instalar PlayWorship?',
    answer: <p>
      Usa Microsoft Store en Windows 10 y 11 o App Store en Mac, iPhone y iPad.
      {' '}<a href="#descargas-android">Android está disponible en Google Play</a>. En{' '}
      <a href="#descargas">Descargas</a>, abre <strong>Otras opciones de instalación</strong>
      {' '}para ver los instaladores de escritorio y la beta de Mac.
    </p>
  },
  {
    question: '¿Necesito internet para tocar?',
    answer: <p>
      Puedes reproducir y mezclar las canciones que ya tienes en el dispositivo sin conexión.
      Antes de tocar, descarga las pistas que vayas a usar y comprueba que puedes reproducirlas.
      Para acceder a Mi nube necesitas internet. <a href="https://help.playworship.app/#primeros-pasos">Empezar con PlayWorship</a>.
    </p>
  },
  {
    question: '¿Cuánto espacio tengo en Mi nube?',
    answer: <p>
      Una cuenta gratuita incluye <strong>300 MB</strong>. Si tienes una cuota especial vigente, se aplica
      el límite asignado a tu cuenta. Abre <strong>Configuración</strong> para verlo junto al espacio usado.
      Al llenarse la cuota puedes seguir descargando o borrando tus canciones de la nube.
      {' '}<a href="https://help.playworship.app/#nube-sincronizacion">Administrar el almacenamiento</a>.
    </p>
  },
  {
    question: '¿Se guarda mi mezcla al cambiar de canción?',
    answer: <p>
      Sí. Los volúmenes y silencios de cada canción quedan guardados en tu dispositivo. Con PlayCloud puedes{' '}
      <a href="https://help.playworship.app/#versiones-ajustes">publicar una versión de esos ajustes</a> y aplicarla en otro equipo.
      La función en beta «Preparar mezcla» guarda sus cambios solo en el setlist local, sin modificar la mezcla original de la canción.
    </p>
  },
  {
    question: '¿Cómo preparo las secciones para usarlas en el teléfono o la tableta?',
    answer: <p>
      Edita las secciones en la aplicación de escritorio y guarda los cambios. En el teléfono o la tableta
      puedes recorrer las secciones ya guardadas en la canción. <a href="https://help.playworship.app/#secciones-marcadores">Ver la guía de secciones</a>.
    </p>
  },
  {
    question: '¿Puedo enviar el clic solo a la banda?',
    answer: <p>
      Sí, si tu equipo de audio ofrece salidas independientes. En Configuración, asigna el clic y la guía
      a la salida de auriculares o monitores. Usa otra para las pistas que van al público.
      {' '}<a href="https://help.playworship.app/#audio-ruteo">Configurar el ruteo</a>.
    </p>
  },
  {
    question: '¿Puedo controlar la reproducción desde mi teléfono?',
    answer: <p>
      Conecta ambos dispositivos a la misma red local. En <strong>Control remoto</strong>, elige
      {' '}<strong>Servidor</strong> en el equipo que reproduce el audio y <strong>Cliente</strong> en el teléfono.
      Selecciona el servidor y espera a que aparezca <strong>REMOTO</strong>. El audio sigue saliendo del servidor.
      {' '}<a href="https://help.playworship.app/#control-remoto">Conectar los equipos</a>.
    </p>
  },
  {
    question: '¿Venden los archivos que guardo en Mi nube?',
    answer: <p>
      No. Tus archivos se usan para ofrecerte el almacenamiento, el respaldo y la sincronización que solicitas.
      Puedes consultar la <a href="/legal/privacidad.html">Política de privacidad</a>.
    </p>
  },
  {
    question: '¿Cómo reporto un error o sugiero una función?',
    answer: <p>
      Si algo falla, sigue la <a href="https://help.playworship.app/#diagnostico">guía de diagnóstico</a>.
      Para comentarnos un problema o proponer una mejora, escríbenos en{' '}
      <a href="https://t.me/+T9yAuOWOJiMwMGMx" target="_blank" rel="noopener noreferrer">Telegram</a>.
    </p>
  }
];

export function Faq() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="container">
        <div className="faq-intro">
          <p className="eyebrow">Ayuda</p>
          <h2 id="faq-title">Preguntas frecuentes</h2>
          <a className="text-link" href="https://help.playworship.app">Explorar todas las guías <span aria-hidden="true">↗</span></a>
        </div>
        <div className="faq-list">
          {ITEMS.map((item) => (
            <details key={item.question} className="faq-item">
              <summary>
                <span>{item.question}</span>
                <span className="faq-icon" aria-hidden="true" />
              </summary>
              <div className="faq-body">{item.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
